'use strict';
(()=>{
let busy=false;
async function show(tabs){
 busy=true;const box=h('div',{className:'px-reposts'});tabs.parentElement.append(box);
 try{const list=await api('my/reposts');
  box.replaceChildren(h('div',{className:'mt'},'Reposted reels'),...(list.length?list.map(r=>{
   const src=r.thumb||(r.platform==='youtube'?'https://i.ytimg.com/vi/'+r.ref+'/hqdefault.jpg':'');
   const card=h('div',{className:'srow px-repost'},src?h('img',{src,alt:'',loading:'lazy'}):null,h('div',{className:'grow'},h('b',{},r.title||r.creator||'Reel'),h('small',{},r.first_by===me?'You saved this first':'First saved by @'+r.first_by)),
    h('button',{className:'btn',type:'button',onclick:()=>window.open(orig(r),'_blank','noopener')},'Open'),
    h('button',{className:'btn danger',type:'button',onclick:async()=>{try{await api('reels/'+r.id+'/repost',{});card.remove()}catch(e){alert(e.error||'Could not remove')}}},'Remove'));
   return card}):[h('div',{className:'mut'},'No reposted reels yet.')]));
 }catch(e){box.textContent=e.error||'Could not load reposts'}
 busy=false;
}
function scan(){
 const tabs=document.querySelector('#view .tabs'),old=document.querySelector('.px-reposts');
 const mine=document.querySelector('#view .profile-hero .pfn>span')?.textContent.trim()===me;
 const on=tabs?.querySelector('.on')?.textContent.trim().toLowerCase()==='reels';
 if(!(mine&&on)){old?.remove();return}
 if(!old&&!busy)show(tabs);
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.getElementById('view'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
