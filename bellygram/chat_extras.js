module.exports=(app,db,auth,wrap)=>{
 let ready;const setup=()=>ready||=db.query('create table if not exists group_seen(group_id bigint not null references group_chats on delete cascade,user_id int not null references users on delete cascade,at timestamptz not null default now(),primary key(group_id,user_id))').catch(e=>{ready=null;throw e});
 app.post('/api/groups/:id/seen',auth,wrap(async(q,s)=>{await setup();const g=Number(q.params.id)||0;
  if(!(await db.query('select 1 from group_members where group_id=$1 and user_id=$2',[g,q.uid])).rowCount)return s.status(403).json({error:'Not a member'});
  await db.query('insert into group_seen(group_id,user_id) values($1,$2) on conflict(group_id,user_id) do update set at=now()',[g,q.uid]);
  const r=await db.query('select u.username from group_seen x join group_members m on m.group_id=x.group_id and m.user_id=x.user_id join users u on u.id=x.user_id where x.group_id=$1 and x.user_id<>$2 and x.at>=(select max(created) from group_messages where group_id=$1 and sender=$2 and deleted_at is null)',[g,q.uid]);
  s.json(r.rows.map(x=>x.username))}));
 app.get('/api/chat-search',auth,wrap(async(q,s)=>{const t=String(q.query.q||'').trim().slice(0,80);if(t.length<2)return s.json([]);
  const r=await db.query(`(select u.username::text chat,m.body,m.created from messages m join users u on u.id=case when m.sender=$1 then m.recipient else m.sender end where (m.sender=$1 or m.recipient=$1) and m.deleted_at is null and strpos(lower(m.body),lower($2))>0)
   union all (select g.name::text,m.body,m.created from group_messages m join group_chats g on g.id=m.group_id join group_members x on x.group_id=g.id and x.user_id=$1 where m.deleted_at is null and strpos(lower(m.body),lower($2))>0) order by created desc limit 40`,[q.uid,t]);
  s.json(r.rows)}));
};
