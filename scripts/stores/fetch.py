"""
Downloads the food stores of our countries from Overture Maps (open data on Amazon S3, no account needed):

  pip install pyarrow
  python3 scripts/stores/fetch.py <folder> [release]     # release as in overturemaps.org, e.g. 2026-12-16.0

About 4 GB and a few minutes. Can be stopped and started again: finished parts are kept. Then run build.py.
"""
import os, sys, time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from multiprocessing import get_context
import pyarrow as pa, pyarrow.compute as pc, pyarrow.fs as fs, pyarrow.parquet as pq

folder, release = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "2026-12-16.0"
BOXES = [  # west, south, east, north
    (-125, 24, -66, 50), (-180, 51, -129, 72), (-161, 18, -154, 23),  # United States
    (-141, 41, -52, 70), (-118, 14, -86, 33), (-19, 27, 18, 61), (112, -48, 179, -10),  # Canada, Mexico, Europe, Oceania
]
KINDS = pa.array(
    "supermarket grocery_store discount_supermarket hypermarket organic_grocery_store specialty_grocery_store superstore "
    "international_grocery_store department_store discount_store health_food_store convenience_store warehouse_club_store "
    "wholesale_grocer food_and_beverage_store".split()
)
COLUMNS = ["confidence", "brand.names.primary", "names.primary", "addresses", "operating_status", "basic_category", "taxonomy.primary", "bbox"]

s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")


def groups(file):
    """The parts of a file that touch our countries, 16 at a time."""
    meta = pq.ParquetFile(s3.open_input_file(file.path)).metadata
    column = {meta.row_group(0).column(i).path_in_schema: i for i in range(meta.num_columns)}
    hit = []
    for g in range(meta.num_row_groups):
        w, e, s, n = (meta.row_group(g).column(column[f"bbox.{k}"]).statistics for k in ("xmin", "xmax", "ymin", "ymax"))
        if any(w.min <= b[2] and e.max >= b[0] and s.min <= b[3] and n.max >= b[1] for b in BOXES):
            hit.append(g)
    return [(file.path, hit[i : i + 16]) for i in range(0, len(hit), 16)]


def fetch(job):
    n, (path, rows) = job
    target = os.path.join(folder, f"{n}.parquet")
    if os.path.exists(target):
        return
    for attempt in range(4):
        try:
            file = pq.ParquetFile(s3.open_input_file(path), pre_buffer=True)
            found = []
            for batch in file.iter_batches(row_groups=rows, columns=COLUMNS):
                t = pa.Table.from_batches([batch])
                found.append(t.filter(pc.or_(pc.is_in(pc.struct_field(t["taxonomy"], "primary"), KINDS), pc.is_in(t["basic_category"], KINDS))))
            pq.write_table(pa.concat_tables(found), target + ".tmp")
            os.rename(target + ".tmp", target)
            return
        except OSError as e:
            print(n, e, file=sys.stderr)
            time.sleep(2**attempt)
    sys.exit(f"Part {n} failed")


if __name__ == "__main__":
    os.makedirs(folder, exist_ok=True)
    files = s3.get_file_info(fs.FileSelector(f"overturemaps-us-west-2/release/{release}/theme=places/type=place/"))
    with ThreadPoolExecutor(16) as pool:
        jobs = list(enumerate(j for js in pool.map(groups, files) for j in js))
    with ProcessPoolExecutor(12, mp_context=get_context("spawn")) as pool:
        for done, _ in enumerate(pool.map(fetch, jobs), 1):
            if done % 20 == 0:
                print(f"{done}/{len(jobs)}", flush=True)
