# Application selector — Main View 55

[Local preview](preview.html) uses the prototype’s sample records. Choose a count, then follow a card to simulate opening that program. The count buttons and simulated navigation are local only.

## Choose the destination

Edit [selector.html](selector.html) once and run `npm --prefix module run build`. The [route configuration](../build/portal-templates.js) produces two paste-ready HTML variants with the same shared stylesheet and script. Avoid editing generated files.

- [Staging](../dist/staging/application-selector.html) targets `/portal/graduate_applicant_experience?id={{result.guid}}`. When the staging portal has neither an ID nor a current application export, it opens the first listed application once, preserving the other query parameters. If Slate removes the ID or session storage is unavailable, the first card stays selected locally. Confirm that the portal method accepts this parameter. Start links open Application Management at `/apply/`, as in production, so test with synthetic accounts. See [Moving from staging to production](../STAGING-TO-PRODUCTION.md). With no Slate export, the card matching the URL ID reads “Selected application”. A request alone never sets the current state in staging. When Slate provides a matching current GUID, its card reads “Current application” and takes priority over the URL.
- [Production](../dist/production/application-selector.html) preserves the original application status links and Application Management start links. The URL fallback below applies to this variant.

## Slate Sandbox setup

1. In a test copy of the portal, replace the original selector with the [generated staging HTML](../dist/staging/application-selector.html). Use the part classes `full-width application-selector`. Remove the old dropdown script and keep only one element with ID `apps`.
2. Load the [shared stylesheet](../dist/grad-admissions.css) and [deferred portal script](../dist/grad-admissions.js) as described in [the module README](../README.md). The script includes the applicant ID helper. The script counts rendered list items, marks the current card and handles scrolling.
3. Verify the part can display with zero and one application. An existing filter for multiple applications will suppress those states. If a separate signed-in view handles accounts with no application, place the first-start prompt there once.
4. Confirm the following exports and routes before enabling the part.

| Source | Expected value |
| --- | --- |
| `apps` | All applications eligible for this person, including the current one, once each in the intended order. Check that Slate does not truncate the query. |
| `result.guid`, `result.college`, `result.program`, `result.status_label` | Fields from the supplied loop. Use an applicant-safe status that respects decision release. The link retains `/apply/?id={{result.guid}}&r=status`. Verify routing for drafts before including them. |
| `result.campus`, `result.term`, `result.concentration` | Fields from the prior selector. Return display text. Include concentration only where relevant. Supply the desired Global Pathway display name per row in program. |
| `result.status_detail` | Proposed optional second line. Supply an empty text export or remove the conditional block if unavailable. |
| `current_application_guid` | Proposed page-level export for the selected record. Use the GUID of the application supplying the page program and checklist. Never echo the URL parameter. In production only, set `data-current=""` to use the URL’s `id` when present. Without either, only a single eligible record is assumed current. A mismatched GUID leaves the selection unmarked. |
| `/apply/` | Application Management destination for both start links. Confirm the correct destination and when a new application is allowed. Apply any eligibility rule in Slate. |

Use Slate’s text escaping for all displayed values. Verify names containing ampersands and quotes, and confirm the optional fields resolve without missing merge-field errors. Keep eligibility, access checks and release rules in Slate. The selector only reflects what it receives.

## Confirm the staging route

Use two eligible applications belonging to one synthetic applicant. Follow the second card and verify the portal stays on the staging path. Check the selected application GUID, program, checklist and letter together. If the record stays unchanged, confirm the parameter name, portal method and query filters with the Slate owner. Changing a URL alone cannot set the portal’s application context. Scope the selected record to the signed-in person and eligible applications in Slate. Never use the URL as proof of permission.

See [Technolutions custom parameters](https://knowledge.technolutions.net/docs/custom-parameters).

## Verify with test records

- **Zero** — show the first-start prompt without an empty card or paging controls.
- **One** — show a full-width summary with the singular heading.
- **Two or three** — show the available cards together on desktop. Follow each link and verify the destination checklist and decision belong to that program.
- **Four or more** — open a program near the end. Confirm the selected card starts in view. Page backward and forward or scroll horizontally. The last group overlaps when necessary to keep the row full. Scrolling moves the viewport only. Following a link changes applications.
- **Narrow screens** — verify two cards at tablet width and one on phones. Test touch scrolling and tab through the links. Verify long names wrap and the current card is announced.

The preview substitutes sample values locally. Slate must validate the Liquid, query exports and routing.

## Connected tabs alternative

[Compare the local sample](connected.html) with the original selector. In a staging view, use [the connected selector](../dist/staging/application-selector-connected.html) in place of both the original selector and standalone placeholder. It includes its own welcome panel. Keep only one selector per page. Load the shared stylesheet and script together.

The preview uses synthetic records. Staging reads the panel from the page program and connects the tab only when the current application export confirms it. Verify switching and routing in Slate before review. When a request is unconfirmed, the staging placeholder previews the requested program without a banner. Use the cheat sheet to compare page fields. The live page exports remain unchanged. The list opens for more than three applications. Left and right arrows move focus, Home and End jump to either end, and Enter follows the focused link.
