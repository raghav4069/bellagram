'use strict';
(()=>{
const COLORS=[['#e5383b','#2a1215'],['#ff7a70','#3a1c1c'],['#b91c1c','#111'],['#f2e9e4','#4a1d22'],['#9ca3af','#1f2937'],['#f59e6b','#3b2015'],['#d946a0','#2d1027'],['#a78bfa','#1e1638'],['#5eead4','#0f2a27'],['#facc15','#2b2305']];
const STYLES=COLORS.flatMap(c=>[0,1,2].map(look=>({leg:c[0],body:c[1],look})));
const MOVES={drop:(x,y)=>[[0,y]],spin:(x,y)=>[[0,y,720]],swing:(x,y)=>[[-50,y/4,40],[50,y/2,-40],[0,y]],zigzag:(x,y)=>[[45,y/4],[-45,y/2],[45,y*.75],[0,y]],bounce:(x,y)=>[[10,y],[25,y-120,180],[40,y+60,360]],rise:(x)=>[[10,-40],[-20,-innerHeight,-180]],fling:(x,y)=>[[innerWidth/2,-80,360],[innerWidth,y/2,900]],curl:(x,y)=>[[0,-20,180],[0,10,180],[0,y,200]]};
const ENDS={plain:'',squash:' scale(1.8,.3)',fade:' scale(1)',flip:' scaleY(-1)',stretch:' scale(.4,2)'};
const DEATHS=Object.keys(MOVES).flatMap(m=>Object.keys(ENDS).map(e=>[m,e]));
let style=Number(localStorage.pxSpider)||0,death=Number(localStorage.pxDeath)||0;
function paint(svg){
 if(svg.dataset.style===String(style))return;svg.dataset.style=style;const s=STYLES[style%30];
 svg.setAttribute('stroke',s.leg);const body=svg.querySelector('ellipse');body.setAttribute('fill',s.body);
 svg.querySelectorAll('circle:not(.mk)').forEach(c=>c.setAttribute('r',s.look===1?3:2));
 svg.querySelector('.mk')?.remove();
 if(s.look===2){const m=document.createElementNS(svg.namespaceURI,'circle');for(const[k,v]of Object.entries({class:'mk',cx:20,cy:21,r:2.2,fill:s.leg,stroke:'none'}))m.setAttribute(k,v);svg.append(m)}
}
const paintAll=()=>document.querySelectorAll('.sp-walker svg,.sp-hang svg').forEach(paint);
new MutationObserver(paintAll).observe(document.body,{childList:true,subtree:true});paintAll();
document.addEventListener('click',e=>{const s=e.target.closest?.('.sp-walker,.sp-hang');if(!s)return;e.preventDefault();e.stopPropagation();if(s.dataset.busy)return;s.dataset.busy=1;
 const art=s.querySelector('svg'),r=art.getBoundingClientRect(),ghost=art.cloneNode(true),[move,end]=DEATHS[death++%40];
 ghost.style.cssText='position:fixed;margin:0;z-index:30000;pointer-events:none;overflow:visible;left:'+r.left+'px;top:'+r.top+'px';
 (s.closest('dialog[open]')||document.body).append(ghost);s.style.visibility='hidden';
 const steps=MOVES[move](0,innerHeight-r.top+40),frames=[{transform:'none',opacity:1},...steps.map(([x,y,a=0],i)=>({transform:'translate('+x+'px,'+y+'px) rotate('+a+'deg)'+(i===steps.length-1?ENDS[end]:''),opacity:end==='fade'&&i===steps.length-1?0:1}))];
 ghost.animate(frames,{duration:1100,easing:'ease-in',fill:'forwards'}).onfinish=()=>{ghost.remove();setTimeout(()=>{style=(style+1)%30;localStorage.pxSpider=style;localStorage.pxDeath=death%40;paintAll();s.style.visibility='';art.animate([{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'none'}],450);delete s.dataset.busy},600)};
},true);
})();
