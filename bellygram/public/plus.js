'use strict';
(()=>{
const $$=(s,r=document)=>r.querySelectorAll(s),get=k=>localStorage.getItem(k)||'',set=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}};
const toast=t=>{const e=h('div',{className:'px-toast'},t);([...$$('dialog[open]')].pop()||document.body).append(e);setTimeout(()=>e.remove(),1600)};
const copy=t=>navigator.clipboard?.writeText(t).then(()=>toast('Copied'),()=>toast('Could not copy'));
const seen=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)e.target.pause()}));
function chat(f){if(f.dataset.px)return;f.dataset.px=1;
 const b=h('button',{className:'px-down',type:'button',title:'Scroll to latest','aria-label':'Scroll to latest',hidden:true,onclick:()=>f.scrollTo({top:f.scrollHeight,behavior:'smooth'})},ic('down',20));
 f.after(b);f.addEventListener('scroll',()=>{b.hidden=f.scrollHeight-f.scrollTop-f.clientHeight<200},{passive:true})}
function search(i){if(i.dataset.px)return;i.dataset.px=1;const box=h('div',{className:'px-recent'}),list=()=>{try{return JSON.parse(get('px-recent'))}catch{return[]}};
 const fill=v=>{i.value=v;i.dispatchEvent(new Event('input'))};
 const draw=()=>box.replaceChildren(...list().map(v=>h('button',{className:'btn',type:'button',onclick:()=>fill(v)},v)));
 const x=h('button',{className:'ib',type:'button',title:'Clear search','aria-label':'Clear search',onclick:()=>fill('')},ic('close',18));
 i.after(x,box);i.addEventListener('change',()=>{const v=i.value.trim();if(v){set('px-recent',JSON.stringify([v,...list().filter(y=>y!==v)].slice(0,6)));draw()}});draw()}
function scan(){
 $$('.thr').forEach(chat);$$('input.discover-search').forEach(search);
 $$('#view img,dialog img').forEach(x=>{x.loading='lazy';x.decoding='async'});
 $$('video').forEach(v=>{if(!v.closest('.reel')&&!v.dataset.px){v.dataset.px=1;v.preload='metadata';seen.observe(v)}});
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});scan();

const field=e=>e.target.matches?.('.mf input.inp,.chat-composer input.inp,textarea[placeholder^="Write a caption"]')?e.target:null;
const key=f=>f.tagName==='TEXTAREA'?'px-caption':'px-draft:'+((f.closest('dialog,.dmr')||document).querySelector('.chat-head-identity b,.ph b')?.textContent||'');
document.addEventListener('input',e=>{const f=field(e);if(f)set(key(f),f.value)},true);
document.addEventListener('focusin',e=>{const f=field(e);if(f&&!f.value)f.value=get(key(f))});
const sent=()=>$$('.mf input.inp,.chat-composer input.inp').forEach(f=>{const k=key(f);setTimeout(()=>{if(!f.value)set(k,'')},2500)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&field(e))sent()},true);

document.addEventListener('click',e=>{
 const t=e.target;if(t.closest('.mf .btn,.chat-composer .btn'))sent();
 if(t.closest('.n-home')&&view==='home')window.scrollTo({top:0,behavior:'smooth'});
 const n=t.closest('.pfn>span');if(n)copy(n.textContent);
 const c=t.closest('.post .tx');if(c&&!t.closest('a,button'))c.classList.toggle('px-open');
},true);
document.addEventListener('dblclick',e=>{const m=e.target.closest?.('.post>img');m?.parentElement.querySelector('.heart:not(.on)')?.click()});

let y0=null;
document.addEventListener('touchstart',e=>{const d=e.target.closest?.('dialog.md');y0=d&&e.touches[0].clientY-d.getBoundingClientRect().top<64?e.touches[0].clientY:null},{passive:true});
document.addEventListener('touchend',e=>{const d=e.target.closest?.('dialog.md');if(d&&y0!==null&&e.changedTouches[0].clientY-y0>90)d.close();y0=null},{passive:true});

document.addEventListener('timeupdate',e=>{const v=e.target,r=v.closest?.('.reel');if(!r||!v.duration)return;let p=r.querySelector('.px-bar');if(!p)r.append(p=h('div',{className:'px-bar'}));p.style.transform='scaleX('+v.currentTime/v.duration+')'},true);
let hold,fast;
document.addEventListener('pointerdown',e=>{const v=e.target.closest?.('.reel .pl')?.querySelector('video');if(v)hold=setTimeout(()=>{fast=v;v.playbackRate=2;toast('2x')},500)},true);
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{clearTimeout(hold);if(fast){fast.playbackRate=1;fast=null}},true));
new MutationObserver(()=>$$('.reels-page .reel').forEach(s=>{const rail=s.querySelector('.rail');if(s.r&&rail&&!rail.querySelector('.rb-link'))rail.append(h('button',{className:'rb rb-link',onclick:()=>copy(new URL(orig(s.r),location.origin).href)},ic('open'),h('small',{},'Copy link')))})).observe(document.getElementById('view'),{childList:true,subtree:true});
})();
