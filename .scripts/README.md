# `.scripts`

Utility scripts used to maintain talk metadata, assets, and deployment helpers.

## Deployment

- `pnpm run build` runs the deck, redirect, metadata, and SEO pipeline into `dist`.
- After building, `pnpm run deploy` uses `cf deploy ./dist` to deploy the static directory without framework autodetection or rebuilding the Slidev decks. Add `--dry-run` to validate without uploading or changing traffic.
- Cloudflare Workers Builds uses `pnpm run build` as its build command and `pnpm run deploy` as its deploy command. Repository, branch filters, caching, and credentials remain managed in Workers Builds, not `cloudflare.config.ts`.
- `cloudflare.config.ts` owns the account, Worker name, custom domain, compatibility date, and runtime asset settings. The deploy command selects `dist` as the asset source; no Wrangler adapter or CLI patch is needed.

## Helpers

- `_types.ts` — Shared TypeScript types for talk packages, localized public metadata, and event/location models.
- `_validation.ts` — Validates talk package metadata, locale UUIDs, dates, and expected prose artifacts.
- `_utils.ts` — Shared utilities to discover talk `package.json` files and interactively select a deck.
- `_paths.ts` — Resolves deck folders and deployed prefixes, including `ai-for-everyone/<deck>`.
- `_recordings.ts` — Resolves localized recordings with a global fallback, audio filenames, and independent transcription jobs.
- `_redirects.ts` — Builds each deck's asset/recording redirects and explicit Slidev application rewrites.
- `_seo.ts` — Loads decks with Slidev's parser, resolves main-site reading URLs, and builds presentation metadata, JSON-LD, and no-JavaScript fallbacks.
- `_meta.ts` — Builds README metadata and localized public metadata from a talk's `src/package.json`.
- `_readme.ts` — Generates README content and statistics (global README + per-talk README helpers).

## Scripts

- `build-decks.ts` — Builds shared packages, then builds or restores each deck with bounded concurrency. Hashes source files, dependencies, configuration, build environment, and a single latest-articles snapshot consumed by every deck. AI for Everyone decks are invalidated together because they import sibling components. Reassembles `dist` from scratch to remove stale assets and deleted decks; metadata, redirects, and SEO still run afterward through `pnpm run build`.
  - Uses `node_modules/.cache/talks-build/v2` locally and the pnpm store on CI, unless `TALKS_BUILD_CACHE_DIR` overrides the location.
  - GitHub Actions restores/saves a dedicated deck cache, independently of pnpm's dependency cache. Unique run keys allow updates to immutable caches; unchanged runs skip saving. Source hashes validate restored outputs even across branches. GitHub's cache scoping isolates pull-request caches from the default branch.
  - Keeps one output per deck, uses copy-on-write copies where supported, and defaults to half the available CPUs (at least one worker, at most four). Set `TALKS_BUILD_CONCURRENCY` to a positive integer to override.
  - If articles cannot be fetched, builds with an empty snapshot without reading or writing deck cache entries for that run.

- `select-deck.ts` — Prompts for a talk folder, then runs `pnpm run <args...>` in that deck's `src` folder.
  - Special case: with `dev`, opens the selected `slides.md` in VS Code before starting.

- `ready-deck.ts` — Interactive “prepare for publish” flow for one deck:
  1. removes local `.env` in `src`
  2. generates light + dark thumbnails
  3. optimizes thumbnails
  4. exports the deck and optimizes its PDF
  5. prints the `rclone` copy command

- `generate-meta.ts` — Validates every talk package, then generates:
  - each built talk's `dist/<prefix>/meta.en.json` and `meta.fr.json`
    from the localized records in `src/package.json`
  - `dist/meta.json` with the existing README metadata array and computed statistics
  - `dist/statistics.json`, containing the same computed statistics
  - `dist/talks.en.json` and `dist/talks.fr.json`, each containing the corresponding
    localized standalone talk metadata entries
  - `dist/resources.en.json` and `dist/resources.fr.json`, containing article resources without UUIDs

- `generate-notes.ts` — Run `pnpm run generate:notes` to choose a deck with the shared `selectDeck()` prompt (including AI for Everyone), then extract all its speaker notes using the Slidev parser into the git-ignored root `notes.md`. Groups notes by original slide number, skips slides without notes, and overwrites the output on each run. Cancelling the selection leaves any existing output untouched.

- `generate-readme.ts` — Regenerates the repository root `README.md` from discovered talk metadata. AI for Everyone decks are temporarily excluded from all lists and statistics in this README.

- `generate-talk-readme.ts` — Regenerates each talk folder's `README.md` from metadata, including `ai-for-everyone/<deck>/README.md`. This does not add these decks to the root README.

- `generate-redirects.ts` — Builds `dist/_redirects` for talk routes (`pdf`, `src`, and optional `recording/audio/transcript/article`), valid numbered slides and aliases, and enabled Slidev utility views. Appends root `_redirects` entries and fails before exceeding Cloudflare's static/dynamic redirect limits.

- `generate-seo.ts` — Runs after all decks and metadata have been built. Run `npm run generate:seo` from the repository root to regenerate:
  - initial-HTML titles, descriptions, canonical URLs, Open Graph/Twitter previews, and `PresentationDigitalDocument` JSON-LD for every deck
  - a no-JavaScript description linking to the reading page on `beta.soubiran.dev` for now (implemented in the sibling `../beta.soubiran.dev` repository), without duplicating its summaries or transcripts
  - `dist/sitemap.xml`, with one self-canonical URL per presentation and modification dates from Git history when available
  - `dist/robots.txt`, `dist/_headers`, and a real site-wide `404.html`
  - `noindex` metadata for visualization pages

  Removes Slidev's per-deck 404 pages and catch-all redirects so unknown content paths do not load a presentation. Utility views and raw JSON/Markdown artifacts receive `X-Robots-Tag: noindex, follow` through the root `_headers` file. These URLs are not blocked in `robots.txt`, allowing crawlers to read the directive. Numbered slides share the deck entry's canonical; only actual localized reading pages on the main website advertise `hreflang` alternates.

  New slides are English, but historical decks that actually contain French retain `fr`. Declare the actual slide language in both top-level `lang` (initial HTML) and `htmlAttrs.lang` (Slidev client), independently of the recording's `sourceLanguage`. SEO metadata and the reading-page link use that locale. Keep the deck's `title`, `info`, and event-specific `titleTemplate` consistent with the matching package metadata. A missing thumbnail fails the SEO build rather than publishing broken social images.

- `generate-thumbnails.ts` — Loops through all talks and runs each deck's thumbnail generation/copy commands (light + dark), with an extra two-second wait before each capture to allow CSS and fonts to settle.

- `optimize-thumbnails.ts` — Runs `optipng` on generated thumbnails and prints per-file + total size savings.

- `optimize-pdfs.ts` / `optimize-pdf.py` — Runs automatically after every Slidev PDF export, including individual deck exports and `ready`. Recompresses supported raster images at JPEG quality 85, caps them at 2000 pixels per edge, resizes transparency masks together, and deduplicates identical image streams. Leaves page content, fonts, vector art, links, and unsupported image encodings untouched. Uses `uv` with pinned Python dependencies (`pikepdf` and Pillow); Python 3.12 is selected automatically. Uses temporary output and compares extracted text, link destinations, page count, and geometry with Poppler before replacing the original, and only when smaller. Errors fail the export without replacing the original. Avoids Ghostscript because it can corrupt Chromium font Unicode mappings. Run `npm run optimize:pdfs` for all existing talk PDFs, or `npm run optimize:pdfs -- <pdf-or-talk-folder> [...]` for specific files/folders. This is lossy image optimization: keep originals for print-quality images and avoid repeatedly optimizing the same file.

- `check-assets.ts` — Run `npm run check:assets` after uploading to verify that every PDF and global/localized MP3 referenced by talk metadata exists and is nonempty in `perso:talks-soubiran-dev`. An optional first argument overrides the bucket. Exits nonzero on missing assets.

- `sort-slides-frontmatter.ts` — Reorders Slidev slide frontmatter keys:
  - leaves the top-level `slides.md` frontmatter block untouched
  - sorts each slide frontmatter block with this priority: `name`, `group`, `ready`, `timing`, `choices`, `layout`, `img`, `click`/`clicks`, `transition`
  - sorts any remaining keys alphabetically after those
  - accepts a talk folder, a `src` folder, or a direct `slides.md` path

- `download-recordings.ts` — Processes global and localized recordings:
  - downloads audio (`yt-dlp`)
  - normalizes/compresses with `ffmpeg`
  - transcribes a global recording once in `sourceLanguage`, unless that locale has its own recording
  - transcribes every `locales.<locale>.recording` independently in that locale's language
  - writes `src/public/transcript.<locale>.md` only after every chunk for that recording succeeds
  - uses `<date>-<name>.<locale>.mp3` for localized recordings, keeping the old `<date>-<name>.mp3` for a global recording
  - preserves each existing transcript unless run with `--force`

- `extract-gallery.ts` — Extracts candidate frames and final optimized WebP gallery images from a talk's recording:
  - `pnpm run extract:gallery <talk-folder> [--locale en|fr] [--count 30]` downloads the recording to a temp cache, extracts candidate frames, and builds a labeled contact sheet
  - `pnpm run extract:gallery <talk-folder> [--locale en|fr] --timestamps <t1,t2,...>` saves selected frames as WebP images under `src/public/gallery/` (or `src/public/gallery/<locale>/` for localized recordings) and prints a `package.json` `gallery` snippet
  - `pnpm run extract:gallery <talk-folder> [--locale en|fr] --clean` removes the cached video and candidates

- `redeploy-worker.ts` — Uses Cloudflare API to re-trigger the currently active worker build/deployment.

## Publish PDF and audio assets

From the repository root:

```sh
rclone copy . perso:talks-soubiran-dev --filter-from ./copy-assets.txt --dry-run
rclone copy . perso:talks-soubiran-dev --filter-from ./copy-assets.txt
npm run check:assets
rclone check . perso:talks-soubiran-dev --filter-from ./copy-assets.txt --one-way --download
```

The metadata check covers older assets that exist only in the bucket, while `rclone check` verifies uploaded local files byte-for-byte. The filter excludes dependencies, build output, transcription intermediates, and temporary optimization outputs. `copy` preserves remote-only assets; do not use `sync` here.

## Editorial prompts

These prompts handle one-time prose work that the scripts deliberately do not perform. They preserve existing prose unless regeneration is explicitly requested.

- `.github/prompts/clean-transcript.prompt.md` — Cleans the source-language transcript without adding frontmatter, headings, or timestamps.
- `.github/prompts/translate-transcript.prompt.md` — Creates the missing transcript in the other locale from the finalized source transcript.
- `.github/prompts/generate-summaries.prompt.md` — Creates missing English and French summaries from `slides.md`, using the finalized source transcript when one exists.

Every talk publishes `summary.en.md` and `summary.fr.md`. A global recording requires both transcripts, with the other language translated from the original. A localized recording requires a transcript in its own locale. When both locales have recordings, transcribe and clean both independently; do not translate one over the other.

## Localized recordings

Keep `sourceLanguage` as the reference language, `en` for AI for Everyone. Add each video URL under `locales.en.recording` or `locales.fr.recording` when it is available. Omit missing URLs rather than using empty strings or placeholders.

For each locale, `locales.<locale>.recording` takes priority over the global `recording`. Global-only talks retain their existing routes. Localized videos use `/<prefix>/recording/en` and `/<prefix>/recording/fr`, with matching `audio/en` and `audio/fr` routes. The unqualified routes fall back to the reference-language recording when there is no global recording. Localized public metadata selects the correct video, YouTube embed, audio, and transcript artifact for its locale.

AI for Everyone decks use `ai-for-everyone/<deck>` as their prefix, without appending the deck name again. Their dates are validated as calendar dates, but need not match the folder name. `event.location` is optional for content without a physical venue; such entries are omitted from city statistics.

## Gallery images

Any talk (with or without a recording) can declare an optional `gallery` array in `src/package.json` pointing to image files inside `src/public/` (typically `gallery/01.webp` … `05.webp`):

- Top-level `gallery` items use `{ file, alt: { en, fr }, caption?: { en, fr }, timestamp? }`.
- Locale-specific overrides under `locales.<locale>.gallery` use `{ file, alt, caption?, timestamp? }` and take priority over top-level `gallery` for that locale.
- `timestamp` is an optional non-negative integer in seconds used to link to that moment in the YouTube recording.
- `validateTalkArtifacts` verifies that every referenced `file` exists in `src/public/`, and `generate-meta.ts` resolves each `file` to its public `https://talks.soubiran.dev/<prefix>/<file>` URL in `talks.<locale>.json` and `<prefix>/meta.<locale>.json`.

## Article resources

Set `"publication": "article-resource"` in the deck's `src/package.json` when its canonical content is an article on soubiran.dev. Omit `locales.en.id` and `locales.fr.id`: validation rejects UUIDs for article resources. Standalone talks (the default, or explicit `"standalone"`) still require globally unique locale UUIDs.

Resources keep their slug, localized metadata, summaries, transcripts, and asset links. They are published in `resources.<locale>.json` and `<slug>/meta.<locale>.json`, not in `talks.<locale>.json`, legacy `meta.json`, or talk statistics. No resource transcript link or redirect points at a nonexistent standalone `/talks/` page.

The article owns its `contentId` and lives at the corresponding `ai-for-everyone/<slug>` path on the website. The dedicated article route joins resources by URL-derived slug and article locale; no resource reference is needed in frontmatter. Only the article enters `pages.en.json` or `pages.fr.json`. No UUID needs to be synchronized between repositories.

Deploy these resource catalogs before deploying a website version that consumes them.

## Environment variables

- `TALKS_BUILD_CACHE_DIR` — optional deck-build cache directory (relative to the repository root or absolute).
- `TALKS_BUILD_CONCURRENCY` — optional positive integer controlling concurrent deck builds.
- `OPENAI_API_KEY` — required by `download-recordings.ts`.
- `CF_API_TOKEN` — required by `redeploy-worker.ts`.

## External CLI dependencies

Some scripts call external tools directly; ensure these are installed when needed:

- `yt-dlp`
- `ffmpeg` / `ffprobe`
- `cwebp`
- `optipng`
- `uv` (runs the PDF optimizer with pinned Python dependencies)
- `pdfinfo` and `pdftotext` (Poppler, for PDF validation)
- `rclone` (for the final manual upload command)
