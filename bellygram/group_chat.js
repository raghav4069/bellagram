const multer=require('multer'),crypto=require('crypto'),path=require('path');
module.exports=(app,db,auth,wrap,{UPLOAD_DIR,fs,sockets})=>{
 let ready;const ensure=()=>ready||(ready=db.query("create table if not exists group_chats(id bigserial primary key,name text not null check(length(name) between 1 and 60),avatar text,created_by int not null references users on delete cascade,created timestamptz not null default now(),deleted_at timestamptz);create table if not exists group_members(group_id bigint not null references group_chats on delete cascade,user_id int not null references users on delete cascade,role text not null default 'member' check(role in ('admin','member')),joined timestamptz not null default now(),primary key(group_id,user_id));create index if not exists group_members_user_idx on group_members(user_id,group_id);create table if not exists group_messages(id bigserial primary key,group_id bigint not null references group_chats on delete cascade,sender int not null references users on delete cascade,body text not null,created timestamptz not null default now(),reply_to bigint references group_messages on delete set null,edited_at timestamptz,deleted_at timestamptz);alter table group_messages add column if not exists reply_to bigint references group_messages on delete set null;alter table group_messages add column if not exists edited_at timestamptz;alter table group_messages add column if not exists deleted_at timestamptz;create table if not exists group_message_reactions(message_id bigint not null references group_messages on delete cascade,user_id int not null references users on delete cascade,emoji text not null,primary key(message_id,user_id,emoji));create table if not exists group_pinned_messages(group_id bigint primary key references group_chats on delete cascade,message_id bigint not null references group_messages on delete cascade,pinned_by int not null references users on delete cascade,created timestamptz not null default now());create index if not exists group_messages_order_idx on group_messages(group_id,id desc)"));
 const run=async fn=>{await ensure();return fn()};
 const member=async(id,uid)=>db.query('select g.id,g.name,g.avatar,g.created_by,m.role from group_chats g join group_members m on m.group_id=g.id where g.id=$1 and m.user_id=$2 and g.deleted_at is null',[id,uid]);
 const emit=async(id,packet)=>{const r=await db.query('select user_id from group_members where group_id=$1',[id]);const data=JSON.stringify(packet);for(const x of r.rows)sockets?.get(x.user_id)?.forEach(w=>{if(w.readyState===1)w.send(data)})};
 const upload=multer({storage:multer.diskStorage({destination:UPLOAD_DIR,filename:(q,f,cb)=>cb(null,crypto.randomUUID()+({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[f.mimetype]||''))}),limits:{fileSize:5e6},fileFilter:(q,f,cb)=>cb(null,['image/jpeg','image/png','image/webp'].includes(f.mimetype))});
 app.get('/api/groups',auth,wrap(async(q,s)=>run(async()=>{const r=await db.query('select g.id,g.name,g.avatar,m.role,(select count(*)::int from group_members x where x.group_id=g.id) member_count,(select body from group_messages z where z.group_id=g.id order by id desc limit 1) last_message,(select created from group_messages z where z.group_id=g.id order by id desc limit 1) last_at from group_chats g join group_members m on m.group_id=g.id where m.user_id=$1 and g.deleted_at is null order by coalesce((select max(id) from group_messages z where z.group_id=g.id),0) desc,g.id desc',[q.uid]);s.json(r.rows)})));
 app.post('/api/groups',auth,wrap(async(q,s)=>run(async()=>{
  const name=String(q.body.name||'').trim().slice(0,60),names=Array.isArray(q.body.members)?q.body.members:[];
  if(!name)return s.status(400).json({error:'Enter a group name'});
  const unique=[...new Set(names.map(x=>String(x).trim().toLowerCase()).filter(Boolean))].filter(x=>x!==String(q.body.creator||'').toLowerCase());
  if(unique.length>39)return s.status(400).json({error:'A group can have up to 40 members, including you'});
  const found=unique.length?(await db.query('select id,username from users where username=any($1::text[]) and not deactivated',[unique])).rows:[];
  if(found.length!==unique.length)return s.status(400).json({error:'One or more selected accounts are unavailable'});const users=found.filter(u=>u.id!==q.uid);
  const client=await db.connect();let id;
  try{await client.query('begin');const g=(await client.query('insert into group_chats(name,created_by) values($1,$2) returning id',[name,q.uid])).rows[0];id=g.id;await client.query('insert into group_members(group_id,user_id,role) values($1,$2,$3)',[id,q.uid,'admin']);for(const u of users)await client.query('insert into group_members(group_id,user_id) values($1,$2)',[id,u.id]);await client.query('commit')}catch(e){await client.query('rollback');throw e}finally{client.release()}
  await emit(id,{type:'group-update',groupId:Number(id),action:'created'});s.status(201).json({id});
 })));
 app.get('/api/groups/:id',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount)return s.status(404).json({error:'Group unavailable'});
  const users=await db.query("select u.id,u.username,u.avatar,m.role,m.joined from group_members m join users u on u.id=m.user_id where m.group_id=$1 and not u.deactivated order by case when m.role='admin' then 0 else 1 end,m.joined,u.username",[q.params.id]);
  s.json({...g.rows[0],members:users.rows});
 })));
 app.patch('/api/groups/:id',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount)return s.status(404).json({error:'Group unavailable'});if(g.rows[0].role!=='admin')return s.status(403).json({error:'Only a group admin can edit group details'});
  const name=String(q.body.name??g.rows[0].name).trim().slice(0,60);if(!name)return s.status(400).json({error:'Group name cannot be empty'});
  await db.query('update group_chats set name=$2 where id=$1',[q.params.id,name]);await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'details'});s.json({ok:true,name});
 })));
 app.post('/api/groups/:id/avatar',auth,upload.single('avatar'),wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount||g.rows[0].role!=='admin'){if(q.file)fs.unlink(path.join(UPLOAD_DIR,q.file.filename),()=>{});return s.status(403).json({error:'Only a group admin can change the group logo'})}
  if(!q.file)return s.status(400).json({error:'Choose a PNG, JPG or WebP image'});
  const old=g.rows[0].avatar;if(old?.startsWith('/uploads/'))fs.unlink(path.join(UPLOAD_DIR,old.slice(9)),()=>{});
  const avatar='/uploads/'+q.file.filename;await db.query('update group_chats set avatar=$2 where id=$1',[q.params.id,avatar]);await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'details'});s.json({ok:true,avatar});
 })));
 app.post('/api/groups/:id/members',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount)return s.status(404).json({error:'Group unavailable'});
  const names=[...new Set((Array.isArray(q.body.members)?q.body.members:[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean))];
  if(!names.length)return s.status(400).json({error:'Select at least one person'});
  const client=await db.connect();try{await client.query('begin');const count=Number((await client.query('select count(*)::int n from group_members where group_id=$1',[q.params.id])).rows[0].n);const users=(await client.query('select id,username from users where username=any($1::text[]) and not deactivated',[names])).rows;const current=(await client.query('select user_id from group_members where group_id=$1',[q.params.id])).rows.map(x=>x.user_id);const add=users.filter(x=>!current.includes(x.id));if(users.length!==names.length){await client.query('rollback');return s.status(400).json({error:'One or more accounts are unavailable'})}if(count+add.length>40){await client.query('rollback');return s.status(400).json({error:'Groups are limited to 40 members'})}for(const u of add)await client.query('insert into group_members(group_id,user_id) values($1,$2) on conflict do nothing',[q.params.id,u.id]);await client.query('commit')}catch(e){await client.query('rollback');throw e}finally{client.release()}
  await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'members'});s.json({ok:true});
 })));
 app.delete('/api/groups/:id/members/:userId',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount||g.rows[0].role!=='admin')return s.status(403).json({error:'Only a group admin can remove members'});
  const target=Number(q.params.userId);if(target===q.uid)return s.status(400).json({error:'Use Leave group to leave'});
  const r=await db.query("delete from group_members where group_id=$1 and user_id=$2 and role<>'admin' returning user_id",[q.params.id,target]);if(!r.rowCount)return s.status(404).json({error:'Member not found or cannot be removed'});
  await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'members'});s.json({ok:true});
 })));
 app.post('/api/groups/:id/leave',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount)return s.status(404).json({error:'Group unavailable'});
  if(g.rows[0].role==='admin'){const other=await db.query("select 1 from group_members where group_id=$1 and role='admin' and user_id<>$2",[q.params.id,q.uid]);if(!other.rowCount)return s.status(400).json({error:'Make another member an admin before leaving this group'})}
  await db.query('delete from group_members where group_id=$1 and user_id=$2',[q.params.id,q.uid]);await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'members'});s.json({ok:true});
 })));
 app.delete('/api/groups/:id',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount||g.rows[0].role!=='admin')return s.status(403).json({error:'Only a group admin can delete the group'});
  await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'deleted'});await db.query('delete from group_chats where id=$1',[q.params.id]);s.json({ok:true});
 })));
 app.get('/api/groups/:id/messages',auth,wrap(async(q,s)=>run(async()=>{
  if(!(await member(q.params.id,q.uid)).rowCount)return s.status(403).json({error:'You are not a member of this group'});
  const r=await db.query(`select m.id,case when m.deleted_at is null then m.body else 'This message was deleted' end body,m.created,m.sender,u.username,u.avatar,(m.sender=$2) mine,m.edited_at,m.deleted_at,
   case when m.reply_to is null then null else (select json_build_object('id',z.id,'body',case when z.deleted_at is null then z.body else 'This message was deleted' end,'username',zu.username) from group_messages z join users zu on zu.id=z.sender where z.id=m.reply_to and z.group_id=m.group_id) end reply,
   coalesce((select json_agg(json_build_object('emoji',x.emoji,'count',x.cnt,'mine',x.mine)) from (select emoji,count(*)::int cnt,bool_or(user_id=$2) mine from group_message_reactions where message_id=m.id group by emoji) x),'[]'::json) reactions,
   exists(select 1 from group_pinned_messages p where p.group_id=m.group_id and p.message_id=m.id) pinned
   from group_messages m join users u on u.id=m.sender where m.group_id=$1 order by m.id desc limit 150`,[q.params.id,q.uid]);s.json(r.rows.reverse());
 })));
 app.post('/api/groups/:id/messages',auth,wrap(async(q,s)=>run(async()=>{
  if(!(await member(q.params.id,q.uid)).rowCount)return s.status(403).json({error:'You are not a member of this group'});
  const body=String(q.body.body||'').trim().slice(0,2000),replyTo=q.body.replyTo?Number(q.body.replyTo):null;if(!body)return s.status(400).json({error:'Write a message first'});
  if(replyTo&&!(await db.query('select 1 from group_messages where id=$1 and group_id=$2 and deleted_at is null',[replyTo,q.params.id])).rowCount)return s.status(400).json({error:'Reply message is unavailable'});
  const r=await db.query('insert into group_messages(group_id,sender,body,reply_to) values($1,$2,$3,$4) returning id,body,created,reply_to',[q.params.id,q.uid,body,replyTo]);const u=(await db.query('select username from users where id=$1',[q.uid])).rows[0];await emit(q.params.id,{type:'group-message',groupId:Number(q.params.id),message:{...r.rows[0],username:u.username,sender:q.uid}});s.status(201).json(r.rows[0]);
 })));
 app.post('/api/groups/:id/messages/:messageId/edit',auth,wrap(async(q,s)=>run(async()=>{
  if(!(await member(q.params.id,q.uid)).rowCount)return s.status(403).json({error:'You are not a member of this group'});const body=String(q.body.body||'').trim().slice(0,2000);if(!body)return s.status(400).json({error:'Enter a message'});const r=await db.query('update group_messages set body=$3,edited_at=now() where id=$1 and group_id=$2 and sender=$4 and deleted_at is null returning id,body,edited_at',[q.params.messageId,q.params.id,body,q.uid]);if(!r.rowCount)return s.status(404).json({error:'Only your existing messages can be edited'});await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'message'});s.json(r.rows[0]);
 })));
 app.delete('/api/groups/:id/messages/:messageId',auth,wrap(async(q,s)=>run(async()=>{
  if(!(await member(q.params.id,q.uid)).rowCount)return s.status(403).json({error:'You are not a member of this group'});const r=await db.query("update group_messages set body='This message was deleted',deleted_at=now() where id=$1 and group_id=$2 and sender=$3 and deleted_at is null returning id",[q.params.messageId,q.params.id,q.uid]);if(!r.rowCount)return s.status(404).json({error:'Only your own messages can be deleted'});await db.query('delete from group_message_reactions where message_id=$1',[q.params.messageId]);await db.query('delete from group_pinned_messages where message_id=$1',[q.params.messageId]);await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'message'});s.json({ok:true});
 })));
 app.post('/api/groups/:id/messages/:messageId/react',auth,wrap(async(q,s)=>run(async()=>{
  if(!(await member(q.params.id,q.uid)).rowCount)return s.status(403).json({error:'You are not a member of this group'});const emoji=String(q.body?.emoji||'');if(!['👍','❤️','😂','😮','😢','👏','🔥'].includes(emoji))return s.status(400).json({error:'Choose a supported reaction'});const m=await db.query('select id from group_messages where id=$1 and group_id=$2 and deleted_at is null',[q.params.messageId,q.params.id]);if(!m.rowCount)return s.status(404).json({error:'Message not found'});const changed=await db.query('with removed as (delete from group_message_reactions where message_id=$1 and user_id=$2 and emoji=$3 returning 1), added as (insert into group_message_reactions(message_id,user_id,emoji) select $1,$2,$3 where not exists(select 1 from removed) on conflict(message_id,user_id,emoji) do nothing returning 1) select exists(select 1 from added) active',[q.params.messageId,q.uid,emoji]);await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'message'});s.json({ok:true,active:changed.rows[0].active});
 })));
 app.post('/api/groups/:id/messages/:messageId/pin',auth,wrap(async(q,s)=>run(async()=>{
  const g=await member(q.params.id,q.uid);if(!g.rowCount)return s.status(403).json({error:'You are not a member of this group'});if(g.rows[0].role!=='admin')return s.status(403).json({error:'Only a group admin can pin or unpin messages'});const id=Number(q.body.messageId);if(!id){await db.query('delete from group_pinned_messages where group_id=$1',[q.params.id]);}else{const m=await db.query('select id from group_messages where id=$1 and group_id=$2 and deleted_at is null',[id,q.params.id]);if(!m.rowCount)return s.status(404).json({error:'Message not found'});await db.query('insert into group_pinned_messages(group_id,message_id,pinned_by) values($1,$2,$3) on conflict(group_id) do update set message_id=excluded.message_id,pinned_by=excluded.pinned_by,created=now()',[q.params.id,id,q.uid]);}await emit(q.params.id,{type:'group-update',groupId:Number(q.params.id),action:'message'});s.json({ok:true,pinned:!!id});
 })));
};