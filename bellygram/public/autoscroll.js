'use strict';
(()=>{
const on=()=>localStorage.pxAuto==='1',$$=s=>[...document.querySelectorAll(s)];
const current=()=>$$('.reels-page .reel').find(r=>{const b=r.getBoundingClientRect();return b.top<innerHeight/2&&b.bottom>innerHeight/2});
let last=0;
function next(s){if(!on()||s!==current()||document.querySelector('dialog[open]')||Date.now()-last<1500)return;last=Date.now();s.nextElementSibling?.scrollIntoView({behavior:'smooth'})}
addEventListener('message',e=>{if(!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;let m;try{m=JSON.parse(e.data)}catch{return}
 if((m.info?.playerState??(m.event==='onStateChange'?m.info:null))!==0)return;
 const f=$$('iframe.youtube-reel-player').find(x=>x.contentWindow===e.source);if(f)next(f.closest('.reel'))});
setInterval(()=>{if(on())current()?.querySelector('iframe.youtube-reel-player')?.contentWindow?.postMessage('{"event":"listening","id":1}','*')},1000);
document.addEventListener('ended',e=>{const s=e.target.closest?.('.reel');if(s)next(s)},true);
document.addEventListener('play',e=>{if(e.target.closest?.('.reel'))e.target.loop=!on()},true);
function button(){const page=document.querySelector('.reels-page');if(!page||page.querySelector('.px-scroll'))return;
 const b=h('button',{type:'button',className:'px-scroll'+(on()?' on':''),title:'Auto scroll','aria-label':'Auto scroll',onclick:()=>{localStorage.pxAuto=on()?'':'1';b.classList.toggle('on',on());$$('.reel video').forEach(v=>v.loop=!on())}},ic('down',22));page.append(b)}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;button()})}).observe(document.getElementById('view'),{childList:true,subtree:true});button();
})();
