'use strict';
(()=>{
const root=document.documentElement;
const OPTS={accent:['Accent colour',['#0a84ff','#30d158','#ff375f','#bf5af2','#ff9f0a','#64d2ff'],['Blue','Green','Pink','Purple','Orange','Aqua']],glass:['Glass strength',['16px','28px','6px'],['Medium','Strong','Light']],radius:['Corners',['20px','28px','10px'],['Soft','Round','Sharp']],bubble:['Chat bubbles',['grad','solid','outline'],['Gradient','Solid','Outline']],size:['Text size',['1','1.08','0.94'],['Normal','Large','Small']],motion:['Motion',['full','less'],['Full','Reduced']]};
let cfg={};try{cfg=JSON.parse(localStorage.bellyStudio||'{}')}catch{}
const val=k=>OPTS[k][1].includes(cfg[k])?cfg[k]:(k==='accent'?'#30d158':OPTS[k][1][0]);
function apply(){root.classList.add('ios');root.style.setProperty('--ac',val('accent'));root.style.setProperty('--bl',val('glass'));root.style.setProperty('--rd',val('radius'));root.dataset.bubble=val('bubble');root.style.zoom=val('size');root.classList.toggle('ios-calm',val('motion')==='less')}
function studio(){
 const body=h('div');
 const draw=()=>body.replaceChildren(...Object.entries(OPTS).map(([k,[title,values,names]])=>h('div',{},h('small',{},title),h('div',{className:'io-seg'},...values.map((v,i)=>h('button',{type:'button',className:val(k)===v?'on':'',onclick:()=>{cfg[k]=v;localStorage.bellyStudio=JSON.stringify(cfg);apply();draw()}},names[i]))))));
 draw();
 let d;
 d=modal([h('div',{className:'mt'},'Style studio'),body,h('button',{className:'btn full',onclick:()=>{cfg={};localStorage.removeItem('bellyStudio');apply();draw()}},'Reset'),h('button',{className:'btn pri full',onclick:()=>d.close()},'Done')]);
}
function scan(){
 const mm=document.getElementById('mm');if(mm&&!mm.querySelector('.io-open'))mm.prepend(h('button',{className:'mi io-open',onclick:studio},ic('sun',20),'Style studio'));
 const q=document.querySelector('#view .su-quick');if(q&&!q.querySelector('.io-open'))q.prepend(h('button',{type:'button',className:'su-chip io-open',onclick:studio},'Style studio'));
}
document.addEventListener('pointerdown',e=>{if(root.classList.contains('ios-calm'))return;const t=e.target.closest('.btn,.sl,.srow,.ni,.su-chip');if(!t)return;const g=document.createElement('i');g.className='io-glow';g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';(t.closest('dialog')||document.body).append(g);setTimeout(()=>g.remove(),500)},{passive:true});
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});apply();scan();
})();