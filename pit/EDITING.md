# Editing Pitaya's frontend

The visual layout has been moved into editable **HTML template files**. These are the live source that the app renders — not screenshots or obsolete copies. Existing React components and state, server functions, TanStack routing, Lovable Cloud authentication, translations, illustrations, and Tailwind styling are retained.

## Start here

| What to edit | File |
|---|---|
| Welcome / homepage | `src/templates/routes/index.html` |
| Community resources | `src/templates/routes/recursos.html` |
| Login and registration | `src/templates/components/auth-form.html` |
| Marlene demo (all screens) | `src/templates/components/demo-experience.html` |
| Logged-in navigation / app shell | `src/templates/components/app-shell.html` |
| Logged-in home | `src/templates/components/dashboard-page.html` |
| Questionnaire, diagnostic, lessons | `src/templates/components/questionnaire-page.html`, `diagnostic-page.html`, `lesson-page.html` |
| Jobs | `src/templates/components/jobs-page.html` and `job-details-page.html` |
| Garden / passport | `src/templates/components/garden-page.html` and `passport-page.html` |
| Colors, fonts, reusable styles | `src/styles.css` |
| Interactive logic | Corresponding `src/components/*.js` file |
| Page routing, auth guards, loading | `src/routes/*.tsx` and `src/routes/_authenticated/*.tsx` |
| Educational content and demo data | `src/lib/kare-content.ts` |

## Editing content

For ordinary HTML elements, modify the text, HTML, or Tailwind class exactly where it appears in the template. Classes and the original stylesheet determine the look. There is no need to edit the controller when only changing a class or moving an existing element.

Text translated in both languages uses this special tag:

```html
<h1 class="text-4xl text-primary">
  <pitaya-text data-en="Hello">Olá</pitaya-text>
</h1>
```

Edit the Portuguese text between the tags and English text inside `data-en`. The tag disappears when rendered — it does not add an element or change styling. For translated HTML attributes, edit the ordinary Portuguese value and the matching `data-pitaya-en-...` attribute.

## Dynamic elements

The templates contain a few additional tags that connect the HTML to the JavaScript controller. They don't produce extra elements in the browser.

- `<template id="...">`: names a layout or repeated/conditional view. Keep IDs unique in each file and matching the associated controller.
- `<pitaya-slot name="..."></pitaya-slot>`: inserts live content, data, a list, or a conditional region. Its name matches a property in the controller's `renderHtml(...)` call.
- `data-pitaya-component`: renders an existing React component (e.g. a Lucide icon or router link). Edit its classes in the template. Existing router links use `to` instead of `href`.
- `data-pitaya-bind="onClick:onClick"`: binds an element attribute or event to a controller value. The part after the colon is the JavaScript binding name.
- `data-pitaya-true`: preserves actual boolean props.
- `<pitaya-literal> </pitaya-literal>`: preserves significant spaces next to inline content.
- `<pitaya-fragment>`: groups children without adding a visible wrapper.
- Dynamic state, translations tied to data, validation, and AI actions remain in JavaScript / server code. For example, when you edit a button's `onClick` action, edit the corresponding controller.

Use one root element per template, close every element (void elements like `<img />` are self-closing), and preserve the existing data-binding names. HTML is parsed on both the server and browser. Keep styling in CSS or class names rather than raw inline style strings.

## Run locally

This is still a functional TanStack Start / React application — do not double-click an individual HTML template expecting a complete app. Start the original development server:

```bash
bun install
bun run dev
```

Or use Node:

```bash
npm install
npm run dev
```

Restore the project-specific `.env` from your existing local copy or configure the Lovable Cloud variables documented in `.env.example`. Do not commit secret credentials or upload your private `.env`. The original archive's Git history and local environment file are not included in this converted copy; you can copy the project contents into your cloned repository.

## Verification

- The production build and TypeScript check succeed.
- All 61 tests pass (58 existing tests and 3 new HTML-template tests).
- The original compiled Tailwind stylesheet is byte-for-byte identical after conversion.
- The public landing, community resources, login, registration, demo entry and password reset pages have identical normalized server-rendered DOMs (ignoring the dev-only source-location attributes and attribute order).
- Browser screenshot comparisons of six desktop screens (home, resources, login, demo entry, demo questionnaire and diagnostic instructions) were pixel-identical. The mobile home screenshots matched in layout and had only tiny rendering differences (maximum difference of 2 RGB levels).
- External fonts and Lovable-hosted illustration bytes were unavailable in the local comparison; their original asset references are unchanged. Real backend authentication, live AI and data operations were not tested with real credentials.
- The server and database schema, generated files, reviewed lesson content and account authorization logic were not rewritten. Live login, AI calls, and database operations still require the configured Lovable backend.
