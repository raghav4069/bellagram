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
function assign(chat){const inp=h('input',{className:'inp',placeholder:'New folder name',maxLength:20});
 const set=f=>{const all=folders();for(const k in all)all[k]=all[k].filter(x=>x!==chat);if(f)all[f]=[...(all[f]||[]),chat];for(const k in all)if(!all[k].length)delete all[k];store('pxFolders',all);d.close();draw(true)};
 const d=modal([h('div',{className:'mt'},'Move '+chat),...Object.keys(folders()).map(f=>h('button',{className:'btn full',onclick:()=>set(f)},f)),inp,h('button',{className:'btn pri full',onclick:()=>inp.value.trim()&&set(inp.value.trim())},'Create folder'),h('button',{className:'btn full',onclick:()=>set('')},'Remove from folder')])}
function draw(force){
 if(view!=='chat')return;const head=[...document.querySelectorAll('#view .chat-section')].find(x=>x.textContent.trim()==='Chats');if(!head)return;
 const all=folders();if(!all[open])open='';
 let bar=head.parentElement.querySelector(':scope>.px-tools');
 if(!bar||force){const out=h('div',{className:'px-results'}),search=h('input',{className:'inp',placeholder:'Search all messages'});let t;
  search.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const q=search.value.trim();try{const list=q.length<2?[]:await real('chat-search?q='+encodeURIComponent(q));if(q!==search.value.trim())return;
   out.replaceChildren(...list.map(x=>h('button',{className:'btn full px-hit',onclick:()=>rows().find(r=>name(r)===x.chat)?.click()},x.chat+': '+x.body.slice(0,70))));if(q.length>1&&!list.length)out.textContent='No messages found.'}catch(e){out.textContent=e.error||'Search failed'}},300)};
  const chips=h('div',{className:'px-chips'},...['',...Object.keys(all)].map(f=>h('button',{className:'px-chip'+(f===open?' on':''),onclick:()=>{open=f;draw(true)}},f||'All')));
  const next=h('div',{className:'px-tools'},search,out,chips);bar?bar.replaceWith(next):head.before(next)}
 rows().forEach(r=>{const n=name(r);r.classList.toggle('px-hide',!!open&&!all[open].includes(n));
  if(!r.querySelector('.px-folder'))r.append(h('button',{className:'px-folder',type:'button',title:'Add to folder',onclick:e=>{e.stopPropagation();e.preventDefault();assign(n)}},'+'))});
}
function voices(){document.querySelectorAll('.thr audio,.group-chat-feed audio').forEach(a=>{if(a.dataset.speed)return;a.dataset.speed=1;
 const b=h('button',{className:'px-speed',type:'button',onclick:e=>{e.stopPropagation();const v=a.playbackRate===1?1.5:a.playbackRate===1.5?2:1;a.playbackRate=a.defaultPlaybackRate=v;b.textContent=v+'x'}},'1x');a.after(b)})}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;draw();voices()})}).observe(document.body,{childList:true,subtree:true});
})();
