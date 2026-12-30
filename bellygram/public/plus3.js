'use strict';
(()=>{
const $$=s=>document.querySelectorAll(s),on=k=>localStorage.getItem(k)==='1',flip=k=>localStorage.setItem(k,on(k)?'':'1');
document.addEventListener('change',e=>{const i=e.target;if(i.type!=='file'||!i.closest('.group-chat-dialog,.dmr'))return;const f=i.files?.[0];if(!f||!f.type.startsWith('image/'))return;
 if(i.dataset.ok){delete i.dataset.ok;return}e.stopPropagation();
 const url=URL.createObjectURL(f);let sent=false;
 const d=modal([h('img',{src:url,alt:'Preview',style:'max-width:100%;max-height:55dvh;object-fit:contain'}),h('button',{className:'btn pri full',onclick:()=>{sent=true;d.close();i.dataset.ok='1';i.dispatchEvent(new Event('change'))}},'Send photo'),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')]);
 d.addEventListener('close',()=>{URL.revokeObjectURL(url);if(!sent)i.value=''})},true);
const real=window.fetch;let busy=0;const bar=h('div',{className:'px-up',hidden:true});document.body.append(bar);
window.fetch=(u,o)=>{if(!(o?.body instanceof FormData))return real(u,o);busy++;bar.hidden=false;([...$$('dialog[open]')].pop()||document.body).append(bar);return real(u,o).finally(()=>{if(!--busy)bar.hidden=true})};
function group(){$$('.group-chat-feed').forEach(f=>{let prev='';for(const n of f.children){const name=n.matches('.bub')?n.querySelector(':scope>small:not(.chat-edited)'):null,who=name?.textContent||'';if(name)name.hidden=who===prev;n.classList.toggle('px-same',!!who&&who===prev);prev=who}})}
document.addEventListener('click',e=>{const m=e.target.closest('.reel-mute');if(m)setTimeout(()=>{const v=m.closest('.reel')?.querySelector('video');if(v)localStorage.pxMuted=v.muted?'1':''},50)},true);
document.addEventListener('play',e=>{const v=e.target,r=v.closest?.('.reel');if(!r)return;if(on('pxMuted'))v.muted=true;v.loop=!on('pxAuto')},true);
document.addEventListener('ended',e=>{const r=e.target.closest?.('.reel');if(r&&on('pxAuto'))r.nextElementSibling?.scrollIntoView({behavior:'smooth'})},true);
function scan(){group();
 $$('.reels-page .reel .rail').forEach(rail=>{if(rail.querySelector('.rb-auto'))return;const t=h('small',{},on('pxAuto')?'Auto on':'Auto next');rail.append(h('button',{className:'rb rb-auto',onclick:()=>{flip('pxAuto');$$('.rb-auto small').forEach(s=>s.textContent=on('pxAuto')?'Auto on':'Auto next');$$('.reel video').forEach(v=>v.loop=!on('pxAuto'))}},ic('down'),t))});
 if(on('pxSaver'))$$('video:not(.reel video)').forEach(v=>v.preload='none');
 const m=document.getElementById('mm');if(m&&!m.querySelector('.px-saver'))m.append(h('button',{className:'mi px-saver',onclick:e=>{flip('pxSaver');e.currentTarget.lastChild.textContent='Data saver: '+(on('pxSaver')?'on':'off')}},ic('activity',20),'Data saver: '+(on('pxSaver')?'on':'off')));
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});
let y=null;
document.addEventListener('touchstart',e=>{const d=e.target.closest?.('.profile-photo-viewer');y=d&&e.touches.length===1&&d.querySelector('.profile-photo-zoom')?.value==='100'?e.touches[0].clientY:null},{passive:true});
document.addEventListener('touchend',e=>{if(y!==null&&e.changedTouches[0].clientY-y>100)e.target.closest('dialog')?.close();y=null},{passive:true});
})();
