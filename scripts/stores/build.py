"""
Writes the store files that "Shops near you" reads: public/stores/c/<lat>_<lon>.json (one file per square degree)
and public/stores/p/<xx>.json (towns and postcodes, by their first two letters or digits).

  python3 scripts/stores/fetch.py /tmp/places   # about 4 GB through the network, 4 minutes
  python3 scripts/stores/build.py /tmp/places

Data: Overture Maps Foundation, places theme (Meta, Microsoft, Foursquare, AllThePlaces …), CDLA Permissive 2.0,
Apache 2.0 and CC0. Only the chains in content/store-chains.json are kept: single shops are too often closed or wrong.
"""
import collections, glob, json, math, os, re, shutil, statistics, sys, unicodedata
import pyarrow.parquet as pq

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
chains = json.load(open(os.path.join(root, "content/store-chains.json")))
rules = {cc: [(id, re.compile(c["match"])) for id, c in d.items()] for cc, d in chains.items()}
out = os.path.join(root, "public/stores")

# Counters and services inside or beside a store, offices, and things that only share the name.
NOT_A_STORE = re.compile(
    r"\b(pharmac\w*|parapharmacie|farmacia|apotheke|optic\w*|optique|fuel|gas|petrol|gasoline\w*|gasolinera|station|tankstelle|tire|tyre|auto|"
    r"photo\w*|bank|banque|credit union|moneycenter|money|travel|voyages?|viajes|reisen|restaurant\w*|cafe\w*|cafeteria|bistro|coffee|deli|bakery|"
    r"backerei|floral|flowers?|liquor|wine|spirits|beer|distribution|warehouse office|logisti\w*|lager|zentrallager|zentrale|verwaltung|head ?office|headquarters|corporate|"
    r"office|oficinas?|siege|hauptverwaltung|recruit\w*|careers?|pickup|pick up|drive|click (and )?collect|abholservice|lieferservice|delivery|"
    r"bijoux|culturel|espace culturel|location|jardi\w*|brico\w*|vision|hearing|garden|mobile|atm|amazon|parking|car ?wash|"
    r"clinic|health|insurance|assurances?|telecom|getrankemarkt|getranke|baumarkt|bau|restaurante|food ?service|stiftung|immobilien|reifen|"
    r"training|academy|depot|plateforme|entrepot|almacen|cedis|electronics|garage|self storage|foundation|park|playground|bus stop)\b"
)
# A pick-up point for groceries, usually beside the store.
IS_A_STORE = re.compile(r"\b(et|leclerc) drive\b")
# How sure the data must be that a place exists. Tuned to the chains' own numbers of stores: lower in the countries
# where the sources know less, as 0.9 loses half of the real stores there.
SURE = {**dict.fromkeys(chains, 0.9), **dict.fromkeys(["ES", "MX", "AT", "CH", "LU", "NZ", "CA"], 0.77)}
CLOSED_WORDS = re.compile(r"\b(closed|ferme|geschlossen|cerrado|test)\b")


def norm(s):
    s = unicodedata.normalize("NFKD", (s or "").replace("ß", "ss").replace("’", "").replace("'", "").replace("´", ""))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower().replace("&", " ")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", s)).strip()


def chain_of(cc, name, brand):
    n, b = norm(name), norm(brand)
    if NOT_A_STORE.search(n) and not IS_A_STORE.search(n):
        return None
    if CLOSED_WORDS.search(n):
        return None
    for id, rx in rules[cc]:
        if rx.match(n):
            return id
    # "SuperValu Ranelagh" says it in the name, others ("Tesco Ranelagh") only through the brand.
    for id, rx in rules[cc]:
        if b and rx.match(b) and norm(chains[cc][id]["name"]).split(" ")[0] in n:
            return id
    return None


def metres(a, b):
    x = math.radians(b[1] - a[1]) * math.cos(math.radians((a[0] + b[0]) / 2))
    return 6371000 * math.hypot(x, math.radians(b[0] - a[0]))


def postcode(cc, p):
    """The part of a postcode that stands for an area people would call near."""
    p = (p or "").upper().strip()
    if cc == "US":
        return p[:5] if re.match(r"\d{5}", p) else ""
    if cc == "GB":
        m = re.match(r"([A-Z]{1,2}\d[A-Z\d]?)\s*\d[A-Z]{2}$", p)
        return m[1] if m else ""
    if cc in ("CA", "IE"):
        p = p.replace(" ", "")
        return p[:3] if re.match(r"[A-Z]\d[A-Z\d]", p) else ""
    digits = {"DE": 5, "FR": 5, "ES": 5, "MX": 5, "AT": 4, "CH": 4, "BE": 4, "LU": 4, "AU": 4, "NZ": 4}[cc]
    p = re.sub(r"^[A-Z]{1,2}-", "", p)
    return p if re.fullmatch(r"\d{%d}" % digits, p) else ""


def tidy(s):
    """"80a CHEAPSIDE " → "80a Cheapside"."""
    s = re.sub(r"\s+", " ", s or "").strip(" ,")
    return re.sub(r"[^\W\d_]{4,}", lambda m: m[0].capitalize() if m[0].isupper() else m[0], s)


stores = collections.defaultdict(list)
towns = collections.defaultdict(list)
codes = collections.defaultdict(list)
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.parquet"))):
    t = pq.read_table(f)
    for r in t.to_pylist() if t.num_rows else []:
        a = (r["addresses"] or [{}])[0]
        cc = a.get("country")
        if cc not in chains or r["operating_status"] == "permanently_closed":
            continue
        at = ((r["bbox"]["ymin"] + r["bbox"]["ymax"]) / 2, (r["bbox"]["xmin"] + r["bbox"]["xmax"]) / 2)
        town, code = tidy(a.get("locality")), postcode(cc, a.get("postcode"))
        if r["confidence"] >= 0.5:
            region = a.get("region") or "" if cc in ("US", "CA", "AU") else ""
            if town and not re.search(r"\d", town) and len(town) < 40:
                towns[(cc, region, norm(town))].append((at, town))
            if code:
                codes[(cc, code)].append((at, town))
        name = (r["names"] or {}).get("primary") or ""
        if r["confidence"] < SURE[cc]:
            continue
        brand = ((r["brand"] or {}).get("names") or {}).get("primary") or ""
        id = chain_of(cc, name, brand)
        if id:
            street = tidy(a.get("freeform"))[:60]
            stores[(cc, id)].append((r["confidence"], at, street, town, name))

# The same store is often in the data twice, under two spellings: keep the surest within 200 m.
cells = collections.defaultdict(list)
count = collections.Counter()
for (cc, id), rows in stores.items():
    rows.sort(key=lambda r: (-r[0], not r[2], r[1]))
    grid = collections.defaultdict(list)
    for conf, at, street, town, name in rows:
        g = (int(at[0] * 200), int(at[1] * 200))
        near = (p for i in (-1, 0, 1) for j in (-1, 0, 1) for p in grid[(g[0] + i, g[1] + j)])
        if any(metres(at, p) < 200 for p in near):
            continue
        grid[g].append(at)
        cells[(math.floor(at[0]), math.floor(at[1]))].append([cc, id, round(at[0], 4), round(at[1], 4), street, town])
        count[(cc, id)] += 1


def write(path, value):
    with open(path, "w") as f:
        json.dump(value, f, ensure_ascii=False, separators=(",", ":"))


shutil.rmtree(out, ignore_errors=True)
os.makedirs(out + "/c")
os.makedirs(out + "/p")
for (la, lo), rows in cells.items():
    write(f"{out}/c/{la}_{lo}.json", sorted(rows))
# Which squares exist, so that the browser never asks for one that does not.
write(f"{out}/cells.json", sorted(f"{la}_{lo}" for la, lo in cells))

places = collections.defaultdict(list)
middle = lambda rows: (round(statistics.median(a[0] for a, _ in rows), 3), round(statistics.median(a[1] for a, _ in rows), 3))
for (cc, region, key), rows in towns.items():
    if len(key) > 1:
        shown = collections.Counter(t for _, t in rows if not (t.isupper() or t.islower())) or collections.Counter(t.title() for _, t in rows)
        places[key[:2]].append([key, shown.most_common(1)[0][0], cc, region, *middle(rows), len(rows)])
for (cc, code), rows in codes.items():
    town = collections.Counter(t for _, t in rows if t).most_common(1)
    places[norm(code)[:2]].append([norm(code), f"{code} {town[0][0] if town else ''}".strip(), cc, "", *middle(rows), len(rows)])
for p, rows in places.items():
    write(f"{out}/p/{p.replace(' ', '_')}.json", sorted(rows, key=lambda r: (r[0], -r[6])))

if __name__ == "__main__":
    for cc in chains:
        print(cc, sum(count[(cc, i)] for i in chains[cc]), " ".join(f"{i}:{count[(cc, i)]}" for i in chains[cc]))
