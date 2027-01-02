# Forkmundo

Everyday recipes from around the world, in English, Spanish, French and German.
Separate project from Tuggi: no shared code, content, images, analytics or links.

## Stack

- Next.js 15 (App Router), statically generated pages
- Recipes as JSON files in `content/recipes/` (one file per recipe, all four languages inside)
- House recipes as JSON files; cooks' recipes in Supabase (Postgres + auth), merged into the same pages
- No cookies: saved recipes and the login session live in the browser's local storage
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
Recipe pages carry schema.org `Recipe` and `BreadcrumbList` JSON-LD, with stars once three visitors have voted.

## Explore page

`/en/explore` (`/es/explorar`, `/fr/explorer`, `/de/entdecken`) is the way into the whole collection; the home page keeps what is new, search and
the blog. Everything is worked out from the recipes (`lib/explore.ts`), so a new recipe turns up in the right places by itself:

- **Top 10 lists**: fastest, most protein, fewest calories and so on, from the recipe's own times, nutrition and ingredients. A list needs ten recipes to show.
- **Around the world**: countries and regions, read from the English `cuisine` text (`lib/countries.ts`; add a row there for a new country).
  Countries with fewer than 3 recipes are `noindex`.
- **Collections**: Christmas (first in the row from 15 November to 6 January), 30 minutes, street food, curries, … matched on the English title and keywords, or on `diets`.
- **Popular this week / Most saved**: need `supabase/migrations/0007_recipe_activity.sql`. The site counts recipes being opened (1 point), cooked (3)
  and saved (5) through `POST /api/activity`, once per visitor and day. Until ten recipes have been counted, the lists stay hidden.

Texts and page addresses are in `lib/i18n-explore.ts`. Changing a slug breaks existing links to that page.

## Deciding what to cook

Four pages that work on all recipes and need no account. Each has one fixed, indexable address per language (`sections` in `lib/i18n.ts`);
what a visitor picks is kept in their own browser, and links they send carry the dishes after `#`, which no server sees.

- **What can I cook?** (`/en/what-can-i-cook`): tick what is in the fridge and the countries whose dishes fit light up on a map. At most
  three things may be missing, and never the meat, fish or other main thing. Everything in the ingredient register can be ticked, also
  what no dish needs yet: `lib/kitchen/foods.ts` is on the shelves from the start, and `lib/kitchen/places.ts` says where the rest goes
  and as which drawing. Two magnets on the fridge door fill it faster:
  - **Microphone**: `lib/listen.ts` uses the browser's own speech recognition, and `lib/kitchen/words.ts` finds the foods in what was
    said or typed. What people call things in each language is in `lib/kitchen/words/`. Where a browser cannot listen, the note opens the
    keyboard, which has a microphone of its own on phones.
  - **Camera**: `POST /api/fridge-photo` sends the photo to the AI (`lib/fridge-ai.ts`, needs `ANTHROPIC_API_KEY`) and streams back each
    food with its place in the photo. Nothing is saved. The limits are in `lib/fridge-photo.ts`: 10 photos a day for a visitor, 40 for
    a member and 200 for everybody together. Without `SUPABASE_SERVICE_ROLE_KEY` they are only counted in memory.
- **Weekly meal plan** (`/en/weekly-meal-plan`): five dinners from five countries, chosen so that they share ingredients, and one shopping list.
- **Dinner match** (`/en/dinner-match`): two people swipe on the same twelve dishes, each in their own language. What both want is dinner.
- **Dinner party menus** (`/en/dinner-party-menus`): three courses from one city with one timeline. They are written by hand in
  `lib/evenings.ts`, and `npm run validate` checks that nobody has to do two things at once.

The first three read every ingredient line with `lib/kitchen/register.ts`, which knows what each English ingredient name is. A new recipe is
sorted by itself; an ingredient it has never seen keeps the recipe's own words until a rule is added there. The browser gets the
result from `GET /api/kitchen/<locale>`. The drawings in `assets/` are made by `scripts/draw-*.mjs`, and link previews by `lib/share-cards.tsx`.

## Learn to cook

`/en/learn-to-cook` (`/es/aprender-a-cocinar`, `/fr/apprendre-a-cuisiner`, `/de/kochen-lernen`) is a path of chapters with dishes that each train one
thing. A plate opens a short lesson: what the dish teaches, one question, the recipe, and how it turned out. The last dish of a chapter is its
test, and cooking it finishes the chapter. Nothing is locked.

- Chapters, dishes (by recipe id) and addresses are in `lib/path/index.ts`, the texts in `lib/path/<language>.ts`. A recipe that is gone is left out.
- Each chapter has a guide with an address of its own, such as `/en/learn-to-cook/how-to-poach-an-egg`. It answers what people search for; the
  lessons have no addresses. Recipes on the path, and pasta dishes, link to the guide that helps with them (`pathLinks`).
- Progress is kept in the visitor's browser (`lib/path/progress.ts`, key `fm:path`). Never change a lesson's key.
- Each cooked dish is counted without the visitor as the event `path_cooked` in Vercel Web Analytics.

## From real kitchens (every visitor)

On a recipe page a visitor can show what they have cooked: a photo, stars, how long it really took (cook mode measures it) and a tip. It
needs `supabase/migrations/0009_cooked.sql` and `SUPABASE_SERVICE_ROLE_KEY`; without them the recipe pages look as if it was not there.

- Nothing shows before an editor has approved it in the studio ("From real kitchens", under the recipes that wait).
- The average and the real time need three entries. They and the tips are also in the recipe's JSON-LD, and only real, approved votes count.
- Photos are made small and square in the browser, and the server removes everything in the file that is not the picture (`lib/jpeg.ts`).
- A random key in the visitor's browser lets them change or take back their own. The database has only a one-way code of it, and taking it
  back deletes the photo and the copies Vercel has made of it.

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
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (Settings → API). Turns on accounts, profiles and the studio |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key (Settings → API). Safe in the browser; row level security protects the data |
| `ANTHROPIC_API_KEY` | Server only, never `NEXT_PUBLIC_`. Turns on "Edit with AI" and "Translate with AI" in the studio, "Change with AI" on recipe pages and AI drink pairings |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only, never `NEXT_PUBLIC_`. Supabase service role key (Settings → API). Lets the server save AI drink pairings so later visitors get them at once, and what visitors have cooked ("From real kitchens") |
| `AI_QUOTA_SALT` | Optional secret mixed into the daily hash of a visitor's network address for the AI limits. Any random string |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for canonical/hreflang/sitemap. Default `https://forkmundo.com` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Set to `true` only on the production domain. Without it every page is `noindex` and robots.txt blocks crawlers |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Set to `forkmundo.com` to load cookie-free Plausible analytics |

## Accounts, profiles and the studio

`/en/studio` (also `/es/studio`, …) is where cooks sign up, set up their public profile and write recipes.

- **Profiles**: username, display name and bio. Public page: `/en/cooks/<username>` (`/es/cocineros/…`, `/fr/cuisiniers/…`, `/de/koeche/…`).
- **Recipes**: written in English in a form, saved as drafts, and published once the English version is complete. Spanish, French and German are optional; a recipe appears in a language (with hreflang and sitemap entries) only when that translation is complete.
  Published recipes appear at the normal recipe URLs within ~15 minutes (or at once, via `/api/revalidate`).
- **AI (editors only)**: "Edit with AI" applies a free-text instruction to the English recipe or writes a new one from a brief;
  "Translate with AI" writes the Spanish, French and German versions. Uses Claude (`claude-opus-5-5`) via `ANTHROPIC_API_KEY`.
  If the model declines a request, the API retries it on a fallback model (`fallbacks: "default"`).
- **Roles**: every new account is a `member`. Members' approved recipes show on their profile only and are `noindex`.
  `editor` recipes are listed on the site, in the sitemap and indexed, and editors can use the AI tools.
  Only the site owner can change a role (in Supabase, see below).
- **Approval**: a member cannot publish. "Send for approval" puts the recipe in the queue (`pending`), and editors see it under
  "Waiting for your approval" at the top of the studio, where they approve it or send it back with a note. Changing a published
  recipe takes it off the site until the new version is approved. Editors publish directly. The rule is a trigger in the database
  (`supabase/migrations/0008_recipe_review.sql`), so it cannot be bypassed from the browser.

### Business pages

A food business turns its profile into a business page in the studio ("Make a business page"). `/en/for-businesses` (`/es/para-empresas`,
`/fr/pour-les-entreprises`, `/de/fuer-unternehmen`) presents it, with an example. Needs `supabase/migrations/0010_businesses.sql`.

- The page has a name, a text, one button and up to twelve products, all leading to the business's own website. Nothing is sold here.
- An editor approves every page, and every change to it, in the studio. The approved version (`live`) stays up while a new one waits.
  Only the database function `review_business()` can write `live`, so this cannot be bypassed from the browser.
- `readBusiness()` in `lib/business.ts` is the only way in: the approval and the public page read through it, so they show the same.
- On the business's own recipes its products show below the steps, marked as advertising, those in the ingredient list first.
- Links are `sponsored nofollow`. An approved page is indexed once it has a product or a recipe.

### Following

"Follow" on a profile needs no account. The list is kept in the browser (`fm:following`) and shows on the saved page with the number of
new recipes since the last visit.

### Blog

Editors write blog posts in the studio (`/en/studio` → "Blog posts" → "New post"). English is enough to publish;
Spanish, French and German show once complete ("Translate with AI" writes them).

- URLs: `/en/blog`, `/en/blog/<slug>` (same `blog` segment in every language). A language's blog list is `noindex` until it has a post.
- The text is a small Markdown subset: `## Heading`, `### Smaller heading`, `- list`, `1. list`, `> quote`, `**bold**`, `*italic*`,
  `[text](/en/recipes/…)`, `![caption](https://…)` on its own line, and `{{recipe:<recipe id>}}` on its own line for a recipe card
  (shown in the reader's language, left out where the recipe has no translation). Raw HTML is never rendered.
- Posts carry `BlogPosting` and `BreadcrumbList` JSON-LD, hreflang for their languages, and are in the sitemap.
- Database: run `supabase/migrations/0004_blog_posts.sql` once. Only editors can create posts (row level security).

### Set up Supabase (once)

1. supabase.com → New project (region: Frankfurt / eu-central-1).
2. SQL Editor → paste `supabase/migrations/0001_profiles_and_recipes.sql` → Run. Then do the same with `0002_recipe_images.sql` (public bucket for recipe photos), `0003_profile_media_links.sql` (profile picture, banner and links), `0004_blog_posts.sql` (blog posts) `0005_ai_quota.sql` (daily AI limits for visitors), `0006_drink_pairings.sql` (saved drink pairings) `0007_recipe_activity.sql` (counts for the popular lists), `0008_recipe_review.sql` (approval of members' recipes), `0009_cooked.sql` (photos and stars from people who have cooked a recipe) and `0010_businesses.sql` (business pages).
3. Authentication → URL Configuration: Site URL `https://forkmundo.com` (or the Vercel URL while testing), and add
   `https://forkmundo.vercel.app/**` and `http://localhost:3000/**` to Redirect URLs.
4. Settings → API: copy the Project URL and the anon public key into Vercel as `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then redeploy.
5. Sign up at `/en/studio`, confirm the email, pick a username. Then make yourself an editor in the SQL Editor:

   ```sql
   update public.profiles set role = 'editor'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

Supabase's built-in email sender only sends a few emails per hour. Before opening sign-ups to the public, add an SMTP
provider (e.g. Resend) under Authentication → Emails → SMTP settings.

## AI on recipe pages (every visitor)

- **Change with AI** ("Cambiar con IA", "Modifier avec l'IA", "Mit KI anpassen"): a visitor picks quick changes (vegetarian, vegan,
  gluten-free, dairy-free, spicier, milder, for kids, lighter, more protein, quicker, fewer dishes), marks ingredients to swap or leave
  out and/or writes a wish. `POST /api/recipe-ai` loads the recipe on the server and asks Claude (`claude-opus-5-5`, effort `medium`)
  for a full new version in the page's language. The result is saved **only in the visitor's browser** (local storage, per recipe and
  language) and shown in place of the original, with changed ingredients and steps marked, an "Original / Your version" switch,
  "Change again" and "Delete my version". The original page, its JSON-LD and SEO never change.
- **What to drink with it**: four drinks per recipe, at least two without alcohol, with an "All / Alcohol-free" switch.
  House recipes use the hand-written `drinks` in their JSON (see below). Other recipes get AI pairings from
  `GET /api/drinks?id&locale&v` (effort `low`) the first time a visitor presses "Suggest drinks to go with it"; nothing is fetched before that. That pairing is saved in Supabase
  (`drink_pairings`, from `supabase/migrations/0006_drink_pairings.sql`, written only with `SUPABASE_SERVICE_ROLE_KEY`) per recipe,
  language and recipe version, and every later visitor gets it straight in the page, with no waiting and no new AI call. A changed
  recipe gets a new pairing. Without the migration or the key, pairings are kept in Vercel's Data Cache and the CDN only.
- **Limits**: recipe changes per day: 3 per network address when not logged in, 5 per account when logged in (editors unlimited), and 4 per minute; drink pairings 30 per minute per visitor and 600 new per day per
  server instance. A visitor is a daily salted SHA-256 of the network address, never the address itself. Counting uses the
  `ai_quota_take` function from `supabase/migrations/0005_ai_quota.sql` (rows older than 2 days are removed); until that migration
  is run, counting falls back to memory per server instance. Also set a monthly spend limit in the Anthropic Console.
- Without `ANTHROPIC_API_KEY` the AI button is hidden and house recipes still show their hand-written drinks.

## Shops near you

- `/en/shops-near-me` (noindex, linked from the shopping list and the footer). The browser gets the position, loads the square degrees around
  it from `public/stores/c/` and measures the distances itself, so the position never reaches the server. Towns and postcodes come from
  `public/stores/p/`. Logic in `lib/stores.ts`.
- `content/store-chains.json` holds the chains per country: how to recognise them, the page with their offers, and whether they are a
  discount store. Offers pages change now and then: change the address there, nothing needs to be rebuilt.
- The shops come from Overture Maps (open data, new release every month). To refresh them: `pip install pyarrow`, then
  `python3 scripts/stores/fetch.py /tmp/places <release>` and `python3 scripts/stores/build.py /tmp/places`. Once or twice a year is enough.
- There are no prices. Chains' prices may only be shown with an agreement or a paid source.

## Adding a house recipe

1. Copy an existing file in `content/recipes/` and rename it to `<id>.json` (the `id` field must match).
2. Fill all four languages under `locales`. Write each text natively, not word for word.
3. Ingredients: `qty` + `unit` (`g`, `kg`, `ml`, `l`, `tsp`, `tbsp`, `pc`, `clove`, `pinch`, `can`, `bunch`, `slice`, or `null`) and a name per language. Use metric; US units are computed for English.
4. In steps, write oven temperatures as `{{t:200}}` (°C) and pan sizes as `{{cm:23}}` or `{{cm:23x13}}`.
5. Keep `description` under ~155 characters (meta description).
6. Optional `image`: a path under `public/` (e.g. `/images/recipes/<id>.webp`, 1600×1200). Until then the recipe is left out of every list (home, explore, all recipes, search, related) and only its own page works, with a drawn placeholder.
7. Optional `drinks` per language: `{ "intro": "…", "drinks": [{ "kind", "alcoholFree", "name", "style", "why" }] }`, 4 drinks with at
   least 2 alcohol-free (breakfast and bakes mostly alcohol-free). `kind` is one of `redWine`, `whiteWine`, `roseWine`, `sparkling`, `beer`,
   `cider`, `cocktail`, `spirit`, `soft`, `tea`, `coffee` and must be the same in every language. Generic drinks only (grape, style, region),
   never brands or prices. `style` must not repeat the kind, which is shown as a label. Without it, the AI writes the pairing.
8. Run `npm run validate`.

## Deploy (Vercel)

1. Push this folder to a new private GitHub repo.
2. vercel.com/new → import the repo → deploy (no settings needed).
3. Project → Settings → Domains → add `forkmundo.com` and `www.forkmundo.com` (redirect www → apex), then set the DNS records Vercel shows at your registrar.
4. When forkmundo.com is live: set `NEXT_PUBLIC_ALLOW_INDEXING=true` for Production and redeploy.
5. Google Search Console → add a Domain property for `forkmundo.com` → submit `https://forkmundo.com/sitemap.xml`.

Note: Vercel's Hobby plan is for non-commercial use. Move to Pro before adding ads or other income.
