'use strict';
(()=>{
const root=document.documentElement;
const calm=()=>root.classList.contains('ios-calm')||root.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const buzz=ms=>{try{navigator.vibrate?.(ms)}catch{}};
const SPRING='cubic-bezier(.3,1.7,.45,1)';
const move=(el,frames,ms=420)=>{if(el&&!calm())el.animate(frames,{duration:ms,easing:SPRING})};
function pill(target,animate){
 const bar=document.getElementById('sb');if(!bar||!target)return;
 let p=bar.querySelector(':scope>.tc-pill');if(!p){p=document.createElement('i');p.className='tc-pill';bar.prepend(p);animate=false}
 if(!target.offsetWidth||bar.offsetHeight>bar.offsetWidth)return p.remove();
 let x=0,y=0,n=target;while(n&&n!==bar){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}
 const to='translate('+x+'px,'+y+'px)',moved=p.style.transform!==to;
 p.style.transition=animate&&!calm()?'transform .45s '+SPRING+',width .45s '+SPRING:'none';
 p.style.width=target.offsetWidth+'px';p.style.height=target.offsetHeight+'px';p.style.transform=to;
 if(animate&&moved&&!calm())p.animate([{scale:'1 1'},{scale:'1.25 .82',offset:.35},{scale:'.94 1.06',offset:.7},{scale:'1 1'}],{duration:480,easing:'ease-out'});
}
const sync=()=>{const on=document.querySelector('#sb .ni.on'),p=document.querySelector('#sb>.tc-pill');if(on&&(!p||!p.dataset.hold))pill(on,!!p)};
function ripple(el,x,y){
 if(calm())return;const r=document.createElement('i');r.className='tc-ripple';r.style.left=x+'px';r.style.top=y+'px';(el.closest('dialog')||document.body).append(r);
 r.animate([{transform:'scale(.2)',opacity:.55},{transform:'scale(1.8)',opacity:0}],{duration:450,easing:'ease-out'}).onfinish=()=>r.remove();
}
function burst(x,y){
 if(calm())return;for(let i=0;i<8;i++){const s=document.createElement('i'),a=i*Math.PI/4;s.className='tc-spark';s.style.left=x+'px';s.style.top=y+'px';document.body.append(s);
  s.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*38+'px,'+Math.sin(a)*38+'px) scale(0)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>s.remove()}
}
const SEL='button,.btn,.srow,.sl,a.btn,[role=button],.story,.tile';
let held=null;
const release=()=>{if(!held)return;const h=held;held=null;h.style.scale='';move(h,[{scale:.9},{scale:1.06},{scale:1}])};
document.addEventListener('pointerdown',e=>{const t=e.target.closest?.(SEL);if(!t||t.disabled)return;held=t;if(!calm()){t.style.transition='scale .12s';t.style.scale='.92'}ripple(t,e.clientX,e.clientY);
 const nav=t.closest('#sb .ni');if(nav){pill(nav,true);buzz(12)}},{passive:true,capture:true});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,release,{passive:true,capture:true}));
document.addEventListener('click',e=>{const t=e.target.closest?.(SEL);if(!t)return;
 if(t.matches('#sb .ni')){pill(t,true);move(t.querySelector('svg'),[{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.3)'},{transform:'translateY(0) scale(1)'}],520)}
 else if(t.matches('.heart,.rb,.sv')){move(t.querySelector('svg'),[{scale:.5},{scale:1.45},{scale:1}],520);if(/heart/.test(t.className)||t.querySelector('.heart'))burst(e.clientX,e.clientY);buzz(15)}
 else move(t.querySelector('svg'),[{rotate:'-14deg'},{rotate:'10deg'},{rotate:'0deg'}]);
},true);
let sx=null,pick=null;
document.addEventListener('touchstart',e=>{sx=e.target.closest?.('#sb')?e.touches[0].clientX:null;pick=null},{passive:true});
document.addEventListener('touchmove',e=>{if(sx===null||Math.abs(e.touches[0].clientX-sx)<24)return;const t=e.touches[0],n=document.elementFromPoint(t.clientX,t.clientY)?.closest('#sb .ni');if(n&&n!==pick){pick=n;const p=document.querySelector('#sb>.tc-pill');if(p)p.dataset.hold=1;pill(n,true);buzz(8)}},{passive:true});
document.addEventListener('touchend',()=>{if(pick){const p=document.querySelector('#sb>.tc-pill');if(p)delete p.dataset.hold;pick.click()}sx=pick=null},{passive:true});
let queued=0;const seen=new WeakSet();
new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;sync();document.querySelectorAll('dialog[open] .mb,#mm:not([hidden]),.chat-context-menu').forEach(d=>{if(seen.has(d))return;seen.add(d);move(d,[{scale:.92,opacity:0},{scale:1,opacity:1}],380)})})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','open','hidden']});
addEventListener('resize',sync);setTimeout(sync,600);
})();
