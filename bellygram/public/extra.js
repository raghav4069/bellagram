'use strict';
window.BellygramNative?.setToken(tok||'');
const linkify=t=>String(t).split(/(https?:\/\/\S+)/).map((x,i)=>i%2?h('a',{href:x,target:x.startsWith(location.origin)?'_self':'_blank',rel:'noopener',style:'text-decoration:underline;color:inherit'},x):x);

/* share sheet: send to friends, add to story, download */
function shareSheet(r){
 const msg=h('div',{className:'ok'}),list=h('div',{className:'people-list'}),q=h('input',{className:'inp',placeholder:'Search friends'}),link=reelLink(r);
 const rows=us=>list.replaceChildren(...us.map(u=>{const n=u.username||u,b=h('button',{className:'btn pri',onclick:async()=>{b.disabled=true;try{await api('messages/'+encodeURIComponent(n),{body:(r.title||'Reel')+' '+link});b.textContent='Sent'}catch(e){b.disabled=false;msg.textContent=e.error||'Could not send'}}},'Send');return h('div',{className:'srow'},av(n),h('b',{className:'grow'},n),b)}));
 const friends=()=>api(`people/${encodeURIComponent(me)}/following`).then(rows).catch(()=>{});
 q.oninput=async()=>{const v=q.value.trim();v?rows(await api('search?q='+encodeURIComponent(v))):friends()};
 const story=h('button',{className:'btn full',onclick:async()=>{story.disabled=true;try{await api(`reels/${r.id}/story`,{});msg.textContent='Added to your story.'}catch(e){story.disabled=false;msg.textContent=e.error||'Could not add'}}},'Add to my story');
 const d=modal([h('div',{className:'mt'},'Share'),q,list,story,
  r.platform=='bellygram'?h('a',{className:'btn full',href:r.ref,download:''},'Download video'):null,
  h('button',{className:'btn full',onclick:async()=>{if(await shareLink(link,r.title||'Reel'))msg.textContent='Link copied.'}},'Copy / share link'),msg,
  h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);friends()}

/* full-screen calls */
let ring=null;
const fullScreen=d=>{d.classList.add('call-full');d.oncancel=e=>e.preventDefault();return d};
const basePanel=callPanel;
callPanel=(name,media)=>{const s=basePanel(name,media);const d=activeCall.dialog;fullScreen(d);d.addEventListener('close',()=>{if(activeCall?.dialog===d)callCleanup()});return s};
const baseSignal=handleCallSignal;
const stopRing=()=>{ring?.d.close();ring=null};
handleCallSignal=async m=>{
 if(m.action==='offer'&&!activeCall){if(ring)return;ring={from:m.from,ice:[]};
  const btn=(t,c,fn)=>h('button',{className:'call-act '+c,onclick:fn},t);
  const start=media=>{const ice=ring.ice;stopRing();acceptCall(m.from,media,m.description).then(async()=>{for(const c of ice)await activeCall?.pc.addIceCandidate(c).catch(()=>{})})};
  ring.d=fullScreen(modal([h('div',{className:'logo-t'},'Bellygram'),h('div',{className:'mut'},'Incoming '+(m.media==='video'?'video':'voice')+' call'),av(m.from,'lg'),h('h2',{},m.from),
   h('div',{className:'call-acts'},btn('Answer','ok-g',()=>start(m.media)),btn('Decline','no-r',()=>{ws.send(JSON.stringify({type:'call',action:'reject',to:m.from,media:m.media}));stopRing()}))]));return}
 if(ring&&m.from===ring.from){if(m.action==='ice')ring.ice.push(m.candidate);if(['end','reject','handled'].includes(m.action))stopRing();return}
 if(m.action!=='handled')return baseSignal(m)};
