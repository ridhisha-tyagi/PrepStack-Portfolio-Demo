# PREPSTACK — connected investigation demo

PREPSTACK is a Data Intelligence Platform: **prep once, decide well!** This independent frontend portfolio demo runs locally in the browser. It has no backend, database, real authentication, external AI, or build step.

## Run and deploy

Open `index.html`, or serve this folder through a localhost-only static server. Deploy the repository root as static assets, including `index.html`, `styles.css`, `theme.js`, `saved-analysis.js`, `app.js`, `shell.js`, and `journey.js`. Cloudflare Pages can use no framework, `exit 0` as the build command, and `.` as output directory. No environment variables are required.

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
