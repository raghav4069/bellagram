'use strict';
// Group voice call v2: audio is relayed through the /ws socket (no WebRTC, no TURN)
(()=>{
const RATE=16000,original=handleGroupCallSignal;
const enc=s=>{s=Math.max(-1,Math.min(1,s));const g=s<0?128:0,m=Math.round(Math.log1p(255*Math.abs(s))/Math.log(256)*127);return g|m};
const dec=b=>(b&128?-1:1)*(Math.pow(256,(b&127)/127)-1)/255;

function screen(a){
 const grid=h('div',{className:'gc2-grid'}),status=h('div',{className:'gc2-status'},'Connecting…');
 const mute=h('button',{className:'gc2-btn',type:'button'},'Mute'),end=h('button',{className:'gc2-btn red',type:'button'},'Leave'),min=h('button',{className:'gc2-min',type:'button'},'Minimise');
 const pill=h('button',{className:'gc2-pill',type:'button'},'Return to call');
 const root=h('dialog',{className:'gc2'},min,h('h2',{},a.name),status,grid,h('div',{className:'gc2-bar'},mute,end));
 pill.hidden=true;document.body.append(root);root.showModal();
 const home=()=>{const host=[...document.querySelectorAll('dialog[open]')].filter(x=>x!==root).pop()||document.body;if(pill.parentNode!==host)host.append(pill)};
 min.onclick=()=>{root.close();pill.hidden=false;home()};
 root.addEventListener('cancel',e=>{e.preventDefault();min.onclick()});
 pill.onclick=e=>{e?.stopPropagation();if(!root.open)root.showModal();pill.hidden=true};
 mute.onclick=()=>{a.muted=!a.muted;mute.textContent=a.muted?'Unmute':'Mute';mute.classList.toggle('off',a.muted)};
 end.onclick=()=>callCleanup(true);
 const tiles=new Map();
 const tick=setInterval(()=>{
  if(!pill.hidden)home();
  for(const [u,t] of tiles)if(!a.participants.has(u)){t.remove();tiles.delete(u)}
  for(const u of a.participants.keys()){
   if(!tiles.has(u)){const t=h('div',{className:'gc2-tile'},av(u,'lg'),h('b',{},u===me?'You':u));tiles.set(u,t);grid.append(t)}
   tiles.get(u).classList.toggle('talking',Date.now()-(a.talk.get(u)||0)<350);
  }
  if(a.since){const s=Math.floor((Date.now()-a.since)/1000);status.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · '+a.participants.size+' in call'}
  // rejoin after a socket reconnect
  if(a.socket!==ws&&ws?.readyState===1&&wsAuthenticated){a.socket=ws;groupCallSignal('join')}
 },200);
 return{querySelector:()=>null,showModal:()=>pill.onclick(),close(){clearInterval(tick);root.remove();pill.remove();a.proc?.disconnect();a.ctx?.close()}};
}

function capture(a){
 const src=a.ctx.createMediaStreamSource(a.stream),proc=a.proc=a.ctx.createScriptProcessor(2048,1,1);
 let hang=0;
 proc.onaudioprocess=e=>{
  const x=e.inputBuffer.getChannelData(0);
  if(a.muted||a.participants.size<2||ws?.readyState!==1||ws.bufferedAmount>60000)return;
  let p=0;for(const v of x)p+=v*v;
  if(Math.sqrt(p/x.length)>.01){hang=8;a.talk.set(me,Date.now())}else if(hang>0)hang--;else return;
  const step=a.ctx.sampleRate/RATE,n=Math.floor(x.length/step);let out='';
  for(let i=0;i<n;i++){const from=Math.floor(i*step),to=Math.floor((i+1)*step);let s=0;for(let j=from;j<to;j++)s+=x[j];out+=String.fromCharCode(enc(s/(to-from)))}
  groupCallSignal('audio',{data:btoa(out)});
 };
 src.connect(proc);proc.connect(a.ctx.destination);
}

function play(a,m){
 const raw=atob(m.data),buf=a.ctx.createBuffer(1,raw.length,RATE),ch=buf.getChannelData(0);
 for(let i=0;i<raw.length;i++)ch[i]=dec(raw.charCodeAt(i));
 const now=a.ctx.currentTime;let at=a.next.get(m.from)||0;
 if(at<now||at>now+.6)at=now+.15;
 const s=a.ctx.createBufferSource();s.buffer=buf;s.connect(a.ctx.destination);s.start(at);
 a.next.set(m.from,at+buf.duration);a.talk.set(m.from,Date.now());
}

async function enter(id,name,action){
 if(activeCall){if(activeCall.v2&&activeCall.groupId===id)activeCall.dialog.showModal();else alert('Finish your current call first.');return}
 const ctx=new(window.AudioContext||window.webkitAudioContext)();
 try{
  await ctx.resume();
  if(!await waitForCallSocket())throw new Error('Reconnecting. Try again.');
  const stream=await callMediaStream('audio');
  const a=activeCall={v2:true,groupCall:true,groupId:id,name,media:'audio',ctx,stream,socket:ws,muted:false,since:0,peers:new Map(),remoteAudios:new Map(),participants:new Map([[me,'You']]),talk:new Map(),next:new Map()};
  a.dialog=screen(a);capture(a);
  try{window.BellygramNative?.setGroupCallState(true,id,name)}catch{}
  if(!groupCallSignal(action))throw new Error('Could not send the call request.');
 }catch(e){if(activeCall?.ctx===ctx)callCleanup(false);else ctx.close();alert(e.message||'Could not start the call. Check microphone permission.')}
}
window.startGroupCall=(id,name)=>enter(String(id),name||'Group call','start');
window.joinGroupCall=i=>enter(String(i.groupId),i.groupName||'Group call','join');

window.handleGroupCallSignal=async m=>{
 const a=activeCall,mine=a?.v2&&String(m.groupId)===a.groupId;
 if(m.action==='audio'){if(mine)play(a,m);return}
 if(mine&&(m.action==='started'||m.action==='joined')){a.callId=m.callId;const list=m.participants||[];for(const u of list)a.participants.set(u,'In');for(const u of a.participants.keys())if(u!==me&&!list.includes(u))a.participants.delete(u);a.since||=Date.now();updateGroupCallButton(m.groupId,true);return}
 if(mine&&m.action==='participant-joined'){a.participants.set(m.username,'In');return}
 if(mine&&m.action==='participant-left'){a.participants.delete(m.username);a.next.delete(m.username);return}
 if(mine&&m.action==='full'){callCleanup(false);alert('This call is full.');return}
 if(['offer','answer','ice'].includes(m.action))return;
 return original(m);
};
})();
