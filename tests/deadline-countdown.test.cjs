const {test}=require('node:test'),assert=require('node:assert/strict');
const {formatRemaining,mount}=require('../public/deadline-countdown.js');
test('countdown rounds positive fractions upward and crosses days, minutes and zero correctly',()=>{
 for(const [ms,expected] of [[0,'00:00:00'],[-1,'00:00:00'],[1,'00:00:01'],[60000,'00:01:00'],[59999,'00:01:00'],[86400000,'1 день 00:00:00'],[86399999,'1 день 00:00:00'],[86399000,'23:59:59'],[123615000,'1 день 10:20:15']])assert.equal(formatRemaining(ms,'ru'),expected);
 for(const [n,word] of [[1,'день'],[2,'дня'],[5,'дней'],[11,'дней'],[12,'дней'],[14,'дней'],[21,'день'],[22,'дня'],[111,'дней']])assert.equal(formatRemaining(n*86400000,'ru'),`${n} ${word} 00:00:00`);
 assert.equal(formatRemaining(123615000,'kz'),'1 күн 10:20:15');
});
test('lifecycle keeps one timer, recalculates after hidden periods, and cleans up',()=>{
 const listeners={},jobs=new Map(),form={hidden:false};let id=0,renders=0,running=true,observer;
 const doc={hidden:false,getElementById:()=>form,addEventListener:(k,f)=>{listeners[k]=f;},removeEventListener:k=>{delete listeners[k];}};
 const browser={setTimeout:(f,ms)=>{assert.equal(ms,1000);jobs.set(++id,f);return id;},clearTimeout:id=>jobs.delete(id),addEventListener:doc.addEventListener,removeEventListener:doc.removeEventListener,MutationObserver:class{constructor(f){observer=this;this.fn=f;}observe(){}disconnect(){this.disconnected=true;}}};
 const api=mount(doc,browser,()=>{renders++;return running?5000:0;});assert.equal(jobs.size,1);
 for(let i=0;i<10;i++)api.refresh();assert.equal(jobs.size,1);
 doc.hidden=true;listeners.visibilitychange();assert.equal(jobs.size,0);const before=renders;
 doc.hidden=false;listeners.visibilitychange();assert.equal(renders,before+1);assert.equal(jobs.size,1);
 form.hidden=true;observer.fn();assert.equal(jobs.size,0);form.hidden=false;observer.fn();assert.equal(jobs.size,1);
 running=false;[...jobs.values()][0]();assert.equal(jobs.size,0);
 running=true;listeners.pageshow();assert.equal(jobs.size,1);api.destroy();assert.equal(jobs.size,0);assert.equal(observer.disconnected,true);assert.deepEqual(listeners,{});const end=renders;api.refresh();assert.equal(renders,end);
});
