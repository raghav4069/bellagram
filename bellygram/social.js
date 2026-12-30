const {VIS}=require('./visible');
module.exports=(app,db,auth,wrap)=>{
 const find=async n=>(await db.query('select id from users where username=$1',[String(n)])).rows[0];
 const blockedPair=async(a,b)=>(await db.query("select 1 from user_lists where kind='blocked' and ((user_id=$1 and target=$2) or (user_id=$2 and target=$1))",[a,b])).rowCount>0;
 app.get('/api/suggested',auth,wrap(async(q,s)=>s.json((await db.query(`select username from users u where id<>$1 and not deactivated and not exists(select 1 from user_follows f where f.follower=$1 and f.followee=u.id)
  and not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$1 and b.target=u.id) or (b.user_id=u.id and b.target=$1))) order by random() limit 5`,[q.uid])).rows)));
 app.post('/api/people/:name/follow',auth,wrap(async(q,s)=>{const t=await find(q.params.name);if(!t||t.id==q.uid||await blockedPair(q.uid,t.id))return s.status(400).json({error:'Cannot follow this user'});
  const r=await db.query('delete from user_follows where follower=$1 and followee=$2',[q.uid,t.id]);
  if(r.rowCount)return s.json({following:false,requested:false});
  const priv=(await db.query('select private from users where id=$1',[t.id])).rows[0].private;
  await db.query('insert into user_follows(follower,followee,approved) values($1,$2,$3)',[q.uid,t.id,!priv]);
  await db.query('insert into notifications(user_id,actor,kind) values($1,$2,$3)',[t.id,q.uid,priv?'request':'follow']);
  s.json({following:!priv,requested:priv})}));
 app.get('/api/requests',auth,wrap(async(q,s)=>s.json((await db.query('select u.username from user_follows f join users u on u.id=f.follower where f.followee=$1 and not f.approved order by u.username',[q.uid])).rows)));
 app.post('/api/requests/:name/:action',auth,wrap(async(q,s)=>{const t=await find(q.params.name);if(!t||!['approve','decline'].includes(q.params.action))return s.status(400).json({error:'Bad request'});
  const r=q.params.action=='approve'?await db.query('update user_follows set approved=true where follower=$1 and followee=$2 and not approved',[t.id,q.uid]):await db.query('delete from user_follows where follower=$1 and followee=$2 and not approved',[t.id,q.uid]);
  r.rowCount?s.json({ok:true}):s.status(404).json({error:'No pending request'})}));
 app.get('/api/profile/:name',(q,s,next)=>['status','appeal'].includes(q.params.name)?next('route'):next(),auth,wrap(async(q,s)=>{const u=(await db.query(`select id,username,bio,private,deactivated,(select count(distinct f.follower)::int from user_follows f join users follower_user on follower_user.id=f.follower where f.followee=u.id and f.approved=true and not follower_user.deactivated) as followers,(select count(distinct f.followee)::int from user_follows f join users followed_user on followed_user.id=f.followee where f.follower=u.id and f.approved=true and not followed_user.deactivated) as following,
   exists(select 1 from user_follows where follower=$2 and followee=u.id and approved) "isFollowing",exists(select 1 from user_follows where follower=$2 and followee=u.id and not approved) requested from users u where username=$1`,[q.params.name,q.uid])).rows[0];
  if(!u||(u.id!=q.uid&&(u.deactivated||await blockedPair(q.uid,u.id))))return s.status(404).json({error:'User not found'});
  u.mutual_count=u.id==q.uid||(u.private&&!u.isFollowing)?0:(await db.query(`select count(*)::int n from user_follows a join user_follows b on b.followee=a.followee and b.approved where a.follower=$1 and a.approved and b.follower=$2`,[q.uid,u.id])).rows[0].n;
  u.locked=u.private&&u.id!=q.uid&&!u.isFollowing;
  u.posts=u.locked?[]:(await db.query(`select p.id,p.media,p.body,p.thumb,p.song from posts p join users u on u.id=p.user_id where p.user_id=$2 and ${VIS} order by p.id desc limit 60`,[q.uid,u.id])).rows;
  u.postCount=(await db.query('select count(*)::int n from posts where user_id=$1',[u.id])).rows[0].n;delete u.id;s.json(u)}));
 app.get('/api/people/:name/mutual',auth,wrap(async(q,s)=>{const target=(await db.query('select id,private from users where username=$1',[String(q.params.name)])).rows[0];if(!target||target.id===q.uid||await blockedPair(q.uid,target.id))return s.status(404).json({error:'Profile unavailable'});if(target.private&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,target.id])).rowCount)return s.status(403).json({error:'Follow this private account to view shared connections'});const rows=await db.query(`select u.username,u.avatar from users u where u.id<>$1 and not u.deactivated and exists(select 1 from user_follows a join user_follows b on b.followee=a.followee where a.follower=$1 and a.approved and b.follower=$2 and b.approved and a.followee=u.id) order by u.username limit 100`,[q.uid,target.id]);s.json(rows.rows)}));
 app.post('/api/me/bio',auth,wrap(async(q,s)=>{await db.query('update users set bio=$1 where id=$2',[String(q.body.bio||'').slice(0,150),q.uid]);s.json({})}));
 app.get('/api/notifications',auth,wrap(async(q,s)=>{const st=(await db.query('select settings from users where id=$1',[q.uid])).rows[0].settings,hide=[];
  if(st.notifLikes===false)hide.push('like','comment');if(st.notifFollows===false)hide.push('follow','request');
  await db.query('alter table notifications add column if not exists preview text');s.json((await db.query('select u.username,n.kind,n.preview,n.created from notifications n join users u on u.id=n.actor where n.user_id=$1 and n.kind<>all($2::text[]) order by n.id desc limit 40',[q.uid,hide])).rows)}));
 app.get('/api/explore',auth,wrap(async(q,s)=>{
  const a=(await db.query(`select p.id,u.username,p.body,p.media from posts p join users u on u.id=p.user_id where p.media is not null and ${VIS} order by p.id desc limit 30`,[q.uid])).rows.map(r=>({kind:'post',...r}));
  const b=(await db.query("select ref,creator,title from reels where platform='youtube' order by random() limit 30")).rows.map(r=>({kind:'yt',...r})),out=[];
  for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])out.push(a[i]);if(b[i])out.push(b[i])}s.json(out)}));
};
