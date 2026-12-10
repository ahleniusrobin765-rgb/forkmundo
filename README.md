# Forkmundo

Everyday recipes from around the world, in English, Spanish, French and German.
Separate project from Tuggi: no shared code, content, images, analytics or links.

## Stack

- Next.js 15 (App Router), statically generated pages
- Recipes as JSON files in `content/recipes/` (one file per recipe, all four languages inside)
- No database, no accounts and no cookies yet (saved recipes live in the browser's local storage)
- Deploy: Vercel

## URLs and languages

| Language | Home | Recipe list | Recipe |
| --- | --- | --- | --- |
| English | `/en` | `/en/recipes` | `/en/recipes/<slug>` |
| Spanish | `/es` | `/es/recetas` | `/es/recetas/<slug>` |
| French | `/fr` | `/fr/recettes` | `/fr/recettes/<slug>` |
| German | `/de` | `/de/rezepte` | `/de/rezepte/<slug>` |

`/` redirects to the visitor's browser language (default English). Localized pages are never redirected.
Every page has canonical + hreflang (en, es, fr, de, x-default → en) in `<head>` and in `/sitemap.xml`.
Recipe pages carry schema.org `Recipe` and `BreadcrumbList` JSON-LD.

## Run locally

```bash
npm install
npm run validate   # checks all recipe files
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
```

## Environment variables (all optional)

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for canonical/hreflang/sitemap. Default `https://forkmundo.com` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Set to `true` only on the production domain. Without it every page is `noindex` and robots.txt blocks crawlers |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Set to `forkmundo.com` to load cookie-free Plausible analytics |

## Adding a recipe

1. Copy an existing file in `content/recipes/` and rename it to `<id>.json` (the `id` field must match).
2. Fill all four languages under `locales`. Write each text natively, not word for word.
3. Ingredients: `qty` + `unit` (`g`, `kg`, `ml`, `l`, `tsp`, `tbsp`, `pc`, `clove`, `pinch`, `can`, `bunch`, `slice`, or `null`) and a name per language. Use metric; US units are computed for English.
4. In steps, write oven temperatures as `{{t:200}}` (°C) and pan sizes as `{{cm:23}}` or `{{cm:23x13}}`.
5. Keep `description` under ~155 characters (meta description).
6. Optional `image`: a path under `public/` (e.g. `/images/recipes/<id>.webp`, 1600×1200). Until then a drawn placeholder is shown.
7. Run `npm run validate`.

## Deploy (Vercel)

1. Push this folder to a new private GitHub repo.
2. vercel.com/new → import the repo → deploy (no settings needed).
3. Project → Settings → Domains → add `forkmundo.com` and `www.forkmundo.com` (redirect www → apex), then set the DNS records Vercel shows at your registrar.
4. When forkmundo.com is live: set `NEXT_PUBLIC_ALLOW_INDEXING=true` for Production and redeploy.
5. Google Search Console → add a Domain property for `forkmundo.com` → submit `https://forkmundo.com/sitemap.xml`.

Note: Vercel's Hobby plan is for non-commercial use. Move to Pro before adding ads or other income.
