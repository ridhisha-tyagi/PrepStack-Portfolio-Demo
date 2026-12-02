/* Guided portfolio experience. Calculations and saved state stay in app.js. */
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const button = (label, action, primary = false, extra = '') => `<button class="button ${primary ? 'primary' : ''}" data-action="${action}" ${extra}>${label}</button>`
  const actions = (...items) => `<div class="action-group">${items.join('')}</div>`
  const tag = (label, type = 'neutral') => `<span class="tag ${type}">${esc(label)}</span>`
  const panel = (title, body) => `<section class="surface"><h3>${esc(title)}</h3>${body}</section>`
  const heading = (label, title, copy) => `<header class="screen-heading section-heading"><div class="screen-heading-copy"><span class="eyebrow">${esc(label)}</span><h2>${esc(title)}</h2><p>${esc(copy)}</p></div></header>`
  const goalNames = {explore:'Explore patterns',performance:'Track performance',compare:'Compare groups',customer:'Understand customer activity',product:'Understand product performance'}
  const bundles = {
    explore:{title:'Data discovery',methods:['numeric','category','date']},
    performance:{title:'Business performance',methods:['category','date','numeric']},
    compare:{title:'Business comparison',methods:['category','date','numeric']},
    customer:{title:'Customer activity',methods:['category','date','retention']},
    product:{title:'Product performance',methods:['category','date','adoption']}
  }
  function bundle(goals = []) {
    const selected = goals.filter(id => bundles[id])
    const chosen = selected.length ? selected : ['explore']
    return {title:chosen.length === 1 ? bundles[chosen[0]].title : 'Your analysis bundle',goals:chosen.map(id => goalNames[id]),methods:[...new Set(chosen.flatMap(id => bundles[id].methods))]}
  }
  const methodNames = {category:'Category comparison',date:'Date comparison',numeric:'Numeric profile',retention:'Customer retention',adoption:'Product adoption'}
  function overview(c) {
    if (!c.hasData) return heading('LET’S BEGIN','Turn data into a clear next step.','Explore a retail business from its first upload to a finished report.') +
      `<section class="surface demo-entry"><div><span class="eyebrow">READY-TO-EXPLORE SAMPLE</span><h3>Retail performance investigation</h3><p>Orders, products, regions, and revenue. Follow a complete investigation with a few clicks.</p><p class="small muted">1,000 orders · 8 columns · January–June 2025</p>${actions(button('Inject demo data','inject-demo',true),button('Demo data preview','demo-preview'),button('Upload your data','upload'))}</div><ol class="demo-itinerary"><li>Understand your data</li><li>Approve preparation</li><li>Match and analyze</li><li>Explore deliverables</li></ol></section>` +
      `<p class="small muted">No datasets in this workspace yet.</p>`
    const q = c.diagnostics
    return heading('YOUR INVESTIGATION','Your data is ready to explore.','Start with the preview, then review what needs attention.') +
      panel(c.dataset.name,`<div class="experience-metrics"><div><strong>${c.rowCount.toLocaleString('en-IN')}</strong><span>orders</span></div><div><strong>${c.columnCount}</strong><span>columns</span></div><div><strong>${q.missing}</strong><span>blank cells</span></div><div><strong>${c.currentRuns.length}</strong><span>completed analyses</span></div></div>${actions(button('Demo data preview','demo-preview'),button('Open data profile','profile',true),button('Upload / replace source','upload'))}`) +
      panel(c.bundle.title,`<p>${esc(c.bundle.goals.join(' · '))}</p>${c.question ? `<p>${esc(c.question)}</p>` : ''}<p class="small muted">${c.prepared ? 'Preparation completed. Continue with your matched analysis bundle.' : 'Review the quality findings before preparing your data.'}</p>${actions(button(c.reviewCompleted ? 'Open analysis plan' : 'Review data quality',c.reviewCompleted ? 'analysis' : 'quality',true))}`)
  }
  function profile(c) {
    return heading('DATA PROFILE','Get to know your data.','See the fields available for your investigation.') +
      c.versionPicker() + c.table(c.profile.map(f => ({Field:f.name,Type:f.type,'Missing values':f.missing,'Distinct values':f.distinct,'Confirmed meaning':c.roles[f.name]||'Not confirmed'}))) + `<details><summary>Confirm field meanings</summary><p class="small">Review a field’s role before confirming it.</p>${c.profile.map((f,i)=>`<div class="meaning-row"><strong>${esc(f.name)}</strong><label class="sr-only" for="role${i}">Role for ${esc(f.name)}</label><select id="role${i}"><option value="">Select a role</option>${['Identifier','Date','Category','Measure','Other'].map(role=>`<option ${c.roles[f.name]===role?'selected':''}>${role}</option>`).join('')}</select>${button('Confirm role','confirm-role',false,`data-field="${esc(f.name)}" data-index="${i}"`)}</div>`).join('')}</details>` +
      actions(button('Demo data preview','demo-preview'),button('Review data quality','quality',true))
  }
  function quality(c) {
    const q = c.diagnostics
    const affected = [...new Set(q.whitespace.map(cell => cell.field))]
    return heading('DATA QUALITY','A few things to review.','Review the suggestions, then approve the changes you want to make.') +
      panel('Suggested preparation',`<div class="review-item"><div><h4>Remove extra spaces</h4><p>${q.whitespace.length} cells${affected.length ? ` in ${esc(affected.join(', '))}` : ''}. Values keep their original meaning.</p></div>${tag(q.whitespace.length ? (c.approvedTrim ? 'Approved · not executed' : 'Proposed') : 'No changes needed',q.whitespace.length ? 'limited' : 'ready')}</div><div class="review-item"><div><h4>Keep missing values visible</h4><p>${q.missing} blank cells. No replacement will be guessed. ${esc(c.profile.filter(f=>f.missing).map(f=>f.name+' ('+f.missing+')').join(', '))}</p></div>${tag(q.missing ? (c.decisions.missing ? 'Acknowledged · unresolved' : 'Retain blanks') : 'Complete',q.missing ? 'limited' : 'ready')}</div><details><summary>See affected values</summary>${c.table(q.whitespace.slice(0,12).map(cell => ({Record:cell.record,Field:cell.field,Before:JSON.stringify(cell.before),After:JSON.stringify(cell.after)})))}</details>`) +
      panel('Review other fields',`<p>${c.profile.filter(f => f.type === 'Date').map(f => esc(f.name)).join(', ') || 'No date field detected'}${c.profile.some(f => f.type === 'Date') ? ' · consistent date format detected.' : '.'}</p><p class="small muted">Only the changes shown above will be applied.</p>`) +
      actions(button('Back to data profile','profile'),button(c.reviewCompleted ? 'Continue to Preparation' : 'Approve and continue','approve-preparation',true))
  }
  function preparation(c) {
    const source = c.preparationSource
    return heading('PREPARATION',c.prepared ? 'Your prepared data is ready.' : 'Review before you prepare.',c.prepared ? 'Your original data is retained. Continue to field matching.' : 'Check the approved changes before applying them.') +
      panel(c.prepared ? 'Preparation completed' : 'Approved changes',`<p>${source.changes.length} cells ${c.prepared ? 'updated' : 'to trim'} · ${c.rowCount.toLocaleString('en-IN')} records retained · ${c.diagnostics.missing} blanks ${c.prepared ? 'remain' : 'will remain'}.</p>${tag(c.prepared ? 'Completed preparation' : c.reviewCompleted ? 'Approved · not executed' : 'Review needed',c.prepared ? 'ready' : 'limited')}${!c.reviewCompleted && !c.prepared ? actions(button('Review quality decisions','quality')) : ''}`) +
      panel(c.prepared ? 'Before and after' : 'Change preview',c.table(source.changes.slice(0,12).map(cell => ({Record:cell.record,Field:cell.field,Before:JSON.stringify(cell.before),After:JSON.stringify(cell.after)})))) +
      actions(button('Back to quality review','quality'),c.prepared ? button('Continue to Analysis Plan','analysis',true) : button('Apply approved preparation','apply',true,!c.approvedTrim ? 'disabled' : '')) +
      (!source.changes.length && !c.prepared ? actions(button('Continue to Analysis Plan','analysis',true,!c.reviewCompleted ? 'disabled' : '')) : '') + `<details><summary>More preparation options</summary>${c.additionalChecks()}</details>`
  }
  function plan(c) {
    const eligible = c.bundle.methods.filter(id => c.eligibility(id).ok)
    const mappings = eligible.flatMap(id => {
      const inputs = c.inputs(id)
      return (id === 'numeric' ? [['First numeric measure',inputs.measure],['Second numeric measure',inputs.second]] : [[id === 'date' ? 'Date' : 'Category',inputs.group],['Numeric measure',inputs.measure]]).map(([required,field]) => ({Analysis:methodNames[id],'Required variable':required,'Matched field':field}))
    })
    return heading('YOUR ANALYSIS BUNDLE',c.bundle.title,'Your goals guide the bundle. Your data determines which analyses are ready.') +
      `<p class="small muted">${esc(c.bundle.goals.join(' · '))}</p>` +
      panel('Match your fields',c.table(mappings)+actions(button(c.matched ? 'Field matches confirmed' : 'Confirm field matches','confirm-matches',!c.matched,c.matched || !eligible.length ? 'disabled' : ''))+(!c.reviewCompleted ? `<p class="small">Prepare or review your data before running the bundle.</p>${button('Review data quality','quality')}` : '')) +
      `<div class="method-list">${c.bundle.methods.map(id => {
        const e = c.eligibility(id), inputs = c.inputs(id)
        return `<article class="method-card"><div><h3>${methodNames[id]}</h3><p>${esc(c.methods[id].why)}</p>${e.ok ? `<details ${c.expandedMethods.has(id) ? 'open' : ''} data-method-details="${id}"><summary>Adjust matched fields</summary><div class="analysis-inputs">${id !== 'numeric' ? `<label>Group field<select data-method="${id}" data-input="group">${c.optionsFor(id === 'date' ? 'date' : 'group',inputs.group)}</select></label>` : ''}<label>Numeric measure<select data-method="${id}" data-input="measure">${c.optionsFor('numeric',inputs.measure)}</select></label>${id === 'numeric' ? `<label>Second measure<select data-method="${id}" data-input="second">${c.optionsFor('numeric',inputs.second)}</select></label>` : ''}</div></details>` : `<p class="small">${esc(e.reason)}</p>`}</div><div class="method-status">${tag(e.ok ? 'Eligible' : 'Blocked',e.ok ? 'eligible' : 'blocked')}${e.ok ? '' : button('See required data','required-data',false,`data-method="${id}"`)}</div></article>`
      }).join('')}</div>` +
      actions(button('Back to preparation','preparation'),button(`Run ${eligible.length} ready ${eligible.length === 1 ? 'analysis' : 'analyses'}`,'run-bundle',true,!eligible.length || !c.matched || !c.reviewCompleted || c.busy ? 'disabled' : ''))
  }
  function results(c) {
    const r = c.run
    const list = panel('Completed analyses',c.currentRuns.length ? c.runLinks(c.currentRuns) : `<p>Your completed analyses will appear here.</p>${button('Open analysis bundle','analysis',true)}`) + (c.otherRuns.length ? `<details><summary>Earlier saved analyses</summary>${c.runLinks(c.otherRuns)}</details>` : '')
    if (!r) return heading('RESULTS','Your investigation dashboard','Explore the results saved for this investigation.') + list + (c.selectedRun ? panel('This saved result is unavailable.',button('Back to analysis bundle','analysis')) : '')
    const earlier = r.datasetId === c.dataset.id && r.datasetVersionId < c.version.id
    return heading('RESULTS',r.title,`${r.source} · v${r.datasetVersionId}`) +
      (earlier ? `<p class="callout">Earlier dataset version · this result remains tied to v${r.datasetVersionId}.</p>` : r.datasetVersionId !== c.version.id || r.datasetId !== c.dataset.id ? `<p class="callout">This result uses a different dataset version.</p>` : '') +
      `<section class="surface run-dashboard" id="runDashboard"><div class="section-heading"><h3>Your dashboard</h3>${actions(button('Back to analysis bundle','analysis'),button('Maximize dashboard','maximize'))}</div>${tag('Completed calculation','ready')}${c.saved.metrics(r)}${c.saved.chart(r)}${c.saved.resultTable(r)}<details><summary>Method, validation, and limitations</summary><p>${esc(c.saved.explanation(r))}</p><p>${esc(r.validationStatus.status)} · ${esc(r.validationStatus.detail)}</p><p>${esc(r.limitations)}</p></details>${actions(button('View evidence','evidence'),button('Prepare deliverables','deliverables',true))}</section>` + list
  }
  function insight(c,recommendation = false) {
    const r = c.run
    if (!r) return heading(recommendation ? 'RECOMMENDATIONS' : 'INSIGHTS','Start with a completed analysis.','Run your bundle to see findings linked to its results.') + actions(button('Open analysis bundle','analysis',true))
    const o = r.savedOutput
    let title,copy,next
    if (o.valueField && o.rows.length) {
      const ranked = [...o.rows].sort((a,b) => b[o.valueField] - a[o.valueField])
      const top = ranked[0]
      title = `${top[o.labelField]} has the highest ${o.aggregation} of ${o.valueField}.`
      copy = `Its saved value is ${c.saved.format(top[o.valueField],o.valueUnit)} across ${top.Records} observations.`
      next = `Review ${top[o.labelField]} first to understand its contribution. Check cost and business context before changing investment or targets.`
    } else {
      const field = o.rows.find(row => row.Count > 0)
      title = field ? `${field.Field}: a clearer view of the range.` : 'No valid observations were available.'
      copy = field ? `Saved minimum: ${c.saved.format(field.Minimum,o.units?.[field.Field])}. Saved maximum: ${c.saved.format(field.Maximum,o.units?.[field.Field])}.` : 'Provide additional valid values before drawing conclusions.'
      next = 'Review the range and missing values before using this field for business targets.'
    }
    return heading(recommendation ? 'RECOMMENDATIONS' : 'INSIGHTS',recommendation ? 'A next step grounded in your results.' : 'What stands out?',`${r.title} · ${r.source} · v${r.datasetVersionId}`) + panel(recommendation ? 'Suggested next step' : title,`<p>${esc(recommendation ? next : copy)}</p>${recommendation ? `<p class="small">Based on: ${esc(title)}</p>` : ''}<details><summary>Why this appears</summary><p>${esc(o.valueField ? `Ranks the saved ${o.aggregation} values of ${o.valueField}; no causal conclusion is inferred.` : 'Uses the minimum and maximum recorded in this saved numeric profile.')}</p><p>${esc(r.limitations)}</p></details>${actions(button('Open supporting result','results'),button('View evidence','evidence'))}`)
  }
  function deliverables(c) {
    const r = c.run
    const mismatch = r && (r.datasetId !== c.dataset.id || r.datasetVersionId !== c.version.id)
    const choose = panel('Choose a completed analysis',c.currentRuns.length ? c.runLinks(c.currentRuns) : `<p>Run an analysis before preparing deliverables.</p>${button('Open analysis bundle','analysis',true)}`)
    if (!r) return heading('DELIVERABLES','Bring your investigation together.','Choose a completed analysis for your dashboard, report, and presentation.') + choose
    return heading('DELIVERABLES','Your work, ready to share.',`${r.title} · ${r.source} · v${r.datasetVersionId}`) +
      (mismatch ? `<div class="callout"><strong>Report contexts differ.</strong><p>The selected analysis belongs to an earlier or different dataset version.</p>${actions(button('Align workspace to saved run','align-run'))}</div>` : '') +
      `<div class="deliverable-grid">${panel('Interactive dashboard',`<p>Explore charts, compare values, and inspect the result table.</p>${button('Open dashboard','results',true)}`)}${panel('Investigation report',`<p>A readable summary with the result, method, and evidence.</p><p class="small muted">Download format: HTML</p>${actions(button('Preview report','report-preview',true),button('Download report','report-download'))}`)}${panel('Presentation',`<p>A concise slide preview for sharing the investigation.</p>${tag('Preview only')}${actions(button('Preview slides','slides-preview',true),button('Export presentation','presentation-export'))}`)}</div>` +
      `<details><summary>Customize your presentation</summary><form id="presentationForm"><label>Cover title<input name="title" value="${esc(r.title)}" required maxlength="100"></label><label>Subtitle<input name="subtitle" value="${esc(r.source)} · v${r.datasetVersionId}" maxlength="160"></label><label>Introduction<textarea name="introduction" maxlength="2000"></textarea></label>${r.analysisType==='category'&&r.savedOutput.rows.length<=10?'<label>Chart<select name="chart"><option value="bar">Horizontal bars</option><option value="column">Columns</option></select></label>':''}<button class="button">Preview customized slides</button></form></details><details><summary>Choose another analysis</summary>${c.runLinks(c.currentRuns)}</details><details><summary>Earlier or unrelated saved work</summary>${c.runLinks(c.otherRuns)}</details>`
  }
  function report(c) {
    const r = c.run
    return `<article class="report-document"><span class="eyebrow">PREPSTACK · INVESTIGATION REPORT</span><h2>${esc(r.title)}</h2><p>${esc(r.source)} · v${r.datasetVersionId}</p>${tag(r.synthetic ? 'Demo data' : 'Uploaded data')}${c.saved.metrics(r)}${c.saved.chart(r)}${c.table(r.savedOutput.rows)}<h3>Method</h3><p>${esc(c.saved.explanation(r))}</p><h3>Evidence</h3><p>Saved run ${esc(r.id)} · ${esc(r.executionTimestamp)}</p><h3>Limitations</h3><p>${esc(r.limitations)}</p></article>`
  }
  function slides(c) {
    const r = c.run
    return `<div class="slide-deck"><section class="slide-preview"><span class="eyebrow">01 · PREPSTACK</span><h2>${esc(r.title)}</h2><p>${esc(r.source)} · v${r.datasetVersionId}</p>${tag('Demo presentation')}</section><section class="slide-preview"><span class="eyebrow">02 · RESULTS</span>${c.saved.metrics(r)}${c.saved.chart(r)}</section><section class="slide-preview"><span class="eyebrow">03 · EVIDENCE & NEXT STEPS</span><p>${esc(c.saved.explanation(r))}</p><p>${esc(r.limitations)}</p><p class="small">Source: ${esc(r.id)}</p></section></div>`
  }
  window.PrepstackExperience = {bundle,overview,profile,quality,preparation,plan,results,insights:c=>insight(c),recommendations:c=>insight(c,true),deliverables,report,slides}
})()
