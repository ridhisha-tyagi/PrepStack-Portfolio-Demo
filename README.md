# PREPSTACK interactive portfolio demo

This is an independent, static, frontend-only copy for a portfolio demonstration. It does not import the PrepStack repository, call its API, use its database, or require a build step. The sample experience and small analysis calculations run in the browser tab. A CSV selected by the visitor is read with the browser File API and is not uploaded to a server.

## Preview locally

Open `index.html` in a modern browser. For a local HTTP preview, run any static file server in this folder, for example:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Static deployment

Deploy the contents of this folder as a static site (the publish/root directory is this folder). No server environment variables or secrets are needed. A static hosting provider can serve `index.html`, `styles.css`, and `app.js` directly.

## What's interactive

- Navigate between overview, data profile, data quality, preparation, analysis plan, and results.
- Start with a deterministic synthetic service-quality dataset, or choose a local CSV under 10 MB.
- Inspect field types, missing values, distinct values, ranges, and a small row preview.
- Review exact duplicate, missing-value, text-variant, and potential-extreme-value checks.
- Apply selected preview-only cleaning operations and restore the original sample.
- Select goals and see a field-aware bundle with ready, limited, or blocked labels.
- Run browser-side descriptive summaries, a median/MAD screen, a single mean-shift scan, an Individuals chart using a 60-observation baseline, and a transparent keyword grouping example; view the results in a small dashboard.
- Download a JSON summary or result.

## Boundaries

This is a portfolio experience, not a deployable copy of the PrepStack production application. It has no authentication, API, database, background jobs, multi-file joining, or server-side report generation. The workspace persists in localStorage on this browser, subject to browser quotas and storage availability. The method list is a focused showcase rather than the full analysis catalogue. CSV processing is limited to 10 MB, and date/type recognition is intentionally lightweight. The text-topic view uses simple keyword rules; it is not semantic clustering or PREPSTACK's production text-analysis engine. Results are clearly framed as browser-only and illustrative.

The application has no external JavaScript dependencies and can be hosted as static files. Noto Sans is loaded from Google Fonts, with Arial/sans-serif fallback when unavailable.

## Workspace experience

Ten views cover Overview, Data Profile, Data Quality, Preparation, Analysis Plan, Results, Evidence, Insights, Recommendations, and Deliverables. The four stages are Data ingestion, Cleaning & preparation, Analysis, and Deliverables.

Solopreneur, Business, and Data Analyst modes change presentation guidance only. Calculations use the same data and methods.

The deterministic service-quality sample contains 180 records and seven fields. CSV imports are real local file reads, calculations execute in the browser, and JSON exports are real downloads. There is no simulated sign-in or AI service. Insights and recommendations are explicitly rule-based.

Local storage retains the current dataset, prepared copy, field confirmations, presentation mode, goals, and up to 20 saved runs. Dataset changes increment the version; saved evidence retains its original version. Reset demo clears the saved investigation and restores the sample. A storage failure leaves the current tab usable and displays an export reminder. No passwords are collected or stored.

Preparation currently supports exact duplicate removal and whitespace trimming. Blank-cell decisions remain unchanged. Field-meaning confirmation records the user’s review; it does not validate business semantics. Deliverable reports include only runs on the current version.

## Visual system and appearance

`styles.css` contains semantic light and dark tokens for the shell, work area, surfaces, controls, chart labels, status pills, tables, alerts, and dialogs. Typography uses Noto Sans with Arial/sans-serif fallback: 12px captions, 14px metadata, 16px body, 20px section headings, and 28–34px page headings. Navigation uses inline SVG line icons with no icon-library runtime.

Open Appearance settings using the sun icon in the header. Light, Dark, and System preferences are saved separately under `prepstack-theme`; System tracks device color-scheme changes. `theme.js` applies the preference before the stylesheet paints. When local storage is unavailable, theme changes still work for the session and the dialog explains the saving limit. Resetting the sample preserves appearance.

The native settings dialog supports Escape, modal keyboard focus, and focus return. Expandable preparation details compare source and prepared record counts. Data tables use focusable local scroll regions; action groups wrap and layouts stack on narrow screens. All workspace views, the welcome/onboarding journey, demo account screens, and the scripted Agent share the system.

## Application shell

The sticky 64px top bar provides workspace context, presentation mode, appearance, help, account preferences, and Agent access. The sidebar supports a persistent icon-rail preference, a collapsible shortcuts group, workspace switching, local workspace creation, onboarding review, and navigation for the current workflow stage. New workspaces start from the same deterministic sample and maintain independent datasets and saved analyses. The original default workspace storage is retained.

`shell.js` manages the presentation shell; `app.js` owns data and calculations. Shell preferences and workspace names live in `prepstack-shell`; each additional workspace has its own `prepstack-workspace-<id>` storage entry. Workspace switching saves the current state and reloads into the selected workspace. Preferred names are local demo preferences, not authenticated identities.

Supported routes are `#overview`, `#profile`, `#quality`, `#preparation`, `#plan`, `#results`, `#evidence`, `#insights`, `#recommendations`, and `#deliverables`. The legacy `#analysis` route still works. Results and Evidence add `?run=<id>` to preserve the selected calculation through browser history and reloads.

At desktop widths the optional Agent occupies a separate 340px column. Below 1200px it becomes a modal drawer; below 650px workspace navigation also becomes a modal drawer. The Agent is clearly labeled scripted local guidance, with no external model or authentication. Closing it returns space to the center. Tables retain local horizontal scrolling.

## Welcome, demo session, and onboarding

`journey.js` provides Welcome, Sign in, Create your account, Verify your email, and Reset your password screens. These are explicit demo previews: the email is fixed to `demo@prepstack.test`, the password is `demo`, and the verification code is `123456`. No authentication request, email, credential storage, or real password reset occurs. Account inputs are never serialized; the password is cleared after validation. A simple `active` marker in sessionStorage represents the demo session. Sign out is available in account preferences.

Five onboarding steps capture mode, role, work area, goal areas (multi-select), a specific question, a custom goal, and preferred name. Each is a separate field in `prepstack-onboarding-v1`. Continue validates and saves progress; failed writes retain in-memory answers and offer retry. Saved answers and progress restore after reload. Review onboarding is available in the workspace sidebar. The specific question can be entered directly without selecting Other. New goal areas can be added to the goal registry.

Mode affects presentation; selected goal areas map to existing method groups, with field-based eligibility checks still required. Role, work area, specific question, custom goal, and name are context, not observed dataset evidence or inferred business semantics. The name is used only in addressing the user and in the avatar; it is not part of method matching.
