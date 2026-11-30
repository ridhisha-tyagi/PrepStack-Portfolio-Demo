# PREPSTACK — connected investigation demo

PREPSTACK is a Data Intelligence Platform: **prep once, decide well!** This independent frontend portfolio demo runs locally in the browser. It has no backend, database, real authentication, external AI, or build step.

## Run and deploy

Open `index.html`, or serve this folder through a localhost-only static server. Deploy the repository root as static assets, including `index.html`, `styles.css`, `reference-theme.css`, `icons/`, `app.webmanifest`, `theme.js`, `saved-analysis.js`, `app.js`, `agent.js`, `shell.js`, `journey.js`, and `settings.js`. Cloudflare Pages can use no framework, `exit 0` as the build command, and `.` as output directory. No environment variables are required.

Noto Sans loads through Google Fonts, with Arial/sans-serif fallback. All JavaScript is dependency-free. Inline SVG provides the line icons.

## Coherent synthetic fixture

The default **My workspace** investigation uses **Retail orders**, with **1,000 records and eight columns**: Order ID, Order date, Product, Category, Region, Units, Revenue, Status. Orders cover January–June 2025, five product categories, and four regions. Revenue displays in INR.

Original v1 contains exactly 12 blank Region values, eight Category cells with outer whitespace, and no duplicate Order IDs. Approve the Category trim in Data Quality, then apply it in Preparation. This creates v2 with the same row/column counts, preserves all original v1 values, trims exactly eight cells, and leaves 12 missing Region values unresolved. Decisions are distinct from execution; navigating away from unsaved preparation review prompts for save/discard.

## Connected workflow

- **Overview:** dataset/version selection, current goal/question, readiness counts separately from completed saved work, next action, recent work, and local data handling.
- **Data Profile:** observed types, missing/distinct counts, suggested meanings, user-confirmed field roles, record preview, and source lineage.
- **Data Quality:** expandable measured findings, Approve/Deny/Exclude decisions, and a changeable contribution preference. Contribution is a local demo preference; no data is transmitted.
- **Preparation:** before/after cells, approved operations, unresolved findings, retained versions, execution history, data contracts, and dataset relationship validation.
- **Analysis Plan:** explicit field selections, requirements, eligibility, blockers, and limitations. Category/Revenue, Order date/Revenue, and Units/Revenue numeric profiling are eligible for the fixture. Customer retention is blocked; Order ID is not customer identity.
- **Results / Evidence:** immutable saved outputs identify the dataset, version, selected fields, method, execution record, basic validation, and limitations. URLs retain the selected run ID; older-version results remain labeled. Dashboards have charts/tables and a maximize action.
- **Insights / Recommendations:** explicit hypothesis examples and illustrative prompts, never verified findings.
- **Deliverables:** saved dashboard links, quality/cleaning and analytical report previews, real JSON downloads, and presentation previews tied to a saved run and version. PDF/PPTX exports are unavailable and never replaced by mislabeled downloads. Presentation cover title, subtitle, authored introduction, and three palettes are configurable. Horizontal-bar/column options appear only for a suitable saved category/numeric result with at most ten rows.

## Files and multi-dataset handling

The picker and drop area display CSV, TSV, JSON, JSON Lines, and XLSX, with 10 MB/file and 500-column limits. CSV, TSV, flat JSON record arrays, and JSON Lines are parsed for real. XLSX parsing is explicitly unavailable; convert it or choose **Load synthetic demo dataset**. Nested JSON, malformed records, blank/duplicate headers, oversized files, and wide schemas are rejected.

Multi-file paths are distinct: retain separate datasets, stack exact matching column structures, or inner-join explicitly selected sources/keys. Joins preview duplicate, unmatched, and blank keys before final confirmation. Blank/unmatched keys are excluded; duplicate matches may expand rows. Join output is capped at 20,000 rows and 500 columns. Changing a key invalidates its preview. Source name/key lineage is retained.

Dataset relationships validate a selected dataset/key pair, including optional target uniqueness and orphan/blank/duplicate counts. They do **not** join or modify rows. Data contracts record explicit role/unit/requiredness/allowed-values/range/key/cross-field declarations and support reusable local rule sets. These are user declarations, not inferred business semantics.

## Local persistence, appearance, and accounts

`prepstack-investigation-v1-<workspace id>` stores datasets, retained versions, decisions, rules, and runs independently for each workspace. It is separate from the previous service-quality demo storage, which is retained but no longer used. Storage quota failures keep the current tab usable and show an export reminder.

The shell provides four workflow stages, ten views, workspace creation/switching, a persistent compact rail, tablet/mobile drawers, local profile preferences, and a scripted Agent. Agent responses are labeled local guidance, not AI responses. Light/Dark/System preferences use semantic tokens and persist in `prepstack-theme`. Dense tables remain in focusable horizontal-scroll containers.

Welcome and five-step onboarding store mode, role, work area, goal areas, specific question, custom goal, and name separately. Preferences guide presentation and investigation context, not dataset evidence. Names do not affect calculations. Demo sign-in uses fixed `demo@prepstack.test`, password `demo`, verification code `123456`, and a sessionStorage marker. Passwords are cleared after validation, never stored or transmitted. Email verification/reset are explicitly simulated. Review onboarding and sign-out remain available in the workspace.

## Verification

Run `node tests/investigation.cjs`. It checks exact fixture counts, immutable v1/prepared v2, retained missingness, saved-run versions and revenue totals, blocked retention, parsing/limits, and relationship key counts. Small synthetic CSVs under `tests/fixtures` exercise multi-file join preview and duplicate/unmatched/blank-key handling.

## Saved-analysis contract

Every new run records `id`, `analysisType`, `title`, `workspaceId`, `investigationId`, `datasetId`, `datasetVersionId`, `executionTimestamp`, `selectedFields`, `parameters`, `savedOutput`, `validationStatus`, and `limitations`. Dataset/investigation titles and source dimensions are also snapshotted. Legacy aliases are retained for compatibility, but charts, tables, cards, and report/presentation previews read only `savedOutput`. Earlier runs migrate conservatively: unavailable quartiles or validation records are not invented and datasets are never reanalyzed during migration.

The investigation dashboard separates completed work on the selected investigation/version from earlier/unrelated runs. A missing run ID remains missing across Results/Evidence navigation and shows an unavailable state; it never falls back to a different run. Dataset-version changes do not recalculate saved results.

`saved-analysis.js` registers renderers by family. Category results use signed bars and a zero baseline; date results use a monthly time series; numeric results use per-field saved quartile/range diagrams with counts, missingness, mean, median, min/max, and sample standard deviation where calculable. Distribution bins are saved with new numeric runs. Unsupported families show an unavailable visualization, not a generic chart with fabricated values. SVG marks include saved-value tooltips and labels; tables provide identical accessible values, local scrolling, search, sort, numeric alignment, and explicit missing-versus-zero formatting. Presentation column charts are offered only for suitable category results.

Run `node tests/saved-analysis.cjs` and `node tests/investigation.cjs` for non-browser checks. These cover signed/zero values, monthly aggregation, numeric quartiles and distribution counts, canonical metadata, saved-output isolation, legacy migration, unsupported charts, exact version retention, missing selected runs, and investigation empty states. Visual/live review is left to the user; no browser testing is required for this change.

## Contextual Agent

`agent.js` implements a deterministic, network-free planning scaffold. The shell labels it **Local planning scaffold · no LLM**, displays the current workspace, selected dataset/version, shape, blank-cell count, goals, and workflow view, and supplies screen-specific prompts. User and deterministic assistant messages are visually distinct from saved calculation outputs and stamped with the context captured when sent. The composer supports Enter to send, Shift+Enter for a newline, a sending indicator, and error/retry feedback. Conversation and composer state survive panel collapse/expansion within the current page session.

Explicit `Add Category comparison`, `Remove Numeric profile`, and equivalent known-method requests update a separate session-only draft, scoped to the current workspace/investigation/dataset. Draft additions do not execute a method or change its eligibility. The scaffold never modifies profile roles, dataset values, preparation decisions, or saved runs, and never calculates new numerical findings in a reply. Recorded preparation counts and saved-run metadata may be explained with their source context. Drafts/messages are not persisted across reloads.

No live provider is integrated or advertised. No external request occurs. The provider disclosure explains that any future real integration must obtain consent identifying shared/excluded data and the recipient before processing; no provider retention/privacy guarantee is invented.

Run `node tests/agent.cjs` for non-browser checks of contextual responses, explicit/idempotent draft operations, blocked methods, unchanged source context, selected-run provenance, error handling, prompt coverage, and absence of network/storage calls.

## Global settings and help

Application settings is a native modal dialog with eight sections: Profile, Preferences, Notifications, Workspace, Data & privacy, Connections, Security, and Plan & usage. It displays onboarding/profile context, provides persistent Light/Dark/System appearance, links to workspace switching/creation and upload, and explicitly identifies unavailable notification, sharing, SQL, production-security, billing, and usage-meter features. Only implemented local controls are offered. Saving guards prevent duplicate requests and surface errors with retry.

Dataset contribution opt-in/withdrawal stores a dataset-specific choice locally with no transmission. Failed writes roll back the choice. Deletion requires typing the selected dataset name, removes all retained versions and dependent runs/inputs/relationships, and rolls back on storage failure. Deleting the final dataset leaves an empty workspace with an upload entry rather than silently reloading the sample. The UI makes no backup/provider/account erasure promises.

Help & getting started explains the four workflow stages, links to existing views, and defines Eligible, Blocked, Proposed, Completed, Illustrative, and Earlier dataset version. Settings/help use native modal focus containment and Escape dismissal, explicit opener-focus restoration, and responsive section navigation.

`app.webmanifest` and `icons/prepstack.svg` provide PREPSTACK install branding. The install action is offered only after a browser `beforeinstallprompt` event. The UI reports the actual prompt outcome and only identifies completion when the browser emits `appinstalled`. No offline behavior or successful installation is simulated or promised. Browser support and secure hosting determine availability.

Run `node tests/settings.cjs` for non-browser checks of sections, disclosures, help content, focus-restoration hooks, duplicate-save prevention, and browser-event-gated install wording. Dataset mutation rollback, dependent-record deletion, and empty-state behavior are checked in `tests/investigation.cjs`.

## Four-stage handoffs and version-specific review

Versions now record their source/preparation kind instead of using the version number as a completion flag. A replacement source is labeled `source-replacement` and starts with a fresh quality review; it is not called prepared. Preparation can operate on an explicitly approved selected source version, keeps its parent version, and records executed operations. Quality decisions and review completion belong to each version. A prepared version may retain the reviewed unresolved findings from its recorded parent; replacements never inherit those approvals. Legacy versions migrate conservatively and require review confirmation.

Preparation provides Continue to Analysis Plan, and Results provides Prepare deliverables. Stage navigation remains flexible. Running on a version without completed quality review opens an acknowledgement dialog; only an explicit choice proceeds, and the saved run records whether review was completed or skipped with acknowledgement. Blocked methods remain blocked.

Deliverables warns when its quality/cleaning source differs from its selected saved analytical run and provides an action to align the selected dataset/version to that run. The global action is now Export investigation summary, with a scope preview. Its JSON includes the selected dataset/version quality report and only completed runs for the selected investigation/version, rather than pretending to export the current screen. Empty workspaces also remain empty after reload instead of silently recreating the fixture.

Non-browser investigation checks include skipped-review acknowledgement, direct handoff actions, replacement-source labeling, per-version decisions, and report-context mismatch notices.

## Visual refinement — priority 1

The journey indicator, stage banner, stage tabs, central content, and footer share a shared maximum workspace frame (subsequently updated by the reference identity pass) and the existing responsive page gutters. The ten workspace views use a shared contextual-label/title/supporting-copy heading treatment with a consistently spaced optional action group, including empty workspace headings. Related panel/dialog actions use a wrapping action group with a 12px gap; existing explicit button rows remain grouped. This pass changes alignment, heading rhythm, and action spacing only. Palette changes, mobile mode-selector placement, caption-size cleanup, and broader responsive CSS consolidation remain separate priorities. Validation uses the existing non-browser suites; rendered appearance is left for live review.

## Visual refinement — priority 2

Interactive controls now use a separate stronger border token; decorative panel borders remain subtle. Context and illustrative tags use neutral styling, eligible/approved states use informational styling, completed states use success styling, and warning/error colors remain reserved for caution and blockers. Approval labels explicitly distinguish approval from execution. In mobile layouts the mode selector occupies the top bar’s normal grid/flex flow; absolute offsets and compensating workspace top padding are overridden. Priority 3 palette naming, caption cleanup, and broader CSS consolidation remain deferred. Control-border contrast was checked numerically for both appearance modes, and existing non-browser suites pass.

## Visual refinement — priority 3

The stylesheet is formatted by component and breakpoint, with 72 superseded declarations removed without changing the remaining cascade order. A code-based comparison preserved final exact-selector declarations across 13 viewport widths before the intentional caption/palette adjustments. Visible captions previously declared at 10–11px now use a 12px minimum; intentionally hidden zero-size labels are not treated as visible captions.

Presentation palette names now match their coordinated tones: Plum & lilac, Teal & slate, and Blue & sand. Dedicated light/dark slate and sand tokens replace reuse of success/information backgrounds for palette accents. The alternate palettes tint presentation surfaces and secondary details without altering semantic status colors. Palette caption contrast is checked against both its soft background and normal surface. Existing non-browser suites pass; no browser or visual test was run.

## Current stage layout and workflow

The current reference identity uses dark shell chrome, a 64px desktop top bar, a compact stage banner, a shared source/version strip, and a numbered workflow dock. Stage cards use 16–18px padding, 16px body text and 14px tables. Mobile controls retain 44px minimum heights. Scout opens the existing local Agent and occupies reserved space beside the dock. Light/Dark/System preferences remain supported.

`styles.css` provides base functional components; `reference-theme.css` owns the reference identity and compact stage rules. Shared stage gutters and spacing use local tokens. Keep stage-specific overrides scoped to `.workspace-frame` so onboarding, settings and Agent controls retain their own sizing. The historical visual-refinement notes above describe earlier passes rather than the current layout dimensions.

Quality review counts blank cells and surrounding whitespace across observed fields. Explicit approval captures the affected trim fields; retained Category-only approvals cannot authorize trimming other fields. Preparation creates a retained-source copy and preserves unresolved missingness. Missing cells are acknowledged, not approved as a repair. Confirmed Identifier roles enable field-specific duplicate summaries; no exhaustive quality validation is claimed. Analysis cards expand for field configuration, and Deliverables groups current investigation/version runs separately from earlier or unrelated work.

Run all non-browser regression checks from the repository root:

```sh
node tests/investigation.cjs
node tests/saved-analysis.cjs
node tests/agent.cjs
node tests/settings.cjs
```

There is no dependency installation or compilation step. Serve or deploy the repository root with all referenced local styles, scripts and icons. Rendering, responsive fit and perceived readability still require live review; these checks validate behavior and saved-output contracts.
