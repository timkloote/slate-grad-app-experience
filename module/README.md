# Slate module workspace

This is a working copy of the graduate admissions assets from the sibling
`slate-modules` checkout at `276c111`. The prototype at the project root continues
to load its own CSS and JavaScript. Changes here stay local until you upload them.

## Edit and check

- Add module rules in `scss/modules.scss` or load a dedicated partial from it.
  Shared styles live in `scss/slate.scss`. Accessibility overrides load last.
- Edit portal behavior in `js/grad-admissions.js`. It imports `js/applicant-id.js`
  from the same directory.
- The build uses Sass and the copied Slate part ID mappings to support original
  and cloned selectors. Review those mappings when Slate parts are cloned again.

Run from the project root with Node 20 or later. The build can reuse Sass from
the adjacent checkout. For a standalone copy run `npm --prefix module install` first.

```sh
npm --prefix module run build
npm --prefix module run check
```

The build replaces `css/grad-admissions.css`. Make style changes in SCSS.
The check verifies JavaScript syntax and compares the stylesheet with a fresh build.

## Review in Slate Sandbox

1. Paste the contents of `css/grad-admissions.css` into the CSS area or link the uploaded stylesheet once.
2. Upload both JavaScript files to the same directory. Load `grad-admissions.js` once with `defer`. Check existing template references to avoid duplicate loading.
3. Verify the external Northeastern libraries, fonts and applicant ID helper load.
   Use test records to check module visibility and behavior when switching applications.

Keep the build files, Sass, prototype scripts and simulator tools out of Slate.

## Application selector

Open [the local preview](application-selector/preview.html) or [the Slate setup notes](application-selector/README.md).
The build regenerates the preview from the Liquid template. Only the selector template and shared CSS and JS belong in Slate.
