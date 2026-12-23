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

Run from the project root with Node 20 or later. Run the first command once per checkout or after lockfile changes.

```sh
npm --prefix module ci
npm --prefix module run build
npm --prefix module run check
```

Edit SCSS and JS sources. The build regenerates both files in `module/dist/` and the local preview. The check compares those files with a fresh build.

## Review in Slate Sandbox

Upload or host the two files in `dist/` together. Add the following references once in the shared portal template, replacing the example paths with the hosted URLs. Remove older references to avoid duplicate initialization.

```html
<link rel="stylesheet" href="/path/to/grad-admissions.css" />
<script defer="defer" src="/path/to/grad-admissions.js"></script>
```

Use the same references across modules. The script includes the applicant ID helper. The existing Northeastern CDN libraries, Adobe Fonts and Northeastern font assets still require network access. Paste the corresponding generated Liquid HTML from `dist/staging/` or `dist/production/` into each Slate part. Register future templates in `build/portal-templates.js` and review any new routes before using them in Slate.

Before launch, follow [Moving from staging to production](STAGING-TO-PRODUCTION.md). Staging runs on the separate `/portal/graduate_applicant_experience` portal, and production links use `/apply/`.

## Application selector

Open [the local preview](application-selector/preview.html) or [the Slate setup notes](application-selector/README.md).
The build regenerates the preview from the Liquid template. Only the selector template and shared CSS and JS belong in Slate.

## Application journey and column widths

Open the [journey preview](application-journey/preview.html) to compare milestones and column positions. See [Slate setup](application-journey/README.md) for the two proposed exports.

Use `col-12` on a standalone part for the full content row or add it to `col-left` or `col-right` to fill the corresponding stack. The class is available to all modules.

## Slate field cheat sheet

Use the [local sample](slate-cheat-sheet/preview.html) to explore the field groups. Copy the source of [the staging part](dist/staging/slate-cheat-sheet.html) into a staff-restricted test view using the same linked queries as the target module. Apply `col-12` and the shared assets. A staging URL alone does not restrict access. Limit the part to authorized staff and synthetic records before saving. Remove the part after testing.

1. Compare program and campus before and after switching records. A value like N or 0 still counts as a result.
2. Check the apps groups separately. A loop variable such as `result.campus` has meaning only within its own application row. Presence checks use Liquid so the underlying value is omitted from the returned HTML.
3. For blanks, compare another synthetic record and inspect the portal method's linked query and export names. A blank alone cannot prove an export is missing. Unresolved markup means template text reached the browser. If the whole part fails to render, test one group at a time in the Slate editor.
4. Add additional approved fields in `build/cheat-sheet.js` and rebuild. Only use display-safe exports. Use presence checks for fields whose actual values should stay out of HTML. Keep personal data, notes, decision details and document URLs out of this part.

The field list comes from Main View, Enrollment and FCE templates plus Transactions and proposed export names. It cannot enumerate every export configured in Slate. See [Technolutions export guidance](https://knowledge.technolutions.net/v1/docs/adding-and-configuring-exports).

The comparison reads the active selector card and compares available display fields with the page. It prefers `enroll-term` and falls back to `start-term`. A likely row requires a matching program, at least one matching college, campus or term, and no conflicting populated fields. Confirm identity in Slate before relying on it. The preview intentionally selects card 1 while the page resembles row 13.

The separate template reference lists field names and source folders. Possible additional exports are suggested aliases only. Confirm them against the linked query. Refresh its snapshot with `node module/build/index-fields.js` from the project root when the sibling slate-modules checkout changes, then rebuild. The regular build uses the checked-in snapshot.

## Slate staging snapshot for the team

[slate-demo/index.html](slate-demo/index.html) shows the Application selector with 14 rows captured from the staging portal, so the team can review it without a Slate login. The build fills the current staging template with [slate-demo/snapshot.json](slate-demo/snapshot.json), so the demo follows template changes. Application IDs are replaced and links stay on the page. To refresh the data, update the JSON from a synthetic account only and rebuild.

## Spacer for demos

Paste [the spacer part](dist/staging/spacer.html) above a module to push it down by one screen height, so a demo can open on a single module. It renders blank space only and clears the part's padding and border. It has no production version. Remove it before launch.

## Hide an experimental module

Add `module-hide` to the outer Slate part's CSS classes, keeping layout classes such as `col-left module-hide`. Replace it with `module-show` or remove it to restore normal rendering. If both classes are present, hiding wins. The show class preserves the component's own display mode and HTML hidden state.

This hides the part for everyone loading the shared CSS. Slate can still send its markup and data, and scripts can still run. Use Slate access rules for staff-only material.
