'use strict';
(()=>{
const real=window.api;let chat='',msgs=[];
const load=()=>{try{return JSON.parse(localStorage.pxSched||'[]')}catch{return[]}},save=l=>localStorage.pxSched=JSON.stringify(l);
const note=(text,label,fn)=>{const e=h('div',{className:'px-note'},h('span',{},text),label?h('button',{className:'btn',onclick:()=>{e.remove();fn()}},label):null);([...document.querySelectorAll('dialog[open]')].pop()||document.body).append(e);setTimeout(()=>e.remove(),6000)};
window.api=async(...a)=>{const [path,body]=a,isChat=/^(messages\/[^/?]+|groups\/\d+\/messages)$/.test(path);
 if(isChat)chat=path;
 try{const r=await real(...a);if(isChat&&!body){const l=Array.isArray(r)?r:r?.messages;if(l)msgs=l}return r}
 catch(e){if(isChat&&body?.body)note('Message not sent','Retry',()=>window.api(path,body).then(()=>note('Sent'),()=>{}));throw e}};
function sheet(path,input){
 const at=h('input',{className:'inp',type:'datetime-local'}),text=h('input',{className:'inp',placeholder:'Message',value:input.value}),list=h('div'),err=h('small');
 const draw=()=>list.replaceChildren(...load().filter(x=>x.user===me&&x.path===path).map(x=>h('div',{className:'srow'},h('span',{className:'grow'},new Date(x.at).toLocaleString()+' · '+x.text),h('button',{className:'btn',onclick:()=>{save(load().filter(y=>y.id!==x.id));draw()}},'Cancel'))));
 const add=()=>{const t=new Date(at.value).getTime();if(!text.value.trim()||!(t>Date.now())){err.textContent='Add a message and a future time.';return}save([...load(),{id:Date.now(),user:me,path,text:text.value,at:t}]);input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));text.value='';err.textContent='Scheduled.';draw()};
 const d=modal([h('div',{className:'mt'},'Schedule message'),text,at,h('small',{},'Sends only while Bellygram is open.'),err,h('button',{className:'btn pri full',onclick:add},'Schedule'),list,h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);draw()}
const sendBtn=t=>{const b=t.closest?.('.mf .btn,.chat-composer .btn');return b&&b.textContent.trim()==='Send'?b:null};
let timer,held=0;
document.addEventListener('pointerdown',e=>{const b=sendBtn(e.target);if(!b)return;held=0;timer=setTimeout(()=>{const input=b.closest('.mf,.chat-composer').querySelector('input.inp');if(input&&chat){held=Date.now();sheet(chat,input)}},600)},true);
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>clearTimeout(timer),true));
document.addEventListener('click',e=>{if(held&&Date.now()-held<1500&&sendBtn(e.target)){e.stopImmediatePropagation();e.preventDefault();held=0}},true);
document.addEventListener('contextmenu',e=>{if(sendBtn(e.target))e.preventDefault()},true);
setInterval(()=>{if(!tok||!navigator.onLine)return;const x=load().find(y=>y.user===me&&y.at<=Date.now());if(!x)return;save(load().filter(y=>y.id!==x.id));real(x.path,{body:x.text}).then(()=>note('Scheduled message sent'),()=>save([...load(),{...x,at:Date.now()+60000}]))},10000);
const pos={};
function chats(){document.querySelectorAll('.thr').forEach(f=>{
 const bubs=f.querySelectorAll('.bub');
 if(bubs.length&&bubs.length===msgs.length&&!f.querySelector('.px-date')){let last='';bubs.forEach((b,i)=>{const t=msgs[i].created;if(!t)return;const day=new Date(t).toDateString();if(day!==last)b.before(h('div',{className:'px-date'},day===new Date().toDateString()?'Today':new Date(t).toLocaleDateString()));last=day})}
 if(!f.dataset.pos&&bubs.length){f.dataset.pos=chat;const p=pos[chat];setTimeout(()=>{if(p!=null)f.scrollTop=p;f.addEventListener('scroll',()=>{pos[f.dataset.pos]=f.scrollHeight-f.scrollTop-f.clientHeight<80?null:f.scrollTop},{passive:true})},400)}})}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;chats()})}).observe(document.body,{childList:true,subtree:true});
})();
