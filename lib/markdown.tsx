/**
 * A small, safe Markdown subset for blog posts. Never renders raw HTML.
 *
 *   ## Heading / ### Smaller heading
 *   - list item   (or 1. numbered item)
 *   > quote
 *   ![Alt text](https://…/photo.jpg)      on its own line: a full-width photo
 *   {{recipe:red-lentil-coconut-curry}}    on its own line: a recipe card (recipe id = English slug)
 *   **bold**, *italic*, [link text](/en/recipes/… or https://…)
 *
 * Paragraphs are separated by a blank line.
 */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { slugify } from "./draft";

export type Block =
  | { kind: "h2" | "h3"; text: string; id: string }
  | { kind: "p" | "quote"; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "img"; alt: string; src: string }
  | { kind: "recipe"; id: string };

const IMG = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const RECIPE = /^\{\{\s*recipe:\s*([a-z0-9-]+)\s*\}\}$/;

export function safeUrl(url: string): string | null {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (url.startsWith("#")) return url;
  return null;
}

export function parseMarkdown(src: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { kind: "ul" | "ol"; items: string[] } | null = null;
  let quote: string[] = [];
  const usedIds = new Set<string>();

  const flush = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join(" ") });
    if (list) blocks.push(list);
    if (quote.length) blocks.push({ kind: "quote", text: quote.join(" ") });
    para = [];
    list = null;
    quote = [];
  };

  for (const raw of src.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      const text = heading[2].replace(/#+$/, "").trim();
      let id = slugify(text) || "section";
      for (let n = 2; usedIds.has(id); n++) id = `${slugify(text)}-${n}`;
      usedIds.add(id);
      blocks.push({ kind: heading[1].length === 3 ? "h3" : "h2", text, id });
      continue;
    }
    const img = IMG.exec(line);
    if (img) {
      flush();
      if (safeUrl(img[2])) blocks.push({ kind: "img", alt: img[1], src: img[2] });
      continue;
    }
    const recipe = RECIPE.exec(line);
    if (recipe) {
      flush();
      blocks.push({ kind: "recipe", id: recipe[1] });
      continue;
    }
    const ul = /^[-*•]\s+(.+)$/.exec(line);
    const ol = /^\d+[.)]\s+(.+)$/.exec(line);
    if (ul || ol) {
      const kind = ul ? "ul" : "ol";
      if (para.length || quote.length || (list && list.kind !== kind)) flush();
      list ??= { kind, items: [] };
      list.items.push((ul ?? ol)![1]);
      continue;
    }
    const q = /^>\s?(.*)$/.exec(line);
    if (q) {
      if (para.length || list) flush();
      quote.push(q[1]);
      continue;
    }
    if (list) {
      // A wrapped line continues the last list item.
      const l = list as { items: string[] };
      l.items[l.items.length - 1] += ` ${line}`;
      continue;
    }
    if (quote.length) flush();
    para.push(line);
  }
  flush();
  return blocks;
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_|\[[^\]]+\]\([^)\s]+\))/g;

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>;
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      if (part.length > 2) return <em key={key}>{renderInline(part.slice(1, -1), key)}</em>;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const href = safeUrl(link[2]);
      if (!href) return <Fragment key={key}>{link[1]}</Fragment>;
      return href.startsWith("/") ? (
        <Link key={key} href={href}>
          {link[1]}
        </Link>
      ) : (
        <a key={key} href={href} rel="noopener" target="_blank">
          {link[1]}
        </a>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

/** Plain text of a post body (for word counts and descriptions). */
export function plainText(src: string): string {
  return parseMarkdown(src)
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" ")
    .replace(/\*\*|\*|_|\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function Markdown({
  source,
  renderRecipe,
}: {
  source: string;
  /** Renders a {{recipe:id}} line. Without it, such lines are left out. */
  renderRecipe?: (id: string) => ReactNode;
}) {
  return (
    <>
      {parseMarkdown(source).map((b, i) => {
        const k = `b${i}`;
        switch (b.kind) {
          case "h2":
            return (
              <h2 key={k} id={b.id}>
                {renderInline(b.text, k)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={k} id={b.id}>
                {renderInline(b.text, k)}
              </h3>
            );
          case "p":
            return <p key={k}>{renderInline(b.text, k)}</p>;
          case "quote":
            return (
              <blockquote key={k}>
                <p>{renderInline(b.text, k)}</p>
              </blockquote>
            );
          case "ul":
          case "ol": {
            const Tag = b.kind;
            return (
              <Tag key={k}>
                {b.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${k}-${j}`)}</li>
                ))}
              </Tag>
            );
          }
          case "img":
            return (
              <figure key={k}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.alt} loading="lazy" />
                {b.alt ? <figcaption>{b.alt}</figcaption> : null}
              </figure>
            );
          case "recipe":
            return renderRecipe ? <Fragment key={k}>{renderRecipe(b.id)}</Fragment> : null;
        }
      })}
    </>
  );
}
