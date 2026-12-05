const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(require('node:path').join(__dirname,'../journey.js'),'utf8')
function setup(saved,route=''){
 const events={},windowEvents={},storage=new Map(saved?[['prepstack-onboarding-v1',JSON.stringify(saved)]]:[]),nodes=new Map(),calls=[]
 const node=id=>{if(!nodes.has(id))nodes.set(id,{hidden:false,innerHTML:'',textContent:'',focus(){},setAttribute(){},querySelector:node,addEventListener:(name,handler)=>events[name]=handler});return nodes.get(id)}
 const root=node('#journey');root.querySelector=selector=>selector==='h1'?{textContent:(root.innerHTML.match(/<h1>(.*?)<\/h1>/)||[])[1]}:node(selector)
 const ctx={location:{hash:route},document:{querySelector:node},localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},window:{scrollTo(){},addEventListener:(name,handler)=>windowEvents[name]=handler,prepstackApp:{resumeRoute:hash=>calls.push(hash||'overview'),requestNavigation:fn=>{calls.push('guarded-onboarding');fn()},go:view=>calls.push(view),applyOnboarding:answers=>calls.push(JSON.parse(JSON.stringify(answers)))},prepstackShell:{setName:name=>calls.push(name)}},setTimeout:fn=>fn()}
 vm.createContext(ctx);vm.runInContext(source,ctx)
 return {ctx,root,calls,storage,windowEvents,click:(dataset={},id='')=>events.click({target:{closest:()=>({dataset,id})}}),change:(field,value)=>events.change({target:{dataset:{answer:field},value}}),submit:()=>events.submit({preventDefault(){},target:{id:'onboardingForm',querySelector:()=>node('submit')}})}
}
;(async()=>{
 const t=setup();assert(t.root.innerHTML.includes('Welcome to PREPSTACK'));assert(t.root.innerHTML.includes('prep once, decide well!'));assert(t.root.innerHTML.includes('>Welcome</button>'));assert(!t.root.innerHTML.includes('Sign in'))
 t.click({journey:'start-onboarding'});assert(t.root.innerHTML.includes('How would you like to work?'));await t.submit();assert(!t.storage.has('prepstack-onboarding-v1'))
 t.click({mode:'Business'});await t.submit();assert(t.root.innerHTML.includes('What do you do?'))
 t.change('role','Consultant');await t.submit();t.change('workArea','Professional services or consulting');await t.submit();t.click({goalChoice:'compare'});await t.submit();t.change('name',' Test User ');await t.submit()
 assert.equal(t.root.hidden,true);assert(t.calls.includes('overview'));assert(!t.root.innerHTML.includes('You’re ready, Test User.'));assert.equal(JSON.parse(t.storage.get('prepstack-onboarding-v1')).completed,true)
 t.click({journey:'workspace'});assert.equal(t.root.hidden,true);assert(t.calls.includes('overview'))
 t.windowEvents['prepstack:review-onboarding']();assert(t.root.innerHTML.includes('REVIEW YOUR PREFERENCES'));assert(t.root.innerHTML.includes('aria-pressed="true"'))
 const returning=setup(JSON.parse(t.storage.get('prepstack-onboarding-v1')));assert(returning.root.innerHTML.includes('Welcome to PREPSTACK'));assert(returning.root.innerHTML.includes('Resume workspace'));returning.click({journey:'start-onboarding'});assert(returning.root.innerHTML.includes('aria-pressed="true"'))
 const deepRoute='#deliverables?dataset=sample&version=2&output=run&outputRun=run-a&format=report';const linked=setup(JSON.parse(t.storage.get('prepstack-onboarding-v1')),deepRoute);linked.click({journey:'workspace'});assert(linked.root.hidden);assert(linked.calls.includes(deepRoute));linked.ctx.location.hash='#evidence?run=run-b';linked.windowEvents['prepstack:review-onboarding']();linked.click({journey:'workspace'});assert(linked.calls.includes('#evidence?run=run-b'));assert(linked.calls.includes('guarded-onboarding'));
 assert(!/sessionStorage|demoAccountForm|demoPassword|signOut|function account/.test(source))
 console.log('PASS: welcome opens onboarding directly, required answers, saving, workspace entry, review and restored answers without authentication.')
})().catch(error=>{console.error(error);process.exitCode=1})
