'use strict';
(()=>{
function scan(){
 const search=document.querySelector('#view input.settings-search');if(!search)return;
 const box=search.parentElement;
 if(!box.querySelector(':scope>.su-hero')){
  const row=t=>[...document.querySelectorAll('#view .sl')].find(b=>b.textContent.includes(t));
  const chip=(t,to)=>h('button',{type:'button',className:'su-chip',onclick:()=>row(to)?.click()},t);
  const hero=h('div',{className:'su-hero'},av(me,'md'),h('div',{className:'su-who'},h('b',{},me),h('small',{},'Manage your account')),h('button',{type:'button',className:'su-chip',onclick:()=>row('Edit profile')?.click()},'Edit'));
  const quick=h('div',{className:'su-quick'},chip('Privacy','Profile privacy'),chip('Security','Security and login'),chip('Appearance','Switch appearance'),chip('Notifications','Notifications'));
  search.before(hero);search.after(quick);
 }
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.getElementById('view'),{childList:true,subtree:true});scan();
})();
