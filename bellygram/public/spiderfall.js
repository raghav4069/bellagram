'use strict';
(()=>{
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hit=e=>e.target.closest?.('.sp-walker,.sp-hang');
 let serial=0;
 const makeFrames=(n,top,height)=>{
  const angle=(n*137.508)%360,rad=angle*Math.PI/180;
  const drift=Math.round(Math.cos(rad)* (24+(n%5)*9));
  const spin=(n%2?1:-1)*(360+(n%8)*90);
  const lift=-(8+(n%4)*5),sway=Math.round(Math.sin(rad)*(8+(n%6)*3));
  const end=Math.max(180,Math.min(innerHeight+100,innerHeight-top+80));
  return [
   {transform:'translate3d(0,0,0) rotate(0deg) scale(1)',opacity:1,offset:0},
   {transform:'translate3d('+sway+'px,'+lift+'px,0) rotate('+(spin*.08)+'deg) scale(.88,1.08)',opacity:1,offset:.14},
   {transform:'translate3d('+(drift*.35)+'px,'+(lift+height*.12)+'px,0) rotate('+(spin*.42)+'deg) scale(.72,.9)',opacity:.95,offset:.36},
   {transform:'translate3d('+drift+'px,'+(end*.72)+'px,0) rotate('+(spin*.82)+'deg) scale(.55,.7)',opacity:.72,offset:.78},
   {transform:'translate3d('+(drift+sway)+'px,'+end+'px,0) rotate('+spin+'deg) scale(.35,.45)',opacity:0,offset:1}
  ];
 };
 document.addEventListener('click',e=>{
  const s=hit(e);if(!s)return;
  e.preventDefault();e.stopPropagation();
  if(s.dataset.busy)return;
  s.dataset.busy='1';
  const art=s.querySelector('svg');if(!art){delete s.dataset.busy;return}
  const r=art.getBoundingClientRect(),ghost=art.cloneNode(true);
  ghost.removeAttribute('class');ghost.setAttribute('aria-hidden','true');
  ghost.style.cssText='position:fixed;display:block;margin:0;padding:0;width:'+Math.max(24,r.width)+'px;height:'+Math.max(18,r.height)+'px;z-index:30000;pointer-events:none;left:'+r.left+'px;top:'+r.top+'px;overflow:visible;transform-origin:50% 50%';
  document.body.append(ghost);s.style.visibility='hidden';
  if(reduced()){
   ghost.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).onfinish=()=>{ghost.remove();s.style.visibility='';delete s.dataset.busy};
   return;
  }
  const n=serial++%40,frames=makeFrames(n,r.top,r.height);
  const duration=680+(n%8)*55;
  const anim=ghost.animate(frames,{duration,easing:'cubic-bezier(.32,.02,.82,.58)',fill:'forwards'});
  anim.onfinish=()=>{
   ghost.remove();
   const landing=art.animate([
    {transform:'translateY(-8px) scale(.7,.8)',opacity:0},
    {transform:'translateY(2px) scale(1.12,.88)',opacity:1,offset:.55},
    {transform:'translateY(0) scale(1)',opacity:1}
   ],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});
   landing.onfinish=()=>{s.style.visibility='';delete s.dataset.busy};
  };
 },true);
})();