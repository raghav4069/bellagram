'use strict';
(()=>{
const root=document.documentElement;
const ART='<svg viewBox="0 0 40 30" width="24" height="18" fill="none" stroke="#e9a58c" stroke-width="2" stroke-linecap="round"><path class="l1" d="M14 15 6 9 3 16M15 19 7 20 5 28M26 15 34 9 37 16M25 19 33 20 35 28"/><path class="l2" d="M15 13 11 5 6 4M16 22 12 27M25 13 29 5 34 4M24 22 28 27"/><ellipse cx="20" cy="17" rx="8" ry="7.5" fill="#3a2028"/><circle cx="17" cy="16" r="2" fill="#fff" stroke="none"/><circle cx="23" cy="16" r="2" fill="#fff" stroke="none"/></svg>';
const el=(cls,html)=>{const e=document.createElement('span');e.className=cls;e.innerHTML=html||'';e.setAttribute('aria-hidden','true');return e};
let bg,queued=0;
function sync(){
 queued=0;const on=root.dataset.theme==='spidey';
 if(!on){document.querySelectorAll('.sp-walker,.sp-hang').forEach(e=>e.remove());bg?.remove();bg=null;return}
 if(!bg){bg=el('sp-cozy');for(let n=0;n<8;n++){const f=el('sp-fly');f.style.cssText='left:'+(8+n*12)+'%;top:'+(18+n*29%64)+'%;animation-delay:-'+n+'s';bg.append(f)}document.body.append(bg)}
 document.querySelectorAll('#mtop,#sb,#mm,.reel-section-tabs,.message-reaction-picker,dialog.md .mb,.chat-context-menu').forEach(bar=>{if(!bar.querySelector(':scope>.sp-walker'))bar.append(el('sp-walker',ART))});
 const auth=document.getElementById('auth');if(auth&&!auth.querySelector(':scope>.sp-hang'))auth.append(el('sp-hang','<i></i>'+ART));
}
const run=()=>{if(!queued)queued=requestAnimationFrame(sync)};
new MutationObserver(run).observe(root,{attributes:true,attributeFilter:['data-theme'],childList:true,subtree:true});sync();
})();
