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

This is a portfolio experience, not a deployable copy of the PrepStack production application. It has no authentication, durable workspaces, API, database, background jobs, multi-file joining, or server-side report generation. The method list is a focused showcase rather than the full analysis catalogue. CSV processing is limited to 10 MB, and date/type recognition is intentionally lightweight. The text-topic view uses simple keyword rules; it is not semantic clustering or PREPSTACK's production text-analysis engine. Results are clearly framed as browser-only and illustrative.

The page has no external runtime dependencies and can be hosted as static files.
