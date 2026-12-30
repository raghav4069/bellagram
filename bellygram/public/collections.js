'use strict';
(()=>{
const load=()=>{try{return JSON.parse(localStorage.bellyCollections||'{}')}catch{return{}}};
const store=c=>localStorage.bellyCollections=JSON.stringify(c);
function open(r){
 const c=load(),name=h('input',{className:'inp',placeholder:'New collection name',maxLength:30}),list=h('div');
 const save=n=>{n=n.trim();if(!n||!r)return;const items=(Object.hasOwn(c,n)?c[n]:[]).filter(x=>x.url!==orig(r));items.push({url:orig(r),title:r.title||r.creator||'Reel'});c[n]=items;store(c);name.value='';draw()};
 const draw=()=>list.replaceChildren(...Object.keys(c).map(n=>h('details',{},h('summary',{},n+' ('+c[n].length+')'),r?h('button',{className:'btn full',onclick:()=>save(n)},'Save this reel here'):null,...c[n].map((x,i)=>h('div',{className:'srow'},h('a',{className:'grow',href:x.url,target:'_blank',rel:'noopener'},x.title),h('button',{className:'btn',onclick:()=>{c[n].splice(i,1);if(!c[n].length)delete c[n];store(c);draw()}},'Remove'))))));
 draw();
 const d=modal([h('div',{className:'mt'},'Collections'),name,h('button',{className:'btn pri full',onclick:()=>save(name.value)},'Create and save'),list,h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);
}
const add=()=>document.querySelectorAll('.reels-page .reel').forEach(s=>{const rail=s.querySelector('.rail');if(!s.r||!rail||rail.querySelector('.rb-col'))return;rail.append(h('button',{className:'rb rb-col',onclick:()=>open(s.r)},ic('bookmark'),h('small',{},'Collect')))});
new MutationObserver(add).observe(document.getElementById('view'),{childList:true,subtree:true});
})();
