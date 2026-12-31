'use strict';
(()=>{
const real=window.api;let group='';
window.api=(...a)=>{const m=/^groups\/(\d+)\/messages$/.exec(a[0]);if(m)group=m[1];return real(...a)};
setInterval(async()=>{const feed=document.querySelector('.group-chat-feed');if(!feed||!group||document.hidden)return;
 try{const names=await real('groups/'+group+'/seen',{}),last=[...feed.querySelectorAll('.bub.me')].pop();let tag=feed.querySelector('.px-seen');
  const text=names.length?'Seen by '+names.join(', '):'';if(!last||!text){tag?.remove();return}
  tag||=h('small',{className:'px-seen'});if(tag.textContent!==text)tag.textContent=text;if(last.nextElementSibling!==tag)last.after(tag)}catch{}},5000);
const store=(k,v)=>{const key=k+':'+me;if(v!==undefined)localStorage.setItem(key,JSON.stringify(v));try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const folders=()=>store('pxFolders')||{};let open='';
const name=r=>r.querySelector('b').textContent.trim();
const rows=()=>[...document.querySelectorAll('#view .srow')].filter(r=>r.querySelector('b')&&!r.closest('.px-results'));
const chats=()=>[...new Set(rows().map(name))];
function folderDlg(){
 const all=folders(),pick=h('select',{className:'inp'},...chats().map(c=>h('option',{value:c},c))),inp=h('input',{className:'inp',placeholder:'Folder name',maxLength:20});
 const save=f=>{const c=pick.value,a=folders();for(const k in a){a[k]=a[k].filter(x=>x!==c);if(!a[k].length)delete a[k]}if(f)a[f]=[...(a[f]||[]),c];store('pxFolders',a);d.close();draw()};
 const show=f=>{open=f;d.close();draw()};
 const d=modal([h('div',{className:'mt'},'Folders'),h('button',{className:'btn full',onclick:()=>show('')},'Show all chats'),...Object.keys(all).map(f=>h('button',{className:'btn full',onclick:()=>show(f)},'Show '+f)),h('b',{},'Move a chat'),pick,inp,h('button',{className:'btn full',onclick:()=>inp.value.trim()&&save(inp.value.trim())},'Save to folder'),h('button',{className:'btn full',onclick:()=>save('')},'Remove from folder'),h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);
}
function draw(){
 if(view!=='chat')return;const all=folders();if(!all[open])open='';
 const menu=document.querySelector('#view .chat-list-more-menu');
 if(menu&&!menu.querySelector('.px-folders'))menu.append(h('button',{className:'px-folders',type:'button',onclick:()=>{menu.hidden=true;folderDlg()}},'Folders'));
 rows().forEach(r=>r.classList.toggle('px-hide',!!open&&!all[open].includes(name(r))));
 document.querySelectorAll('#view .chat-section').forEach(x=>{if(x.textContent.trim()==='Chats')x.classList.add('px-hide')});
}
function voices(){document.querySelectorAll('.thr audio,.group-chat-feed audio').forEach(a=>{if(a.dataset.speed)return;a.dataset.speed=1;
 const b=h('button',{className:'px-speed',type:'button',onclick:e=>{e.stopPropagation();const v=a.playbackRate===1?1.5:a.playbackRate===1.5?2:1;a.playbackRate=a.defaultPlaybackRate=v;b.textContent=v+'x'}},'1x');a.after(b)})}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;draw();voices()})}).observe(document.body,{childList:true,subtree:true});
})();
