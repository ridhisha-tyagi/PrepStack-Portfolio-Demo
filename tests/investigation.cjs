const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
;(async()=>{
 let storageFails=false
 const nodes=new Map(),listeners={}
 function node(s){if(!nodes.has(s))nodes.set(s,{value:'',innerHTML:'',classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},focus(){},append(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return node('child')}});return nodes.get(s)}
 const context={document:{querySelector:node,createElement:()=>node('new'),body:node('body'),addEventListener:(name,cb)=>(listeners[name]??=[]).push(cb)},localStorage:{getItem:()=>null,setItem(){if(storageFails)throw Error("Storage full")}},window:{addEventListener(){},dispatchEvent(){},scrollTo(){}},location:{hash:''},history:{replaceState(){}},CustomEvent:function(){},URLSearchParams,Intl,crypto:require('crypto').webcrypto,setTimeout:cb=>{cb();return 0},Blob,URL,console}
 const source=fs.readFileSync(require('path').join(__dirname,'../app.js'),'utf8').replace('  readRoute();render()','  globalThis.test={results,evidence,readRoute,go,fixture,diagnostics,profile,parseDelimited,parseFile,keyStats,eligibility,execute,rows,dataset,version,inputs,validateRule,state:()=>state,events:globalThis.eventHandlers}')
 context.eventHandlers=listeners;vm.createContext(context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../saved-analysis.js'),'utf8'),context);vm.runInContext(source,context);const t=context.test,f=t.fixture()
 assert.equal(f.versions[0].rows.length,1000);assert.equal(Object.keys(f.versions[0].rows[0]).length,8)
 const q=t.diagnostics(f.versions[0].rows);assert.equal(q.regions,12);assert.equal(q.whitespace.length,8);assert.equal(q.duplicateIds,0);assert.equal(q.missing,12)
 for(const id of ['category','date','numeric'])assert(t.eligibility(id).ok);assert(!t.eligibility('retention').ok)
 assert(t.results().includes('Your completed analyses will appear here.'));assert(!t.results().includes('Total Revenue'))
 const before=JSON.stringify(t.rows());t.dataset().decisions.trim='approved'
 await t.events.click[0]({target:{closest:()=>({dataset:{action:'apply'}})}})
 assert.equal(t.version().id,2);assert.equal(t.rows().length,1000);assert.equal(t.diagnostics().whitespace.length,0);assert.equal(t.diagnostics().regions,12);assert.equal(JSON.stringify(t.dataset().versions[0].rows),before)
 await t.execute('category');const r=t.state().saved[0];assert.equal(r.version,2);assert.equal(r.output.length,5);assert.equal(r.output.reduce((s,r)=>s+r.Revenue,0),t.rows().reduce((s,r)=>s+Number(r.Revenue),0))
 for(const key of ['id','analysisType','title','workspaceId','investigationId','datasetId','datasetVersionId','executionTimestamp','selectedFields','parameters','savedOutput','validationStatus','limitations'])assert(Object.hasOwn(r,key),key)
 const snapshot=JSON.stringify(r.savedOutput);t.dataset().versions.push({id:3,rows:t.rows().map(row=>({...row,Revenue:'0'})),createdAt:new Date().toISOString(),operations:[]});t.dataset().selected=3;assert(t.results().includes('Earlier dataset version'));assert.equal(JSON.stringify(r.savedOutput),snapshot);assert(t.evidence().includes('v2'));t.dataset().selected=2
 context.location.hash='#results?run=missing-run';t.readRoute();assert(t.results().includes('This saved result is unavailable.'));assert(t.evidence().includes('This saved result is unavailable.'));assert.equal(t.state().selectedRun,'missing-run');t.state().selectedRun=r.id
 const count=t.state().saved.length;await t.execute('retention');assert.equal(t.state().saved.length,count)
 assert.equal(t.parseDelimited('A\tB\n1\t2','\t')[0].A,'1');assert.throws(()=>t.parseDelimited('A,A\n1,2',','))
 const k=t.keyStats([{id:'1'},{id:'2'},{id:''}],[{id:'1'},{id:'1'}],'id','id');assert.equal(k.unmatched,1);assert.equal(k.duplicateTarget,1);assert.equal(k.blankSource,1)
 await assert.rejects(t.parseFile({name:'file.xlsx',size:1}),/unavailable/)
 await assert.rejects(t.parseFile({name:'big.csv',size:11*1024*1024}),/10 MB/)
 await assert.rejects(t.parseFile({name:'wide.json',size:1,text:async()=>JSON.stringify([Object.fromEntries(Array.from({length:501},(_,i)=>['c'+i,'x']))])}),/500 columns/)
 for(const view of ['overview','profile','quality','preparation','analysis','results','evidence','insights','recommendations','deliverables'])t.go(view)
 const settings=context.window.prepstackApp;const prior=t.dataset().contribution;storageFails=true;assert.equal(settings.setContribution('yes').ok,false);assert.equal(t.dataset().contribution,prior);const snapshotBeforeDelete=JSON.stringify(t.state());assert.equal(settings.deleteDataset(t.dataset().id).ok,false);assert.equal(JSON.stringify(t.state()),snapshotBeforeDelete);storageFails=false;assert(settings.setContribution('yes').ok);assert.equal(t.dataset().contribution,'yes');assert(settings.setContribution('no').ok);assert.equal(t.dataset().contribution,'no');assert.equal(settings.deleteDataset('stale-id').ok,false)
 const dependent={...t.state().saved[0],id:'other-run',datasetId:'lookup'};t.state().datasets.push({...t.fixture(),id:'lookup',relationships:[{target:'retail'}]});t.state().saved.push(dependent);assert(settings.deleteDataset('retail').ok);assert.equal(t.state().datasets.length,1);assert.equal(t.state().datasets[0].relationships.length,0);assert.equal(t.state().saved.length,1);assert.equal(t.state().saved[0].id,'other-run');assert(settings.deleteDataset('lookup').ok);assert.equal(t.state().saved.length,0);assert.equal(t.rows().length,0);t.go('overview');assert(nodes.get('#content').innerHTML.includes('No datasets in this workspace'))
 console.log('PASS: exact fixture, immutable v1/prepared v2, retained missingness, saved-run totals and version, blocked retention, parsing/limits, relationship counts.')
})().catch(e=>{console.error(e);process.exitCode=1})
