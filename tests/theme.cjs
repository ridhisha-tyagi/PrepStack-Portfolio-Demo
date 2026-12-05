const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../theme.js'),'utf8');
function boot(stored='system',dark=true){
  const events={},button={attributes:{},setAttribute(k,v){this.attributes[k]=v},addEventListener(k,v){events[k]=v}},status={},meta={},storage=new Map([['prepstack-theme',stored]]);let fail=false;
  const media={matches:dark,addEventListener(k,v){events['media:'+k]=v}},root={dataset:{},style:{}};
  const ctx={document:{documentElement:root,querySelector(selector){return selector==='#toggleTheme'?button:selector==='#themeStatus'?status:meta},addEventListener(k,v){events[k]=v}},window:{matchMedia:()=>media},localStorage:{getItem:k=>storage.get(k),setItem(k,v){if(fail)throw Error('Full');storage.set(k,v)}}};
  vm.createContext(ctx);vm.runInContext(source,ctx);events.DOMContentLoaded();
  return {ctx,events,button,status,meta,storage,media,root,setFailure:v=>fail=v};
}
const b=boot();assert.equal(b.root.dataset.theme,'dark');assert.equal(b.button.attributes['aria-label'],'Switch to light mode');b.events.click();assert.equal(b.root.dataset.theme,'light');assert.equal(b.storage.get('prepstack-theme'),'light');assert.equal(b.button.attributes['aria-label'],'Switch to dark mode');assert.equal(boot(b.storage.get('prepstack-theme')).root.dataset.theme,'light');
b.ctx.window.prepstackTheme.set('dark');assert.equal(b.button.attributes['aria-label'],'Switch to light mode');b.events.click();assert.equal(b.ctx.window.prepstackTheme.get(),'light');b.ctx.window.prepstackTheme.set('system');b.media.matches=false;b.events['media:change']();assert.equal(b.root.dataset.theme,'light');b.media.matches=true;b.events['media:change']();assert.equal(b.root.dataset.theme,'dark');
b.setFailure(true);b.events.click();assert.equal(b.root.dataset.theme,'light');assert(b.status.textContent.includes('could not be saved'));assert.equal(b.storage.get('prepstack-theme'),'system');b.setFailure(false);b.events.click();assert.equal(b.storage.get('prepstack-theme'),'dark');assert(b.status.textContent.includes('saved'));assert.equal(b.ctx.window.prepstackTheme.set('invalid'),false);
console.log('PASS: direct theme switching, Settings synchronization, persisted reload, System changes, accessible action labels and save failure recovery.');
