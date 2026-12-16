# Application journey

[Preview](preview.html) the selected application’s milestones. Use [staging HTML](../dist/staging/application-journey.html) or [production HTML](../dist/production/application-journey.html) with the [shared CSS and JS](../README.md). Staging includes a labeled Review example until valid exports are available. Production hides the journey without valid data. Set journey_path to none to explicitly hide it in either environment.

When refreshing Sandbox, replace the whole staging HTML and update both shared asset references together. The staging section uses `nu-journey-preview` so an older cached production initializer cannot hide its sample. If the sample remains visible with valid exports, verify the loaded JS version. If the entire part is absent, check Slate part visibility and whether the selected record returns `none`.

## Slate part classes

- `application-journey col-12` spans the content row between column groups.
- `application-journey col-left col-12` fills the left stack.
- `application-journey col-right col-12` fills the right stack.

At 580px of available tracker content width or less, the steps run vertically. Keep the FCE tracker as its own part.

## Proposed exports for the selected application

Map `journey_path` to a value below and `journey_step` to a number starting at 1. For example, `standard` and `3` displays Review. The portal query must supply the applicant-visible milestone. Confirm which events drive each step with admissions.

| Path | Ordered milestones |
| --- | --- |
| standard | Started → Submitted → Review → Decision → Enroll → Registered |
| redirected | Started → Submitted → Review → Decision |
| online | Started → Submitted → Courses → Coursework → Requirements met → Admission |
| certificate | Started → Submitted → Courses → Coursework → Complete → Stack Track |

Use standard for traditional applications including international and NU Online standard review. Use online only for performance-based Fast App. Keep certificate completion at step 5 unless the optional continuation applies. Do not infer release from an internal decision or advance registration from payment alone.

Hide the Slate part when no application is selected or when an exception has no approved mapping. In production an unknown path or invalid step hides the tracker. Confirm withdrawal, waitlist, deferral and expiration behavior before assigning those states. Verify switching programs changes both exports together and leaves credential evaluation independent.

Edit journey.html, ../js/application-journey.js and ../scss/_application-journey.scss. Rebuild with the module workspace commands.
