# Portfolio Studio

Design a personal portfolio website in your browser, watch it change as you type, and export clean files you can host anywhere. There is no account and no server.

![The start page, with a live example site](docs/home.webp)

![The editor, with a live preview](docs/editor.webp)

## Features

**Making a portfolio**

- Six templates with their own structure: Index, Folio, Aside, Tiles, Poster and Note
- Live preview at desktop, tablet and phone widths. Click a section in the preview to edit it
- Light, dark or device-matched appearance, any accent colour, five backgrounds, nine fonts, and controls for heading size, spacing, corners and motion
- Alternative layouts for projects, experience and skills
- Sections you can reorder, rename and hide, by mouse, touch or keyboard
- Undo and redo, automatic saving, and as many portfolios as you like
- Import from a backup or a [JSON Resume](https://jsonresume.org) file

**The site you get**

- Plain HTML, CSS and a small script, with fonts included. No framework, tracking or third-party requests
- Responsive, keyboard friendly, and respectful of reduced-motion settings
- Accent colours are adjusted wherever they would be too faint to read (WCAG AA)
- Page title, description, sharing tags, structured data and a favicon
- A contact form that really sends, once you add an endpoint such as [Formspree](https://formspree.io). Without one, visitors see your email address
- Export as a ZIP, a single HTML file, or a JSON backup

## Getting started

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Checks types and builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Runs the tests |
| `npm run check` | Lint, tests and build, as in CI |

## Using it

1. Choose **Create**, pick a template and add your name. Start blank or with example content.
2. Fill in the **Content** tab. Sections without content are left out of your site.
3. Adjust the look in the **Design** tab.
4. Add a page title and address in **Settings**.
5. Choose **Publish**. It lists anything missing, then downloads your site.

To put the site online, unzip it and drop the folder on [Netlify Drop](https://app.netlify.com/drop), or push it to a repository with GitHub Pages turned on.

Portfolios are stored in the browser that made them. Clearing site data deletes them, so download a backup of anything you want to keep.

## How it is built

React 19, TypeScript and Vite, with [fflate](https://github.com/101arrowz/fflate) for ZIP files and [Fontsource](https://fontsource.org) for fonts. Data lives in IndexedDB.

```
src/
  core/        Data model, field schema, validation, history, storage, colour
  render/      Portfolio in, website out. No React, no DOM
    templates/ One stylesheet per template
  export/      ZIP, single file and backup
  components/  Shared interface parts
  pages/       Start page, template picker, library and editor
  styles/      The studio's own styles
tests/
```

- **One renderer.** The preview, thumbnails and exports all come from `src/render`, so what you see is what you get.
- **One schema.** `src/core/schema.ts` describes every field. Forms, blank items and import validation follow from it.
- **Safe by default.** The `html` template tag escapes everything it is given, links must be `http` or `https`, and previews run in a sandboxed frame.

### Adding a template

1. Add its id to `TEMPLATE_IDS` in `src/core/model.ts`.
2. Add its default look and description in `src/core/presets.ts`.
3. Write `src/render/templates/<id>.css` and register it with its opening markup in `src/render/templates.ts`.
4. Add a small sketch to `SKETCH` in `src/pages/editor/DesignPanel.tsx`.

TypeScript points out any step you miss, and the tests cover the new template automatically.

## Deploying the studio

`dist/` works on any static host and from any sub-path. The included workflow publishes to GitHub Pages when the repository is public and **Settings → Pages → Source** is set to **GitHub Actions**.

## Licence

[MIT](LICENSE). Bundled fonts are under the SIL Open Font License 1.1.
