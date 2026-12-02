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
      `<section class="surface demo-entry"><div><span class="eyebrow">READY-TO-EXPLORE SAMPLE</span><h3>Retail performance investigation</h3><p>Orders, products, regions, and revenue. Follow a complete investigation with a few clicks.</p><p class="small muted">1,002 source rows · 1,000 unique orders · 8 columns · January–June 2025</p>${actions(button('Inject demo data','inject-demo',true),button('Demo data preview','demo-preview'),button('Upload your data','upload'))}</div><ol class="demo-itinerary"><li>Understand your data</li><li>Approve preparation</li><li>Match and analyze</li><li>Explore deliverables</li></ol></section>` +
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
    const p=c.cleaning;
    const item=(kind,title,copy,count)=>{const choice=c.decisions[kind],missing=kind==='missing';return '<div class="review-item"><div><h4>'+title+'</h4><p>'+count+' '+copy+'</p>'+(c.prepared?'':actions(button(missing?'Keep blank':'Apply change','cleaning-choice',false,'data-finding="'+kind+'" data-choice="'+(missing?'acknowledged':'approved')+'" aria-pressed="'+(choice===(missing?'acknowledged':'approved'))+'"'),button(missing?'Label Unknown':'Keep original','cleaning-choice',false,'data-finding="'+kind+'" data-choice="'+(missing?'unknown':'denied')+'" aria-pressed="'+(choice===(missing?'unknown':'denied'))+'"')))+'</div>'+tag(c.prepared?(missing?'Retain blanks · unresolved':'Kept original'):choice?(choice==='denied'?'Keep original':choice==='unknown'?'Unknown placeholder':missing?'Retain blanks':'Selected · not executed'):'Proposed',choice?'ready':'limited')+'</div>'};
    return heading('DATA QUALITY',c.prepared?'Review your prepared data.':'A few things to review.','Choose what to change. Your original data stays available.')+
      panel('Suggested preparation',[
        ['trim','Remove extra spaces','cells with surrounding whitespace.'],
        ['spelling','Standardize category spelling','sample cells: Stationary → Stationery.'],
        ['dates','Standardize date formats','sample dates: DD/MM/YYYY → YYYY-MM-DD. The sample uses day/month/year.'],
        ['duplicates','Remove exact duplicates','repeated rows. Keep the first occurrence; all field values must match.'],
        ['missing','Choose how to handle blanks','blank cells. '+c.profile.filter(f=>f.missing).map(f=>f.name+' ('+f.missing+')').join(', ')+'. Unknown is a label, not a recovered value.']
      ].map(([kind,title,copy])=>{const count=kind==='duplicates'?p.duplicates.length:p.changes.filter(cell=>cell.kind===kind).length;return count?item(kind,title,copy,count):''}).join('')||'<p>No changes are needed.</p>')+
      '<details><summary>Inspect suggested values</summary>'+c.table(p.changes.filter(cell=>cell.kind!=='missing').slice(0,20).map(cell=>({Record:cell.record,Field:cell.field,Before:JSON.stringify(cell.before),Suggested:JSON.stringify(cell.after)})))+'</details>'+
      actions(button('Back to data profile','profile'),c.prepared?button('Continue to Analysis Plan','analysis',true):button('Approve choices and continue','approve-preparation',true))+
      (!c.prepared?'<p class="small muted">Unselected corrections are included when you approve. Blanks stay blank unless you choose Unknown. Use Keep original to skip a correction.</p>':'')
  }
  function preparation(c) {
    const source=c.preparationSource,operations=c.prepared?c.version.operations:source.operations;
    return heading('PREPARATION',c.prepared?'Your prepared data is ready.':'Review before you prepare.',c.prepared?'Your original data is retained. Continue to field matching.':'Only the approved choices below will be applied.')+
      panel(c.prepared?'Preparation completed':'Approved changes',c.table(operations.map(o=>({Change:o.description,Affected:o.count,Unit:o.unit||'cells'})))+'<p>'+c.sourceRowCount.toLocaleString('en-IN')+' source records · '+(c.prepared?c.rowCount:source.rows.length).toLocaleString('en-IN')+' prepared records.</p>'+tag(c.prepared?'Completed':c.reviewCompleted?'Approved · not executed':'Review needed',c.prepared?'ready':'limited'))+
      panel('Before and after',c.table(source.approved.slice(0,30).map(cell=>({Record:cell.record,Field:cell.field,Before:JSON.stringify(cell.before),After:JSON.stringify(cell.after)})))+(source.duplicates.length&&operations.some(o=>o.kind==='duplicates')?'<p>Repeated source records removed: '+source.duplicates.map(i=>i+1).join(', ')+'. The first occurrence is retained.</p>':''))+
      actions(button('Back to quality review','quality'),c.prepared||!operations.length?button('Continue to Analysis Plan','analysis',true,!c.reviewCompleted?'disabled':''):button('Apply approved preparation','apply',true,!c.reviewCompleted?'disabled':''))+
      '<details><summary>More preparation options</summary>'+c.additionalChecks()+'</details>'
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
  function finding(r,saved) {
    const o = r.savedOutput
    if (o.valueField) {
      const ranked = o.rows.filter(row => typeof row[o.valueField] === 'number' && Number.isFinite(row[o.valueField])).slice().sort((a,b) => b[o.valueField]-a[o.valueField])
      if (!ranked.length) return {title:'No valid result values are available.',copy:'Additional valid observations are needed.',next:'Review the missing inputs before making decisions.',rule:'No ranking is produced without valid saved values.'}
      const top = ranked[0],ties = ranked.filter(row => row[o.valueField] === top[o.valueField])
      const names = ties.map(row => row[o.labelField]).join(', ')
      return {title:ties.length > 1 ? `${names} share the highest ${o.aggregation} of ${o.valueField}.` : `${names} has the highest ${o.aggregation} of ${o.valueField}.`,copy:`${ties.length > 1 ? 'The shared' : 'Its'} saved value is ${saved.format(top[o.valueField],o.valueUnit)}${ties.length === 1 ? ` across ${top.Records} observations` : ''}.`,next:`Review ${names} first to understand ${ties.length > 1 ? 'their' : 'its'} contribution. Check cost and business context before changing investment or targets.`,rule:`Sort the saved ${o.aggregation} values of ${o.valueField} from highest to lowest. Select the largest value and retain every tied group.`}
    }
    const field = o.rows.find(row => row.Count > 0)
    return {title:field ? `${field.Field}: a clearer view of the range.` : 'No valid observations were available.',copy:field ? `Saved minimum: ${saved.format(field.Minimum,o.units?.[field.Field])}. Saved maximum: ${saved.format(field.Maximum,o.units?.[field.Field])}.` : 'Provide additional valid values before drawing conclusions.',next:'Review the range and missing values before using this field for business targets.',rule:field ? `Read the saved minimum and maximum for ${field.Field}, the first field with valid observations. No comparison of differently scaled fields is inferred.` : 'No conclusion is produced without valid saved observations.'}
  }
  function trace(c) {
    const r=c.run,p=r.parameters||{},f=finding(r,c.saved)
    const chosen=Array.isArray(p.bundlePlan)?p.bundlePlan:[]
    const matched=r.selectedFields.map((field,i)=>({Variable:r.analysisType==='numeric'?`Numeric field ${i+1}`:i===0?(r.analysisType==='date'?'Date':'Category'):'Numeric measure','Matched dataset field':field}))
    const step=(n,title,body)=>`<li><span class="trace-number" aria-hidden="true">${n}</span><div><h4>${title}</h4>${body}</div></li>`
    return `<details class="insight-trace"><summary>Trace this insight</summary><p class="small muted">Follow the recorded path from your question to this finding.</p><ol class="trace-chain">${step('01','What we set out to explore',`<p>${esc(p.exploration||'The exploration question was not recorded with this earlier result.')}</p>${Array.isArray(p.goals)&&p.goals.length?`<p class="small">Goals: ${esc(p.goals.join(' · '))}</p>`:''}`)}${step('02','Which analyses were chosen — and why',`<p>${esc(p.bundle||'Earlier analysis bundle')}</p>${chosen.length?`<ul class="trace-methods">${chosen.map(method=>`<li><strong>${esc(method.title)}</strong> ${tag(method.eligible?'Included':'Blocked',method.eligible?'eligible':'blocked')}<p>${esc(method.reason)}</p></li>`).join('')}</ul>`:'<p>The original bundle selection was not recorded.</p>'}<p><strong>This result:</strong> ${esc(p.selectionReason||'The original selection reason was not recorded.')}</p>`)}${step('03','Which data and fields were used',`<p>${esc(r.source)} · v${r.datasetVersionId} · ${r.savedOutput.sourceRowCount==null?'Unknown record count':r.savedOutput.sourceRowCount.toLocaleString('en-IN')+' records'}</p>${c.table(matched)}<p class="small">${p.fieldConfirmation?'Field matches were confirmed before this analysis.':'Field confirmation was not recorded for this run.'}</p>${Array.isArray(p.preparation)&&p.preparation.length?`<details><summary>Preparation applied to this version</summary><ul>${p.preparation.map(operation=>`<li>${esc(operation.description)} · ${operation.count} affected ${esc(operation.unit||'cells')}</li>`).join('')}</ul></details>`:''}`)}${step('04','What was calculated',`<p>${esc(c.saved.explanation(r))}</p>${c.saved.metrics(r)}<details><summary>Inspect the calculated values</summary>${c.saved.resultTable(r)}</details>`)}${step('05','How the calculation becomes an insight',`<p>${esc(f.rule)}</p><blockquote><strong>${esc(f.title)}</strong><p>${esc(f.copy)}</p></blockquote>`)}${step('06','What this finding can and cannot tell you',`<p>${esc(r.validationStatus.status)} · ${esc(r.validationStatus.detail)}</p><p>${esc(r.limitations)}</p><p class="small">This is a descriptive finding. It does not establish causality or guarantee a business outcome.</p><p class="small muted">Saved result: ${esc(r.id)}</p>${actions(button('View evidence','evidence'))}`)}</ol></details>`
  }
  function dashboard(c,expanded=false) {
    const r=c.run,f=finding(r,c.saved)
    return `<section class="surface run-dashboard ${expanded?'expanded-dashboard-content':''}" id="${expanded?'expandedDashboard':'runDashboard'}"><header class="dashboard-header"><div><span class="eyebrow">SAVED ANALYSIS</span><h3>${esc(r.title)}</h3><p class="small muted">${esc(r.source)} · v${r.datasetVersionId}</p></div>${actions(expanded?'':button('Expand dashboard','maximize',false,'aria-haspopup="dialog"'),button('Trace insight','trace-run',false,`data-run-id="${esc(r.id)}"`))}</header>${c.saved.metrics(r)}<div class="dashboard-body"><section class="dashboard-visual" aria-label="Analysis visualization">${c.saved.chart(r)}</section><aside class="dashboard-takeaway"><span class="eyebrow">KEY OBSERVATION</span><h4>${esc(f.title)}</h4><p>${esc(f.copy)}</p><p class="small muted">${esc(r.savedOutput.aggregation)}${r.savedOutput.timeGrain?' · '+esc(r.savedOutput.timeGrain):''}</p>${button('Follow the evidence','trace-run',false,`data-run-id="${esc(r.id)}"`)}</aside></div><details class="dashboard-data" open><summary>Saved result table</summary>${c.saved.resultTable(r)}</details><details><summary>Method, validation, and limitations</summary><p>${esc(c.saved.explanation(r))}</p><p>${esc(r.validationStatus.status)} · ${esc(r.validationStatus.detail)}</p><p>${esc(r.limitations)}</p></details>${expanded?'':actions(button('View evidence','evidence'),button('Prepare deliverables','deliverables',true))}</section>`
  }
  function dashboardCard(c,r) {
    const metrics=(r.savedOutput.metrics||[]).slice(0,2)
    return `<article class="surface dashboard-preview"><header><span class="eyebrow">${esc(r.savedOutput.aggregation)}</span><h3>${esc(r.title)}</h3><p class="small muted">${esc(r.source)} · v${r.datasetVersionId}</p></header><dl class="dashboard-preview-metrics">${metrics.map(m=>`<div><dt>${esc(m.label)}</dt><dd>${esc(c.saved.format(m.value,m.unit))}</dd></div>`).join('')}</dl>${c.saved.chart(r)}${actions(button('Open dashboard','open-run',true,`data-run-id="${esc(r.id)}"`),button('Expand','expand-run',false,`data-run-id="${esc(r.id)}" aria-haspopup="dialog"`),button('Trace insight','trace-run',false,`data-run-id="${esc(r.id)}"`))}</article>`
  }
  function results(c) {
    const r = c.run
    const list = panel('Completed analyses',c.currentRuns.length ? c.runLinks(c.currentRuns) : `<p>Your completed analyses will appear here.</p>${button('Open analysis bundle','analysis',true)}`) + (c.otherRuns.length ? `<details><summary>Earlier saved analyses</summary>${c.runLinks(c.otherRuns)}</details>` : '')
    if (!r) return heading('RESULTS','Your investigation dashboard','Explore the results saved for this investigation.') + (c.selectedRun ? panel('This saved result is unavailable.',button('Back to analysis bundle','analysis')) : c.currentRuns.length ? `<div class="dashboard-overview"><span>${c.currentRuns.length} completed analyses</span><span>${esc(c.dataset.name)} · v${c.version.id}</span></div><div class="dashboard-grid">${c.currentRuns.map(item=>dashboardCard(c,item)).join('')}</div>` : list) + (c.otherRuns.length?`<details><summary>Earlier saved analyses</summary>${c.runLinks(c.otherRuns)}</details>`:'')
    const earlier = r.datasetId === c.dataset.id && r.datasetVersionId < c.version.id
    return heading('RESULTS',r.title,`${r.source} · v${r.datasetVersionId}`) +
      (earlier ? `<p class="callout">Earlier dataset version · this result remains tied to v${r.datasetVersionId}.</p>` : r.datasetVersionId !== c.version.id || r.datasetId !== c.dataset.id ? `<p class="callout">This result uses a different dataset version.</p>` : '') +
      actions(button('Back to analysis bundle','analysis')) + dashboard(c) + `<details><summary>Other completed analyses</summary>${c.runLinks(c.currentRuns)}</details>` + (c.otherRuns.length?`<details><summary>Earlier saved analyses</summary>${c.runLinks(c.otherRuns)}</details>`:'')
  }
  function insight(c,recommendation = false) {
    const r = c.run
    if (!r) return heading(recommendation ? 'RECOMMENDATIONS' : 'INSIGHTS',c.selectedRun?'This saved result is unavailable.':c.currentRuns.length?'Explore the findings.':'Start with a completed analysis.','Each finding is linked to its calculation and source.') + (c.selectedRun?actions(button('Back to analysis bundle','analysis')):c.currentRuns.length?`<div class="insight-grid">${c.currentRuns.map(item=>{const f=finding(item,c.saved);return panel(item.title,`<h4>${esc(f.title)}</h4><p>${esc(f.copy)}</p>${button('Trace this insight','trace-run',true,`data-run-id="${esc(item.id)}"`)}`)}).join('')}</div>`:actions(button('Open analysis bundle','analysis',true)))
    const {title,copy,next}=finding(r,c.saved)
    return heading(recommendation ? 'RECOMMENDATIONS' : 'INSIGHTS',recommendation ? 'A next step grounded in your results.' : 'What stands out?',`${r.title} · ${r.source} · v${r.datasetVersionId}`) + panel(recommendation ? 'Suggested next step' : title,`<p>${esc(recommendation ? next : copy)}</p>${recommendation ? `<p class="small">Based on: ${esc(title)}</p>` : ''}${actions(button('Open supporting result','results'),button('View evidence','evidence'))}`) + trace(c)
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
  window.PrepstackExperience = {bundle,overview,profile,quality,preparation,plan,results,insights:c=>insight(c),recommendations:c=>insight(c,true),deliverables,report,slides,dashboard,finding,trace}
})()
