const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
function boot(){
 const nodes=new Map(),events={},storage=new Map(),downloads=[];let fail=false
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',open:false,classList:{names:new Set(),add(name){this.names.add(name)},remove(name){this.names.delete(name)},toggle(name){this.names.has(name)?this.names.delete(name):this.names.add(name)},contains(name){return this.names.has(name)}},addEventListener(){},setAttribute(){},focus(){},scrollTo(){},append(){},click(){downloads.push({name:this.download,href:this.href})},showModal(){this.open=true},close(){this.open=false},querySelector(){return node('child')}});return nodes.get(id)}
 const ctx={document:{querySelector:node,createElement:()=>node('created'),body:node('body'),addEventListener:(name,fn)=>(events[name]??=[]).push(fn)},localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>{if(fail)throw Error('Storage full');storage.set(key,value)}},window:{addEventListener(){},dispatchEvent(){},scrollTo(){}},location:{hash:''},history:{replaceState(){}},CustomEvent:function(){},URLSearchParams,Intl,crypto:require('node:crypto').webcrypto,setTimeout:fn=>{fn();return 0},Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},console}
 vm.createContext(ctx)
 for(const file of ['saved-analysis.js','experience.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx)
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8').replace('  readRoute();render()', '  globalThis.test={state:()=>state,rows,dataset,version,go,render,experienceContext,matchingKey};readRoute();render()')
 vm.runInContext(app,ctx)
 const click=(action,extra={})=>events.click[0]({target:{closest:()=>({dataset:{action,...extra},disabled:false,textContent:''})}})
 return {ctx,t:ctx.test,node,events,storage,downloads,click,setFailure:value=>fail=value}
}
;(async()=>{
 const b=boot(),{t,ctx,node,click}=b
 assert.equal(t.state().datasets.length,0);assert(node('#content').innerHTML.includes('Inject demo data'));assert(!node('#content').innerHTML.includes('vnull'))
 await click('demo-preview');assert(node('#investigationDialog').innerHTML.includes('1,002 records'));assert.equal(t.state().datasets.length,0)
 ctx.window.prepstackApp.applyOnboarding({mode:'Business',goals:['compare'],specificQuestion:'Compare revenue.'})
 await Promise.all([click('inject-demo'),click('inject-demo')]);assert.equal(t.state().datasets.length,1);assert.equal(t.rows().length,1002)
 const source=JSON.stringify(t.rows());await click('approve-preparation');assert(t.version().qualityReview.completed);assert.equal(t.version().id,1)
 await click('apply');assert.equal(t.version().id,2);assert.equal(t.rows()[0].Category,'Stationery');assert.equal(t.rows().filter(row=>!row.Region).length,12);assert.equal(JSON.stringify(t.dataset().versions[0].rows),source)
 t.go('analysis');assert(node('#content').innerHTML.includes('Business comparison'));await click('run-bundle');assert.equal(t.state().saved.length,0)
 await click('confirm-matches');assert(t.experienceContext().matched);await Promise.all([click('run-bundle'),click('run-bundle')]);assert.equal(t.state().saved.length,3);assert.equal(t.state().selectedRun,null)
 const r=t.state().saved.find(run=>run.analysisType==='category');assert.equal(r.savedOutput.rows.length,5);assert.equal(r.parameters.exploration,'Compare revenue.');assert.equal(r.parameters.bundle,'Business comparison');assert.equal(r.parameters.bundlePlan.length,3);assert(r.parameters.fieldConfirmation);assert.equal(r.parameters.preparation[0].count,8)
 assert(node('#content').innerHTML.includes('dashboard-grid'));await click('expand-run',{runId:r.id});assert(node('#investigationDialog').classList.contains('dashboard-expanded'));assert(node('#investigationDialog').innerHTML.includes('expandedDashboard'));assert(node('#investigationDialog').innerHTML.includes('Electronics has the highest'));await click('trace-run',{runId:r.id});assert.equal(t.state().selectedRun,r.id);await click('open-run',{runId:r.id});await click('maximize');assert(node('#investigationDialog').innerHTML.includes('Saved result table'));await click('close-dialog');t.go('insights');assert(node('#content').innerHTML.includes('Electronics has the highest'));const trace=node('#content').innerHTML;for(const phrase of ['What we set out to explore','Which analyses were chosen','Which data and fields were used','What was calculated','How the calculation becomes an insight','What this finding can and cannot tell you','Compare revenue.','Business comparison','Inspect the calculated values'])assert(trace.includes(phrase),phrase);t.go('recommendations');assert(node('#content').innerHTML.includes('Review Electronics first'))
 const output=JSON.stringify(r.savedOutput);await click('report-preview');assert(node('#investigationDialog').innerHTML.includes(r.id));await click('report-download');assert.equal(b.downloads[0].name,'prepstack-investigation-report.html')
 await click('slides-preview');assert(node('#investigationDialog').innerHTML.includes('03 · EVIDENCE'));await click('presentation-export');assert(node('#investigationDialog').innerHTML.includes('simulated'));assert.equal(b.downloads.length,1);assert.equal(JSON.stringify(r.savedOutput),output)
 ctx.window.prepstackApp.applyOnboarding({mode:'Business',goals:['customer'],specificQuestion:'Current customer question'});const storedTrace=ctx.window.PrepstackExperience.trace({...t.experienceContext(),run:r});assert(storedTrace.includes('Compare revenue.'));assert(storedTrace.includes('Business comparison'));assert(!storedTrace.includes('Current customer question'));assert.equal(JSON.stringify(r.savedOutput),output);t.go('analysis');assert(node('#content').innerHTML.includes('Customer retention'));assert(node('#content').innerHTML.includes('Blocked'));await click('required-data',{method:'retention'});assert(node('#investigationDialog').innerHTML.includes('customer identifier'))
 await click('confirm-matches');const target={id:'',name:'',value:'Units',dataset:{method:'category',input:'measure'},closest:()=>null};for(const listener of b.events.change)listener({target});assert(!t.experienceContext().matched)
 t.dataset().selected=1;t.go('results');assert(node('#content').innerHTML.includes('Earlier saved analyses'));assert.equal(JSON.stringify(r.savedOutput),output)
 const failed=boot();failed.setFailure(true);await failed.click('inject-demo');assert.equal(failed.t.state().datasets.length,0);assert(failed.node('#content').innerHTML.includes('Local saving failed'))
 const E=ctx.window.PrepstackExperience;const tied={...r,savedOutput:{...r.savedOutput,rows:[{Label:'A',Records:1,Revenue:10},{Label:'B',Records:1,Revenue:10}]}};assert(E.finding(tied,ctx.window.PrepstackSaved).title.includes('A, B share'));const legacy={...r,parameters:{aggregation:'sum'}};const legacyTrace=E.trace({...t.experienceContext(),run:legacy});assert(legacyTrace.includes('not recorded'));assert(!legacyTrace.includes('Current customer question'));
 // Alternative review choices must change only the prepared copy.
 const alt=boot();await alt.click('inject-demo');const raw=JSON.stringify(alt.t.rows());
 await alt.click('cleaning-choice',{finding:'spelling',choice:'denied'});
 await alt.click('cleaning-choice',{finding:'duplicates',choice:'denied'});
 await alt.click('cleaning-choice',{finding:'missing',choice:'unknown'});
 await alt.click('approve-preparation');assert.equal(alt.t.version().qualityReview.decisions.spelling,'denied');
 await Promise.all([alt.click('apply'),alt.click('apply')]);assert.equal(alt.t.dataset().versions.length,2);
 assert.equal(alt.t.rows().length,1002);assert.equal(alt.t.rows().filter(row=>row.Region==='Unknown').length,12);
 assert.equal(alt.t.rows().filter(row=>row.Category==='Stationary').length,3);
 assert(alt.t.rows().every(row=>/^\d{4}-\d{2}-\d{2}$/.test(row['Order date'])));
 assert.equal(JSON.stringify(alt.t.dataset().versions[0].rows),raw);
 assert(!alt.t.version().operations.some(o=>o.kind==='spelling'||o.kind==='duplicates'));
 assert.equal(alt.t.version().operations.find(o=>o.kind==='missing').count,12);
 // A failed save must not leave an unsaved prepared version selected.
 const retry=boot();await retry.click('inject-demo');await retry.click('approve-preparation');retry.setFailure(true);
 await retry.click('apply');assert.equal(retry.t.version().id,1);assert.equal(retry.t.dataset().versions.length,1);
 retry.setFailure(false);await retry.click('apply');assert.equal(retry.t.version().id,2);assert.equal(retry.t.rows().length,1000);
 assert.equal(retry.t.version().operations.find(o=>o.kind==='dates').count,3);
 assert.equal(retry.t.version().operations.find(o=>o.kind==='spelling').count,3);
 assert.equal(retry.t.version().operations.find(o=>o.kind==='duplicates').count,2);
 const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert(index.includes('<button hidden class="scout-launcher"'));assert(index.indexOf('experience.js')<index.indexOf('src="app.js"'))
 console.log('PASS: empty demo entry, preview/inject, duplicate-click guards, approval, immutable preparation, matching, bundles, blockers, saved insights, report/slides, export simulation, save failure and deferred Scout.')
})().catch(error=>{console.error(error);process.exitCode=1})
