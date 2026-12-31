const express=require('express'),http=require('http'),fs=require('fs'),crypto=require('crypto');
const bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),multer=require('multer'),{Pool}=require('pg'),{WebSocketServer}=require('ws');
const {VIS}=require('./visible'),path=require('path');
const {DATABASE_URL,JWT_SECRET,PORT=3000,UPLOAD_DIR='./uploads'}=process.env;
if(!DATABASE_URL||!JWT_SECRET||JWT_SECRET.length<32)throw new Error('Set DATABASE_URL and JWT_SECRET (32+ chars)');
const db=new Pool({connectionString:DATABASE_URL}),app=express(),server=http.createServer(app);
fs.mkdirSync(UPLOAD_DIR,{recursive:true});
const types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4','video/webm':'.webm','audio/webm':'.webm','audio/ogg':'.ogg','audio/mp4':'.m4a','audio/mpeg':'.mp3','audio/wav':'.wav'};
const upload=multer({storage:multer.diskStorage({destination:UPLOAD_DIR,filename:(r,f,cb)=>cb(null,crypto.randomUUID()+types[f.mimetype])}),
 limits:{fileSize:50e6},fileFilter:(r,f,cb)=>cb(null,!!types[f.mimetype])});
app.use((q,s,n)=>{s.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin'});n()});
app.use(express.json({limit:'20kb'}));
app.use(require('compression')());
app.use(express.static('public',{setHeaders:(res,file)=>res.setHeader('Cache-Control',/\.(js|css)$/.test(file)?'public, max-age=3600, stale-while-revalidate=604800':'no-cache')}));
// Maintenance mode is enforced on API routes; the client renders the public maintenance screen.
app.use('/api',async(q,s,n)=>{try{
 if(q.path==='/maintenance'||q.path==='/me'||q.path==='/login')return n();
 const m=(await db.query('select enabled,ends_at from maintenance_mode where id=1')).rows[0];
 if(!m?.enabled)return n();
 if(m.ends_at&&new Date(m.ends_at)<=new Date()){await db.query('update maintenance_mode set enabled=false where id=1');return n()}
 let claims;try{claims=jwt.verify((q.headers.authorization||'').slice(7),JWT_SECRET)}catch{}
 if(claims?.id){const u=(await db.query('select is_admin,username from users where id=$1',[claims.id])).rows[0];if(u?.is_admin||(u?.username===(process.env.ADMIN_USERNAME||'raghavgaur').toLowerCase()&&!(await db.query('select 1 from users where is_admin')).rowCount))return n()}
 return s.status(503).json({error:'Bellygram is under maintenance',maintenance:true,endsAt:m.ends_at})
 }catch(e){n(e)}});
app.use('/uploads',express.static(UPLOAD_DIR));
const parseDob=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(d)))return null;const t=new Date(d+'T00:00:00Z');return isNaN(t)||t.toISOString().slice(0,10)!==d?null:t};
const ageOf=t=>{const n=new Date();let a=n.getUTCFullYear()-t.getUTCFullYear();if(n.getUTCMonth()<t.getUTCMonth()||(n.getUTCMonth()==t.getUTCMonth()&&n.getUTCDate()<t.getUTCDate()))a--;return a};
const wrap=f=>(q,s,n)=>f(q,s).catch(n);
const verifySession=async token=>{const claims=jwt.verify(token,JWT_SECRET);if(!claims?.id)throw new Error('Invalid session token');if(claims.sid){const live=await db.query("update login_sessions set last_seen=now() where id=$1 and user_id=$2 and revoked_at is null returning id",[claims.sid,claims.id]);if(!live.rowCount)throw new Error('Session revoked')}return claims};
const auth=async(q,s,n)=>{try{const claims=await verifySession((q.headers.authorization||'').slice(7));q.uid=claims.id;q.sid=claims.sid||null;n()}catch{s.status(401).json({error:'Log in again'})}};
const hits=new Map();setInterval(()=>hits.clear(),60000).unref();
const limit=(q,s,n)=>{const c=(hits.get(q.ip)||0)+1;hits.set(q.ip,c);c>20?s.status(429).json({error:'Too many attempts. Wait a minute'}):n()};
const issueToken=async(id,q)=>{const sid=crypto.randomUUID(),ip=String(q.headers['x-forwarded-for']||q.ip||'').split(',')[0].slice(0,80),ua=String(q.headers['user-agent']||'').slice(0,300);await db.query('insert into login_sessions(id,user_id,ip,user_agent) values($1,$2,$3,$4)',[sid,id,ip,ua]);await db.query('insert into login_events(user_id,ip,user_agent) values($1,$2,$3)',[id,ip,ua]);return{token:jwt.sign({id,sid},JWT_SECRET,{expiresIn:'30d'})}};
app.get('/health',wrap(async(q,s)=>{await db.query('select 1');s.json({ok:true})}));
app.post('/api/register',limit,wrap(async(q,s)=>{const{username,password,dob,country}=q.body;
 if(!/^[a-z0-9_]{3,20}$/.test(username)||typeof password!='string'||password.length<8)return s.status(400).json({error:'Username: 3-20 of a-z 0-9 _. Password: 8+'});
 const t=parseDob(dob);if(!t)return s.status(400).json({error:'Enter your date of birth'});
 const age=ageOf(t);if(age<0||age>120)return s.status(400).json({error:'Enter a valid date of birth'});
 if(age<13)return s.status(400).json({error:'You must be at least 13 years old to create an account'});
 if(!/^[A-Z]{2}$/.test(String(country)))return s.status(400).json({error:'Choose your country'});
 const r=await db.query('insert into users(username,hash,dob,country) values($1,$2,$3,$4) on conflict do nothing returning id',[username,await bcrypt.hash(password,12),dob,country]);
 r.rows[0]?s.status(201).json(await issueToken(r.rows[0].id,q)):s.status(409).json({error:'Username taken'})}));
app.post('/api/login',limit,wrap(async(q,s)=>{const u=(await db.query('select * from users where username=$1',[q.body.username])).rows[0];
 if(u&&await bcrypt.compare(String(q.body.password),u.hash)){const reports=(await db.query('select count(distinct user_id)::int n from reports where target_user_id=$1',[u.id])).rows[0]?.n||0;if(reports>=100||u.moderation_status==='disabled')return s.status(403).json({error:'Sign-in is paused for this account after repeated reports. Contact Bellygram support or an administrator to appeal.'});if(reports>=60){const active=(await db.query('select count(*)::int n from login_sessions where user_id=$1 and revoked_at is null',[u.id])).rows[0]?.n||0;if(active>0)return s.status(403).json({error:'This account is limited to one active sign-in while it is under moderation review.'} )}if(u.deactivated)await db.query('update users set deactivated=false where id=$1',[u.id]);return s.json(await issueToken(u.id,q))}
 s.status(401).json({error:'Wrong username or password'})}));
app.get('/api/posts',auth,wrap(async(q,s)=>s.json((await db.query(`select p.id,u.username,p.body,p.media,p.created,p.close_only close,p.thumb,p.song,
 (select count(*) from likes l where l.post_id=p.id)::int likes,exists(select 1 from likes l where l.post_id=p.id and l.user_id=$1) liked,
 exists(select 1 from saved sv where sv.kind='post' and sv.item_id=p.id and sv.user_id=$1) saved,(select count(*) from comments c where c.post_id=p.id)::int comments
 from posts p join users u on u.id=p.user_id where ${VIS} and not exists(select 1 from user_lists m where m.kind='muted' and m.user_id=$1 and m.target=p.user_id) order by p.id desc limit 50`,[q.uid])).rows)));
app.post('/api/posts',auth,upload.single('media'),wrap(async(q,s)=>{const body=String(q.body?.body||'').slice(0,2000),media=q.file?'/uploads/'+q.file.filename:null;
 if(!body&&!media)return s.status(400).json({error:'Add text, a photo or a video'});
 await db.query('insert into posts(user_id,body,media,close_only) values($1,$2,$3,$4)',[q.uid,body,media,q.body?.close==='1']);
 if(q.body?.close!=='1')await notifyFollowers(q.uid,'post',body||'Shared a new post');s.status(201).json({media})}));
const sockets=new Map(),ringing=new Map(),groupCalls=new Map();
let groupCallIceServers;try{groupCallIceServers=JSON.parse(process.env.GROUP_CALL_ICE_SERVERS||'[]');if(!Array.isArray(groupCallIceServers))groupCallIceServers=[]}catch{groupCallIceServers=[]}
if(!groupCallIceServers.length)groupCallIceServers=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
const groupCallBroadcast=(room,packet,except)=>{const data=JSON.stringify(packet);for(const id of room.participants.keys())if(id!==except)sockets.get(id)?.forEach(peer=>{if(peer.readyState===1)peer.send(data)})};
let notificationSchema;
const ensureNotificationSchema=()=>notificationSchema||(notificationSchema=db.query('alter table notifications add column if not exists preview text').catch(e=>{notificationSchema=null;throw e}));
let groupCallHistoryReady;const ensureGroupCallHistory=()=>groupCallHistoryReady||(groupCallHistoryReady=db.query("alter table group_messages add column if not exists message_type text not null default 'text';alter table group_messages add column if not exists call_status text;alter table group_messages add column if not exists call_ended_at timestamptz").catch(e=>{groupCallHistoryReady=null;throw e}));
const updateGroupCallHistory=async(room,status)=>{if(!room.historyId)return;await db.query("update group_messages set call_status=$2,call_ended_at=case when $2='ended' then now() else call_ended_at end where id=$1",[room.historyId,status]);const data=JSON.stringify({type:'group-update',groupId:Number(room.groupId),action:'message'}),ended=JSON.stringify({type:'group-call',action:'ended',groupId:String(room.groupId),reason:'ended'});const members=await db.query('select user_id from group_members where group_id=$1',[room.groupId]);for(const m of members.rows)sockets.get(m.user_id)?.forEach(peer=>{if(peer.readyState===1){peer.send(data);peer.send(ended)}})};
const notifyFollowers=async(actor,kind,preview,closeOnly=false)=>{
 await ensureNotificationSchema();
 const rows=(await db.query("insert into notifications(user_id,actor,kind,preview) select f.followee,$1,$2,$3 from user_follows f join users u on u.id=f.followee where f.follower=$1 and f.approved and not u.deactivated and ($4::boolean=false or exists(select 1 from user_lists l where l.user_id=f.followee and l.kind='close_friend' and l.target=$1)) returning user_id",[actor,kind,String(preview||'').slice(0,180),closeOnly])).rows;
 const username=(await db.query('select username from users where id=$1',[actor])).rows[0]?.username||'Someone';
 for(const r of rows){const packet=JSON.stringify({type:'notification',kind,from:username,preview:String(preview||'').slice(0,180)});sockets.get(r.user_id)?.forEach(w=>{if(w.readyState===1)w.send(packet)})}
};
app.get('/api/messages/:name',auth,wrap(async(q,s)=>{const other=(await db.query('select id from users where username=$1',[q.params.name])).rows[0];if(!other)return s.status(404).json({error:'User not found'});
 await db.query('update messages set read_at=now() where recipient=$1 and sender=$2 and read_at is null',[q.uid,other.id]);
 await db.query("update call_events set seen_at=now() where recipient=$1 and caller=$2 and status='missed' and seen_at is null",[q.uid,other.id]);
 s.json((await db.query(`select (m.sender=$1) mine,m.body from messages m where (m.sender=$1 and m.recipient=$2) or (m.recipient=$1 and m.sender=$2) order by m.id desc limit 100`,[q.uid,other.id])).rows.reverse())}));
app.post('/api/messages/:name',auth,wrap(async(q,s)=>{const body=String(q.body.body||'').slice(0,2000),to=(await db.query('select id from users where username=$1',[q.params.name])).rows[0];
 if(!to||!body)return s.status(400).json({error:'Check the username and message'});
 const blocked=await db.query("select 1 from user_lists where kind='blocked' and ((user_id=$1 and target=$2) or (user_id=$2 and target=$1))",[q.uid,to.id]);
 if(blocked.rowCount)return s.status(403).json({error:'You cannot message this person'});
 const pref=(await db.query('select settings from users where id=$1',[to.id])).rows[0].settings;
 if(pref.msgFrom==='following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[to.id,q.uid])).rowCount)return s.status(403).json({error:'This person is not accepting messages from you'});
 const replyTo=Number(q.body.replyTo)||null;if(replyTo){const valid=await db.query('select 1 from messages where id=$1 and ((sender=$2 and recipient=$3) or (sender=$3 and recipient=$2))',[replyTo,q.uid,to.id]);if(!valid.rowCount)return s.status(400).json({error:'Reply target is unavailable'})}
 const sent=await db.query('insert into messages(sender,recipient,body,reply_to) values($1,$2,$3,$4) returning id',[q.uid,to.id,body,replyTo]);
 await ensureNotificationSchema();
 const sender=(await db.query('select username from users where id=$1',[q.uid])).rows[0]?.username||'Someone';
 await db.query("insert into notifications(user_id,actor,kind,preview) values($1,$2,'message',$3)",[to.id,q.uid,body.slice(0,180)]);
 const packet=JSON.stringify({type:'notification',kind:'message',from:sender,preview:body.slice(0,180)});
 sockets.get(to.id)?.forEach(w=>{if(w.readyState===1)w.send(packet)});
 sockets.get(to.id)?.forEach(w=>w.send('message'));s.status(201).json({ok:true,id:sent.rows[0].id})}));
require('./messaging')(app,db,auth,wrap,{UPLOAD_DIR,fs,path});require('./group_chat')(app,db,auth,wrap,{UPLOAD_DIR,fs,path,sockets,groupCalls,groupCallBroadcast});require('./chat_extras')(app,db,auth,wrap);require('./discover')(app,db,auth,wrap,sockets);require('./social')(app,db,auth,wrap);require('./account')(app,db,auth,wrap,{UPLOAD_DIR,fs,path});require('./growth')(app,db,auth,wrap,{UPLOAD_DIR,fs,path,notifyFollowers});require('./story_features')(app,db,auth,wrap,{UPLOAD_DIR,fs,path});
app.use((e,q,s,n)=>{console.error(e.message);s.status(e.status||500).json({error:'Request failed'})});
new WebSocketServer({server,path:'/ws',maxPayload:65536}).on('connection',w=>{const t=setTimeout(()=>w.close(),5000);let uid=null;
 w.once('message',async m=>{try{const claims=await verifySession(String(m));if(!claims.sid)throw new Error('Managed session required');uid=claims.id;clearTimeout(t);if(!sockets.has(uid))sockets.set(uid,new Set());sockets.get(uid).add(w);db.query('select username from users where id=$1',[uid]).then(r=>{const username=r.rows[0]?.username;if(username){w.username=username;const packet=JSON.stringify({type:'presence',username,online:true});for(const set of sockets.values())for(const peer of set)if(peer!==w&&peer.readyState===1)peer.send(packet)}}).catch(()=>{});w.on('close',()=>{const set=sockets.get(uid);set?.delete(w);if(set&&!set.size){sockets.delete(uid);for(const [groupId,room] of groupCalls){if(room.participants.has(uid)){const username=room.participants.get(uid);room.participants.delete(uid);groupCallBroadcast(room,{type:'group-call',action:'participant-left',groupId,username});if(!room.participants.size){clearTimeout(room.timer);groupCalls.delete(groupId);updateGroupCallHistory(room,'ended').catch(e=>console.error('[GROUP CALL HISTORY]',e.message))}else if(room.creator===uid)room.creator=room.participants.keys().next().value}}db.query('select username from users where id=$1',[uid]).then(r=>{const username=r.rows[0]?.username;if(username){const packet=JSON.stringify({type:'presence',username,online:false});for(const peers of sockets.values())for(const peer of peers)if(peer.readyState===1)peer.send(packet)}}).catch(()=>{})}});w.send('ready');const c=ringing.get(uid);if(c&&Date.now()-c.at<300000)c.packets.forEach(p=>w.send(p));for(const [groupId,room] of groupCalls){if(room.participants.has(uid))continue;const member=await db.query('select 1 from group_members where group_id=$1 and user_id=$2',[groupId,uid]);if(member.rowCount)w.send(JSON.stringify({type:'group-call',action:'invite',groupId,groupName:room.groupName,callId:room.callId,from:room.participants.get(room.creator)||'A group member'}))}}catch{w.close()}});
 w.on('message',async raw=>{if(!uid)return;try{const msg=JSON.parse(String(raw));if(msg.type==='presence-check'&&typeof msg.to==='string'){const target=(await db.query('select id,username from users where username=$1 and not deactivated',[msg.to])).rows[0];if(target){const online=!!sockets.get(target.id)?.size;w.send(JSON.stringify({type:'presence',username:target.username,online}))}return}if(msg.type==='typing'&&typeof msg.to==='string'){const target=(await db.query('select id,username from users where username=$1 and not deactivated',[msg.to])).rows[0];if(!target||target.id===uid)return;const blocked=await db.query("select 1 from user_lists where kind='blocked' and ((user_id=$1 and target=$2) or (user_id=$2 and target=$1))",[uid,target.id]);if(blocked.rowCount)return;const sender=(await db.query('select username from users where id=$1',[uid])).rows[0]?.username;if(sender)sockets.get(target.id)?.forEach(peer=>{if(peer.readyState===1)peer.send(JSON.stringify({type:'typing',from:sender,active:!!msg.active}))});return}if(msg.type==='group-call'){
  const groupId=String(msg.groupId||'');if(!/^\d+$/.test(groupId))return;
  if(msg.action==='audio'){const r=groupCalls.get(groupId),from=r?.participants.get(uid);if(from&&typeof msg.data==='string'&&msg.data.length<8000)groupCallBroadcast(r,{type:'group-call',action:'audio',groupId,from,data:msg.data},uid);return}
  const membership=await db.query('select g.name,u.username from group_members gm join group_chats g on g.id=gm.group_id join users u on u.id=$2 where gm.group_id=$1 and gm.user_id=$2 and g.deleted_at is null',[groupId,uid]);if(!membership.rowCount)return;
  const groupName=membership.rows[0].name,sender=membership.rows[0].username;let room=groupCalls.get(groupId);
  if(msg.action==='status'){w.send(JSON.stringify({type:'group-call',action:'status',groupId,groupName,active:!!room,callId:room?.callId||null,participants:room?[...room.participants.values()]:[]}));return}
  if(msg.action==='start'){
   if(room){
    if(!room.participants.has(uid)){if(room.participants.size>=6){w.send(JSON.stringify({type:'group-call',action:'full',groupId,groupName}));return}room.participants.set(uid,sender);w.send(JSON.stringify({type:'group-call',action:'joined',groupId,groupName,callId:room.callId,participants:[...room.participants.values()],iceServers:groupCallIceServers}));groupCallBroadcast(room,{type:'group-call',action:'participant-joined',groupId,username:sender},uid)}
    else w.send(JSON.stringify({type:'group-call',action:'joined',groupId,groupName,callId:room.callId,participants:[...room.participants.values()],iceServers:groupCallIceServers}));return;
   }
   await ensureGroupCallHistory();const history=(await db.query("insert into group_messages(group_id,sender,body,message_type,call_status) values($1,$2,'Voice call started','call','ongoing') returning id",[groupId,uid])).rows[0];
   room={groupId,groupName,callId:crypto.randomUUID(),creator:uid,participants:new Map([[uid,sender]]),startedAt:Date.now(),timer:null,historyId:history.id};groupCalls.set(groupId,room);
   room.timer=setTimeout(async()=>{if(groupCalls.get(groupId)!==room)return;groupCallBroadcast(room,{type:'group-call',action:'ended',groupId,reason:'expired'});groupCalls.delete(groupId);await updateGroupCallHistory(room,'ended')},30*60*1000);room.timer.unref?.();
   w.send(JSON.stringify({type:'group-call',action:'started',groupId,groupName,callId:room.callId,participants:[sender],iceServers:groupCallIceServers}));
   const data=JSON.stringify({type:'group-update',groupId:Number(groupId),action:'message'});const memberRows=await db.query('select user_id from group_members where group_id=$1',[groupId]);for(const m of memberRows.rows)sockets.get(m.user_id)?.forEach(peer=>{if(peer.readyState===1)peer.send(data)});
   await ensureNotificationSchema();const invited=await db.query("insert into notifications(user_id,actor,kind,preview) select user_id,$2,'group_call',$3 from group_members where group_id=$1 and user_id<>$2 returning user_id",[groupId,uid,groupName]);for(const m of invited.rows){const invite={type:'group-call',action:'invite',groupId,groupName,callId:room.callId,from:sender};sockets.get(m.user_id)?.forEach(peer=>{if(peer.readyState===1)peer.send(JSON.stringify(invite))});sockets.get(m.user_id)?.forEach(peer=>{if(peer.readyState===1)peer.send(JSON.stringify({type:'notification',kind:'group_call',from:sender,preview:groupName}))})}return;
  }
  if(msg.action==='decline'&&room){await ensureGroupCallHistory();await db.query("insert into group_messages(group_id,sender,body,message_type,call_status) values($1,$2,'Declined a group call invitation','call','declined')",[groupId,uid]);const data=JSON.stringify({type:'group-update',groupId:Number(groupId),action:'message'}),packet=JSON.stringify({type:'group-call',action:'invite-declined',groupId,username:sender});const members=await db.query('select user_id from group_members where group_id=$1',[groupId]);for(const m of members.rows)sockets.get(m.user_id)?.forEach(peer=>{if(peer.readyState===1){peer.send(data);peer.send(packet)}});return}
  if(msg.action==='join'){
   if(!room){w.send(JSON.stringify({type:'group-call',action:'ended',groupId,reason:'not-active'}));return}
   if(room.participants.has(uid)){w.send(JSON.stringify({type:'group-call',action:'joined',groupId,groupName,callId:room.callId,participants:[...room.participants.values()],iceServers:groupCallIceServers}));return}
   if(room.participants.size>=6){w.send(JSON.stringify({type:'group-call',action:'full',groupId,groupName}));return}
   room.participants.set(uid,sender);w.send(JSON.stringify({type:'group-call',action:'joined',groupId,groupName,callId:room.callId,participants:[...room.participants.values()],iceServers:groupCallIceServers}));groupCallBroadcast(room,{type:'group-call',action:'participant-joined',groupId,username:sender},uid);return;
  }
  if(!room||!room.participants.has(uid))return;
  if(['offer','answer','ice'].includes(msg.action)){const target=[...room.participants.entries()].find(([,username])=>username===msg.to);if(!target||target[0]===uid)return;const packet={type:'group-call',action:msg.action,groupId,from:sender,description:msg.description||null,candidate:msg.candidate||null};sockets.get(target[0])?.forEach(peer=>{if(peer.readyState===1)peer.send(JSON.stringify(packet))});return}
  if(msg.action==='leave'||msg.action==='end'){
   if(msg.action==='end'&&room.creator!==uid)return;
   if(msg.action==='end'){groupCallBroadcast(room,{type:'group-call',action:'ended',groupId,from:sender});clearTimeout(room.timer);groupCalls.delete(groupId);await updateGroupCallHistory(room,'ended');return}
   room.participants.delete(uid);groupCallBroadcast(room,{type:'group-call',action:'participant-left',groupId,username:sender});if(!room.participants.size){clearTimeout(room.timer);groupCalls.delete(groupId);await updateGroupCallHistory(room,'ended')}else if(room.creator===uid)room.creator=room.participants.keys().next().value;return;
  }
  return;
 }
 if(msg.type!=='call'||!['offer','answer','ice','end','reject'].includes(msg.action)||typeof msg.to!=='string')return;
  const target=(await db.query('select id,username from users where username=$1',[msg.to])).rows[0];if(!target)return;
  const blocked=await db.query("select 1 from user_lists where kind='blocked' and ((user_id=$1 and target=$2) or (user_id=$2 and target=$1))",[uid,target.id]);if(blocked.rowCount)return;
  const pref=(await db.query('select settings from users where id=$1',[target.id])).rows[0]?.settings||{};
  if(pref.msgFrom==='following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[target.id,uid])).rowCount)return;
  const sender=(await db.query('select username from users where id=$1',[uid])).rows[0]?.username;if(!sender)return;
  const packet=JSON.stringify({type:'call',action:msg.action,from:sender,description:msg.description||null,candidate:msg.candidate||null,media:msg.media==='video'?'video':'audio'});
  if(msg.action==='offer'){
   const event=(await db.query("insert into call_events(caller,recipient,media,status) values($1,$2,$3,'ringing') returning id",[uid,target.id,msg.media==='video'?'video':'audio'])).rows[0];
   const eventId=event.id,entry={from:uid,at:Date.now(),eventId,packets:[packet]};ringing.set(target.id,entry);
   entry.timer=setTimeout(async()=>{const current=ringing.get(target.id);if(current?.eventId!==eventId)return;ringing.delete(target.id);await db.query("update call_events set status='missed' where id=$1 and status='ringing'",[eventId]);const expiredForCallee=JSON.stringify({type:'call',action:'timeout',from:sender,media:msg.media==='video'?'video':'audio'}),expiredForCaller=JSON.stringify({type:'call',action:'timeout',from:target.username,media:msg.media==='video'?'video':'audio'});sockets.get(target.id)?.forEach(peer=>peer.send(expiredForCallee));sockets.get(uid)?.forEach(peer=>peer.send(expiredForCaller));sockets.get(target.id)?.forEach(peer=>peer.send('chat-status'));sockets.get(uid)?.forEach(peer=>peer.send('chat-status'))},300000);entry.timer.unref?.();
  }else if(msg.action==='ice'){const entry=ringing.get(target.id);if(entry?.from===uid)entry.packets.push(packet)}
  else{
   const incoming=ringing.get(uid);
   if(incoming?.from===target.id){clearTimeout(incoming.timer);const status=msg.action==='answer'?'answered':msg.action==='reject'?'declined':'ended';await db.query("update call_events set status=$2 where id=$1 and status='ringing'",[incoming.eventId,status]);ringing.delete(uid)}
   else if(msg.action==='end'){
    const outgoing=ringing.get(target.id);
    if(outgoing?.from===uid){clearTimeout(outgoing.timer);await db.query("update call_events set status='cancelled' where id=$1 and status='ringing'",[outgoing.eventId]);ringing.delete(target.id)}
    else await db.query("update call_events set status='ended' where status='answered' and ((caller=$1 and recipient=$2) or (caller=$2 and recipient=$1)) and id=(select max(id) from call_events where status='answered' and ((caller=$1 and recipient=$2) or (caller=$2 and recipient=$1)))",[uid,target.id]);
   }
   if(msg.action!=='end')ringing.delete(target.id);
  }
  if(['answer','reject','end'].includes(msg.action))sockets.get(uid)?.forEach(o=>o!==w&&o.send(JSON.stringify({type:'call',action:'handled',from:sender})));
  sockets.get(target.id)?.forEach(peer=>{if(peer.readyState===1)peer.send(packet)});
  sockets.get(uid)?.forEach(peer=>peer.send('chat-status'));sockets.get(target.id)?.forEach(peer=>peer.send('chat-status'));
 }catch(e){console.error('[WS MESSAGE]',e?.message||e)}});
});
db.query(fs.readFileSync(__dirname+'/schema.sql','utf8')).then(()=>server.listen(PORT,()=>console.log('listening',PORT))).catch(e=>{console.error(e);process.exit(1)});
process.on('SIGTERM',()=>process.exit(0));
