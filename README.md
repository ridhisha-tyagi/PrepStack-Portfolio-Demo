# PREPSTACK — connected investigation demo

PREPSTACK is a Data Intelligence Platform: **prep once, decide well!** This standalone frontend stores demo data and preferences in the browser. It has no authentication, external AI integration, application database, or billing service.

## Run and deploy

The frontend consists of static HTML, CSS, JavaScript, a manifest, and SVG assets. It can open from `index.html` or be served by a static host. Deploy the repository root with the referenced files intact. For Cloudflare Pages, use no framework, `exit 0` as the build command, and `.` as the output directory. No frontend environment variables or compilation are required.

An optional Express server is provided for Node hosting:

```sh
npm install
npm start
```

The server defaults to port 3000 and supports `PORT`. Express is a development/hosting dependency; the browser code has no JavaScript library dependencies. `npm run build` checks server syntax rather than producing a frontend bundle. `npm run lint` currently runs server syntax checks and the regression suites; it is not a dedicated style linter. Keep `metadata.json` and `bun.lock` for their existing host/package workflows.

Noto Sans loads from Google Fonts with Arial/sans-serif fallback. The app has browser-event-gated installation support, but does not promise offline operation.

## Welcome and onboarding

Every page load starts at **Welcome to PREPSTACK**, with the tagline and a Welcome action. It opens five-step onboarding directly: mode, role, work area, goals/question, and preferred name. Saved answers are restored. Required-input validation, back navigation, saving feedback, retry, and Review onboarding remain available. No email, password, verification, reset, or sign-out flow exists.

Preferences guide presentation rather than calculated findings. The preferred name does not select analyses or establish facts about a dataset. Light, Dark, and System preferences persist locally.

## Investigation workflow

The four stages contain ten views:

1. **Data ingestion:** Overview and Data Profile.
2. **Cleaning & preparation:** Data Quality and Preparation.
3. **Analysis:** Analysis Plan, Results, Evidence, Insights, and Recommendations.
4. **Deliverables:** saved dashboards, report previews, JSON downloads, and presentation previews.

New workspaces start with an empty demo entry. **Inject demo data** loads the **Retail orders** fixture, which has 1,002 source rows (1,000 unique orders) and eight fields: Order ID, Order date, Product, Category, Region, Units, Revenue, and Status. Revenue is displayed in INR. Original v1 has eight Category cells with outer whitespace, 12 blank Region cells, three Category spelling variants (Stationary), three DD/MM/YYYY dates, and two exact duplicate rows.

Review each correction in Data Quality and execute approved choices in Preparation to create v2. Suggested corrections trim eight cells, standardize three spellings and three dates, and remove two exact duplicate rows, leaving 1,000 rows. Twelve blanks remain unless the user explicitly chooses the Unknown placeholder; no Region is inferred. Original v1 is retained. Approval and execution are separate. Review decisions belong to exact dataset versions; replacement sources start a new review. The current flow requires quality review and execution of approved changes before running analysis.

Local ingestion supports CSV, TSV, JSON arrays, and JSON Lines. Excel workbooks are explicitly unavailable. Files are limited to 10 MB and 500 columns. Multiple sources can remain separate, be stacked when schemas match, or use an explicitly configured join preview. These are local demo operations. Browser memory/storage limits apply.

Quality checks inspect blank cells, exact duplicate rows, and surrounding whitespace across observed fields. Spelling and date-format corrections are restricted to the known synthetic sample; uploaded values are not guessed. Identifier uniqueness uses explicitly declared Identifier fields. Optional contracts and relationships remain available under Advanced preparation tools. These checks are not an exhaustive quality assessment.

Category comparison, monthly date comparison, and numeric profile use eligible selected fields. Customer retention remains blocked in this fixture because customer identity is absent. The selected onboarding goals determine a demo analysis bundle. The field matcher shows the variables needed by eligible methods, requires explicit confirmation, and invalidates confirmation when fields change. Blocked methods explain the additional data needed. Scout is available as a contextual guide and can request analyses through the application confirmation flow.

## Saved outputs and deliverables

Saved runs retain their workspace/investigation/dataset/version identity, execution timestamp, selected fields, parameters, canonical `savedOutput`, validation status, and limitations. Charts, tables, dashboard metrics, and report/presentation previews read this same output. Earlier-version results are labeled and never silently recalculated. Missing run IDs do not fall back to another result.

`saved-analysis.js` owns normalization and analysis-family renderers. Legacy saved runs migrate conservatively; unavailable validation or summary statistics are not invented. Signed values, zero, and missing values stay distinguishable. Search/sort tables provide the values used by charts.

JSON downloads are real. PDF and PPTX are unavailable; their previews are identified honestly. Deliverables provides an interactive dashboard, a report preview with a real HTML download, and slide previews. PowerPoint file export is simulated and explicitly identified at the export action. Presentation previews use one Black & white treatment and an appropriate saved-result chart or table. Suitable category runs offer horizontal bars or columns. Titles, subtitles, and introductions remain configurable.

Settings provides profile/preferences, workspace actions, local privacy choices and deletion, upload access, and honest unavailable states for SQL, sharing, notifications, billing, and production security. Dataset deletion removes dependent local demo records, with confirmation and rollback if saving fails. Deleting the last dataset leaves an empty workspace.

## Frontend structure and appearance

- `app.js`: investigation state, ingestion, decisions, execution, routes, and demo action orchestration.
- `report-styles.js`: shared report styles for previews and standalone HTML downloads.
- `experience.js`: guided sample entry, field matching, bundle screens, saved-result insights/recommendations, and report/slide previews.
- `saved-analysis.js`: saved-output model, tables, and chart renderers.
- `shell.js`: workspace navigation, stage context, profile controls, and Agent panel/drawer.
- `agent.js`: Scout’s deterministic explanations and bounded action proposals; no calculations or execution.
- `journey.js`: welcome and onboarding.
- `settings.js`: settings, help, privacy controls, and install-event handling.
- `theme.js`: persisted appearance selection before first paint.
- `styles.css`: shared components and responsive behavior.
- `reference-theme.css`: centralized monochrome tokens and workspace/shell layout rules.

The current appearance is monochrome in both Light and Dark modes. Status words/icons, borders, focus outlines, and selected states convey distinctions without color. There is no stage-specific color or glass treatment. Body text is 14px, captions have a 12px minimum, and tables are 14px. Controls generally use a 36px desktop minimum and 44px mobile minimum. Scout opens a guide panel on desktop and a drawer on smaller screens.

## Verification

```sh
npm test
```

Or run suites individually:

```sh
node tests/investigation.cjs
node tests/saved-analysis.cjs
node tests/agent.cjs
node tests/settings.cjs
node tests/journey.cjs
node tests/experience.cjs
```

These are non-browser checks for fixture consistency, parsing/limits, immutable versions, decisions, saved outputs, unavailable/missing states, local persistence failures, Agent boundaries, dialogs/settings, and direct welcome-to-onboarding entry. The small CSVs in `tests/fixtures` are manual upload samples; automated tests currently construct their own records.

Visual fit and perceived readability require a separate browser/live review. Code checks do not establish visual verification.

## Guided portfolio simulation

The primary journey is Welcome → Onboarding → Inject demo data → Preview/profile → Approve preparation → Apply preparation → Confirm field matches → Run ready analyses → Dashboard/report/slides. Existing local work remains available; sample injection does not reset saved investigations. A compact demo label identifies the experience without filling the primary screens with implementation details. Results are still calculated from the selected records, and observations/recommendations reference the selected saved output. Recommendation language suggests a review rather than claiming a causal or guaranteed business outcome.

`tests/experience.cjs` covers the guided lifecycle, goal-based bundles, matching invalidation, blocked methods, concurrent-click protection, immutable source data, report/slide previews, export disclosure, and local-saving failure.

## Insight tracing and dashboard exploration

New saved runs snapshot the exploration question, goals, bundle plan and selection reasons, matched-field confirmation, and executed preparation. The insight trace presents six inspectable steps: exploration, method selection, data/field matching, saved calculation, the deterministic finding rule, and validation/limitations. Earlier runs without this context say it was not recorded; current onboarding is never substituted for historical evidence. Tied highest values are retained rather than arbitrarily naming one group. Recommendations reuse this trace and do not imply causality.

The Results overview contains per-analysis chart cards with saved metrics. Individual dashboards pair a chart with a key observation and a searchable saved-result table. Expand opens a labeled native dialog with the same saved output; Close/Escape returns to the normal view. The appearance remains monochrome and responsive. `tests/experience.cjs` checks expansion, trace links, stored context after onboarding changes, legacy missing context, ties, and unchanged saved output. These checks do not substitute for browser visual review.

### Missing-data recovery
Customer activity goals include a blocked customer method until a customer identity and consistent date field are available. See required data → Preview customer sample → Load customer sample loads a separate synthetic 1,000-order / nine-column sample as a new source version. Identities are supplied sample values, never inferred from the current orders. Review and field confirmation are required again; prior versions and saved outputs remain unchanged. Upload another source uses the existing ingestion workflow.

The customer result calculates distinct customers with one or multiple dated, non-returned orders, deduplicating Order ID when present. Its repeat-customer share is an observed-window measure, not cohort retention or churn. Charts, tables, insights and reports use the same saved output. Product adoption remains unavailable because its calculation is not implemented; adding columns does not pretend to enable it.

### Investigation-wide deliverables
Deliverables includes all completed runs for the active investigation and dataset version by default. Include/exclude choices persist per investigation/version. Reports and slide previews share this exact selection; earlier or unrelated results are listed separately and never mixed into the report. A report contains each saved finding, chart, formatted result table, method, selection reason, validation, limitations and run identity. Downloads remain real standalone HTML; PowerPoint export remains explicitly simulated. Selecting no runs disables exports. The investigation dashboard opens all current-version results.

### Goal-specific journeys
The five onboarding goal areas now provide distinct focus copy, suggested investigation questions, ordered method bundles and recorded selection reasons. Discovery starts with numeric profiling; performance starts with monthly revenue; comparison starts with category totals; customer activity prioritizes identity requirements; product performance compares Product sales and keeps unsupported adoption visibly blocked. Multi-goal bundles deduplicate methods. Custom goals and specific questions remain separate; custom-only goals use a clearly named Custom exploration bundle rather than pretending to understand arbitrary methods. Changing a suggested question requires field confirmation again. Mode, name, role and work area do not change the calculation rules. Saved runs retain their original question and method-selection reasons.

### Workflow navigation safeguards
Navigation uses one history update and render per transition. Result, evidence, insight and recommendation routes retain an explicit saved-run identity; dataset/version context also travels with navigation history. Expanded dashboards have a route, close through history, and close when navigating away. Dashboard overview has an explicit return action, and content scroll positions are restored when returning. Bundle execution opens the investigation dashboard once after the calculations.

Approved but unapplied preparation blocks analysis. Unsaved quality choices and preparation drafts require save/discard before stage or source changes, and discard restores the pre-edit snapshot. Data Profile includes dataset and version selectors; failed source saves roll back the selection. Stage indicators show readiness, and later-stage empty states request data rather than showing Overview under the wrong heading.

### Frontend cleanup
Retired unused review actions, the unreachable single-method run/review-bypass path, fixture-reset action, obsolete JSON/PDF-preview export handlers and their unused helpers/context values. The visible cleaning controls, bundle execution and investigation HTML report/slide previews are the supported paths. Previously saved outputs and their historical metadata are retained. Scout is implemented as a local demo guide.

### Step 5A: dashboard and deliverable structure
Saved dashboards share Overview, Data table, and Method & evidence sections in normal and expanded views. Arrow/Home/End keys navigate the section tabs; the selected section is retained for the run during the session. Evidence actions carry explicit run identity. Reports include an investigation summary and a contents list linked to analysis sections. Presentation previews now show one slide at a time with Previous/Next, a slide selector, progress and keyboard navigation. Customized single-analysis presentations use the same player. All sections continue to read saved outputs. This is the structural pass; visual beautification and browser review remain separate.

### Step 5B: monochrome presentation polish
Dashboard previews lead with saved findings and relevant headline metrics. Normal and expanded dashboards share quieter chart surfaces, grayscale value emphasis, consistent tabs and readable result tables. Reports have a document cover, summary, contents and numbered analysis sections; downloaded HTML embeds its own responsive/print styles and remains independent of the app. Slides use a cover, results framing and compact source footers. Presentation styles are scoped in presentation.css with semantic light/dark tokens and reduced-motion support. Calculations and saved outputs are unchanged. Browser visual review remains pending.

### Unified Deliverables flow
Included analyses now drive the selected dashboard, HTML report and presentation together. Selected dashboards carry scope in the URL and provide a route back to Deliverables or all results. Inclusion updates preserve the current controls and open details rather than replacing the screen. Runs have ordinal labels and field context to distinguish repeated calculations.

Presentation customization is always available for the current selection and is saved per investigation/version. Each selected analysis receives its own results and evidence slide. Report previews offer Download directly. Presentation export follows review → preparing → completed, explicitly labeled as a simulation without generating a PowerPoint file. Completed simulations retain a local record of the selected run identities; cancellation, stale selection, duplicate clicks and local save failures are handled.

### Visible finished outputs in Deliverables
Stage 4 now renders the selected interactive dashboard, report and presentation directly in an output viewer, with keyboard-accessible format tabs. Included-analysis controls are expandable so the finished output leads the page. Empty workspaces can use Load finished demo to create a separate prepared sample and calculated saved runs in one action. The quick path records its finished-demo origin, preserves existing work, prevents duplicate loads and rolls back on local save failure. Dataset/version controls remain available to return to a version with saved analyses.

### Scout’s role
Scout guides users through all four stages and explains recorded method choices, selected fields, saved findings, recommendation rules, validation and limitations. Its context carries the selected saved run’s original question and reasons, rather than substituting current onboarding answers. Deliverables explanations refer to the included run set. Responses are deterministic local demo guidance; no live model or external processing is connected. Conversations are session-only.

Scout proposes navigation actions or requests a named eligible method / ready bundle through PREPSTACK. A separate application confirmation is required before the shared analysis runner executes. Quality review, approved preparation, field confirmation, bundle membership and context freshness are rechecked. Canceled/stale requests cannot execute. Saved runs record scout-request as the initiation source; Scout itself has no calculation, preparation or data-mutation capability.

### Investigation and per-run output scopes
Deliverables provides Full investigation, Custom selection, and an explicit output scope for every current-version saved run. Each scope has a dashboard, report and presentation. Full dashboards contain the individual analysis dashboards with unique section IDs; per-run dashboards show the chosen run directly. Reports and presentations use that exact scope, with separate customization preferences and per-run report filenames. A run-output library opens any of the three artifacts for each run. Scout’s launcher is a fixed child of the application shell, outside the footer grid, and toggles the guide panel.

### Audit fixes: navigation, context and persistence
Deliverables scope/format now travel in the URL and restore through back/forward navigation. Run-output actions focus the output rather than leaving it offscreen. Scout follows the run displayed in Deliverables, and report/slide ordinals use the full current-version run list. Older result handoffs open their original dataset/version outputs.

Blocked supported methods expose field controls for custom upload schemas. Imports, replacements, joins, field changes, onboarding and workspace departures check local saves before proceeding. Presentation drafts use the same save/discard protection as preparation. Reviewing onboarding returns to the prior route. Prepared versions support a further reviewed preparation pass into a new version, preserving earlier rows and saved outputs.

Reports share one scoped stylesheet between preview and export. Dead Scout draft/maximize/layout rules were removed. Secondary output actions were consolidated into the live viewer, per-run browsing is optional, and recent simulated exports have a visible source-analysis history.

### Guided investigation simulation
Start guided investigation opens a retail business brief and staged sample ingestion. The walkthrough follows real preparation approvals, version creation, field confirmation, saved analyses, insight/evidence/recommendation visits and dashboard/report/presentation review. It never approves or executes tasks on behalf of the user. Existing work is preserved in a separate sample; progress is stored separately in this browser and supports exit, resume and retry. walkthrough.js contains presentation and next-step selection; application actions remain in app.js. Processing transitions are simulated; numerical outputs use the existing deterministic calculations.

### Final frontend audit fixes
Embedded dashboards bind expansion and evidence actions to their own saved run. Successful preparation replaces the URL with the new dataset version, while failed saves retain the original route. Returning visitors can resume their workspace from Welcome; finishing onboarding opens the workspace directly.

Evidence uses readable field, method, execution, validation and limitation summaries, with the exact technical record expandable. The full dashboard leads with saved metrics and findings, follows the recorded method order, and offers individual dashboards on demand. Dashboard, report and presentation outputs disclose methods blocked in their saved plan; they do not infer coverage from later onboarding changes.

Cleaning recommendations appear explicitly selected by default and can be declined. Guidance and expanded dashboards use more compact layouts; mobile header, padding and stage navigation leave more room for content. Scout lists readable method names. Numerical saved outputs remain unchanged. Code regressions cover the reported run/version bugs, focus restoration, save rollback, evidence presentation, output coverage and preparation choices. A fresh browser review of these final layout changes and verification of the correct live deployment URL remain pending.
