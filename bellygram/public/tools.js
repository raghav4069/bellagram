'use strict';
(()=>{
const root=document.documentElement,$$=s=>[...document.querySelectorAll(s)];
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('tl:'+me+':'+k))??d}catch{return d}},set=(k,v)=>localStorage.setItem('tl:'+me+':'+k,JSON.stringify(v));
const btn=(t,f)=>h('button',{className:'btn full',type:'button',onclick:f},t);
function sheet(title,...kids){const d=modal([h('div',{className:'mt'},title),...kids,btn('Close',()=>d.close())]);return d}
const copy=t=>navigator.clipboard?.writeText(t).then(()=>alert('Copied'),()=>alert('Could not copy'));
function apply(){root.style.zoom=get('zoom',1);root.classList.toggle('tl-contrast',!!get('contrast'));root.classList.toggle('tl-onehand',!!get('onehand'))}
function list(key,title,empty){const box=h('div'),draw=()=>{const l=get(key,[]);box.replaceChildren(...(l.length?l.map((x,i)=>h('div',{className:'sr'},h('span',{className:'st'},x),h('button',{className:'btn',onclick:()=>copy(x)},'Copy'),h('button',{className:'btn',onclick:()=>{l.splice(i,1);set(key,l);draw()}},'Delete'))):[h('small',{},empty)]))};draw();return sheet(title,box)}
function words(){const i=h('input',{className:'inp',value:get('words',[]).join(', '),placeholder:'Words, separated by commas'});const d=sheet('Muted words',i,btn('Save',()=>{set('words',i.value.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean));d.close();scan()}))}
function quick(){const i=h('input',{className:'inp',placeholder:'New quick reply'});const d=sheet('Quick replies',i,btn('Add',()=>{if(!i.value.trim())return;set('quick',[...get('quick',[]),i.value.trim()]);d.close();quick()}),btn('Manage saved',()=>list('quick','Quick replies','None yet.')))}
function drafts(){const rows=Object.keys(localStorage).filter(k=>k.startsWith('px-draft:')||k==='px-caption').map(k=>h('div',{className:'sr'},h('span',{className:'st'},(k.slice(9)||'Caption')+': '+localStorage[k]),h('button',{className:'btn',onclick:()=>copy(localStorage[k])},'Copy')));sheet('Drafts',...(rows.length?rows:[h('small',{},'No drafts.')]))}
let sleep;
function timer(){sheet('Sleep timer',...[10,20,30].map(m=>btn('Pause videos in '+m+' min',()=>{clearTimeout(sleep);sleep=setTimeout(()=>{$$('video').forEach(v=>v.pause());alert('Sleep timer finished.')},m*60000);alert('Timer set.')})),btn('Cancel timer',()=>clearTimeout(sleep)))}
function menu(){
 const tog=(k,label)=>btn(label+': '+(get(k)?'on':'off'),e=>{set(k,!get(k));apply();e.target.textContent=label+': '+(get(k)?'on':'off')});
 sheet('Tools',btn('Drafts',drafts),btn('Starred messages',()=>list('stars','Starred messages','Long press a message to star it.')),btn('Quick replies',quick),btn('Muted words',words),btn('Sleep timer',timer),
  btn('Reel speed: '+get('speed',1)+'x',e=>{const v={1:1.5,1.5:2,2:0.75,0.75:1}[get('speed',1)];set('speed',v);$$('.reel video').forEach(x=>x.playbackRate=v);e.target.textContent='Reel speed: '+v+'x'}),
  tog('noloop','Stop reels looping'),
  btn('Text size',()=>{set('zoom',{1:1.1,1.1:1.2,1.2:0.9,0.9:1}[get('zoom',1)]);apply()}),
  tog('contrast','High contrast'),tog('onehand','One-hand mode'),
  btn('Break reminder: '+(get('brk',0)||'off'),e=>{const v={0:20,20:40,40:60,60:0}[get('brk',0)];set('brk',v);mins=0;e.target.textContent='Break reminder: '+(v||'off')}),
  btn('Daily time limit: '+(get('limit',0)||'off'),e=>{const v={0:30,30:60,60:120,120:0}[get('limit',0)];set('limit',v);e.target.textContent='Daily time limit: '+(v||'off')}),
  btn('Clear cache',async()=>{for(const k of await window.caches?.keys()||[])await caches.delete(k);location.reload()}),
  btn("What's new",()=>sheet("What's new",h('p',{},'Tools menu: drafts, starred messages, quick replies, muted words, archive, export and more.'))))
}
let mins=0;
setInterval(()=>{if(document.hidden||!tok)return;const day=new Date().toDateString(),u=get('use',{}),n=(u.day===day?u.n:0)+1;set('use',{day,n});const b=get('brk',0),l=get('limit',0);if(b&&++mins>=b){mins=0;alert('Time for a short break.')}if(l&&n===l)alert('You reached your daily time limit.')},60000);
let last;document.addEventListener('pointerdown',e=>{last=e.target.closest?.('.bub')||last},true);
function scan(){
 const mm=document.getElementById('mm');if(mm&&!mm.querySelector('.tl-open'))mm.append(h('button',{className:'mi tl-open',onclick:menu},ic('settings',20),'Tools'));
 $$('.chat-context-menu').forEach(m=>{if(!last||m.querySelector('.tl-star'))return;const c=last.cloneNode(true);c.querySelectorAll('small,button,.chat-reply-quote').forEach(x=>x.remove());const t=c.textContent.trim();if(t)(m.querySelector('.mb')||m).append(h('button',{className:'btn full tl-star',onclick:()=>{set('stars',[...new Set([t,...get('stars',[])])].slice(0,100));(m.closest('dialog')||m).close?.()}},'Star message'))});
 $$('.mf,.chat-composer').forEach(f=>{if(f.querySelector('.tl-plus'))return;const inp=f.querySelector('input.inp');if(!inp)return;f.prepend(h('button',{className:'tl-plus',type:'button',title:'Chat tools',onclick:()=>{const d=sheet('Chat tools',...get('quick',[]).map(q=>btn(q,()=>{inp.value=q;inp.dispatchEvent(new Event('input',{bubbles:true}));d.close()})),btn('Copy chat text',()=>copy($$('.thr .bub,.group-chat-feed .bub').map(b=>b.textContent.trim()).join('\n'))))}},'+'))});
 const arch=get('arch',[]);$$('#view .srow').forEach(r=>{const b=r.querySelector('b');if(view!=='chat'||!b)return;const n=b.textContent.trim();r.classList.toggle('tl-gone',arch.includes(n)!==!!window.tlShowArch);
  if(!r.querySelector('.tl-arch'))r.append(h('button',{className:'tl-arch',type:'button',title:'Archive or restore',onclick:e=>{e.stopPropagation();e.preventDefault();const a=get('arch',[]);set('arch',a.includes(n)?a.filter(x=>x!==n):[...a,n]);scan()}},ic('down',16)))});
 const more=document.querySelector('#view .chat-list-more-menu');if(more&&!more.querySelector('.tl-archived'))more.append(h('button',{className:'px-folders tl-archived',type:'button',onclick:()=>{window.tlShowArch=!window.tlShowArch;more.hidden=true;scan()}},'Archived chats'));
 const w=get('words',[]);$$('#view .post,.reels-page .reel').forEach(p=>p.classList.toggle('tl-gone',w.some(x=>p.textContent.toLowerCase().includes(x))));
}
document.addEventListener('play',e=>{const v=e.target;if(!v.closest?.('.reel'))return;v.playbackRate=get('speed',1);if(get('noloop'))v.loop=false},true);
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});
apply();scan();
})();
