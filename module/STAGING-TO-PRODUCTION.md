# Moving from staging to production

The new modules are being reviewed in a separate Slate portal, `/portal/graduate_applicant_experience`. The live applicant status page is `/apply/` (Application Management and `/apply/?id=…&r=status`). For now, staging keeps using the separate portal URL. This page lists what changes when the new modules replace the live page.

**Assumption to confirm with the Slate owner:** at launch, the new modules become the `/apply/` status page instead of running on a separate portal. If that changes, revisit the routes below.

## Routes

The build produces both versions of every template from [build/portal-templates.js](build/portal-templates.js). Change routes there, never in `dist/`.

| Link | Staging (now) | Production (launch) |
| --- | --- | --- |
| Application card | `/portal/graduate_applicant_experience?id={{result.guid}}` | `/apply/?id={{result.guid}}&amp;r=status` |
| Start another application | `/apply/` (Application Management) | `/apply/` (Application Management) |

- The start links match the design in both versions. In staging, they open live Application Management, so testers should use synthetic accounts to avoid creating real applications. Card links must stay in the staging portal: the build stops with an error if an `/apply/?…` status link ends up in the staging selector.
- `/apply/` matches the existing Application Management link in slate-modules module 56, "Unsubmitted Application Selector." The "Add Program(s) Request" form (modules 14, 15 and 18) adds programs to an existing application. It doesn't start a new one, so it isn't the right destination for this link.
- Confirm in Slate when an applicant is allowed to start another application. The selector doesn't check eligibility.

## Staging-only behavior to leave behind

The staging HTML adds the following. Production HTML from `dist/production/` doesn't include any of it, so pasting the production version removes it.

- **Dev tools:** the Dev switch, the module title, the Data dialog, the Applications count control and the Grayscale toggle. None of this is in the HTML. The script builds it only when the selector has `data-inspect`, which [build/selector-review.js](build/selector-review.js) adds to staging markup. Production markup doesn't have the attribute.
- **Auto-open:** when the staging portal has no ID and no current application export, it opens the first card once. In [js/grad-admissions.js](js/grad-admissions.js), this only runs on `/portal/graduate_applicant_experience` with `data-selection="export"`.
- **Selected application preview:** in staging, a URL ID only previews a card as "Selected application." In production, the URL `id` can mark the current card when `data-current` is empty.
- **Staging-only templates:** `application-placeholder.html`, `application-selector-connected.html`, `slate-cheat-sheet.html` and `spacer.html` have no production version. Remove the placeholder, the cheat sheet and any spacer parts from the live view. The cheat sheet is staff-only.
- **Sample journey:** the staging journey shows sample progress until Slate supplies `journey_path` and `journey_step`.

## Launch checklist

1. Confirm that `/apply/` is where the new modules will live and that `?id=…&r=status` loads the selected application's program, checklist and letter.
2. Confirm the exports listed in the [selector setup notes](application-selector/README.md#slate-sandbox-setup), especially `current_application_guid`, which production relies on.
3. Run `npm --prefix module run build` and `npm --prefix module run check`.
4. Upload `dist/grad-admissions.css` and `dist/grad-admissions.js`. Reference them once in the live portal template and remove older references.
5. Paste HTML from `dist/production/`, not `dist/staging/`, into each live part. Remove the old dropdown selector and its script, and keep only one element with ID `apps`.
6. Test with synthetic applicants who have zero, one, two and four or more applications. Follow each card and the start link.
7. If the separate portal is retired after launch, remove the `/portal/graduate_applicant_experience` check in [js/grad-admissions.js](js/grad-admissions.js) and the staging route in [build/portal-templates.js](build/portal-templates.js), or point them at a new review portal.
