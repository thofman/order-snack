# Order snack app

A small, fully client-side web app to order snacks (the interface is in Dutch: "Snack bestellijst").
It lists Dutch snacks, each with a counter:

- a **−** button decreases the count (never below 0)
- a **+** button increases the count
- counts are saved in `localStorage`, so they survive a page reload
- a 🔄 button (labelled "Reset aantal", i.e. reset count) clears the saved counts
- a button switches between **dark mode** (default) and **light mode**; the choice is remembered

There is no backend and no framework; everything runs in the browser.

## Snacks

These are the currently added snacks:

- Frikandel
- Kroket
- Kaassoufflé
- Mexicano
- Kipcorn
- Kipnugget
- Hamburger

To add a snack, add an entry (a unique `id` and a display `name`) to the `SNACKS` list in
`src/main.ts`, then run `npm run build`.

## Languages

- **HTML** – `index.html` (in the root)
- **CSS** – `src/styles.css` (nesting, `light-dark()`, `color-mix()`, logical properties)
- **TypeScript** – `src/main.ts`, compiled to `src/main.js` (classic deferred script, so it also works from `file://`)

## Usage

The compiled `src/main.js` is committed, so no build or server is needed:
just open `index.html` in your browser.

To change the code, edit `src/main.ts` and rebuild:

```sh
npm install
npm run build   # compiles src/main.ts to src/main.js
npm run watch   # optional: rebuild on every change
npm run serve   # optional: serve the app at http://localhost:8080
npm run check   # fails if src/main.js is out of date with src/main.ts
```

### Note on scripts vs. modules

`src/main.js` is loaded as a classic `<script defer>` (not `type="module"`), because
browsers block ES modules on `file://` pages. For that reason `main.ts` has no `import`/`export`
and wraps its code in a function. If you want to split the code into multiple files with
`import`, switch back to `type="module"` and use `npm run serve` (or a bundler); also change
`"module"` in `tsconfig.json` (it is `None` now, so `tsc` rejects imports and exports).

## Vibe-coded

This application is vibe-coded: it was generated with an AI assistant from a natural-language
prompt, with only light human review.

- **AI model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) by Anthropic, via Claude Code
