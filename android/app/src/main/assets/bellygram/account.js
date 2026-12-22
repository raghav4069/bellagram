const {VIS}=require('./visible');
// Account features: settings, privacy lists, saved items, comments, activity, reports.
module.exports=(app,db,auth,wrap,{UPLOAD_DIR,fs,path})=>{
 const bool=v=>typeof v=='boolean',oneOf=(...o)=>v=>o.includes(v);
 const SCHEMA={notifLikes:bool,notifFollows:bool,msgFrom:oneOf('everyone','following'),commentsFrom:oneOf('everyone','followers','mutual','off'),
  hideCustom:bool,hideCounts:bool,reduceMotion:bool,
  hiddenWords:v=>Array.isArray(v)&&v.length<=100&&v.every(w=>typeof w=='string'&&w.length>0&&w.length<=40)};
 const KINDS=['blocked','close','restricted','muted'];
 const find=async n=>(await db.query('select id from users where username=$1',[String(n)])).rows[0];
 const follows=async(a,b)=>(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[a,b])).rowCount>0;

 app.get('/api/me',auth,wrap(async(q,s)=>s.json((await db.query('select username,bio,private,settings,created,avatar,is_admin from users where id=$1',[q.uid])).rows[0])));
 app.post('/api/settings',auth,wrap(async(q,s)=>{const patch={};
  for(const[k,v]of Object.entries(q.body||{})){if(!SCHEMA[k]||!SCHEMA[k](v))return s.status(400).json({error:'Invalid setting: '+k});patch[k]=k=='hiddenWords'?[...new Set(v.map(w=>w.trim().toLowerCase()).filter(Boolean))]:v}
  const r=await db.query("update users set settings=settings||$2::jsonb where id=$1 returning settings",[q.uid,JSON.stringify(patch)]);s.json(r.rows[0].settings)}));
 app.post('/api/me/private',auth,wrap(async(q,s)=>{if(!bool(q.body.private))return s.status(400).json({error:'Invalid value'});
  await db.query('update users set private=$2 where id=$1',[q.uid,q.body.private]);if(!q.body.private)await db.query('update user_follows set approved=true where followee=$1',[q.uid]);s.json({private:q.body.private})}));

 app.get('/api/lists/:kind',auth,wrap(async(q,s)=>{if(!KINDS.includes(q.params.kind))return s.status(404).json({error:'Unknown list'});
  s.json((await db.query('select u.username from user_lists l join users u on u.id=l.target where l.user_id=$1 and l.kind=$2 order by u.username',[q.uid,q.params.kind])).rows)}));
 app.post('/api/lists/:kind/:name',auth,wrap(async(q,s)=>{const kind=q.params.kind,t=await find(q.params.name);
  if(!KINDS.includes(kind))return s.status(404).json({error:'Unknown list'});if(!t||t.id==q.uid)return s.status(400).json({error:'Cannot add this user'});
  const r=await db.query('delete from user_lists where user_id=$1 and kind=$2 and target=$3',[q.uid,kind,t.id]);
  if(!r.rowCount){await db.query('insert into user_lists values($1,$2,$3)',[q.uid,kind,t.id]);
   if(kind=='blocked')await db.query('delete from user_follows where (follower=$1 and followee=$2) or (follower=$2 and followee=$1)',[q.uid,t.id])}
  s.json({on:!r.rowCount})}));

 app.post('/api/saved/:kind/:id',auth,wrap(async(q,s)=>{const kind=q.params.kind,id=parseInt(q.params.id)||0;if(!['post','reel'].includes(kind))return s.status(400).json({error:'Bad kind'});
  const r=await db.query('delete from saved where user_id=$1 and kind=$2 and item_id=$3',[q.uid,kind,id]);
  if(!r.rowCount){const ok=await db.query(`insert into saved select $1,$2,id from ${kind=='post'?'posts':'reels'} where id=$3`,[q.uid,kind,id]);if(!ok.rowCount)return s.status(404).json({error:'Not found'})}
  s.json({saved:!r.rowCount})}));
 app.get('/api/saved',auth,wrap(async(q,s)=>{
  const posts=(await db.query(`select p.id,u.username,p.body,p.media,sv.created from saved sv join posts p on sv.kind='post' and p.id=sv.item_id join users u on u.id=p.user_id where sv.user_id=$1 and ${VIS}`,[q.uid])).rows.map(r=>({kind:'post',...r}));
  const reels=(await db.query("select r.id,r.platform,r.ref,r.creator,r.title,sv.created from saved sv join reels r on sv.kind='reel' and r.id=sv.item_id where sv.user_id=$1",[q.uid])).rows.map(r=>({kind:r.platform=='youtube'?'yt':'reel',...r}));
  s.json([...posts,...reels].sort((a,b)=>new Date(b.created)-new Date(a.created)))}));


 // Can viewer q.uid comment on post `id`? Returns {post, allowed} or null if the post is not visible.
 async function commentAccess(uid,id){
  const p=(await db.query(`select p.id,p.user_id owner,u.settings from posts p join users u on u.id=p.user_id where p.id=$2 and ${VIS}`,[uid,id])).rows[0];
  if(!p)return null;if(p.owner==uid)return{p,allowed:true};
  const mode=p.settings.commentsFrom||'everyone';let allowed=mode=='everyone';
  if(mode=='followers')allowed=await follows(uid,p.owner);
  if(mode=='mutual')allowed=(await follows(uid,p.owner))&&(await follows(p.owner,uid));
  return{p,allowed}}
 app.get('/api/posts/:id/comments',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,a=await commentAccess(q.uid,id);
  if(!a)return s.status(404).json({error:'Post not found'});
  const words=a.p.settings.hideCustom?(a.p.settings.hiddenWords||[]):[];
  const rows=(await db.query(`select c.id,u.username,c.body,c.created,(c.user_id=$1) mine,c.user_id author from comments c join users u on u.id=c.user_id where c.post_id=$2
   and (c.user_id=$1 or not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$1 and b.target=c.user_id) or (b.user_id=c.user_id and b.target=$1))))
   and (c.user_id=$1 or not exists(select 1 from user_lists r where r.kind='restricted' and r.user_id=$3 and r.target=c.user_id)) order by c.id limit 200`,[q.uid,id,a.p.owner])).rows;
  s.json({allowed:a.allowed,comments:rows.filter(c=>c.mine||!words.some(w=>c.body.toLowerCase().includes(w))).map(({author,...c})=>c)})}));
 app.post('/api/posts/:id/comments',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,body=String(q.body.body||'').trim().slice(0,500),a=await commentAccess(q.uid,id);
  if(!a)return s.status(404).json({error:'Post not found'});if(!a.allowed)return s.status(403).json({error:'Comments are limited on this post'});if(!body)return s.status(400).json({error:'Write a comment first'});
  await db.query('insert into comments(post_id,user_id,body) values($1,$2,$3)',[id,q.uid,body]);
  if(a.p.owner!=q.uid)await db.query("insert into notifications(user_id,actor,kind) values($1,$2,'comment')",[a.p.owner,q.uid]);s.status(201).json({ok:true})}));
 app.delete('/api/comments/:id',auth,wrap(async(q,s)=>{const r=await db.query('delete from comments c using posts p where c.id=$1 and p.id=c.post_id and (c.user_id=$2 or p.user_id=$2)',[parseInt(q.params.id)||0,q.uid]);
  r.rowCount?s.json({ok:true}):s.status(404).json({error:'Comment not found'})}));

 app.delete('/api/posts/:id',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,c=await db.connect();let media=null;
  try{await c.query('begin');const own=(await c.query('select media from posts where id=$1 and user_id=$2',[id,q.uid])).rows[0];
   if(!own){await c.query('rollback');return s.status(404).json({error:'Post not found'})}media=own.media;
   await c.query('delete from likes where post_id=$1',[id]);await c.query("delete from saved where kind='post' and item_id=$1",[id]);
   if(media){const r=await c.query("delete from reels where platform='bellygram' and ref=$1 returning id",[media]);for(const x of r.rows)await c.query("delete from saved where kind='reel' and item_id=$1",[x.id])}
   await c.query('delete from posts where id=$1',[id]);await c.query('commit')}
  catch(e){await c.query('rollback').catch(()=>{});throw e}finally{c.release()}
  if(media)fs.unlink(path.join(UPLOAD_DIR,path.basename(media)),()=>{});s.json({ok:true})}));

 app.get('/api/activity/likes',auth,wrap(async(q,s)=>{
  const posts=(await db.query(`select p.id,u.username,p.body,p.media from likes l join posts p on p.id=l.post_id join users u on u.id=p.user_id where l.user_id=$1 and ${VIS} order by p.id desc limit 100`,[q.uid])).rows.map(r=>({kind:'post',...r}));
  const reels=(await db.query("select r.id,r.platform,r.ref,r.creator,r.title from reel_likes l join reels r on r.id=l.reel_id where l.user_id=$1 order by r.id desc limit 100",[q.uid])).rows.map(r=>({kind:r.platform=='youtube'?'yt':'reel',...r}));
  s.json([...posts,...reels])}));
 app.get('/api/activity/comments',auth,wrap(async(q,s)=>s.json((await db.query('select c.id,c.body,c.created,u.username owner from comments c join posts p on p.id=c.post_id join users u on u.id=p.user_id where c.user_id=$1 order by c.id desc limit 100',[q.uid])).rows)));
 app.get('/api/activity/posts',auth,wrap(async(q,s)=>s.json((await db.query('select id,media,body,created from posts where user_id=$1 order by id desc limit 200',[q.uid])).rows)));


 const requireAdmin=async(q,s,n)=>{
  try {
    const r=await db.query('select is_admin from users where id=$1',[q.uid]);
    if(!r.rows[0]?.is_admin)return s.status(403).json({error:'Admin access required'});
    n();
  } catch(e) {
    console.error('Admin authorization failed:',e);
    return s.status(500).json({error:'Unable to verify admin access'});
  }
};
 app.get('/api/admin/users',auth,requireAdmin,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,50);
  const r=await db.query("select id,username,bio,avatar,created,is_admin,deactivated,verified_manual from users where ($1='' or username ilike '%'||$1||'%') order by created desc limit 100",[term]);
  s.json(r.rows)
 }));
 app.get('/api/admin/reports',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query("select r.id,r.body,r.created,r.status,r.reviewed_at,u.username reporter from reports r left join users u on u.id=r.user_id order by case when r.status='open' then 0 else 1 end,r.id desc limit 200");
  s.json(r.rows)
 }));
 app.post('/api/admin/reports/:id/review',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query("update reports set status='reviewed',reviewed_at=now() where id=$1 returning id,status,reviewed_at",[q.params.id]);
  if(!r.rowCount)return s.status(404).json({error:'Report not found'});
  s.json(r.rows[0])
 }));

 app.post('/api/report',auth,wrap(async(q,s)=>{const body=String(q.body.body||'').trim().slice(0,2000);if(body.length<5)return s.status(400).json({error:'Describe the problem in a few words'});
  await db.query('insert into reports(user_id,body) values($1,$2)',[q.uid,body]);s.status(201).json({ok:true})}));
};
