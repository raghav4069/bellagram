'use strict';
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('tl:'+me+':'+k))??d}catch{return d}},set=(k,v)=>localStorage.setItem('tl:'+me+':'+k,JSON.stringify(v));
const btn=(t,f)=>h('button',{className:'btn full',type:'button',onclick:f},t);
const sheet=(t,...k)=>{const d=modal([h('div',{className:'mt'},t),...k,btn('Close',()=>d.close())]);return d};
const remind=text=>{const d=sheet('Remind me',...[10,60,1440].map(m=>btn(m<60?m+' minutes':m<1440?'1 hour':'Tomorrow',()=>{set('rem',[...get('rem',[]),{at:Date.now()+m*60000,text}]);d.close()})),h('small',{},'Shows while Bellygram is open.'))};
setInterval(()=>{if(!tok)return;const l=get('rem',[]),due=l.filter(x=>x.at<=Date.now());if(!due.length)return;set('rem',l.filter(x=>x.at>Date.now()));alert('Reminder: '+due.map(x=>x.text).join('\n'))},15000);
function forward(text){const i=h('input',{className:'inp',placeholder:'Username'}),m=h('small');sheet('Forward message',i,m,btn('Send',async()=>{const n=i.value.trim().replace('@','');if(!n)return;try{await api('messages/'+encodeURIComponent(n),{body:text});m.textContent='Sent to '+n}catch(e){m.textContent=e.error||'Could not send'}}))}
let last;document.addEventListener('pointerdown',e=>{last=e.target.closest?.('.bub')||last},true);
const textOf=b=>{const c=b.cloneNode(true);c.querySelectorAll('small,button,.chat-reply-quote').forEach(x=>x.remove());return c.textContent.trim()};
function later(){const box=h('div'),draw=()=>{const l=get('later',[]);box.replaceChildren(...(l.length?l.map((x,n)=>h('div',{className:'sr'},h('a',{className:'st',href:x.url,target:'_blank',rel:'noopener'},x.title),h('button',{className:'btn',onclick:()=>{l.splice(n,1);set('later',l);draw()}},'Remove'))):[h('small',{},'Nothing saved yet.')]))};draw();sheet('Watch later',box)}
let locked=false,away=0;
function lock(){if(locked||!tok||!get('pin'))return;locked=true;const i=h('input',{className:'inp',type:'password',inputMode:'numeric',placeholder:'PIN'}),m=h('small');
 const d=h('dialog',{className:'px-lock'},h('h2',{},'Bellygram is locked'),i,m,btn('Unlock',()=>{if(i.value===get('pin')){locked=false;d.close();d.remove()}else m.textContent='Wrong PIN'}),btn('Forgot PIN: log out',()=>{set('pin','');localStorage.removeItem('t');location.reload()}));
 d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>{if(locked&&d.isConnected)d.showModal()});document.body.append(d);d.showModal()}
function pinDlg(){const i=h('input',{className:'inp',type:'password',inputMode:'numeric',placeholder:'New PIN, at least 4 digits'});const d=sheet('App lock',i,btn('Turn on',()=>{if(/^\d{4,8}$/.test(i.value)){set('pin',i.value);d.close()}else alert('Use 4 to 8 digits.')}),btn('Turn off',()=>{set('pin','');d.close()}))}
document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(away&&Date.now()-away>30000)lock()});
const usage=()=>{const b=performance.getEntriesByType('resource').reduce((n,e)=>n+(e.transferSize||0),0);sheet('Data usage',h('p',{},(b/1048576).toFixed(2)+' MB loaded since the app opened (approximate).'))};
document.addEventListener('change',e=>{const i=e.target,f=i.files?.[0];if(i.type!=='file'||i.closest('.group-chat-dialog,.dmr')||i.files.length!==1||!f.type.startsWith('image/')||f.type==='image/gif')return;
 if(i.dataset.edited){delete i.dataset.edited;return}e.stopPropagation();
 const url=URL.createObjectURL(f),img=h('img',{src:url,style:'max-width:100%;max-height:45dvh;object-fit:contain'});let filter='none',done=false;
 const next=()=>{done=true;i.dataset.edited='1';d.close();i.dispatchEvent(new Event('change',{bubbles:true}))};
 const use=()=>{if(filter==='none')return next();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.filter=filter;x.drawImage(img,0,0);c.toBlob(b=>{const t=new DataTransfer();t.items.add(new File([b],f.name.replace(/\.\w+$/,'.jpg'),{type:'image/jpeg'}));i.files=t.files;next()},'image/jpeg',.9)};
 const d=sheet('Edit photo',img,h('div',{className:'px-chips'},...[['Original','none'],['Bright','brightness(1.2)'],['Warm','sepia(.35) saturate(1.3)'],['Mono','grayscale(1)'],['Vivid','saturate(1.6) contrast(1.1)']].map(([n,v])=>h('button',{className:'px-chip',type:'button',onclick:()=>img.style.filter=filter=v},n))),btn('Use photo',use));
 d.addEventListener('close',()=>{if(!done)i.value='';setTimeout(()=>URL.revokeObjectURL(url),1000)})},true);
function scan(){
 const mm=document.getElementById('mm');if(mm&&!mm.querySelector('.tl2-open'))mm.append(h('button',{className:'mi tl2-open',onclick:()=>sheet('More tools',btn('Watch later',later),btn('App lock',pinDlg),btn('Data usage',usage),btn('Send feedback',()=>reportDlg()))},ic('settings',20),'More tools'));
 $$('dialog').forEach(d=>{const t=d.querySelector('.mt')?.textContent,body=d.querySelector('.mb');if(!body||body.dataset.t2)return;
  
  if(t==='Collections'){body.dataset.t2=1;const q=h('input',{className:'inp',placeholder:'Search collections',oninput:()=>d.querySelectorAll('details').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(q.value.toLowerCase()))});d.querySelector('.mt').after(q)}});
 $$('.chat-context-menu').forEach(m=>{if(!last||m.querySelector('.tl-fwd'))return;const t=textOf(last);if(!t)return;const close=()=>(m.closest('dialog')||m).close?.();(m.querySelector('.mb')||m).append(h('button',{className:'btn full tl-fwd',onclick:()=>{close();forward(t)}},'Forward'),btn('Remind me',()=>{close();remind(t)}))});
 $$('.reels-page .reel .rail').forEach(r=>{const s=r.closest('.reel');if(!s.r||r.querySelector('.rb-later'))return;r.append(h('button',{className:'rb rb-later',onclick:()=>{const url=orig(s.r);set('later',[{url,title:s.r.title||'Reel'},...get('later',[]).filter(x=>x.url!==url)].slice(0,100));alert('Added to Watch later')}},ic('bookmark'),h('small',{},'Later')))});
}
let queued=0;new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})}).observe(document.body,{childList:true,subtree:true});
setTimeout(lock,800);
})();
