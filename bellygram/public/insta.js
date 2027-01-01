'use strict';
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
const key=()=>'tl:'+me+':arch',arch=()=>{try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return[]}};
let showArch=false;
const rows=()=>$$('#view .srow').filter(r=>r.querySelector('b'));
const name=r=>r.querySelector('b').textContent.trim();
function manage(){
 const d=modal([h('div',{className:'mt'},'Pin or archive'),...rows().filter(r=>!r.classList.contains('ig-gone')).map(r=>{const n=name(r),pin=r.querySelector('.px-pin'),gone=arch().includes(n);
  return h('div',{className:'sr'},h('span',{className:'st'},n),h('button',{className:'btn',type:'button',onclick:()=>{pin?.click();d.close()}},pin?.classList.contains('on')?'Unpin':'Pin'),h('button',{className:'btn',type:'button',onclick:()=>{localStorage.setItem(key(),JSON.stringify(gone?arch().filter(x=>x!==n):[...arch(),n]));d.close();scan()}},gone?'Restore':'Archive'))}),h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);
}
const ORDER=['account and access','how you use bellygram','your app and media','who can see your content','how others can interact with you','what you see','for professionals','family centre','more info and support'];
function settings(){
 const first=document.querySelector('#view .sg');const box=first?.parentElement;if(!box||!box.querySelector(':scope>.sl'))return;
 const groups=[];for(const n of [...box.children]){if(n.matches('.sg'))groups.push([n]);else if(n.matches('.sl')&&groups.length)groups.at(-1).push(n)}
 const rank=g=>{const i=ORDER.indexOf(g[0].textContent.trim().toLowerCase());return i<0?99:i};
 groups.sort((a,b)=>rank(a)-rank(b)).forEach(([title,...items])=>{const card=document.createElement('div');card.className='mn-card';card.append(...items);box.append(title,card)});
}
function scan(){
 settings();
 if(view!=='chat')showArch=false;
 const menu=document.querySelector('#view .chat-list-more-menu');
 if(menu&&!menu.querySelector('.ig-manage'))menu.append(h('button',{className:'px-folders ig-manage',type:'button',onclick:()=>{menu.hidden=true;manage()}},'Pin or archive'),h('button',{className:'px-folders ig-arch',type:'button',onclick:()=>{menu.hidden=true;showArch=!showArch;scan()}},'Archived chats'));
 const label=menu?.querySelector('.ig-arch'),text=showArch?'Back to chats':'Archived chats';if(label&&label.textContent!==text)label.textContent=text;
 if(view==='chat')rows().forEach(r=>r.classList.toggle('ig-gone',arch().includes(name(r))!==showArch));
 const actions=document.querySelector('#mtop .newyear-header-actions');
 if(actions&&!actions.querySelector('.ig-heart'))actions.prepend(h('button',{className:'ib ig-heart',type:'button',title:'Notifications',onclick:()=>go('activity')},ic('heart',22)));
}
document.addEventListener('dblclick',e=>{const m=e.target.closest?.('.post>img,.post video');if(!m)return;const heart=h('div',{className:'ig-burst'},'');heart.append(ic('heart',96));heart.style.left=e.clientX+'px';heart.style.top=e.clientY+'px';document.body.append(heart);setTimeout(()=>heart.remove(),700)});
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});scan();
})();
