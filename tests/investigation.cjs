const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
;(async()=>{
 let storageFails=false
 const nodes=new Map(),listeners={}
 function node(s){if(!nodes.has(s))nodes.set(s,{value:'',innerHTML:'',classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},focus(){},append(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return node('child')}});return nodes.get(s)}
 const context={document:{querySelector:node,createElement:()=>node('new'),body:node('body'),addEventListener:(name,cb)=>(listeners[name]??=[]).push(cb)},localStorage:{getItem:()=>null,setItem(){if(storageFails)throw Error("Storage full")}},window:{addEventListener(){},dispatchEvent(){},scrollTo(){}},location:{hash:''},history:{replaceState(){}},CustomEvent:function(){},URLSearchParams,Intl,crypto:require('crypto').webcrypto,setTimeout:cb=>{cb();return 0},Blob,URL,console}
 const source=fs.readFileSync(require('path').join(__dirname,'../app.js'),'utf8').replace('  readRoute();render()','  globalThis.test={overview,preparation,quality,deliverables,versionPicker,review,decisions,reviewedFindings,setPendingFiles:v=>pendingFiles=v,results,evidence,readRoute,go,fixture,diagnostics,profile,parseDelimited,parseFile,keyStats,eligibility,execute,rows,dataset,version,inputs,validateRule,state:()=>state,events:globalThis.eventHandlers}')
 context.eventHandlers=listeners;vm.createContext(context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../saved-analysis.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../experience.js'),'utf8'),context);vm.runInContext(source,context);const t=context.test,f=t.fixture();t.state().datasets=[f];t.state().datasetId=f.id
 assert.equal(f.versions[0].rows.length,1002);assert.equal(Object.keys(f.versions[0].rows[0]).length,8)
 const q=t.diagnostics(f.versions[0].rows);assert.equal(q.regions,12);assert.equal(q.whitespace.length,8);assert.equal(q.duplicateIds,2);assert.equal(q.missing,12)
 for(const id of ['category','numeric'])assert(t.eligibility(id).ok);assert(!t.eligibility('date').ok);assert(!t.eligibility('retention').ok)
 assert(t.results().includes('Your completed analyses will appear here.'));assert(!t.results().includes('Total Revenue'))
 const initialRunCount=t.state().saved.length;await t.execute('category');assert.equal(t.state().saved.length,initialRunCount);assert(nodes.get('#toast').textContent.includes('Review your data quality'));assert(t.preparation().includes('Review before you prepare.'));
 const before=JSON.stringify(t.rows());t.version().qualityReview={decisions:{trim:'approved',missing:'excluded',spelling:'approved',dates:'approved',duplicates:'approved'},completed:true,analysisAcknowledgement:null}
 await t.events.click[0]({target:{closest:()=>({dataset:{action:'apply'}})}})
 assert.equal(t.version().id,2);assert.equal(t.rows().length,1000);assert.equal(t.diagnostics().whitespace.length,0);assert.equal(t.diagnostics().regions,12);assert.equal(JSON.stringify(t.dataset().versions[0].rows),before)
 await t.execute('category');const r=t.state().saved[0];assert.equal(r.version,2);assert.equal(r.output.length,5);assert.equal(r.output.reduce((s,r)=>s+r.Revenue,0),t.rows().reduce((s,r)=>s+Number(r.Revenue),0))
 for(const key of ['id','analysisType','title','workspaceId','investigationId','datasetId','datasetVersionId','executionTimestamp','selectedFields','parameters','savedOutput','validationStatus','limitations'])assert(Object.hasOwn(r,key),key)
 // Presentation charts must use canonical savedOutput without legacy chart/output aliases.
 assert(!t.deliverables().includes('name="palette"'));
 context.FormData=function(form){return form.entries};
 const canonical={...r,id:'canonical-preview'};delete canonical.chart;delete canonical.output;
 t.state().saved.unshift(canonical);t.state().selectedRun=canonical.id;
 await t.events.submit[0]({preventDefault(){},target:{id:'presentationForm',entries:[['title','Saved preview'],['subtitle','Canonical output'],['introduction',''],['chart','column']]}});
 assert(nodes.get('#investigationDialog').innerHTML.includes('<svg'));assert(!nodes.get('#investigationDialog').innerHTML.includes('undefined'));
 t.state().saved.shift();t.state().selectedRun=r.id;
 const snapshot=JSON.stringify(r.savedOutput);t.dataset().versions.push({id:3,rows:t.rows().map(row=>({...row,Revenue:'0'})),createdAt:new Date().toISOString(),operations:[]});t.dataset().selected=3;assert(t.results().includes('Earlier dataset version'));assert(t.deliverables().includes('No completed analyses for this version'));assert(t.deliverables().includes('excluded from this report'));assert.equal(JSON.stringify(r.savedOutput),snapshot);assert(t.evidence().includes('v2'));t.dataset().selected=2
 context.location.hash='#results?run=missing-run';t.readRoute();assert(t.results().includes('This saved result is unavailable.'));assert(t.evidence().includes('This saved result is unavailable.'));assert.equal(t.state().selectedRun,'missing-run');t.state().selectedRun=r.id
 const count=t.state().saved.length;await t.execute('retention');assert.equal(t.state().saved.length,count)
 assert.equal(t.parseDelimited('A\tB\n1\t2','\t')[0].A,'1');assert.throws(()=>t.parseDelimited('A,A\n1,2',','))
 const k=t.keyStats([{id:'1'},{id:'2'},{id:''}],[{id:'1'},{id:'1'}],'id','id');assert.equal(k.unmatched,1);assert.equal(k.duplicateTarget,1);assert.equal(k.blankSource,1)
 await assert.rejects(t.parseFile({name:'file.xlsx',size:1}),/unavailable/)
 await assert.rejects(t.parseFile({name:'big.csv',size:11*1024*1024}),/10 MB/)
 await assert.rejects(t.parseFile({name:'wide.json',size:1,text:async()=>JSON.stringify([Object.fromEntries(Array.from({length:501},(_,i)=>['c'+i,'x']))])}),/500 columns/)
 for(const view of ['overview','profile','quality','preparation','analysis','results','evidence','insights','recommendations','deliverables'])t.go(view)
 const originalDataset=t.dataset();const replacement={name:'replacement.csv',rows:[{'Order ID':'NEW-1','Order date':'2025-07-01',Category:' Other ',Region:'',Units:'2',Revenue:'100'}],source:'local source',synthetic:false};t.setPendingFiles([replacement]);await t.events.click[0]({target:{closest:()=>({dataset:{action:'replace-source'}})}});assert.equal(t.version().kind,'source-replacement');assert(t.versionPicker().includes('source replacement'));assert(!t.preparation().includes('Completed preparation'));assert(t.overview().includes('Review data quality'));assert(!t.review().completed);assert.equal(t.decisions().trim,undefined);const replacementId=t.version().id;t.decisions().trim='denied';originalDataset.selected=1;assert.equal(t.decisions().trim,'approved');originalDataset.selected=replacementId;assert.equal(t.decisions().trim,'denied');assert(!t.reviewedFindings());t.decisions().missing='excluded';assert(t.reviewedFindings());originalDataset.selected=2
 // Uploaded schemas must receive field-aware review and immutable preparation.
 const previousDatasetId=t.state().datasetId;
 const custom={...t.fixture(),id:'custom-schema',name:'Service records',roles:{},versions:[{id:1,kind:'original',rows:[{Team:' Support ',Amount:'20',Territory:''},{Team:'Sales',Amount:'30',Territory:'West'}],operations:[],qualityReview:{decisions:{trim:'approved'},completed:false}}],selected:1};
 t.state().datasets.push(custom);t.state().datasetId=custom.id;
 assert(t.quality().includes('Team'));assert(t.quality().includes('Territory (1)'));assert(!t.quality().includes('Missing Region'));
 assert(!t.reviewedFindings(),'A retained Category approval cannot approve a different field');
 const customSource=JSON.stringify(t.rows());
 await t.events.click[0]({target:{closest:()=>({dataset:{action:'cleaning-choice',finding:'trim',choice:'approved'}})}});
 await t.events.click[0]({target:{closest:()=>({dataset:{action:'cleaning-choice',finding:'missing',choice:'acknowledged'}})}});
 assert(t.reviewedFindings());assert(t.quality().includes('Retain blanks'));await t.events.click[0]({target:{closest:()=>({dataset:{action:'approve-preparation'}})}});
 await t.events.click[0]({target:{closest:()=>({dataset:{action:'apply'}})}});
 assert.equal(t.version().id,2);assert.equal(t.rows()[0].Team,'Support');assert.equal(t.rows()[0].Territory,'');assert.equal(JSON.stringify(custom.versions[0].rows),customSource);
 assert.equal(t.diagnostics().missing,1);assert.equal(t.diagnostics().whitespace.length,0);
 t.state().datasetId=previousDatasetId;t.state().datasets=t.state().datasets.filter(d=>d.id!==custom.id);
 const settings=context.window.prepstackApp;const prior=t.dataset().contribution;storageFails=true;assert.equal(settings.setContribution('yes').ok,false);assert.equal(t.dataset().contribution,prior);const snapshotBeforeDelete=JSON.stringify(t.state());assert.equal(settings.deleteDataset(t.dataset().id).ok,false);assert.equal(JSON.stringify(t.state()),snapshotBeforeDelete);storageFails=false;assert(settings.setContribution('yes').ok);assert.equal(t.dataset().contribution,'yes');assert(settings.setContribution('no').ok);assert.equal(t.dataset().contribution,'no');assert.equal(settings.deleteDataset('stale-id').ok,false)
 const dependent={...t.state().saved[0],id:'other-run',datasetId:'lookup'};t.state().datasets.push({...t.fixture(),id:'lookup',relationships:[{target:'retail'}]});t.state().saved.push(dependent);assert(settings.deleteDataset('retail').ok);assert.equal(t.state().datasets.length,1);assert.equal(t.state().datasets[0].relationships.length,0);assert.equal(t.state().saved.length,1);assert.equal(t.state().saved[0].id,'other-run');assert(settings.deleteDataset('lookup').ok);assert.equal(t.state().saved.length,0);assert.equal(t.rows().length,0);t.go('overview');assert(nodes.get('#content').innerHTML.includes('No datasets in this workspace'))
 // Atomic ingestion keeps the prior workspace intact when browser storage fails.
 t.state().datasets=[t.fixture()];t.state().datasetId='retail';const atomicBefore=JSON.stringify(t.state());const importFile={name:'extra.csv',source:'Local file',synthetic:false,rows:[{K:'1',Value:'2'}]};t.setPendingFiles([importFile]);storageFails=true;for(const action of ['import-separate','replace-source']){await t.events.click[0]({target:{closest:()=>({dataset:{action}})}});assert.equal(JSON.stringify(t.state()),atomicBefore)}t.setPendingFiles([importFile,{...importFile,name:'extra2.csv'}]);await t.events.click[0]({target:{closest:()=>({dataset:{action:'import-stack'}})}});assert.equal(JSON.stringify(t.state()),atomicBefore);storageFails=false;await t.events.click[0]({target:{closest:()=>({dataset:{action:'import-stack'}})}});assert.equal(t.state().datasets.length,2);assert.equal(t.rows().length,2);
 console.log('PASS: exact fixture, immutable v1/prepared v2, retained missingness, saved-run totals and version, blocked retention, parsing/limits, relationship counts.')
})().catch(e=>{console.error(e);process.exitCode=1})
