const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
function boot(){
 const nodes=new Map(),events={},storage=new Map(),downloads=[];let fail=false
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',open:false,classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},focus(){},scrollTo(){},append(){},click(){downloads.push({name:this.download,href:this.href})},showModal(){this.open=true},close(){this.open=false},querySelector(){return node('child')}});return nodes.get(id)}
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
 await click('demo-preview');assert(node('#investigationDialog').innerHTML.includes('1,000 records'));assert.equal(t.state().datasets.length,0)
 ctx.window.prepstackApp.applyOnboarding({mode:'Business',goals:['compare'],specificQuestion:'Compare revenue.'})
 await Promise.all([click('inject-demo'),click('inject-demo')]);assert.equal(t.state().datasets.length,1);assert.equal(t.rows().length,1000)
 const source=JSON.stringify(t.rows());await click('approve-preparation');assert(t.version().qualityReview.completed);assert.equal(t.version().id,1)
 await click('apply');assert.equal(t.version().id,2);assert.equal(t.rows()[0].Category,'Stationery');assert.equal(t.rows().filter(row=>!row.Region).length,12);assert.equal(JSON.stringify(t.dataset().versions[0].rows),source)
 t.go('analysis');assert(node('#content').innerHTML.includes('Business comparison'));await click('run-bundle');assert.equal(t.state().saved.length,0)
 await click('confirm-matches');assert(t.experienceContext().matched);await Promise.all([click('run-bundle'),click('run-bundle')]);assert.equal(t.state().saved.length,3);assert.equal(t.state().selectedRun,null)
 const r=t.state().saved.find(run=>run.analysisType==='category');assert.equal(r.savedOutput.rows.length,5)
 await click('open-run',{runId:r.id});t.go('insights');assert(node('#content').innerHTML.includes('Electronics has the highest'));t.go('recommendations');assert(node('#content').innerHTML.includes('Review Electronics first'))
 const output=JSON.stringify(r.savedOutput);await click('report-preview');assert(node('#investigationDialog').innerHTML.includes(r.id));await click('report-download');assert.equal(b.downloads[0].name,'prepstack-investigation-report.html')
 await click('slides-preview');assert(node('#investigationDialog').innerHTML.includes('03 · EVIDENCE'));await click('presentation-export');assert(node('#investigationDialog').innerHTML.includes('simulated'));assert.equal(b.downloads.length,1);assert.equal(JSON.stringify(r.savedOutput),output)
 ctx.window.prepstackApp.applyOnboarding({mode:'Business',goals:['customer'],specificQuestion:''});t.go('analysis');assert(node('#content').innerHTML.includes('Customer retention'));assert(node('#content').innerHTML.includes('Blocked'));await click('required-data',{method:'retention'});assert(node('#investigationDialog').innerHTML.includes('customer identifier'))
 await click('confirm-matches');const target={id:'',name:'',value:'Units',dataset:{method:'category',input:'measure'},closest:()=>null};for(const listener of b.events.change)listener({target});assert(!t.experienceContext().matched)
 t.dataset().selected=1;t.go('results');assert(node('#content').innerHTML.includes('Earlier saved analyses'));assert.equal(JSON.stringify(r.savedOutput),output)
 const failed=boot();failed.setFailure(true);await failed.click('inject-demo');assert.equal(failed.t.state().datasets.length,0);assert(failed.node('#content').innerHTML.includes('Local saving failed'))
 const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert(index.includes('<button hidden class="scout-launcher"'));assert(index.indexOf('experience.js')<index.indexOf('src="app.js"'))
 console.log('PASS: empty demo entry, preview/inject, duplicate-click guards, approval, immutable preparation, matching, bundles, blockers, saved insights, report/slides, export simulation, save failure and deferred Scout.')
})().catch(error=>{console.error(error);process.exitCode=1})
