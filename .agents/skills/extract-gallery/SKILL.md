---
name: extract-gallery
description: "Use when a user asks to extract or curate gallery images from a talk recording and add them to src/public/gallery and src/package.json."
user-invocable: true
---

# Extract gallery images

Select 4–5 sharp, varied frames from a talk recording showing the speaker and interesting, readable slides, save them as optimized WebP images in `src/public/gallery/`, and record localized `alt`, `caption`, and `timestamp` metadata in `src/package.json`.

## Preflight

- Work on one selected talk at a time. Read its `src/package.json`, `src/slides.md`, and `src/public/summary.en.md` / `src/public/summary.fr.md` when available so captions accurately reflect the talk content.
- Verify the talk has a recording (`recording` or `locales.<locale>.recording`). If no recording exists, stop unless the user provided stage photos to add manually.
- Check if `src/package.json` already has a `gallery` (or `locales.<locale>.gallery`). Do not overwrite an existing gallery unless the user explicitly asks to regenerate it.
- Ensure `yt-dlp` and `ffmpeg` are available.

## Workflow

1. **Generate candidates**:
   Run from the repository root:
   ```bash
   pnpm run extract:gallery <talk-folder>
   ```
   (Pass `--locale en` or `--locale fr` when curating a locale-specific recording.)

2. **Inspect the contact sheet and candidates**:
   - Read the generated `contact-sheet.jpg` (path printed by the script).
   - Pick 6–8 promising candidate frames that:
     - Show the speaker clearly alongside readable, interesting slides (diagrams, code, key visuals, demos — not just plain title/section dividers).
     - Are well distributed across the talk's progression.
     - Avoid motion blur, mid-blink/awkward expressions, dark transitions, or near-duplicate layouts.
   - Read the individual high-res candidate JPEGs (`cand-XX-YYYs.jpg`) for your shortlist to confirm sharpness and legibility.
   - If a great moment is slightly off (e.g., mid-transition or mid-blink), adjust the timestamp by a few seconds when exporting.

3. **Export final WebP frames**:
   Select the best **4–5 timestamps** (in chronological order) and run:
   ```bash
   pnpm run extract:gallery <talk-folder> --timestamps <t1,t2,t3,t4,t5>
   ```
   This writes optimized WebP files to `src/public/gallery/01.webp` … `05.webp` (or `src/public/gallery/<locale>/01.webp` for localized recordings).
   Read the exported WebP files to double-check framing and quality.

4. **Update `src/package.json`**:
   - Add the `gallery` array to `src/package.json` (or `locales.<locale>.gallery` when curating a localized recording):
     - `file`: relative path inside `src/public` (e.g. `"gallery/01.webp"`).
     - `timestamp`: integer seconds matching the exported frame.
     - `alt`: concise, descriptive accessibility text describing what is visible in the frame (speaker + slide content) in natural English and French.
     - `caption`: short, editorial caption adding context about the moment or concept shown, in natural English and French. Do not copy-paste `alt` verbatim as `caption`.

5. **Validate & clean up**:
   - Run `pnpm run generate:meta` to verify schema and artifact validation pass.
   - Optionally run `pnpm run extract:gallery <talk-folder> --clean` to remove the temporary video cache once done.
