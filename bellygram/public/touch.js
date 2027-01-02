'use strict';
(()=>{
 const bar=()=>document.getElementById('sb');
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('ios-calm')||document.documentElement.classList.contains('rm');
 let queued=0;
 function sync(){
  const b=bar();if(!b)return;
  b.querySelector(':scope>.tc-pill')?.remove();
  b.querySelectorAll('.ni').forEach(n=>{
   n.style.transform='none';
   n.style.transition='background-color 160ms ease,border-color 160ms ease';
   n.style.touchAction='manipulation';
  });
 }
 document.addEventListener('pointerdown',e=>{
  const n=e.target.closest?.('#sb .ni, .setl .sl, .setr button');
  if(!n||n.disabled)return;
  n.style.webkitTapHighlightColor='transparent';
 },{passive:true});
 document.addEventListener('click',e=>{
  const n=e.target.closest?.('#sb .ni');
  if(n){requestAnimationFrame(sync);return}
  const b=e.target.closest?.('button,.btn,[role=button]');
  if(b&&!calm()&&!b.disabled){
   b.animate?.([{opacity:1},{opacity:.88},{opacity:1}],{duration:125,easing:'ease-out'});
  }
 },true);
 new MutationObserver(()=>{
  if(!queued)queued=requestAnimationFrame(()=>{queued=0;sync()});
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
 addEventListener('resize',sync,{passive:true});
 addEventListener('pageshow',sync);
 sync();
})();
