'use strict';
(()=>{
const $$=s=>document.querySelectorAll(s),root=document.documentElement;
const hidden=()=>{try{return JSON.parse(localStorage.pxHidden||'[]')}catch{return[]}};
const net=h('div',{className:'px-net',hidden:navigator.onLine},'No internet connection');document.body.append(net);
addEventListener('offline',()=>net.hidden=false);addEventListener('online',()=>{net.hidden=true;if(view==='home')go('home',true)});
let y=null;
document.addEventListener('touchstart',e=>{y=view==='home'&&scrollY<=0&&!e.target.closest('dialog')?e.touches[0].clientY:null},{passive:true});
document.addEventListener('touchend',e=>{if(y!==null&&e.changedTouches[0].clientY-y>110)go('home',true);y=null},{passive:true});
document.addEventListener('click',e=>{const t=e.target;
 const img=t.closest('.chat-shared-image');if(img){e.stopPropagation();openAvatarPreview(img.src,'Photo');return}
 const q=t.closest('.chat-reply-quote');if(q){const text=q.textContent.replace(/^[^:]*: /,'').trim(),me_=q.closest('.bub');const hit=[...q.closest('.thr').querySelectorAll('.bub')].find(b=>b!==me_&&[...b.children].some(c=>!c.matches('.chat-reply-quote')&&c.textContent.trim().startsWith(text)));if(text&&hit){hit.scrollIntoView({block:'center',behavior:'smooth'});hit.classList.add('px-flash');setTimeout(()=>hit.classList.remove('px-flash'),1200)}}
},true);
const last=new WeakMap();
document.addEventListener('click',e=>{const b=e.target.closest('.btn.pri');if(!b)return;if(Date.now()-(last.get(b)||0)<700){e.stopImmediatePropagation();e.preventDefault()}else last.set(b,Date.now())},true);
document.addEventListener('input',e=>{const f=e.target;
 if(f.matches('.mf input.inp,.chat-composer input.inp')){let c=f.parentElement.querySelector('.px-count');if(!c)f.parentElement.append(c=h('small',{className:'px-count'}));c.textContent=f.value.length>200?String(f.value.length):''}
 if(f.matches('.chat-message-search,.group-chat-search')&&window.Highlight&&CSS.highlights){setTimeout(()=>{const q=f.value.trim().toLowerCase(),found=[];if(q)$$('.bub').forEach(b=>{const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const i=n.data.toLowerCase().indexOf(q);if(i>=0){const r=new Range();r.setStart(n,i);r.setEnd(n,i+q.length);found.push(r)}}});CSS.highlights.set('px',new Highlight(...found))},50)}
});
const short=new Intl.NumberFormat('en',{notation:'compact'});
function scan(){
 $$('.profile-stats b').forEach(b=>{if(/^\d{4,}$/.test(b.textContent))b.textContent=short.format(+b.textContent)});
 $$('.reels-page .reel').forEach(s=>{if(!s.r)return;if(hidden().includes(s.r.id)){s.remove();return}const rail=s.querySelector('.rail');if(rail&&!rail.querySelector('.rb-hide'))rail.append(h('button',{className:'rb rb-hide',onclick:()=>{localStorage.pxHidden=JSON.stringify([...hidden(),s.r.id].slice(-500));s.querySelector('video')?.pause();s.remove()}},ic('close'),h('small',{},'Hide')))});
 const m=document.getElementById('mm');if(m&&!m.querySelector('.px-blackbtn'))m.append(h('button',{className:'mi px-blackbtn',onclick:()=>{const on=root.classList.toggle('px-black');localStorage.pxBlack=on?'1':''}},ic('moon',20),'True black'));
}
if(localStorage.pxBlack)root.classList.add('px-black');
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});
async function badge(){if(document.hidden||!tok)return;try{const n=(await api('conversations')).reduce((a,c)=>a+(Number(c.unread_count)||0),0);$$('.n-chat').forEach(b=>b.dataset.unread=n>99?'99+':n||'')}catch{}}
setTimeout(badge,3000);setInterval(badge,30000);
})();
