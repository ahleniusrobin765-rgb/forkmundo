"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ProductShelf } from "@/components/ProductShelf";
import {
  MAX_PRODUCTS,
  businessButtons,
  businessKinds,
  businessProblems,
  currencies,
  emptyProduct,
  readBusiness,
  type Business,
  type BusinessButton,
  type BusinessKind,
  type Currency,
  type Product,
} from "@/lib/business";
import { businessDict } from "@/lib/i18n-business";
import { sectionPath, type Locale } from "@/lib/i18n";
import { cleanUrl } from "@/lib/profile";
import { uploadImage } from "./ImageField";
import { refreshSite, type Profile } from "./useSession";
import "./business.css";

const t = businessDict("en");

export type BusinessStatus = "draft" | "pending" | "approved";
type Row = { status: BusinessStatus; draft: unknown; live: unknown; review_note: string | null };

/** What is typed, before it is checked: prices are still text. */
type FormProduct = Omit<Product, "price" | "oldPrice"> & { key: string; price: string; oldPrice: string };
type Form = Omit<Business, "products"> & { products: FormProduct[] };

const toForm = (b: Business): Form => ({
  ...b,
  products: b.products.map((p) => ({ ...p, key: crypto.randomUUID(), price: p.price?.toString() ?? "", oldPrice: p.oldPrice?.toString() ?? "" })),
});

/** "12,50" and "12.50" are both fine. Anything else that is not a price gives NaN. */
const amount = (s: string): number | null => (s.trim() ? Number(s.trim().replace(",", ".")) : null);

const toBusiness = (f: Form): Business =>
  readBusiness({ ...f, products: f.products.map((p) => ({ ...p, price: amount(p.price), oldPrice: amount(p.oldPrice) })) })!;

/** What was typed but would be dropped without a word when it is saved. */
function typos(f: Form): string[] {
  const out: string[] = [];
  if (f.url.trim() && !cleanUrl(f.url)) out.push(`“${f.url}” is not a web address.`);
  for (const p of f.products) {
    const name = p.name.trim();
    const used = [p.detail, p.price, p.oldPrice, p.code, p.url].some((v) => v.trim()) || p.image;
    if (!name && used) out.push("One product has no name.");
    if (!name) continue;
    if (p.url.trim() && !cleanUrl(p.url)) out.push(`${name}: “${p.url}” is not a web address.`);
    const now = amount(p.price);
    const before = amount(p.oldPrice);
    if (now !== null && !(now > 0)) out.push(`${name}: “${p.price}” is not a price.`);
    if (before !== null && !(before > (now ?? Infinity))) out.push(`${name}: the price before the sale must be higher than the price now.`);
  }
  return [...new Set(out)];
}

const missingTable = (e: { code?: string } | null) => e?.code === "PGRST205" || e?.code === "42P01";

/** A business fills in its page here and sends it for approval. Its products and texts are public after that. */
export function BusinessEditor({
  db,
  session,
  profile,
  locale,
  startOpen = false,
}: {
  db: SupabaseClient;
  session: Session;
  profile: Profile;
  locale: Locale;
  startOpen?: boolean;
}) {
  const [row, setRow] = useState<Row | null | undefined>(undefined);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [off, setOff] = useState(false);

  const blank = useCallback(
    (): Form =>
      toForm(readBusiness({ name: profile.display_name ?? "", about: profile.bio ?? "", kind: "producer", button: "shop" })!),
    [profile.display_name, profile.bio],
  );

  useEffect(() => {
    let gone = false;
    db.from("businesses")
      .select("status, draft, live, review_note")
      .eq("id", profile.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (gone) return;
        if (error) {
          if (missingTable(error)) setOff(true);
          else setMsg({ kind: "error", text: error.message });
          return;
        }
        setRow(data as Row | null);
        const saved = data && readBusiness(data.draft);
        if (saved) setForm(toForm(saved));
        else if (startOpen) setForm(blank());
      });
    return () => {
      gone = true;
    };
    // Only when another account signs in: saving the profile next to this must not throw away what is typed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, profile.id]);

  if (off) return null;
  if (row === undefined) return msg ? <p className="error">{msg.text}</p> : null;

  if (!form) {
    return (
      <div className="studio-card biz-start">
        <h2>Do you sell food?</h2>
        <p>
          Give your business a free page with its products, prices and a button to your own website.{" "}
          <Link href={sectionPath(locale, "business")} target="_blank">
            See an example
          </Link>
        </p>
        {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
        <button type="button" className="btn small" onClick={() => setForm(blank())}>
          Make a business page
        </button>
      </div>
    );
  }

  const business = toBusiness(form);
  const edit = (patch: Partial<Form>) => {
    setForm({ ...form, ...patch });
    setChanged(true);
  };
  const editProduct = (key: string, patch: Partial<FormProduct>) => {
    // Uploads finish later, so this starts from what is typed by then.
    setForm((f) => f && { ...f, products: f.products.map((p) => (p.key === key ? { ...p, ...patch } : p)) });
    setChanged(true);
  };
  const move = (i: number, by: number) => {
    const products = [...form.products];
    const [p] = products.splice(i, 1);
    products.splice(i + by, 0, p);
    edit({ products });
  };

  async function photo(key: string, file: File | undefined) {
    if (!file) return;
    setUploading(key);
    setMsg(null);
    try {
      editProduct(key, { image: await uploadImage(db, session.user.id, file, { folder: "products", maxSide: 900 }) });
    } catch (e) {
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Upload failed." });
    } finally {
      setUploading(null);
    }
  }

  async function save(send: boolean) {
    const problems = [...typos(form!), ...(send ? businessProblems(business) : [])];
    if (send && !profile.username) problems.push("Save a username in your profile first: it is the address of the page.");
    if (problems.length) return setMsg({ kind: "error", text: problems.join(" ") });
    setBusy(true);
    setMsg(null);
    const values = { status: send ? "pending" : "draft", draft: business };
    const columns = "status, draft, live, review_note";
    const table = db.from("businesses");
    const { data, error } = row
      ? await table.update(values).eq("id", profile.id).select(columns).single()
      : await table.insert({ id: profile.id, ...values }).select(columns).single();
    setBusy(false);
    if (error) return setMsg({ kind: "error", text: error.message });
    setRow(data as Row);
    setForm(toForm(business));
    setChanged(false);
    setMsg({ kind: "ok", text: send ? "Sent. We read it before it is shown, and the result shows here." : "Draft saved. Send it when you are ready." });
  }

  async function remove() {
    if (!window.confirm("Delete the business page with all its products? Your profile and recipes stay. This cannot be undone.")) return;
    setBusy(true);
    const { error } = await db.from("businesses").delete().eq("id", profile.id);
    setBusy(false);
    if (error) return setMsg({ kind: "error", text: error.message });
    if (row?.live) refreshSite(session);
    setRow(null);
    setForm(null);
    setChanged(false);
    setMsg({ kind: "ok", text: "The business page is deleted." });
  }

  const state = !row ? "Not saved yet" : row.status === "pending" ? "Waiting for approval" : row.status === "approved" ? "On the site" : "Draft";

  return (
    <div className="studio-card biz-editor">
      <div className="section-head">
        <h2>Business page</h2>
        <span className={`pill ${row?.status === "approved" ? "published" : (row?.status ?? "")}`}>{state}</span>
      </div>
      {row?.live && row.status !== "approved" ? (
        <p className="notice small">The version approved earlier stays on the site until the new one is approved.</p>
      ) : null}
      {row?.review_note && row.status === "draft" ? (
        <p className="notice small review-note">
          <strong>From the editor:</strong> {row.review_note}
        </p>
      ) : null}
      {row?.live && profile.username ? (
        <p className="muted small">
          Public page:{" "}
          <Link href={`${sectionPath(locale, "cooks")}/${profile.username}`} target="_blank">
            {sectionPath(locale, "cooks")}/{profile.username}
          </Link>
        </p>
      ) : null}

      <div className="biz-fields">
        <label>
          Name of the business
          <input value={form.name} maxLength={60} onChange={(e) => edit({ name: e.target.value })} />
        </label>
        <label>
          Kind
          <select value={form.kind} onChange={(e) => edit({ kind: e.target.value as BusinessKind })}>
            {businessKinds.map((k) => (
              <option key={k} value={k}>
                {t.kinds[k]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        About the business
        <textarea value={form.about} maxLength={600} rows={4} placeholder="What do you make, and what is special about it?" onChange={(e) => edit({ about: e.target.value })} />
      </label>
      <label>
        Place (optional)
        <input value={form.place} maxLength={80} placeholder="Town, country" onChange={(e) => edit({ place: e.target.value })} />
      </label>
      <div className="biz-fields">
        <label>
          Website, shop or booking page
          <input value={form.url} maxLength={500} inputMode="url" placeholder="yourbusiness.com" onChange={(e) => edit({ url: e.target.value })} />
        </label>
        <label>
          The button says
          <select value={form.button} onChange={(e) => edit({ button: e.target.value as BusinessButton })}>
            {businessButtons.map((k) => (
              <option key={k} value={k}>
                {t.buttons[k]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted small">The logo, banner and social links come from “My profile”.</p>

      <div className="section-head">
        <h3>Products or dishes</h3>
        <label className="biz-currency">
          Prices in
          <select value={form.currency} onChange={(e) => edit({ currency: e.target.value as Currency })}>
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <ol className="biz-products">
        {form.products.map((p, i) => (
          <li key={p.key}>
            <label className="biz-photo">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" />
              ) : null}
              <span>{uploading === p.key ? "Uploading…" : p.image ? "Change photo" : "Add photo"}</span>
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                disabled={uploading !== null}
                onChange={(e) => {
                  void photo(p.key, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <div className="biz-product-fields">
              <label>
                Name
                <input value={p.name} maxLength={60} onChange={(e) => editProduct(p.key, { name: e.target.value })} />
              </label>
              <label>
                Size or kind
                <input value={p.detail} maxLength={80} placeholder="e.g. 250 ml" onChange={(e) => editProduct(p.key, { detail: e.target.value })} />
              </label>
              <label>
                Price
                <input value={p.price} inputMode="decimal" maxLength={12} onChange={(e) => editProduct(p.key, { price: e.target.value })} />
              </label>
              <label>
                Price before a sale
                <input value={p.oldPrice} inputMode="decimal" maxLength={12} onChange={(e) => editProduct(p.key, { oldPrice: e.target.value })} />
              </label>
              <label>
                Discount code
                <input value={p.code} maxLength={24} onChange={(e) => editProduct(p.key, { code: e.target.value })} />
              </label>
              <label>
                Link to buy it
                <input value={p.url} maxLength={500} inputMode="url" placeholder="Your website if empty" onChange={(e) => editProduct(p.key, { url: e.target.value })} />
              </label>
              <div className="row">
                <button type="button" className="linklike small" disabled={i === 0} onClick={() => move(i, -1)}>
                  Move up
                </button>
                <button type="button" className="linklike small" disabled={i === form.products.length - 1} onClick={() => move(i, 1)}>
                  Move down
                </button>
                <button type="button" className="linklike small" onClick={() => edit({ products: form.products.filter((x) => x.key !== p.key) })}>
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {form.products.length < MAX_PRODUCTS ? (
        <button
          type="button"
          className="btn ghost small"
          onClick={() => edit({ products: [...form.products, { ...emptyProduct(), key: crypto.randomUUID(), price: "", oldPrice: "" }] })}
        >
          Add a product
        </button>
      ) : (
        <p className="muted small">The shelf is full: {MAX_PRODUCTS} products.</p>
      )}

      {business.products.length ? (
        <details className="biz-preview">
          <summary>See how the shelf looks</summary>
          <ProductShelf locale={locale} business={business} linked={false} />
        </details>
      ) : null}

      {msg ? <p className={msg.kind === "error" ? "error" : "ok"}>{msg.text}</p> : null}
      <div className="row biz-save">
        <button type="button" className="btn small" disabled={busy || uploading !== null || (!changed && row?.status !== "draft" && Boolean(row))} onClick={() => save(true)}>
          Send for approval
        </button>
        <button type="button" className="btn ghost small" disabled={busy || uploading !== null || (!changed && Boolean(row))} onClick={() => save(false)}>
          Save draft
        </button>
        {row ? (
          <button type="button" className="linklike small" disabled={busy} onClick={remove}>
            Delete the business page
          </button>
        ) : (
          <button
            type="button"
            className="linklike small"
            onClick={() => {
              setForm(null);
              setChanged(false);
              setMsg(null);
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
