# Vite talk addon

Shared components, layouts, styles, and build plugins for the Vite talk family.

Decks register `@soubiran/slidev-addon-vite` in their Slidev addons and re-export
`@soubiran/slidev-addon-vite/vite.ts` from their Vite config. Use explicit package
imports when composing a deck-specific component; no per-deck theme alias is needed.

The demo fixtures (`.vite`, `.vite-transformed`, and `.vite-build`), download datasets
(`.npm`), and AI text (`.content`) remain in each deck. Build plugins resolve these
against the active Vite root so archived examples and data are not silently replaced.
The `.vite` directories contain authored demo projects, not Vite caches.

Inspector inputs are options objects: `network: { requests, ... }` and
`console: { entries }`. Hook pills use `{ name, args? }[]`. The shared theme owns
the generic Inspector frame and tabs; this addon owns the browser-specific UI.

Run `pnpm --filter @soubiran/slidev-addon-vite test` for the addon tests.
