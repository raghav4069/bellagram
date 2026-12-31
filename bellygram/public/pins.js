'use strict';
(()=>{
const key=()=>'pxPins:'+me,load=()=>{try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return[]}};
const PIN='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M9 3h6l-1 7 4 4H6l4-4zM11 14h2v7h-2z"/></svg>';
function scan(){
 if(view!=='chat')return;const rows=[...document.querySelectorAll('#view .srow')].filter(r=>r.querySelector('b'));if(!rows.length)return;
 const pins=load();
 rows.forEach(r=>{const name=r.querySelector('b').textContent.trim();let p=r.querySelector('.px-pin');
  if(!p){p=document.createElement('button');p.type='button';p.className='px-pin';p.title='Pin chat';p.innerHTML=PIN;p.onclick=e=>{e.stopPropagation();e.preventDefault();const l=load();localStorage.setItem(key(),JSON.stringify(l.includes(name)?l.filter(x=>x!==name):[...l,name]));scan()};r.append(p)}
  p.classList.toggle('on',pins.includes(name))});
 const head=[...document.querySelectorAll('#view .chat-section')].find(x=>x.textContent.trim()==='Chats');if(!head)return;
 let after=head;rows.filter(r=>r.parentElement===head.parentElement&&pins.includes(r.querySelector('b').textContent.trim())).forEach(r=>{if(after.nextElementSibling!==r)after.after(r);after=r});
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.getElementById('view'),{childList:true,subtree:true});
})();
