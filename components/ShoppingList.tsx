"use client";

/**
 * The shopping list page. Recipes in the basket are added up into one list, sorted by store section;
 * the cook can tick lines off, change amounts, add their own items, change the list with AI,
 * and copy, share or print it. Every change can be undone from the toast.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { sectionPath, type Locale } from "@/lib/i18n";
import { shopDict, type ShopDict } from "@/lib/i18n-shop";
import { storesDict } from "@/lib/i18n-stores";
import {
  aisles,
  changeLine,
  formatParts,
  isAisle,
  lineKey,
  listAsText,
  newId,
  readAisles,
  readShop,
  rememberAisles,
  removeRecipe,
  setRecipeServings,
  shopLines,
  stepParts,
  subscribeShop,
  updateShop,
  writeShop,
  type Aisle,
  type ShopLine,
  type ShopState,
} from "@/lib/shop";
import type { UnitSystem } from "@/lib/units";
import { CloseIcon, Sparkle } from "./KitchenIcons";
import { BasketIcon, showToast, useShop } from "./ShopBits";

const NO_AISLES = {};
const noAisles = () => NO_AISLES;
const NOTHING: Record<string, Aisle> = {};

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** "2 pcs" → 3 pcs on +. Returns null when the amount does not start with a number. */
function stepAmount(amount: string, dir: 1 | -1): string | null {
  const m = amount.trim().match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (!amount.trim()) return dir > 0 ? "2" : null;
  if (!m) return null;
  const comma = m[1].includes(",");
  const n = Number(m[1].replace(",", "."));
  const step = n < 1 ? 0.5 : n >= 100 ? 50 : 1;
  const next = Math.round((n + dir * step) * 100) / 100;
  if (next <= 0) return null;
  const s = String(next);
  return (comma ? s.replace(".", ",") : s) + m[2];
}

export function ShoppingList({ locale, aiEnabled, plan }: { locale: Locale; aiEnabled: boolean; plan: { href: string; name: string } }) {
  const t = shopDict(locale);
  const mounted = useMounted();
  const shop = useShop();
  const memory = useSyncExternalStore(subscribeShop, readAisles, noAisles);
  const [system, setSystem] = useState<UnitSystem>("metric");

  useEffect(() => {
    if (locale === "en" && window.localStorage.getItem("fm:units") === "us") setSystem("us");
  }, [locale]);

  const lines = useMemo(() => shopLines(shop), [shop]);
  const known = useMemo(() => {
    // Sections found in any language count (a list can hold lines added in another language).
    const all = memory as ReturnType<typeof readAisles>;
    const others = Object.entries(all).filter(([l]) => l !== locale).map(([, v]) => v);
    return others.length ? Object.assign({}, ...others, all[locale] ?? {}) : (all[locale] ?? NOTHING);
  }, [memory, locale]) as Record<string, Aisle>;
  const aisleOf = useCallback((l: ShopLine): Aisle => l.aisle ?? known[l.key] ?? "other", [known]);

  /* Sort new names into store sections, a few at a time. */
  const tried = useRef(new Set<string>());
  const [sorting, setSorting] = useState(false);
  useEffect(() => {
    if (!mounted || !aiEnabled) return;
    const todo = lines.filter((l) => !l.aisle && !known[l.key] && !tried.current.has(l.key));
    if (!todo.length) return;
    const timer = window.setTimeout(async () => {
      const batch = todo.slice(0, 80);
      batch.forEach((l) => tried.current.add(l.key));
      setSorting(true);
      try {
        const res = await fetch("/api/shopping/sort", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, names: batch.map((l) => l.name) }),
        });
        const data = (await res.json().catch(() => ({}))) as { sections?: Record<string, unknown> };
        const found: Record<string, Aisle> = {};
        for (const l of batch) {
          const a = data.sections?.[l.name];
          if (isAisle(a)) found[l.key] = a;
        }
        if (Object.keys(found).length) rememberAisles(locale, found);
      } catch {
        /* offline: the lines stay under "Other" */
      } finally {
        setSorting(false);
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [mounted, aiEnabled, lines, known, locale]);

  if (!mounted) return <div className="shop-skeleton" aria-hidden="true" />;

  const open = lines.filter((l) => !l.checked);
  const done = lines.filter((l) => l.checked);
  const groups = aisles.map((a) => ({ aisle: a, lines: open.filter((l) => aisleOf(l) === a) })).filter((g) => g.lines.length);
  const showHeadings = groups.length > 1 || (groups[0] && groups[0].aisle !== "other");
  const empty = !lines.length && !shop.recipes.length;

  const withUndo = (text: string, change: () => void) => {
    const before = readShop();
    change();
    showToast({ text, undo: () => writeShop(before), undoLabel: t.undo });
  };

  return (
    <div className="shop">
      <div className="shop-main">
        <AddItem t={t} locale={locale} known={known} />
        {aiEnabled ? <AiBox t={t} locale={locale} lines={lines} aisleOf={aisleOf} system={system} /> : null}

        {empty ? (
          <div className="empty">
            <p>{t.empty}</p>
            <Link href={plan.href} className="btn ghost">
              {plan.name} →
            </Link>
          </div>
        ) : (
          <>
            <p className="shop-left" aria-live="polite">
              <BasketIcon size={18} /> {open.length ? t.left(open.length) : t.allDone}
              {sorting ? <span className="shop-sorting">{t.sorting}</span> : null}
            </p>
            {groups.map((g) => (
              <section key={g.aisle} className="shop-aisle" aria-label={t.aisles[g.aisle]}>
                {showHeadings ? <h2>{t.aisles[g.aisle]}</h2> : null}
                <ul className="shop-lines">
                  {g.lines.map((l) => (
                    <LineRow key={l.ref} line={l} t={t} locale={locale} system={system} aisle={aisleOf(l)} onRemove={withUndo} />
                  ))}
                </ul>
              </section>
            ))}
            {done.length ? (
              <section className="shop-aisle shop-done">
                <div className="shop-done-head">
                  <h2>{t.inBasket(done.length)}</h2>
                  <button
                    type="button"
                    className="linklike no-print"
                    onClick={() =>
                      withUndo(t.clearChecked, () =>
                        updateShop((s) => done.reduce<ShopState>((acc, l) => changeLine(acc, l.ref, { removed: true }), s)),
                      )
                    }
                  >
                    {t.clearChecked}
                  </button>
                </div>
                <ul className="shop-lines">
                  {done.map((l) => (
                    <LineRow key={l.ref} line={l} t={t} locale={locale} system={system} aisle={aisleOf(l)} onRemove={withUndo} />
                  ))}
                </ul>
              </section>
            ) : null}
            <ListActions t={t} locale={locale} lines={lines} aisleOf={aisleOf} system={system} onClear={withUndo} />
          </>
        )}
        <StoresLink locale={locale} />
      </div>

      {shop.recipes.length ? (
        <aside className="shop-basket" aria-labelledby="shop-basket-title">
          <h2 id="shop-basket-title">{t.basket}</h2>
          <ul>
            {shop.recipes.map((r) => (
              <li key={r.id}>
                <Link href={r.href}>{r.title}</Link>
                {r.mine ? <span className="changed-tag">{t.mine}</span> : null}
                <div className="shop-basket-row">
                  <div className="stepper" role="group" aria-label={t.servings(r.servings)}>
                    <button type="button" onClick={() => setRecipeServings(r.id, r.servings - 1)} disabled={r.servings <= 1} aria-label={t.fewer}>
                      −
                    </button>
                    <output aria-live="polite">{t.servings(r.servings)}</output>
                    <button type="button" onClick={() => setRecipeServings(r.id, r.servings + 1)} aria-label={t.more}>
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="linklike no-print"
                    onClick={() => withUndo(t.removedToast(r.title), () => removeRecipe(r.id))}
                  >
                    {t.removeRecipe}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </div>
  );
}

function StoresLink({ locale }: { locale: Locale }) {
  const t = storesDict(locale);
  return (
    <aside className="shop-stores no-print">
      <p>
        <strong>{t.title}</strong>
        {t.cardText}
      </p>
      <Link href={sectionPath(locale, "stores")} className="btn small" prefetch={false}>
        {t.cardButton}
      </Link>
    </aside>
  );
}

function AddItem({ t, locale, known }: { t: ShopDict; locale: Locale; known: Record<string, Aisle> }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.replace(/\s+/g, " ").trim().slice(0, 80);
    if (!n) return;
    const clean = n.charAt(0).toLocaleUpperCase(locale) + n.slice(1);
    updateShop((s) => ({
      ...s,
      own: [...s.own, { id: newId(), name: clean, amount: amount.trim().slice(0, 40), checked: false, aisle: known[lineKey(clean)], added: Date.now() }],
    }));
    setName("");
    setAmount("");
  };
  return (
    <form className="shop-add no-print" onSubmit={submit} aria-label={t.addLabel}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.addPlaceholder} aria-label={t.name} maxLength={80} />
      <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t.amountPlaceholder} aria-label={t.amount} maxLength={40} className="shop-add-amount" />
      <button type="submit" className="btn" disabled={!name.trim()}>
        {t.addButton}
      </button>
    </form>
  );
}

function LineRow({
  line,
  t,
  locale,
  system,
  aisle,
  onRemove,
}: {
  line: ShopLine;
  t: ShopDict;
  locale: Locale;
  system: UnitSystem;
  aisle: Aisle;
  onRemove: (text: string, change: () => void) => void;
}) {
  const [editing, setEditing] = useState(false);
  const amountText = line.own ? line.amount : formatParts(line.parts, locale, system);
  const [name, setName] = useState(line.name);
  const [amount, setAmount] = useState(amountText);

  const startEdit = () => {
    setName(line.name);
    setAmount(amountText);
    setEditing(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.replace(/\s+/g, " ").trim().slice(0, 80) || line.name;
    const a = amount.trim().slice(0, 40);
    if (line.own) updateShop((s) => changeLine(s, line.ref, { name: n, amount: a }));
    else if (a === amountText) updateShop((s) => changeLine(s, line.ref, { name: n }));
    else
      // A typed amount cannot be added up with recipe amounts any more, so the line becomes the cook's own.
      updateShop((s) => {
        const next = changeLine(s, line.ref, { removed: true });
        return { ...next, own: [...next.own, { id: newId(), name: n, amount: a, checked: line.checked, aisle, added: Date.now() }] };
      });
    setEditing(false);
  };

  const step = (dir: 1 | -1) => {
    if (line.own) {
      const next = stepAmount(line.amount, dir);
      if (next !== null) updateShop((s) => changeLine(s, line.ref, { amount: next }));
    } else updateShop((s) => changeLine(s, line.ref, { parts: stepParts(line.parts, dir) }));
  };
  const canStep = line.own ? stepAmount(line.amount, 1) !== null : line.parts.length > 0;

  if (editing) {
    return (
      <li className="shop-line editing">
        <form onSubmit={save} className="shop-edit">
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label={t.name} autoFocus maxLength={80} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={t.amount} placeholder={t.amountPlaceholder} maxLength={40} className="shop-add-amount" />
          <button type="submit" className="btn small">
            {t.save}
          </button>
          <button type="button" className="linklike" onClick={() => setEditing(false)}>
            {t.cancel}
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={`shop-line${line.checked ? " checked" : ""}`}>
      <label>
        <input type="checkbox" checked={line.checked} onChange={() => updateShop((s) => changeLine(s, line.ref, { checked: !line.checked }))} />
        <span className="shop-text">
          <span className="shop-name">{line.name}</span>
          {amountText ? <span className="shop-amt">{amountText}</span> : null}
          {line.from.length ? <small className="shop-from">{t.from(line.from.join(", "))}</small> : null}
        </span>
      </label>
      <div className="shop-tools no-print">
        {canStep && !line.checked ? (
          <span className="shop-step">
            <button type="button" onClick={() => step(-1)} aria-label={`${t.less}: ${line.name}`}>
              −
            </button>
            <button type="button" onClick={() => step(1)} aria-label={`${t.amount} +: ${line.name}`}>
              +
            </button>
          </span>
        ) : null}
        <button type="button" className="shop-icon" onClick={startEdit} aria-label={`${t.edit}: ${line.name}`} title={t.edit}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
        <button
          type="button"
          className="shop-icon"
          onClick={() => onRemove(t.removedItem(line.name), () => updateShop((s) => changeLine(s, line.ref, { removed: true })))}
          aria-label={`${t.remove}: ${line.name}`}
          title={t.remove}
        >
          <CloseIcon size={16} />
        </button>
      </div>
    </li>
  );
}

function AiBox({
  t,
  locale,
  lines,
  aisleOf,
  system,
}: {
  t: ShopDict;
  locale: Locale;
  lines: ShopLine[];
  aisleOf: (l: ShopLine) => Aisle;
  system: UnitSystem;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const request = text.trim();
    if (!request || busy) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/shopping/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          text: request,
          items: lines.map((l) => ({
            ref: l.ref,
            name: l.name,
            amount: l.own ? l.amount : formatParts(l.parts, locale, system),
            checked: l.checked,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: keyof ShopDict["aiErrors"];
        update?: {
          understood: boolean;
          clear: boolean;
          remove: string[];
          change: { ref: string; name: string; amount: string }[];
          add: { name: string; amount: string; section: string }[];
        };
      };
      if (!res.ok || !data.update) {
        const code = data.error && data.error in t.aiErrors ? data.error : "failed";
        setNote({ kind: "error", text: t.aiErrors[code] });
        return;
      }
      const u = data.update;
      const count = (u.clear ? 1 : 0) + u.remove.length + u.change.length + u.add.length;
      if (!u.understood || !count) {
        setNote({ kind: "error", text: t.aiNothing });
        return;
      }
      const before = readShop();
      let s: ShopState = u.clear ? { ...before, recipes: [], marks: {}, own: [] } : before;
      for (const ref of u.remove) s = changeLine(s, ref, { removed: true });
      for (const c of u.change) {
        const line = lines.find((l) => l.ref === c.ref);
        if (!line) continue;
        if (line.own) s = changeLine(s, c.ref, { name: c.name, amount: c.amount });
        else {
          s = changeLine(s, c.ref, { removed: true });
          s = { ...s, own: [...s.own, { id: newId(), name: c.name, amount: c.amount, checked: line.checked, aisle: aisleOf(line), added: Date.now() }] };
        }
      }
      for (const a of u.add) {
        s = { ...s, own: [...s.own, { id: newId(), name: a.name, amount: a.amount, checked: false, aisle: isAisle(a.section) ? a.section : undefined, added: Date.now() }] };
      }
      writeShop(s);
      setText("");
      setNote({ kind: "ok", text: t.aiDone(count) });
      showToast({ text: t.aiDone(count), undo: () => writeShop(before), undoLabel: t.undo });
    } catch {
      setNote({ kind: "error", text: t.aiErrors.network });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="shop-ai no-print" onSubmit={submit}>
      <label htmlFor="shop-ai-text">
        <Sparkle size={15} /> {t.aiTitle}
      </label>
      <div className="shop-ai-row">
        <input id="shop-ai-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.aiPlaceholder} maxLength={300} disabled={busy} />
        <button type="submit" className="btn ai-btn" disabled={busy || !text.trim()}>
          {busy ? t.aiWorking : t.aiButton}
        </button>
      </div>
      {note ? <p className={`shop-ai-note ${note.kind}`}>{note.text}</p> : null}
    </form>
  );
}

function ListActions({
  t,
  locale,
  lines,
  aisleOf,
  system,
  onClear,
}: {
  t: ShopDict;
  locale: Locale;
  lines: ShopLine[];
  aisleOf: (l: ShopLine) => Aisle;
  system: UnitSystem;
  onClear: (text: string, change: () => void) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);
  const text = () => listAsText(lines, aisleOf, t.aisles, locale, system, t.shareTitle);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: t.shareTitle, text: text() });
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="actions shop-actions no-print">
      {canShare ? (
        <button type="button" className="btn" onClick={share}>
          {t.share}
        </button>
      ) : null}
      <button type="button" className={`btn${canShare ? " ghost" : ""}`} onClick={copy}>
        {copied ? `✓ ${t.copied}` : t.copy}
      </button>
      <button type="button" className="btn ghost" onClick={() => window.print()}>
        {t.print}
      </button>
      <button
        type="button"
        className="btn ghost danger"
        onClick={() => onClear(t.clearedToast, () => writeShop({ v: 1, recipes: [], marks: {}, own: [] }))}
      >
        {t.clearAll}
      </button>
    </div>
  );
}
