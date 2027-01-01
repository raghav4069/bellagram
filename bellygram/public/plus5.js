'use strict';
(()=>{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const P={plus:'M12 5v14M5 12h14',reply:'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v5',pin:'M9 4h6l-1 6 4 4H6l4-4zM12 14v7',edit:'M4 20h4L19 9l-4-4L4 16z',trash:'M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13',forward:'M15 14l5-5-5-5M20 9H10a6 6 0 0 0-6 6v5',copy:'M9 9h11v11H9zM5 15H4V4h11v1',dot:'M12 12h.01',auto:'M7 6l5 5 5-5M7 13l5 5 5-5'};
const svg=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');for(const[k,v]of Object.entries({viewBox:'0 0 24 24',width:20,height:20,fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}))s.setAttribute(k,v);p.setAttribute('d',P[n]||P.dot);s.append(p);return s};
const label=b=>b.querySelector('small')?.textContent.trim()||'';
const KEEP=/^(like|save|comment|share|more|\d.*|)$/i;
const current=()=>$$('.reels-page .reel').find(r=>{const b=r.getBoundingClientRect();return b.top<innerHeight/2&&b.bottom>innerHeight/2});
function cleanReels(){
 $$('.reels-page .reel .rail button').forEach(b=>{
  const t=(b.innerText||b.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  if(/^(copy link|auto on|auto next|more|original|follow|collect|repost)$/.test(t))b.remove();
 });
 $$('.reels-page .reel .rail .rb-more,.reels-page .reel .rail .rb-auto,.reels-page .px-top .px-auto').forEach(b=>b.remove());
 const top=document.querySelector('.reels-page .px-top');if(top&&!top.querySelector('button'))top.remove();
}
function state(){const top=document.querySelector('.px-top');if(!top)return;top.querySelector('.px-auto').classList.toggle('on',localStorage.pxAuto==='1');const m=current()?.querySelector('.reel-mute');top.querySelector('.px-mute').replaceChildren(ic(m?.title.startsWith('Unmute')?'volume-x':'volume-2',18))}
const MENU=[[/^reply/i,'reply'],[/^(un)?pin/i,'pin'],[/^edit/i,'edit'],[/^(delete|unsend|remove)/i,'trash'],[/^forward/i,'forward'],[/^copy/i,'copy']];
const SYMBOL=/^[\s\u2190-\u21ff\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff\ufe0f\u{1F000}-\u{1FAFF}]+(?=[A-Za-z])/u;
function icons(){
 $$('.chat-context-action').forEach(b=>{if(b.dataset.ico)return;b.dataset.ico=1;const hit=MENU.find(m=>m[0].test(b.textContent.trim()));b.prepend(svg(hit?hit[1]:'dot'))});
 $$('button').forEach(b=>{const n=b.firstChild;if(n?.nodeType!==3||!SYMBOL.test(n.data))return;n.data=n.data.replace(SYMBOL,'');b.prepend(svg(MENU.find(m=>m[0].test(n.data))?.[1]||'plus'))});
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;cleanReels();icons()})}).observe(document.body,{childList:true,subtree:true});cleanReels();icons();
})();
