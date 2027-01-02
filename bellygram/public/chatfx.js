'use strict';
(()=>{
const calm=()=>document.documentElement.classList.contains('ios-calm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const FROM=[{translate:'0 22px'},{translate:'-26px 0'},{translate:'26px 0'},{scale:'.88'},{translate:'0 -14px'},{rotate:'-2deg',scale:'.94'}];
const done=new WeakSet();let turn=0;
function run(){
 if(calm())return;
 const fresh=[...document.querySelectorAll('#view .srow,.thr .bub,.group-chat-feed .bub,#view .sl,#view .story')].filter(e=>!done.has(e));if(!fresh.length)return;
 const from=FROM[turn++%FROM.length];
 fresh.forEach((e,i)=>{done.add(e);if(i<14)e.animate([{opacity:0,...from},{opacity:1,translate:'0 0',scale:'1',rotate:'0deg'}],{duration:420,delay:i*38,easing:'cubic-bezier(.25,1.4,.4,1)',fill:'backwards'})});
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;run()})}).observe(document.body,{childList:true,subtree:true});run();
})();
