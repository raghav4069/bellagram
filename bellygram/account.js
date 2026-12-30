const {VIS}=require('./visible');
// Account features: settings, privacy lists, saved items, comments, activity, reports.
module.exports=(app,db,auth,wrap,{UPLOAD_DIR,fs,path})=>{
 const bool=v=>typeof v=='boolean',oneOf=(...o)=>v=>o.includes(v);
 const SCHEMA={accountType:v=>['personal','creator','business'].includes(v),storyHide:v=>Array.isArray(v)&&v.length<=100&&v.every(x=>typeof x=='string'&&/^[a-z0-9_]{3,20}$/.test(x)),notifLikes:bool,notifFollows:bool,msgFrom:oneOf('everyone','following'),commentsFrom:oneOf('everyone','followers','mutual','off'),
  hideCustom:bool,hideCounts:bool,reduceMotion:bool,
  tagPolicy:oneOf('everyone','followers_following','following'),mentionPolicy:oneOf('everyone','followers_following','following'),storyResharePolicy:oneOf('everyone','followers_following','following'),shareInMessages:bool,allowDownloads:bool,sensitiveLevel:oneOf('adult','teen','child'),hideAdultContent:bool,topics:v=>Array.isArray(v)&&v.length<=30&&v.every(x=>typeof x==='string'&&/^[a-z0-9 _-]{1,30}$/i.test(x)),archiveStories:bool,saveOriginalPhotos:bool,language:oneOf('en','hi','fr','raj'),
  hiddenWords:v=>Array.isArray(v)&&v.length<=100&&v.every(w=>typeof w=='string'&&w.length>0&&w.length<=40)};
 const KINDS=['blocked','close','restricted','muted'];
 const find=async n=>(await db.query('select id from users where username=$1',[String(n)])).rows[0];
 const follows=async(a,b)=>(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[a,b])).rowCount>0;

 app.get('/api/security/logins',auth,wrap(async(q,s)=>s.json((await db.query("select id,ip,user_agent,created from login_events where user_id=$1 order by id desc limit 30",[q.uid])).rows)));
 app.get('/api/security/sessions',auth,wrap(async(q,s)=>s.json((await db.query("select id,ip,user_agent,created,last_seen,(id=$2) current from login_sessions where user_id=$1 and revoked_at is null order by last_seen desc limit 30",[q.uid,q.sid||''])).rows)));
 app.delete('/api/security/sessions/:id',auth,wrap(async(q,s)=>{const r=await db.query("update login_sessions set revoked_at=now() where id=$1 and user_id=$2 and id<>$3 and revoked_at is null returning id",[String(q.params.id),q.uid,q.sid||'']);if(!r.rowCount)return s.status(404).json({error:'Session not found or cannot sign out the current device'});s.json({ok:true})}));
 app.post('/api/security/sessions/revoke-others',auth,wrap(async(q,s)=>{if(!q.sid)return s.status(409).json({error:'Sign out and sign in again to register this device as a managed session'});const r=await db.query("update login_sessions set revoked_at=now() where user_id=$1 and id<>$2 and revoked_at is null returning id",[q.uid,q.sid]);s.json({ok:true,revoked:r.rowCount})}));
 app.post('/api/logout',auth,wrap(async(q,s)=>{if(q.sid)await db.query("update login_sessions set revoked_at=now() where id=$1 and user_id=$2 and revoked_at is null",[q.sid,q.uid]);s.json({ok:true})}));

 app.get('/api/me',auth,wrap(async(q,s)=>s.json((await db.query('select username,bio,private,settings,created,avatar,is_admin,(extract(year from age(current_date,dob))>=18) as is_adult from users where id=$1',[q.uid])).rows[0])));
 app.post('/api/settings',auth,wrap(async(q,s)=>{const patch={};
  for(const[k,v]of Object.entries(q.body||{})){if(!SCHEMA[k]||!SCHEMA[k](v))return s.status(400).json({error:'Invalid setting: '+k});patch[k]=k=='hiddenWords'?[...new Set(v.map(w=>w.trim().toLowerCase()).filter(Boolean))]:v}
  if(patch.sensitiveLevel==='adult'||patch.hideAdultContent===false){const age=(await db.query('select extract(year from age(current_date,dob))::int age from users where id=$1',[q.uid])).rows[0]?.age||0;if(age<18)return s.status(403).json({error:'Mature-theme preferences are only available to adults. Teen and child accounts keep sensitive content hidden.'})}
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
 const audit=async(uid,action,target,details={})=>db.query('insert into admin_audit(admin_id,action,target,details) values($1,$2,$3,$4::jsonb)',[uid,action,String(target||''),JSON.stringify(details)]);
 app.post('/api/admin/users/:name/verify',auth,requireAdmin,wrap(async(q,s)=>{
  if(typeof q.body.verified!=='boolean')return s.status(400).json({error:'Invalid verification value'});
  const r=await db.query('update users set verified_manual=$2 where username=$1 and not is_admin returning username,verified_manual',[q.params.name,q.body.verified]);
  if(!r.rowCount)return s.status(404).json({error:'User not found or protected admin account'});
  s.json(r.rows[0]);
 }));
 app.post('/api/admin/users/:name/deactivate',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query('update users set deactivated=true where username=$1 and not is_admin returning username,deactivated',[q.params.name]);
  if(!r.rowCount)return s.status(404).json({error:'User not found or protected admin account'});
  s.json(r.rows[0]);
 }));
 app.post('/api/admin/users/:name/reactivate',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query('update users set deactivated=false where username=$1 and not is_admin returning username,deactivated',[q.params.name]);
  if(!r.rowCount)return s.status(404).json({error:'User not found or protected admin account'});
  s.json(r.rows[0]);
 }));
 app.get('/api/admin/users',auth,requireAdmin,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,50);
  const r=await db.query("select id,username,bio,avatar,created,is_admin,deactivated,verified_manual from users where ($1='' or username ilike '%'||$1||'%') order by created desc limit 100",[term]);
  s.json(r.rows)
 }));
 app.get('/api/admin/reports',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query("select r.id,r.title,r.body,r.created,r.status,r.reviewed_at,reporter.username reporter,target.username target_username from reports r left join users reporter on reporter.id=r.user_id left join users target on target.id=r.target_user_id where r.target_user_id is not null order by case when r.status='open' then 0 else 1 end,r.id desc limit 200");
  s.json(r.rows)
 }));
 app.post('/api/admin/reports/:id/review',auth,requireAdmin,wrap(async(q,s)=>{
  const r=await db.query("update reports set status='reviewed',reviewed_at=now() where id=$1 returning id,status,reviewed_at",[q.params.id]);
  if(!r.rowCount)return s.status(404).json({error:'Report not found'});
  await audit(q.uid,'review_report','report #'+q.params.id);s.json(r.rows[0])
 }));


 app.get('/api/me/export',auth,wrap(async(q,s)=>{const profile=(await db.query('select username,bio,private,country,tags,settings,created,avatar from users where id=$1',[q.uid])).rows[0];const followers=(await db.query('select u.username from user_follows f join users u on u.id=f.follower where f.followee=$1 and f.approved order by u.username',[q.uid])).rows.map(x=>x.username);const following=(await db.query('select u.username from user_follows f join users u on u.id=f.followee where f.follower=$1 and f.approved order by u.username',[q.uid])).rows.map(x=>x.username);const posts=(await db.query('select id,body,media,thumb,song,sensitive,created from posts where user_id=$1 order by id',[q.uid])).rows;const stories=(await db.query('select id,media,thumb,song,sensitive,created from stories where user_id=$1 order by id',[q.uid])).rows;const storyArchive=(await db.query('select story_id,media,thumb,song,created,archived_at from story_archive where user_id=$1 order by archived_at',[q.uid])).rows;const originalMedia=(await db.query('select id,kind,created from original_media where user_id=$1 order by created',[q.uid])).rows;const reels=(await db.query("select id,ref,title,category,tags,sensitive,added from reels where owner=$1 order by id",[q.uid])).rows;const messages=(await db.query('select sender,recipient,body,created from messages where sender=$1 or recipient=$1 order by id',[q.uid])).rows;const comments=(await db.query('select id,post_id,body,created from comments where user_id=$1 order by id',[q.uid])).rows;const likes=(await db.query('select post_id from likes where user_id=$1 order by post_id',[q.uid])).rows;s.set('Content-Disposition','attachment; filename="bellygram-account-export.json"');s.json({exportedAt:new Date().toISOString(),profile,followers,following,posts,stories,storyArchive,originalMedia,reels,messages,comments,likes})}));
 app.get('/api/my/stories',auth,wrap(async(q,s)=>s.json((await db.query('select id,media,thumb,created from stories where user_id=$1 order by created desc',[q.uid])).rows)));
 app.post('/api/verification/apply',auth,wrap(async(q,s)=>{const name=String(q.body.name||'').trim().slice(0,100),description=String(q.body.description||'').trim().slice(0,1200);if(name.length<2||description.length<20)return s.status(400).json({error:'Enter your name and a description of at least 20 characters.'});const r=await db.query("insert into verification_requests(user_id,applicant_name,description) values($1,$2,$3) returning id,status,created",[q.uid,name,description]);s.status(201).json(r.rows[0])}));
 app.get('/api/verification/status',auth,wrap(async(q,s)=>s.json((await db.query('select id,applicant_name,description,status,review_note,created,reviewed_at from verification_requests where user_id=$1 order by id desc limit 1',[q.uid])).rows[0]||null)));
 app.post('/api/profile/appeal',auth,wrap(async(q,s)=>{const reason=String(q.body.reason||'').trim().slice(0,1500);if(reason.length<20)return s.status(400).json({error:'Please explain your appeal in at least 20 characters.'});const r=await db.query("insert into profile_appeals(user_id,reason) values($1,$2) returning id,status,created",[q.uid,reason]);s.status(201).json(r.rows[0])}));
 app.get('/api/profile/appeal',auth,wrap(async(q,s)=>s.json((await db.query('select id,reason,status,review_note,created,reviewed_at from profile_appeals where user_id=$1 order by id desc limit 1',[q.uid])).rows[0]||null)));
 app.get('/api/profile/status',auth,wrap(async(q,s)=>{const r=await db.query('select count(distinct user_id)::int n from reports where target_user_id=$1',[q.uid]);const u=(await db.query('select moderation_status from users where id=$1',[q.uid])).rows[0];s.json({reportCount:r.rows[0].n,riskLevel:Math.min(100,r.rows[0].n),moderationStatus:u?.moderation_status||'active'})}));
 app.post('/api/report-profile/:name',auth,wrap(async(q,s)=>{const target=(await db.query('select id,is_admin from users where username=$1 and not deactivated',[q.params.name])).rows[0],title=String(q.body.title||'').trim().slice(0,120),body=String(q.body.body||'').trim().slice(0,1500);if(!target||target.id===q.uid||target.is_admin)return s.status(400).json({error:'Choose a valid profile to report.'});if(title.length<3||body.length<5)return s.status(400).json({error:'Add a title and describe the concern.'});if((await db.query('select 1 from reports where user_id=$1 and target_user_id=$2',[q.uid,target.id])).rowCount)return s.status(409).json({error:'You have already reported this profile. An admin will review it.'});try{await db.query('insert into reports(user_id,target_user_id,title,body) values($1,$2,$3,$4)',[q.uid,target.id,title,body])}catch(e){if(e.code==='23505')return s.status(409).json({error:'You have already reported this profile. An admin will review it.'});throw e}await db.query("insert into notifications(user_id,actor,kind) values($1,$2,'report_received')",[target.id,q.uid]);const count=(await db.query('select count(distinct user_id)::int n from reports where target_user_id=$1',[target.id])).rows[0].n;let status='active';if(count>=100){status='disabled';await db.query("update users set moderation_status='disabled' where id=$1 and not is_admin",[target.id]);await db.query('update login_sessions set revoked_at=now() where user_id=$1 and id<>(select id from login_sessions where user_id=$1 and revoked_at is null order by last_seen desc limit 1) and revoked_at is null',[target.id])}else if(count>=60){status='restricted';await db.query("update users set moderation_status='restricted' where id=$1 and moderation_status='active' and not is_admin",[target.id]);await db.query('update login_sessions set revoked_at=now() where user_id=$1 and id<>(select id from login_sessions where user_id=$1 and revoked_at is null order by last_seen desc limit 1) and revoked_at is null',[target.id])}s.status(201).json({ok:true,reportCount:count,moderationStatus:status})}));


 app.get('/api/admin/verification',auth,requireAdmin,wrap(async(q,s)=>s.json((await db.query("select v.id,v.applicant_name,v.description,v.status,v.created,u.username from verification_requests v join users u on u.id=v.user_id order by case when v.status='pending' then 0 else 1 end,v.id desc limit 200")).rows)));
 app.post('/api/admin/verification/:id/:action',auth,requireAdmin,wrap(async(q,s)=>{if(!['accept','decline'].includes(q.params.action))return s.status(400).json({error:'Invalid decision'});const r=await db.query("update verification_requests set status=$2,reviewed_at=now() where id=$1 and status='pending' returning id,user_id,status",[q.params.id,q.params.action==='accept'?'accepted':'declined']);if(!r.rowCount)return s.status(404).json({error:'Pending application not found'});if(q.params.action==='accept')await db.query('update users set verified_manual=true where id=$1',[r.rows[0].user_id]);await audit(q.uid,'verification_'+q.params.action,'request #'+q.params.id);s.json({id:r.rows[0].id,status:r.rows[0].status})}));
 app.get('/api/admin/risk',auth,requireAdmin,wrap(async(q,s)=>s.json((await db.query("select u.username,u.moderation_status,count(distinct r.user_id)::int report_count,least(100,count(distinct r.user_id))::int risk_level from users u left join reports r on r.target_user_id=u.id where not u.is_admin group by u.id order by report_count desc,u.username limit 200")).rows)));
 app.get('/api/admin/appeals',auth,requireAdmin,wrap(async(q,s)=>s.json((await db.query("select a.id,a.reason,a.status,a.created,u.username from profile_appeals a join users u on u.id=a.user_id order by case when a.status='pending' then 0 else 1 end,a.id desc limit 200")).rows)));
 app.post('/api/admin/appeals/:id/:action',auth,requireAdmin,wrap(async(q,s)=>{if(!['accept','decline'].includes(q.params.action))return s.status(400).json({error:'Invalid decision'});const r=await db.query("update profile_appeals set status=$2,reviewed_at=now() where id=$1 and status='pending' returning id,status,user_id",[q.params.id,q.params.action==='accept'?'accepted':'declined']);if(!r.rowCount)return s.status(404).json({error:'Pending appeal not found'});if(q.params.action==='accept')await db.query("update users set moderation_status='active' where id=$1 and not is_admin",[r.rows[0].user_id]);await audit(q.uid,'appeal_'+q.params.action,'appeal #'+q.params.id);s.json({id:r.rows[0].id,status:r.rows[0].status})}));

 app.post('/api/report',auth,wrap(async(q,s)=>{const body=String(q.body.body||'').trim().slice(0,2000);if(body.length<5)return s.status(400).json({error:'Describe the problem in a few words'});
  await db.query('insert into reports(user_id,body) values($1,$2)',[q.uid,body]);s.status(201).json({ok:true})}));
};
