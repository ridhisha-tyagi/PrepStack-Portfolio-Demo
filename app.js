/* Standalone PREPSTACK portfolio experience. All parsing, state, and calculations stay in this browser tab. */
(() => {
  const $ = (selector) => document.querySelector(selector)
  const content = $('#content')
  const nav = $('#desktopSidebar')
  const titles = { overview: 'Overview', profile: 'Data profile', quality: 'Data quality', preparation: 'Preparation', analysis: 'Analysis plan', results: 'Results', evidence: 'Evidence', insights: 'Insights', recommendations: 'Recommendations', deliverables: 'Deliverables' }
  const goalOptions = [
    { id: 'explore', title: 'Explore data and find unusual patterns', detail: 'Profile the data, check distributions, surface unusual values, shifts, and themes.' },
    { id: 'performance', title: 'Track KPIs and performance over time', detail: 'Summarize measures and compare what changes across observed dates.' },
    { id: 'compare', title: 'Compare groups or examine relationships', detail: 'Compare observed measures across categories without claiming cause.' },
    { id: 'feature', title: 'Measure feature or product use', detail: 'Review activity, engagement, and usage trends where the fields support them.' },
  ]
  const methodCatalog = [
    { id: 'exploratory-data-review', title: 'Explore the dataset', group: 'explore', needs: [], explain: 'A grounded first look at the fields, observed data, quality findings, and relevant analyses.' },
    { id: 'numeric-profile', title: 'Summarize numeric fields', group: 'explore performance compare', needs: ['numeric'], explain: 'Observed counts, ranges, missing values, and averages for numeric measures.' },
    { id: 'distribution-quantiles', title: 'Review numeric distributions', group: 'explore', needs: ['numeric'], explain: 'Quartiles and spread for numeric fields, with blanks counted separately.' },
    { id: 'anomaly-detection', title: 'Screen for unusual numeric values', group: 'explore', needs: ['numeric'], explain: 'A robust screen that flags candidates for a person to review; a flag is not proof of an error.' },
    { id: 'change-point-analysis', title: 'Look for a possible shift over time', group: 'explore performance', needs: ['date', 'numeric'], explain: 'An exploratory scan for a single change in the observed mean.' },
    { id: 'process-control-drift', title: 'Check for process drift', group: 'explore', needs: ['date', 'numeric', '60dates'], explain: 'An Individuals chart needs at least 60 baseline dates and later observations to monitor.' },
    { id: 'open-text-theme-analysis', title: 'Group recurring text topics', group: 'explore', needs: ['text'], explain: 'An illustrative browser-side keyword grouping of repeated feedback phrases.' },
    { id: 'date-comparison', title: 'Summarize a measure over time', group: 'performance feature', needs: ['date', 'numeric'], explain: 'Counts and numeric summaries across observed dates.' },
    { id: 'category-comparison', title: 'Compare values across groups', group: 'compare performance feature', needs: ['numeric', 'category'], explain: 'Descriptive totals, counts, ranges, and means for each observed group.' },
    { id: 'feature-engagement-analysis', title: 'Summarize feature activity', group: 'feature', needs: ['text', 'numeric'], explain: 'A selected activity signal can be summarized only when fields represent logged usage.' },
  ]

  let view = 'overview'
  let goals = ['explore']
  let datasetName = 'Service quality · sample'
  let fileName = ''
  let rows = makeSampleRows()
  let cleanedRows = null
  let findings = []
  let selectedMethod = ''
  let result = null
  let preparationDone = false
  let statusMessage = ''

  let mode = 'Data Analyst'
  let version = 1
  let saved = []
  let meanings = {}
  let persistenceError = ''
  let workspaceId = 'default'
  try { workspaceId = JSON.parse(localStorage.getItem('prepstack-shell') || '{}').active || 'default' } catch {}
  const storageKey = workspaceId === 'default' ? 'prepstack-workspace-v2' : 'prepstack-workspace-' + workspaceId
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (stored && Array.isArray(stored.rows) && stored.rows.length && Array.isArray(stored.saved) && Number.isInteger(stored.version)) {
      rows = stored.rows; cleanedRows = stored.cleanedRows; datasetName = stored.datasetName; fileName = stored.fileName
      goals = stored.goals; version = stored.version; saved = stored.saved; meanings = stored.meanings || {}; result = stored.result
      mode = ['Solopreneur','Business','Data Analyst'].includes(stored.mode) ? stored.mode : mode
    }
  } catch { persistenceError = 'Saved workspace could not be restored. The sample is available.' }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({ rows, cleanedRows, datasetName, fileName, goals, version, saved, meanings, result, mode })); persistenceError = '' }
    catch { persistenceError = 'Local saving failed. Your workspace remains available in this tab; export before closing.' }
  }
  function provenance() { return '<div class="provenance"><span>' + esc(datasetName) + ' · v' + version + ' · ' + activeRows().length + ' rows</span><span>Local workspace · no account or AI service</span></div>' }
  function makeSampleRows() {
    let seed = 7241
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
    const topics = [
      'The dashboard loads slowly when I open the monthly report.',
      'Search results are relevant and easy to filter.',
      'The mobile layout makes account settings hard to use.',
      'Support answered my question quickly and clearly.',
      'I cannot export the chart with the selected date range.',
      'Notifications arrive after the task is already complete.',
    ]
    return Array.from({ length: 180 }, (_, day) => {
      const date = new Date(Date.UTC(2025, 0, day + 1)).toISOString().slice(0, 10)
      let response = 120 + Math.sin(day * .31) * 3 + (rand() - .5) * 5
      if (day >= 60 && day < 100) response += (day - 60) * .09
      if (day >= 100) response += 17 + (day - 100) * .11
      if (day === 142) response += 75
      let error = 1.3 + Math.sin(day * .19) * .16 + (rand() - .5) * .12
      if (day === 163) error += 4.8
      return {
        event_date: date,
        daily_active_users: String(Math.round(940 + day * 1.1 + (day >= 100 ? 130 : 0) + (rand() - .5) * 38)),
        response_time_minutes: response.toFixed(2),
        error_rate_percent: error.toFixed(2),
        region: ['North', 'South', 'East', 'West'][Math.floor(rand() * 4)],
        plan: ['Starter', 'Growth', 'Scale'][Math.floor(rand() * 3)],
        feedback_text: topics[Math.floor(rand() * topics.length)],
      }
    })
  }

  function parseCsv(text) {
    const matrix = []
    let row = []; let value = ''; let quoted = false
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i]
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { value += '"'; i += 1 }
        else if (char === '"') quoted = false
        else value += char
      } else if (char === '"') quoted = true
      else if (char === ',') { row.push(value); value = '' }
      else if (char === '\n') { row.push(value.replace(/\r$/u, '')); matrix.push(row); row = []; value = '' }
      else value += char
    }
    if (value.length || row.length) { row.push(value.replace(/\r$/u, '')); matrix.push(row) }
    const header = (matrix.shift() ?? []).map((item) => item.trim())
    if (!header.length || header.some((item) => !item)) throw new Error('The CSV needs a header row with a name for every column.')
    const data = matrix.filter((line) => line.some((cell) => cell.trim() !== ''))
    const malformed = data.findIndex((line) => line.length !== header.length)
    if (malformed >= 0) throw new Error(`CSV record ${malformed + 2} has ${data[malformed].length} fields; the header has ${header.length}.`)
    return data.map((line) => Object.fromEntries(header.map((name, index) => [name, line[index]])))
  }

  function profileData(data = activeRows()) {
    const headers = Object.keys(data[0] ?? {})
    const columns = headers.map((name) => {
      const vals = data.map((row) => String(row[name] ?? '').trim())
      const present = vals.filter(Boolean)
      const nums = present.map(Number)
      const numeric = present.length > 0 && present.every((v) => v !== '' && Number.isFinite(Number(v)))
      const dates = present.length > 0 && present.every((v) => /^\d{4}-\d{2}-\d{2}$/u.test(v) && Number.isFinite(Date.parse(`${v}T00:00:00Z`)))
      const distinct = new Set(present).size
      const idLike = /(^|[_\s-])(id|key|code|identifier)([_\s-]|$)/iu.test(name)
      return { name, type: numeric ? 'Numeric' : dates ? 'Date' : 'Text', missing: vals.length - present.length, distinct, values: present, nums: numeric ? nums : [], idLike }
    })
    const numeric = columns.filter((column) => column.type === 'Numeric' && !column.idLike)
    const dates = columns.filter((column) => column.type === 'Date')
    const text = columns.filter((column) => column.type === 'Text' && column.values.some((value) => value.length > 30))
    const categories = columns.filter((column) => column.type === 'Text' && column.distinct > 1 && column.distinct <= Math.max(20, Math.sqrt(data.length) * 2))
    return { headers, columns, numeric, dates, text, categories, rowCount: data.length, missing: columns.reduce((sum, column) => sum + column.missing, 0) }
  }
  const activeRows = () => cleanedRows ?? rows
  const profile = () => profileData(activeRows())
  const fmt = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })
  const esc = (value) => String(value ?? '').replace(/[&<>"']/gu, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
  const valueAt = (row, field) => String(row[field] ?? '').trim()
  const toast = (message) => { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2800) }
  const statusTag = (status) => `<span class="tag ${status}">${status === 'ready' ? 'Eligible' : status === 'limited' ? 'Eligible · review limits' : 'Blocked'}</span>`

  function evaluate(method, p = profile()) {
    const blockers = []
    if (method.needs.includes('numeric') && !p.numeric.length) blockers.push('No consistent numeric measure is available.')
    if (method.needs.includes('date') && !p.dates.length) blockers.push('No recognized date field is available.')
    if (method.needs.includes('category') && !p.categories.length) blockers.push('No category with multiple observed labels is available.')
    if (method.needs.includes('text') && !p.text.length) blockers.push('No long-form text field is available.')
    if (method.needs.includes('60dates') && (p.dates.length && new Set(activeRows().map((row) => valueAt(row, p.dates[0].name))).size < 61)) blockers.push('Needs at least 60 baseline dates and later observations.')
    if (method.id === 'feature-engagement-analysis') blockers.push('A field name alone cannot confirm which events count as feature engagement.')
    const limited = method.id === 'anomaly-detection' || method.id === 'change-point-analysis' || method.id === 'process-control-drift' || method.id === 'open-text-theme-analysis'
    return { state: blockers.length ? 'blocked' : limited ? 'limited' : 'ready', blockers }
  }

  function render() {
    document.title = `PREPSTACK — ${titles[view]} · Portfolio demo`
    $('#stageTitle').textContent = titles[view]

    $('#datasetBadge').textContent = fileName ? 'YOUR CSV' : 'SAMPLE DATA'
    document.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === view))
    const renderers = { overview: renderOverview, profile: renderProfile, quality: renderQuality, preparation: renderPreparation, analysis: renderAnalysis, results: renderResults, evidence: renderEvidence, insights: renderInsights, recommendations: renderRecommendations, deliverables: renderDeliverables }
    $('#mode').value = mode
    $('.analyst-badge').textContent = mode
    const guidance = { Solopreneur: 'Understand my business.', Business: 'Monitor and improve my business.', 'Data Analyst': 'Investigate and analyze data.' }
    content.innerHTML = provenance() + '<p class="mode-guidance">' + guidance[mode] + ' Presentation changes; calculations stay the same.</p>' + (persistenceError ? '<div role="alert" class="callout rose">' + esc(persistenceError) + '</div>' : '') + renderers[view]()
    document.querySelectorAll('[data-view]').forEach(b => { if(b.dataset.view === view) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current') })
    bindContent()
    const activeStage = { overview:0, profile:0, quality:1, preparation:1, analysis:2, results:2, evidence:2, insights:2, recommendations:2, deliverables:3 }[view]
    document.querySelectorAll('.workflow span').forEach((step, index) => { if (index === activeStage) step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current') })
    content.querySelectorAll('pre').forEach(pre => { pre.style.whiteSpace = 'pre-wrap'; pre.style.overflowWrap = 'anywhere' })
    persist()
    window.dispatchEvent(new CustomEvent('prepstack:render'))
  }
  function routeFor(next) { return (next === 'analysis' ? 'plan' : next) + ((next === 'results' || next === 'evidence') && result ? '?run=' + encodeURIComponent(result.id) : '') }
  function go(next) { view = next === 'plan' ? 'analysis' : next; location.hash = routeFor(view); render(); content.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  function readRoute() {
    const [path, query] = location.hash.slice(1).split('?')
    const next = path === 'plan' ? 'analysis' : path
    const runId = new URLSearchParams(query || '').get('run')
    if ((next === 'results' || next === 'evidence') && runId) result = saved.find(r => r.id === runId) || null
    if (Object.hasOwn(titles, next)) view = next
  }
  function metrics(p) { return `<div class="metrics"><div class="metric"><span>Records</span><strong>${fmt(p.rowCount)}</strong><small>observed rows</small></div><div class="metric"><span>Fields</span><strong>${p.columns.length}</strong><small>columns in this version</small></div><div class="metric"><span>Missing values</span><strong>${fmt(p.missing)}</strong><small>blank cells observed</small></div><div class="metric"><span>Numeric measures</span><strong>${p.numeric.length}</strong><small>excluding likely identifiers</small></div></div>` }
  function renderOverview() {
    const p = profile()
    return `<div class="hero-card"><span class="eyebrow purple">YOUR DATA JOURNEY · PORTFOLIO DEMO</span><h2>Turn a file into a clearer next step.</h2><p>Explore what is in the data, review quality signals, decide what to prepare, then run a small set of understandable analyses. This interactive showcase processes data only in your browser.</p><div class="button-row"><button class="button primary" data-action="start">Explore the sample dataset <span>→</span></button><button class="button" data-action="upload">Upload a CSV</button><span class="tag sample">LOCAL ONLY · NO SERVER</span></div></div>
      ${metrics(p)}
      <div class="section-heading"><div><h2>How PREPSTACK guides the work</h2><p>Each stage carries evidence forward so users can see what is observed and what still needs a decision.</p></div></div>
      <div class="card-grid"><article class="card step-card"><span class="step-num">01</span><h3>Understand the source</h3><p>Profile fields, preview rows, and surface relevant quality findings.</p></article><article class="card step-card"><span class="step-num">02</span><h3>Prepare deliberately</h3><p>Review proposed cleaning actions. Changes apply only when you choose them.</p></article><article class="card step-card"><span class="step-num">03</span><h3>Match a useful analysis</h3><p>Your selected goal and available fields shape a bundle with clear readiness.</p></article></div>
      <div class="section-heading"><div><h2>Choose what you want to understand</h2><p>Pick one or more goals. The analysis plan updates to reflect your choice and the current data.</p></div></div>
      ${goalPicker()}<div class="button-row"><button class="button dark" data-action="analysis">View my analysis plan →</button></div>`
  }
  function goalPicker() { return `<div class="goal-grid">${goalOptions.map((goal) => `<button class="goal-option ${goals.includes(goal.id) ? 'selected' : ''}" data-goal="${goal.id}" aria-pressed="${goals.includes(goal.id)}"><strong>${esc(goal.title)}</strong><small>${esc(goal.detail)}</small></button>`).join('')}</div>` }
  function meaningPanel() {
    return '<div class="surface"><h3>Field meanings</h3><p class="small">Names suggest meanings; only you can confirm them. Confirmation records your review, not external validation.</p>' + profile().columns.map(c => '<div class="meaning-row"><span><strong>' + esc(c.name) + '</strong><small>Suggested meaning: ' + esc(c.name.replaceAll('_',' ')) + '</small></span><button class="button" data-confirm="' + esc(c.name) + '" ' + (meanings[c.name] ? 'disabled' : '') + '>' + (meanings[c.name] ? 'Confirmed by you' : 'Confirm meaning') + '</button></div>').join('') + '</div>'
  }
  function renderProfile() {
    const p = profile()
    return `<div class="section-heading"><div><span class="eyebrow purple">STAGE 01 · DATA PROFILE</span><h2>What is in this dataset?</h2><p>Types are inferred from the values in this browser. A detected type does not confirm what a field means.</p></div><button class="button" data-action="upload">Choose another CSV</button></div>${metrics(p)}<div class="surface"><div class="section-heading"><div><h3>Field profile</h3><p>${fmt(p.rowCount)} rows inspected · ${p.columns.length} columns</p></div><span class="tag ready">PROFILED IN BROWSER</span></div><div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable data table"><table><thead><tr><th>Field</th><th>Observed type</th><th>Filled</th><th>Blank</th><th>Distinct values</th><th>Observed range / examples</th></tr></thead><tbody>${p.columns.map((c) => `<tr><td><strong>${esc(c.name)}</strong>${c.idLike ? ' <span class="tag sample">ID-LIKE</span>' : ''}</td><td>${c.type}</td><td>${fmt(c.values.length)}</td><td>${fmt(c.missing)}</td><td>${fmt(c.distinct)}</td><td>${esc(c.type === 'Numeric' ? `${fmt(Math.min(...c.nums))} – ${fmt(Math.max(...c.nums))}` : c.values.slice(0, 3).join(' · '))}</td></tr>`).join('')}</tbody></table></div></div><div class="section-heading"><div><h2>Preview</h2><p>First five rows from the current in-browser dataset.</p></div></div>${tablePreview(activeRows(), p.headers, 5)}${meaningPanel()}`
  }
  function tablePreview(data, headers, limit = 5) { return `<div class="surface table-scroll" tabindex="0" role="region" aria-label="Scrollable dataset preview"><table><thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join('')}</tr></thead><tbody>${data.slice(0, limit).map((row) => `<tr>${headers.map((header) => `<td>${esc(row[header]) || '<span class="muted">blank</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` }
  function analyzeQuality(data = activeRows()) {
    const p = profileData(data); const duplicateKeys = new Map(); let duplicates = 0
    data.forEach((row) => { const key = JSON.stringify(p.headers.map((header) => row[header])); const count = duplicateKeys.get(key) ?? 0; duplicateKeys.set(key, count + 1); if (count) duplicates += 1 })
    const missingFields = p.columns.filter((column) => column.missing).map((column) => ({ name: column.name, count: column.missing }))
    const outliers = p.numeric.flatMap((column) => {
      const sorted = [...column.nums].sort((a, b) => a - b); const median = sorted[Math.floor(sorted.length / 2)]; const deviations = sorted.map((value) => Math.abs(value - median)).sort((a, b) => a - b); const mad = deviations[Math.floor(deviations.length / 2)]
      if (!mad) return []
      const found = column.nums.filter((value) => Math.abs(.6745 * (value - median) / mad) > 3.5).length
      return found ? [{ name: column.name, count: found }] : []
    })
    const variants = p.columns.flatMap((column) => {
      if (column.type !== 'Text') return []
      const normalized = new Map()
      for (const value of column.values) { const key = value.trim().toLowerCase(); if (!normalized.has(key)) normalized.set(key, new Set()); normalized.get(key).add(value) }
      const count = [...normalized.values()].filter((set) => set.size > 1).length
      return count ? [{ name: column.name, count }] : []
    })
    return { p, duplicates, missingFields, outliers, variants }
  }
  function renderQuality() {
    const q = analyzeQuality(); findings = q
    const cards = []
    if (q.duplicates) cards.push({ severity: 'observed', title: 'Repeated rows', count: q.duplicates, detail: 'Exact duplicate rows after the first copy. Review before removal.' })
    if (q.missingFields.length) cards.push({ severity: 'observed', title: 'Blank values', count: q.p.missing, detail: `${q.missingFields.map((f) => `${f.name} (${f.count})`).join(', ')} contain blank cells.` })
    q.outliers.forEach((item) => cards.push({ severity: 'heuristic', title: `Potential extreme values in “${item.name}”`, count: item.count, detail: 'A robust screening heuristic flagged values for review. They are not automatically errors.' }))
    q.variants.forEach((item) => cards.push({ severity: 'heuristic', title: `Text variants in “${item.name}”`, count: item.count, detail: 'Values differ by capitalization or surrounding spaces. No values have been changed.' }))
    if (!cards.length) cards.push({ severity: 'observed', title: 'No review findings in this sample', count: 0, detail: 'The demo checks blanks, exact repeated rows, text case/space variants, and robust numeric extremes.' })
    return `<div class="section-heading"><div><span class="eyebrow purple">STAGE 02 · DATA QUALITY</span><h2>Review what stands out</h2><p>Observed facts and heuristic clues are separated. PREPSTACK does not change values from a quality flag alone.</p></div></div>${metrics(q.p)}<div class="method-list">${cards.map((item) => `<article class="card"><div style="display:flex;justify-content:space-between;gap:12px"><div><span class="eyebrow ${item.severity === 'heuristic' ? 'purple' : ''}">${item.severity.toUpperCase()} · ${fmt(item.count)} AFFECTED</span><h3 style="margin-top:9px">${esc(item.title)}</h3><p>${esc(item.detail)}</p></div><span class="tag ${item.severity === 'observed' ? 'ready' : 'limited'}">REVIEW</span></div></article>`).join('')}</div><div class="button-row"><button class="button primary" data-action="preparation">Review preparation options →</button></div>`
  }
  function preparationComparison() {
    if (!preparationDone && !cleanedRows) return ''
    return '<details><summary>Inspect executed changes · source vs prepared version</summary><div class="comparison"><div><small>Before · original source</small><strong>' + fmt(rows.length) + ' records</strong><p class="small">' + profileData(rows).missing + ' blank cells</p></div><div><small>After · current version v' + version + '</small><strong>' + fmt(activeRows().length) + ' records</strong><p class="small">' + profile().missing + ' blank cells</p></div></div><p class="small">Only selected supported changes were executed. Missing values were not filled. The original source remains available.</p></details>'
  }
  function renderPreparation() {
    const q = analyzeQuality(); const options = []
    if (q.duplicates) options.push({ id: 'duplicates', title: `Remove ${q.duplicates} exact duplicate row${q.duplicates === 1 ? '' : 's'}`, detail: 'Keeps the first occurrence of each fully identical row.', safe: true })
    if (q.missingFields.length) options.push({ id: 'missing', title: `Review ${fmt(q.p.missing)} blank cells`, detail: 'No values are inferred. Choose to leave them as-is for this demo.', safe: false })
    if (q.variants.length) options.push({ id: 'trim', title: 'Trim surrounding whitespace', detail: 'This browser demo can trim outer spaces; case remains unchanged; inspect the resulting preview.', safe: false })
    if (!options.length) options.push({ id: 'none', title: 'No suggested change is needed', detail: 'No supported duplicate or text-variant preparation action was detected.', safe: true })
    return `<div class="section-heading"><div><span class="eyebrow purple">STAGE 02 · PREPARATION</span><h2>Choose what to prepare</h2><p>Changes below apply to an in-memory copy for this browser session only. The uploaded source remains unchanged.</p></div>${preparationDone ? '<span class="tag ready">Completed · preview updated</span>' : ''}</div><div class="callout">Preparation options are based on the current file. Nothing is changed until you select an action and apply it.</div>${preparationComparison()}<div class="section-heading"><div><h3>Suggested actions</h3><p>Items that need a policy decision remain unchanged unless you select them.</p></div></div><div class="check-list">${options.map((option) => `<label class="check-row"><input type="checkbox" data-clean="${option.id}" ${option.id === 'none' ? 'disabled' : ''}><span><strong>${esc(option.title)}</strong><br><span class="muted">${esc(option.detail)}</span></span><span class="tag limited">Proposed · not executed</span></label>`).join('')}</div><div class="button-row"><button class="button primary" data-action="apply-cleaning">Apply selected to preview</button><button class="button" data-action="quality">Back to findings</button></div>${preparationDone ? `<div class="section-heading"><div><h3>Prepared preview</h3><p>${fmt(activeRows().length)} rows in the current preview.</p></div><button class="button" data-action="undo-cleaning">Restore original file</button></div>${tablePreview(activeRows(), Object.keys(activeRows()[0] ?? {}), 6)}` : ''}`
  }
  function selectedMethods() {
    const p = profile(); const ids = new Set(goals)
    if (!ids.size) ids.add('explore')
    return methodCatalog.filter((method) => method.group.split(' ').some((goal) => ids.has(goal))).map((method) => ({ ...method, ...evaluate(method, p) }))
  }
  function renderAnalysis() {
    const methods = selectedMethods(); const runnable = methods.filter((item) => item.state !== 'blocked').length
    return `<div class="hero-card"><span class="eyebrow purple">STAGE 03 · PERSONALIZED ANALYSIS PLAN</span><h2>Your goal shapes the analysis bundle.</h2><p>Choose what you want to understand. PREPSTACK checks those methods against the available fields and tells you what can run, what is limited, and what is missing.</p>${goalPicker()}<div class="metrics" style="margin-bottom:0"><div class="metric"><span>Can run or review</span><strong>${runnable}</strong><small>methods supported by this file</small></div><div class="metric"><span>Needs more data</span><strong>${methods.length - runnable}</strong><small>blocked until fields are available</small></div><div class="metric"><span>Goal selected</span><strong>${goals.length}</strong><small>analysis directions</small></div><div class="metric"><span>Calculations run</span><strong>${saved.filter(r => r.version === version).length}</strong><small>completed on this version</small></div></div></div>
      <div class="section-heading"><div><h2>Methods matched to your goal</h2><p>Each method is checked against this dataset before it runs.</p></div></div><div class="method-list">${methods.map((method) => `<article class="method-card"><div><h3>${esc(method.title)}</h3><p>${esc(method.explain)}${method.blockers.length ? ` Missing: ${esc(method.blockers.join(' '))}` : ''}</p></div><div class="method-status">${statusTag(method.state)}${method.state !== 'blocked' ? `<button class="button ${selectedMethod === method.id ? 'primary' : ''}" data-run="${method.id}">${result?.method === method.id ? 'Run again' : 'Run analysis'} →</button>` : ''}</div></article>`).join('')}</div><div class="callout amber" style="margin-top:14px">A runnable status means required fields are available. It does not establish that the fields mean what their names suggest. Limited methods show important interpretation boundaries.</div>`
  }

  function quantile(values, q) {
    const sorted = [...values].sort((a, b) => a - b); const position = (sorted.length - 1) * q; const base = Math.floor(position); const remainder = position - base
    return sorted[base + 1] === undefined ? sorted[base] : sorted[base] + remainder * (sorted[base + 1] - sorted[base])
  }
  function runMethod(methodId) {
    const method = methodCatalog.find((item) => item.id === methodId)
    if (!method) return
    const readiness = evaluate(method)
    if (readiness.state === 'blocked') { toast(readiness.blockers.join(' ')); return }
    const p = profile(); const data = activeRows(); const firstNumeric = p.numeric[0]; const secondNumeric = p.numeric[1] ?? firstNumeric; const date = p.dates[0]; const category = p.categories[0]
    let payload
    if (methodId === 'exploratory-data-review') payload = { kind: methodId, rows: data.length, fields: p.columns.length, missingCells: p.missing, measures: p.numeric.map((column) => column.name), findings: analyzeQuality(data) }
    else if (methodId === 'numeric-profile') payload = { kind: methodId, columns: p.numeric.map((column) => ({ name: column.name, count: column.nums.length, missing: column.missing, min: Math.min(...column.nums), max: Math.max(...column.nums), mean: column.nums.reduce((s, n) => s + n, 0) / column.nums.length })) }
    else if (methodId === 'distribution-quantiles') payload = { kind: methodId, columns: p.numeric.map((column) => ({ name: column.name, min: Math.min(...column.nums), q1: quantile(column.nums, .25), median: quantile(column.nums, .5), q3: quantile(column.nums, .75), max: Math.max(...column.nums) })) }
    else if (methodId === 'anomaly-detection') payload = { kind: methodId, columns: p.numeric.map((column) => { const median = quantile(column.nums, .5); const mad = quantile(column.nums.map((value) => Math.abs(value - median)), .5); const flagged = mad ? data.map((row, index) => ({ index, value: valueAt(row, column.name) === '' ? NaN : Number(row[column.name]) })).filter((item) => Number.isFinite(item.value) && Math.abs(.6745 * (item.value - median) / mad) > 3.5) : []; return { name: column.name, count: flagged.length, examples: flagged.slice(0, 4).map((item) => ({ record: item.index + 2, value: item.value, date: date ? data[item.index][date.name] : null })) } }) }
    else if (methodId === 'date-comparison') payload = grouped(data, date.name, firstNumeric.name, 'date')
    else if (methodId === 'category-comparison') payload = grouped(data, category.name, firstNumeric.name, 'category')
    else if (methodId === 'change-point-analysis') payload = changePointResult(dailySeries(data, date.name, firstNumeric.name))
    else if (methodId === 'process-control-drift') payload = controlChartResult(dailySeries(data, date.name, firstNumeric.name), 60)
    else if (methodId === 'open-text-theme-analysis') payload = { kind: methodId, topics: textTopics(data, p.text[0].name) }
    else payload = { kind: methodId, summary: `${method.title} ran against ${data.length} in-memory rows.` }
    selectedMethod = methodId
    result = { id: Date.now().toString(), version, method: methodId, title: method.title, payload, createdAt: new Date().toISOString(), source: datasetName, scope: data.length }
    saved.unshift(result); saved = saved.slice(0, 20)
    go('results'); toast(`${method.title} finished in your browser.`)
  }
  function grouped(data, groupField, valueField, kind) {
    const groups = new Map()
    for (const row of data) {
      const key = valueAt(row, groupField); const value = valueAt(row, valueField) === '' ? NaN : Number(valueAt(row, valueField))
      if (!key || !Number.isFinite(value)) continue
      const group = groups.get(key) ?? []; group.push(value); groups.set(key, group)
    }
    const entries = [...groups.entries()].map(([key, values]) => ({ label: key, count: values.length, total: values.reduce((sum, value) => sum + value, 0), mean: values.reduce((sum, value) => sum + value, 0) / values.length })).sort((a, b) => a.label.localeCompare(b.label))
    return { kind, groupField, valueField, entries }
  }
  function dailySeries(data, dateField, valueField) {
    const values = new Map()
    data.forEach((row) => { const date = valueAt(row, dateField); const value = Number(valueAt(row, valueField)); if (date && Number.isFinite(value)) values.set(date, value) })
    return [...values].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }))
  }
  function changePointResult(series) {
    const values = series.map((item) => item.value)
    const minimumSegment = 3
    let best = { split: -1, error: Infinity, beforeMean: 0, afterMean: 0 }
    for (let split = minimumSegment; split <= values.length - minimumSegment; split += 1) {
      const before = values.slice(0, split); const after = values.slice(split)
      const beforeMean = before.reduce((sum, value) => sum + value, 0) / before.length
      const afterMean = after.reduce((sum, value) => sum + value, 0) / after.length
      const error = before.reduce((sum, value) => sum + (value - beforeMean) ** 2, 0) + after.reduce((sum, value) => sum + (value - afterMean) ** 2, 0)
      if (error < best.error) best = { split, error, beforeMean, afterMean }
    }
    return { kind: 'change-point-analysis', series, splitDate: series[best.split]?.date ?? null, beforeMean: best.beforeMean, afterMean: best.afterMean, meanChange: best.afterMean - best.beforeMean, note: 'Exploratory single mean-shift scan; no significance or causal claim.' }
  }
  function controlChartResult(series, baselineCount) {
    const baseline = series.slice(0, baselineCount).map((item) => item.value)
    const center = baseline.reduce((sum, value) => sum + value, 0) / baseline.length
    const meanMovingRange = baseline.slice(1).reduce((sum, value, index) => sum + Math.abs(value - baseline[index]), 0) / (baseline.length - 1)
    const sigmaEstimate = meanMovingRange / 1.128
    const lowerLimit = center - 3 * sigmaEstimate
    const upperLimit = center + 3 * sigmaEstimate
    const signals = series.slice(baselineCount).map((item, offset) => ({ ...item, index: baselineCount + offset })).filter((item) => item.value < lowerLimit || item.value > upperLimit)
    return { kind: 'process-control-drift', series, baselineCount, center, lowerLimit, upperLimit, signals, note: 'Individuals chart limits use the first 60 observations as the declared baseline. Signals prompt review; they do not prove drift or its cause.' }
  }
  function textTopics(data, field) {
    const words = new Map()
    data.forEach((row) => {
      const normalized = valueAt(row, field).toLowerCase()
      const key = normalized.includes('dashboard') ? 'Dashboard performance' : normalized.includes('search') ? 'Search experience' : normalized.includes('mobile') ? 'Mobile usability' : normalized.includes('support') ? 'Support response' : normalized.includes('export') ? 'Export workflow' : normalized.includes('notification') ? 'Notification timing' : 'Other feedback'
      words.set(key, (words.get(key) ?? 0) + 1)
    })
    return [...words.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count)
  }
  function renderResults() {
    if (!result) return `<div class="section-heading"><div><span class="eyebrow purple">STAGE 04 · RESULTS</span><h2>Your analysis dashboard</h2><p>Run a supported method from the analysis plan to see its saved result here.</p></div></div><div class="surface empty-state"><strong>No analysis has been run yet</strong>Choose a method from your plan. A run will create an interactive result dashboard in this browser.</div><button class="button primary" data-action="analysis">Back to analysis plan →</button>`
    const payload = result.payload
    let body = ''
    if (payload.columns) body = `<div class="result-stats">${payload.columns.map((item) => `<div class="result-stat"><small>${esc(item.name)} · ${item.count ?? activeRows().length} values</small><strong>${item.examples ? `${item.count} flagged` : item.q1 !== undefined ? `Q1 ${fmt(item.q1)} · Median ${fmt(item.median)} · Q3 ${fmt(item.q3)}` : `Mean ${fmt(item.mean)}`}</strong><small>${item.min !== undefined ? `Range ${fmt(item.min)} to ${fmt(item.max)}` : `Blank: ${item.missing}`}</small></div>`).join('')}</div>`
    else if (payload.entries) { const max = Math.max(...payload.entries.map((entry) => entry.mean), 0.00001); body = `<div class="bar-list">${payload.entries.map((item) => `<div class="bar-row"><span>${esc(item.label)}</span><div class="bar-track"><i style="width:${Math.max(3, item.mean / max * 100)}%"></i></div><strong>${fmt(item.mean)}</strong></div>`).join('')}</div><p class="small muted">${esc(payload.valueField)} summarized by ${esc(payload.groupField)} · ${fmt(payload.entries.reduce((sum, entry) => sum + entry.count, 0))} rows included.</p>` }
    else if (payload.topics) { const max = Math.max(...payload.topics.map((item) => item.count), 1); body = `<div class="bar-list">${payload.topics.map((item) => `<div class="bar-row"><span>${esc(item.label)}</span><div class="bar-track"><i style="width:${item.count / max * 100}%"></i></div><strong>${item.count}</strong></div>`).join('')}</div><p class="small muted">Simple keyword grouping for this portfolio demonstration. It is not semantic clustering, validated themes, or sentiment analysis.</p>` }
    else if (payload.series) { const series = payload.series; const mean = series.reduce((s, item) => s + item.value, 0) / series.length; const isControl = payload.kind === 'process-control-drift'; const signals = payload.signals ?? []; const details = isControl ? `<div class="result-stat"><small>Later points outside control limits</small><strong>${signals.length}</strong><small>Limits ${fmt(payload.lowerLimit)} to ${fmt(payload.upperLimit)}</small></div>` : `<div class="result-stat"><small>Candidate shift</small><strong>${esc(payload.splitDate ?? 'No split')}</strong><small>Mean change ${fmt(payload.meanChange ?? 0)}</small></div>`; body = `<div class="result-stats"><div class="result-stat"><small>Observed dates</small><strong>${fmt(series.length)}</strong></div><div class="result-stat"><small>Overall mean</small><strong>${fmt(mean)}</strong></div>${details}</div><div class="bar-list">${series.filter((_, index) => index % 8 === 0 || index === series.length - 1).map((item) => `<div class="bar-row"><span>${item.date}</span><div class="bar-track"><i style="width:${Math.max(4, Math.min(item.value / Math.max(...series.map((point) => point.value)) * 100, 100))}%"></i></div><strong>${fmt(item.value)}</strong></div>`).join('')}</div><p class="small muted">${esc(payload.note)} This visual is descriptive; it does not establish a cause.</p>` }
    else if (payload.findings) body = `<div class="result-stats"><div class="result-stat"><small>Rows reviewed</small><strong>${fmt(payload.rows)}</strong></div><div class="result-stat"><small>Fields</small><strong>${payload.fields}</strong></div><div class="result-stat"><small>Blank cells</small><strong>${fmt(payload.missingCells)}</strong></div></div><div class="callout" style="margin-top:13px">This review describes observed data and recorded quality clues. It does not run the other methods or invent business interpretations.</div>`
    else if (payload.series === undefined && payload.findings === undefined && payload.entries === undefined && payload.columns === undefined && payload.topics === undefined) body = `<pre class="small" style="white-space:pre-wrap">${esc(JSON.stringify(payload, null, 2))}</pre>`
    return `<div class="section-heading"><div><span class="eyebrow purple">STAGE 03 · CALCULATED RESULTS</span><h2>${esc(result.title)}</h2><p>Calculated locally from ${fmt(result.scope)} rows in <strong>${esc(result.source)}</strong> · v${result.version} · ${result.version === version ? 'current version' : 'older version — rerun for current data'}.</p></div><span class="tag ready">CALCULATED LOCALLY</span></div><div class="timeline">${['Overview','Profile','Quality','Preparation','Analysis','Results'].map((step, index) => `<button class="${index === 5 ? 'active' : ''}" data-goto="${['overview','profile','quality','preparation','analysis','results'][index]}">${step}</button>`).join('')}</div><div class="surface"><div class="section-heading"><div><h3>What the calculation found</h3><p>Source: ${esc(result.source)} · ${new Date(result.createdAt).toLocaleString()}</p></div><button class="button" data-action="export-result">Download result JSON ↓</button></div>${body}<div class="callout amber" style="margin-top:16px">Interpret results in context. Synthetic sample values are for demonstrating the interface and are not real-world conclusions.</div></div><div class="button-row"><button class="button dark" data-action="analysis">← Back to analysis plan</button><button class="button" data-action="overview">Return to overview</button></div>`
  }
  function renderEvidence() {
    return (result ? '<div class="surface selected-evidence"><span class="eyebrow">SELECTED RUN · ' + esc(result.id) + '</span><h3>' + esc(result.title) + '</h3><p class="small">' + esc(result.source) + ' · v' + result.version + ' · ' + result.scope + ' rows</p><button class="button" data-goto="results">Return to this result</button><details><summary>Inspect calculation payload</summary><pre>' + esc(JSON.stringify(result.payload,null,2)) + '</pre></details></div>' : '') + '<div class="section-heading"><div><h2>Calculation evidence</h2><p>Saved runs retain their original source and version. Up to 20 runs are stored locally.</p></div></div>' + (saved.length ? saved.map(r => '<article class="surface"><span class="tag ' + (r.version === version ? 'ready' : 'limited') + '">' + (r.version === version ? 'CURRENT VERSION' : 'Earlier dataset version') + '</span><h3>' + esc(r.title) + '</h3><p class="small">' + esc(r.source) + ' · v' + r.version + ' · ' + r.scope + ' rows · ' + esc(new Date(r.createdAt).toLocaleString()) + '</p><button class="button" data-open="' + r.id + '">Inspect saved result</button></article>').join('') : '<div class="surface empty-state"><strong>No evidence yet</strong>Run an eligible analysis to save its calculation and source version.<button class="button" data-goto="analysis">Choose an analysis</button></div>')
  }
  function evidenceSummary(r) {
    const p = r.payload
    if (p.columns) return p.columns.map(c => c.name + ': ' + (c.examples ? c.count + ' values flagged for review' : c.median !== undefined ? 'median ' + fmt(c.median) : 'mean ' + fmt(c.mean))).join('; ')
    if (p.entries) return p.entries.length + ' observed groups summarized using ' + p.valueField + '.'
    if (p.topics) return p.topics.map(t => t.label + ': ' + t.count).join('; ')
    if (p.signals) return p.signals.length + ' later observations fell outside the declared control limits.'
    if (p.splitDate) return 'Candidate mean shift at ' + p.splitDate + '; observed mean change ' + fmt(p.meanChange) + '.'
    return p.rows + ' records reviewed; ' + p.missingCells + ' blank cells observed.'
  }
  function renderInsights() {
    const current = saved.filter(r => r.version === version)
    return '<div class="section-heading"><div><h2>What the evidence supports</h2><p>Rule-based summaries of completed calculations. No AI response is simulated or generated.</p></div></div>' + (current.length ? current.map(r => '<article class="surface"><span class="tag ready">COMPLETED CALCULATION</span><h3>' + esc(r.title) + '</h3><p class="small">This run inspected ' + r.scope + ' rows from ' + esc(r.source) + ' v' + r.version + '. ' + esc(evidenceSummary(r)) + ' Inspect its evidence before drawing a business conclusion.</p><button class="button" data-open="' + r.id + '">Inspect evidence</button></article>').join('') : '<div class="surface empty-state"><strong>No current-version insights</strong>Complete an analysis on this version first.<button class="button" data-goto="analysis">Go to analysis plan</button></div>')
  }
  function renderRecommendations() {
    const q = analyzeQuality()
    return '<div class="section-heading"><div><h2>Suggested next steps</h2><p>Rule-based guidance, not executed actions or AI advice.</p></div></div><div class="surface"><span class="tag limited">PROPOSED · NOT EXECUTED</span><h3>Review the source before interpreting results</h3><p class="small">' + q.duplicates + ' exact duplicate rows and ' + q.p.missing + ' blank cells observed. Confirm field meanings and review quality findings before deciding on preparation.</p><div class="button-row"><button class="button" data-goto="profile">Review meanings</button><button class="button" data-goto="preparation">Review proposed preparation</button></div></div><div class="surface"><h3>Keep conclusions tied to a version</h3><p class="small">After preparation, rerun analyses on the new version. Older evidence stays available for comparison.</p><button class="button" data-goto="evidence">Review saved evidence</button></div>'
  }
  function renderDeliverables() {
    const current = saved.filter(r => r.version === version)
    return '<div class="section-heading"><div><h2>Deliverables</h2><p>Real local downloads. No server-side report generation or upload.</p></div></div><div class="surface report-preview"><span class="eyebrow purple">REPORT PREVIEW · CURRENT VERSION</span><h2>Investigation report</h2><p>' + esc(datasetName) + ' · v' + version + ' · ' + activeRows().length + ' records</p><p class="small">' + profile().columns.length + ' fields · ' + profile().missing + ' blank cells · ' + current.length + ' completed runs on this version.</p><h3>Included calculations</h3>' + (current.length ? '<ul>' + current.map(r => '<li>' + esc(r.title) + ' · ' + r.scope + ' rows</li>').join('') + '</ul>' : '<p class="small">No current-version calculation is available yet.</p>') + '<div class="callout">Synthetic sample data is illustrative. CSV results are calculated from your local file. This report does not infer causes or business decisions.</div><div class="button-row"><button class="button primary" data-report ' + (!current.length ? 'disabled' : '') + '>Download investigation JSON</button><button class="button" data-goto="analysis">' + (current.length ? 'Add another calculation' : 'Run an analysis to enable report') + '</button></div></div>'
  }
  function bindContent() {
    content.querySelectorAll('[data-confirm]').forEach(el => el.addEventListener('click', () => { meanings[el.dataset.confirm] = true; render(); toast('Field meaning confirmed by you.') }))
    content.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => { result = saved.find(r => r.id === el.dataset.open); go('results') }))
    content.querySelectorAll('[data-report]').forEach(el => el.addEventListener('click', () => { download('prepstack-investigation-v' + version + '.json', JSON.stringify({ dataset: datasetName, version, rowCount: activeRows().length, meanings, analyses: saved.filter(r => r.version === version), note: 'Local demo export; no causal inference.' }, null, 2), 'application/json'); toast('Investigation JSON download requested.') }))
    content.querySelectorAll('[data-action="start"]').forEach((el) => el.addEventListener('click', () => go('profile')))
    content.querySelectorAll('[data-action="upload"]').forEach((el) => el.addEventListener('click', () => $('#fileInput').click()))
    content.querySelectorAll('[data-action="analysis"]').forEach((el) => el.addEventListener('click', () => go('analysis')))
    content.querySelectorAll('[data-action="quality"]').forEach((el) => el.addEventListener('click', () => go('quality')))
    content.querySelectorAll('[data-action="preparation"]').forEach((el) => el.addEventListener('click', () => go('preparation')))
    content.querySelectorAll('[data-action="overview"]').forEach((el) => el.addEventListener('click', () => go('overview')))
    content.querySelectorAll('[data-goal]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.goal
      goals = goals.includes(id) ? goals.filter((item) => item !== id) : [...goals, id]
      if (!goals.length) goals = ['explore']
      render()
    }))
    content.querySelectorAll('[data-run]').forEach((el) => el.addEventListener('click', async () => { el.disabled = true; el.textContent = 'Calculating locally…'; content.setAttribute('aria-busy','true'); await new Promise(resolve => setTimeout(resolve, 180)); try { runMethod(el.dataset.run) } catch { toast('Calculation failed. Review your data and try again.'); render() } finally { content.removeAttribute('aria-busy') } }))
    content.querySelectorAll('[data-goto]').forEach((el) => el.addEventListener('click', () => go(el.dataset.goto)))
    content.querySelectorAll('[data-action="apply-cleaning"]').forEach((el) => el.addEventListener('click', applyCleaning))
    content.querySelectorAll('[data-action="undo-cleaning"]').forEach((el) => el.addEventListener('click', () => { cleanedRows = null; version += 1; preparationDone = false; toast('Original in-memory source restored.'); render() }))
    content.querySelectorAll('[data-action="export-result"]').forEach((el) => el.addEventListener('click', exportResult))
  }
  function applyCleaning() {
    const selected = [...content.querySelectorAll('[data-clean]:checked')].map((el) => el.dataset.clean)
    if (!selected.length || selected.includes('none')) { toast('Choose a preparation action first.'); return }
    let next = activeRows().map((row) => ({ ...row }))
    if (selected.includes('duplicates')) { const seen = new Set(); next = next.filter((row) => { const key = JSON.stringify(row); if (seen.has(key)) return false; seen.add(key); return true }) }
    if (selected.includes('trim')) next = next.map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value.trim()])))
    if (JSON.stringify(next) === JSON.stringify(activeRows())) { toast('No supported change was applied. Blank values remain unchanged.'); return }
    version += 1; cleanedRows = next; preparationDone = true; toast(`Preview updated to ${next.length.toLocaleString()} rows. Source is unchanged.`); render()
  }
  function exportResult() {
    if (!result) return
    download(`${result.method}-result.json`, JSON.stringify({ ...result, portfolioDemo: true, note: 'Browser-only illustrative result. Not a server-saved analysis.' }, null, 2), 'application/json')
  }
  function download(name, text, mime) {
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text], { type: mime })); link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 500)
  }

  nav.addEventListener('click', (event) => { const button = event.target.closest('[data-view]'); if (button) go(button.dataset.view) })
  $('#stageTabs').addEventListener('click', (event) => { const button = event.target.closest('[data-view]'); if (button) go(button.dataset.view) })
  $('#fileInput').addEventListener('change', async (event) => {
    const file = event.target.files?.[0]; if (!file) return
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Choose a CSV under 10 MB for this browser demo.')
      const parsed = parseCsv(await file.text())
      if (!parsed.length) throw new Error('The CSV contains a header but no data rows.')
      version += 1; meanings = {}; rows = parsed; cleanedRows = null; preparationDone = false; result = null; fileName = file.name; datasetName = file.name
      toast(`Loaded ${parsed.length.toLocaleString()} rows from ${file.name}. The file stayed in this browser.`); go('profile')
    } catch (error) { toast(error instanceof Error ? error.message : 'Could not read this CSV.') }
    event.target.value = ''
  })
  $('#resetDemo').addEventListener('click', () => { version = 1; saved = []; meanings = {}; rows = makeSampleRows(); cleanedRows = null; result = null; goals = ['explore']; view = 'overview'; fileName = ''; datasetName = 'Service quality · sample'; preparationDone = false; location.hash = 'overview'; toast('Sample workspace reset.'); render() })
  $('#exportButton').addEventListener('click', () => {
    if (result) exportResult()
    else download('prepstack-portfolio-demo-summary.json', JSON.stringify({ title: 'PREPSTACK browser-only portfolio demo', dataset: datasetName, rowCount: activeRows().length, profile: profile().columns.map(({ name, type, missing, distinct }) => ({ name, type, missing, distinct })), goals, note: 'No data leaves the browser.' }, null, 2), 'application/json')
  })
  $('#saveWorkspace').addEventListener('click', async () => { const button = $('#saveWorkspace'); button.disabled = true; button.textContent = 'Saving…'; await new Promise(resolve => setTimeout(resolve, 150)); persist(); button.disabled = false; button.textContent = 'Save workspace'; toast(persistenceError || 'Workspace saved locally on this device.'); if(persistenceError) render() })
  $('#mode').addEventListener('change', event => { mode = event.target.value; render(); toast('Presentation updated. Calculations are unchanged.') })
  window.addEventListener('hashchange', () => { readRoute(); render() })
  const settingsDialog = $('#settingsDialog')
  $('#openSettings').addEventListener('click', () => { $('#themePreference').value = window.prepstackTheme.get(); $('#themeStatus').textContent = 'Preference applies across every workspace view.'; settingsDialog.showModal() })
  $('#closeSettings').addEventListener('click', () => settingsDialog.close())
  settingsDialog.addEventListener('close', () => $('#openSettings').focus())
  $('#themePreference').addEventListener('change', event => { const savedPreference = window.prepstackTheme.set(event.target.value); $('#themeStatus').textContent = savedPreference ? 'Appearance saved on this device.' : 'Appearance applied for this session. Local storage is unavailable.' })
  window.prepstackApp = { go, save: persist, applyOnboarding(context) { mode=context.mode; const mapping={explore:'explore',performance:'performance',compare:'compare',customer:'performance',product:'feature'}; goals=[...new Set(context.goals.map(id=>mapping[id]).filter(Boolean))]; if(!goals.length) goals=['explore']; render() }, state: () => ({ view, mode, version, datasetName, result, rows: activeRows().length, saved }) }
  readRoute()
  render()
})()
