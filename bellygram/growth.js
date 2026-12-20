const QR=require('qrcode'),multer=require('multer'),crypto=require('crypto'),bcrypt=require('bcryptjs');
module.exports=(app,db,auth,wrap,{UPLOAD_DIR,fs,path})=>{
 const ADMIN=(process.env.ADMIN_USERNAME||'raghavgaur').toLowerCase(),types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4','video/webm':'.webm'};
 const up=multer({storage:multer.diskStorage({destination:UPLOAD_DIR,filename:(r,f,cb)=>cb(null,crypto.randomUUID()+types[f.mimetype])}),limits:{fileSize:50e6},fileFilter:(r,f,cb)=>cb(null,!!types[f.mimetype])});
 const rm=m=>m&&fs.unlink(path.join(UPLOAD_DIR,path.basename(m)),()=>{});
 const isAdmin=async uid=>{const r=(await db.query('select is_admin,username from users where id=$1',[uid])).rows[0];if(!r)return false;if(r.is_admin)return true;
  if(r.username==ADMIN&&!(await db.query('select 1 from users where is_admin')).rowCount){await db.query('update users set is_admin=true where id=$1',[uid]);return true}return false};
 const adm=async(q,s,n)=>{try{if(await isAdmin(q.uid))return n();s.status(403).json({error:'Admins only'})}catch(e){n(e)}};
 const byName=async n=>(await db.query('select id,username,is_admin from users where username=$1',[String(n)])).rows[0];
 const NAME=/^[a-z0-9_]{3,20}$/;
 const blockedSQL=col=>`not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$1 and b.target=${col}) or (b.user_id=${col} and b.target=$1)))`;
 async function wipe(id){const c=await db.connect();let media=[];try{await c.query('begin');
  media=[...(await c.query('select avatar media from users where id=$1',[id])).rows,...(await c.query('select media,thumb from posts where user_id=$1',[id])).rows,...(await c.query('select media from stories where user_id=$1',[id])).rows,...(await c.query("select ref media,thumb from reels where owner=$1 and platform='bellygram'",[id])).rows].flatMap(x=>[x.media,x.thumb]);
  for(const sql of ['delete from likes where user_id=$1 or post_id in (select id from posts where user_id=$1)','delete from comments where user_id=$1 or post_id in (select id from posts where user_id=$1)',"delete from saved where kind='post' and item_id in (select id from posts where user_id=$1)",'delete from saved where user_id=$1','delete from posts where user_id=$1',"delete from reels where owner=$1",'delete from reel_comments where user_id=$1','delete from messages where sender=$1 or recipient=$1','delete from reel_likes where user_id=$1','delete from follows where user_id=$1','delete from interests where user_id=$1','delete from user_follows where follower=$1 or followee=$1','delete from notifications where user_id=$1 or actor=$1','delete from user_lists where user_id=$1 or target=$1','delete from reports where user_id=$1','delete from notes where user_id=$1','delete from stories where user_id=$1','delete from users where id=$1'])await c.query(sql,[id]);
  await c.query('commit')}catch(e){await c.query('rollback');throw e}finally{c.release()}media.forEach(rm)}
 // ---- username / profile / about
 const rename=async(id,n,res,allowAdminName)=>{if(!NAME.test(n))return res.status(400).json({error:'Username: 3-20 of a-z 0-9 _'});
  if(n==ADMIN&&!allowAdminName)return res.status(409).json({error:'That username is taken'});
  const cur=(await db.query('select username from users where id=$1',[id])).rows[0].username;if(n==cur)return res.status(400).json({error:'That is already your username'});
  try{await db.query('update users set username=$1,username_changes=username_changes+1 where id=$2',[n,id]);await db.query('update reels set creator=$1 where owner=$2',[n,id])}catch(e){if(e.code=='23505')return res.status(409).json({error:'That username is taken'});throw e}res.json({username:n})};
 app.post('/api/me/username',auth,wrap(async(q,s)=>rename(q.uid,String(q.body.username||'').trim().toLowerCase(),s,await isAdmin(q.uid))));
 app.post('/api/me/profile',auth,wrap(async(q,s)=>{const{country,tags,color}=q.body;
  if(country!==undefined){if(!/^[A-Z]{2}$/.test(String(country)))return s.status(400).json({error:'Choose a country'});await db.query('update users set country=$1 where id=$2',[country,q.uid])}
  if(tags!==undefined){const t=[...new Set(String(tags).toLowerCase().match(/[a-z0-9_]{1,20}/g)||[])].slice(0,5);await db.query('update users set tags=$1 where id=$2',[t,q.uid])}
  if(color!==undefined){if(color&&!/^#[0-9a-fA-F]{6}$/.test(color))return s.status(400).json({error:'Invalid colour'});await db.query('update users set color=$1 where id=$2',[color||null,q.uid])}s.json({})}));
 app.get('/api/extra/:name',auth,wrap(async(q,s)=>{const u=(await db.query(`select id,username,created,country,username_changes,tags,color,avatar,is_admin,verified_manual,(select count(*) from user_follows f where f.followee=u.id and f.approved)::int fc from users u where username=$1 and not deactivated`,[q.params.name])).rows[0];
  if(!u)return s.status(404).json({error:'User not found'});
  const mutual=(await db.query(`select u2.username from user_follows a join user_follows b on b.followee=a.follower and b.follower=$1 and b.approved join users u2 on u2.id=a.follower where a.followee=$2 and a.approved and a.follower<>$1 order by u2.username limit 3`,[q.uid,u.id])).rows.map(x=>x.username);
  const close=(await db.query("select 1 from user_lists where kind='close' and user_id=$1 and target=$2",[q.uid,u.id])).rowCount>0;
  s.json({username:u.username,created:u.created,country:u.country,username_changes:u.username_changes,tags:u.tags,color:u.color,verified:u.verified_manual||u.fc>=200||u.is_admin,manualVerified:u.verified_manual,avatar:u.avatar,mutual,close,viewerAdmin:await isAdmin(q.uid)})}));

 // Profile photos
 const avatarUp=multer({storage:multer.diskStorage({destination:UPLOAD_DIR,filename:(r,f,cb)=>cb(null,'avatar-'+crypto.randomUUID()+types[f.mimetype])}),limits:{fileSize:8e6},fileFilter:(r,f,cb)=>cb(null,['image/jpeg','image/png','image/webp'].includes(f.mimetype))});
 app.post('/api/me/avatar',auth,avatarUp.single('avatar'),wrap(async(q,s)=>{if(!q.file)return s.status(400).json({error:'Choose a JPG, PNG or WebP image'});const old=(await db.query('select avatar from users where id=$1',[q.uid])).rows[0]?.avatar;const url='/uploads/'+q.file.filename;await db.query('update users set avatar=$1 where id=$2',[url,q.uid]);if(old)rm(old);s.json({avatar:url})}));
 app.delete('/api/me/avatar',auth,wrap(async(q,s)=>{const r=await db.query('update users set avatar=null where id=$1 returning avatar',[q.uid]);if(r.rows[0]?.avatar)rm(r.rows[0].avatar);s.json({})}));
 app.get('/api/people/:name/:kind',auth,wrap(async(q,s)=>{if(!['followers','following'].includes(q.params.kind))return s.status(404).json({error:'Unknown list'});const u=await byName(q.params.name);if(!u)return s.status(404).json({error:'User not found'});
  if((await db.query("select 1 from user_lists where kind='blocked' and ((user_id=$1 and target=$2) or (user_id=$2 and target=$1))",[q.uid,u.id])).rowCount)return s.status(404).json({error:'User not found'});const priv=(await db.query('select private from users where id=$1',[u.id])).rows[0]?.private;if(priv&&u.id!==q.uid&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,u.id])).rowCount)return s.status(403).json({error:'Follow this private account to see its list'});
  const col=q.params.kind==='followers'?'followee':'follower',where=q.params.kind==='followers'?'follower':'followee';
  const rows=await db.query(`select u.username,u.avatar from user_follows f join users u on u.id=f.${col} where f.${where}=$1 and f.approved and not u.deactivated order by u.username`,[u.id]);s.json(rows.rows)}));
 app.post('/api/admin/users/:name/verify',auth,adm,wrap(async(q,s)=>{const u=await byName(q.params.name);if(!u)return s.status(404).json({error:'User not found'});if(typeof q.body.verified!=='boolean')return s.status(400).json({error:'Choose verified true or false'});await db.query('update users set verified_manual=$1 where id=$2',[q.body.verified,u.id]);s.json({verified:q.body.verified})}));
 app.get('/api/qr',wrap(async(q,s)=>{s.type('svg').send(await QR.toString(String(q.query.t||'').slice(0,300),{type:'svg',margin:2}))}));
 // ---- deactivate / delete own account
 app.post('/api/me/deactivate',auth,wrap(async(q,s)=>{await db.query('update users set deactivated=true where id=$1',[q.uid]);s.json({})}));
 app.post('/api/me/delete',auth,wrap(async(q,s)=>{const u=(await db.query('select username,is_admin,hash from users where id=$1',[q.uid])).rows[0];if(u.is_admin)return s.status(400).json({error:'The admin account cannot be deleted here'});if(!q.body.password||!(await bcrypt.compare(String(q.body.password),u.hash)))return s.status(401).json({error:'Account password is incorrect'});await wipe(q.uid);s.json({})}));
 // ---- unified upload: post | reel | story
 app.post('/api/upload',auth,up.fields([{name:'media',maxCount:1},{name:'thumb',maxCount:1}]),wrap(async(q,s)=>{const m=q.files?.media?.[0],t=q.files?.thumb?.[0],b=q.body,kind=b.kind,cap=String(b.body||'').slice(0,2000),close=b.close==='1';
  const cleanup=()=>{rm(m&&m.filename);rm(t&&t.filename)};if(!m){cleanup();return s.status(400).json({error:'Choose a photo or video'})}
  const url='/uploads/'+m.filename,th=t?'/uploads/'+t.filename:null,vid=m.mimetype.startsWith('video');
  if(kind=='reel'&&!vid){cleanup();return s.status(400).json({error:'Reels must be videos'})}
  const cats=['comedy','gaming','music','food','sports','tech'];
  if(kind=='post')await db.query('insert into posts(user_id,body,media,thumb,close_only,song) values($1,$2,$3,$4,$5,$6)',[q.uid,cap,url,th,close,String(b.song||'').slice(0,500)||null]);
  else if(kind=='reel'){const me=(await db.query('select username from users where id=$1',[q.uid])).rows[0].username;await db.query("insert into reels(platform,ref,creator,title,category,tags,thumb,owner) values('bellygram',$1,$2,$3,$4,$5,$6,$7)",[url,me,cap.slice(0,150),cats.includes(b.category)?b.category:'comedy',[...new Set(cap.toLowerCase().match(/#(\w{1,30})/g)||[])].map(x=>x.slice(1)).slice(0,5),th,q.uid])}
  else if(kind=='story'){await db.query('insert into stories(user_id,media,close_only,song) values($1,$2,$3,$4)',[q.uid,url,b.audience=='close',String(b.song||'').slice(0,500)||null]);if(b.alsoReel==='1'&&vid){const me=(await db.query('select username from users where id=$1',[q.uid])).rows[0].username,n2=require('crypto').randomUUID()+path.extname(m.filename);await fs.promises.copyFile(path.join(UPLOAD_DIR,m.filename),path.join(UPLOAD_DIR,n2));await db.query("insert into reels(platform,ref,creator,title,category,tags,thumb,owner) values('bellygram',$1,$2,$3,'comedy',$4,$5,$6)",['/uploads/'+n2,me,cap.slice(0,150),[...new Set(cap.toLowerCase().match(/#(\w{1,30})/g)||[])].map(x=>x.slice(1)).slice(0,5),th,q.uid])}}
  else{cleanup();return s.status(400).json({error:'Unknown type'})}
  if(kind!='story'&&b.alsoStory==='1'){const ext=path.extname(m.filename),n2=crypto.randomUUID()+ext;await fs.promises.copyFile(path.join(UPLOAD_DIR,m.filename),path.join(UPLOAD_DIR,n2));await db.query('insert into stories(user_id,media,close_only) values($1,$2,$3)',[q.uid,'/uploads/'+n2,close])}
  s.status(201).json({})}));
 app.delete('/api/reels/:id',auth,wrap(async(q,s)=>{const a=await isAdmin(q.uid),r=await db.query("delete from reels where id=$1 and platform='bellygram' and (owner=$2 or $3::boolean) returning ref,thumb",[parseInt(q.params.id)||0,q.uid,a]);r.rows.forEach(x=>{rm(x.ref);rm(x.thumb)});r.rowCount?s.json({}):s.status(404).json({error:'Not found'})}));
 app.get('/api/my/reels',auth,wrap(async(q,s)=>s.json((await db.query("select id,ref,thumb,title from reels where owner=$1 order by id desc limit 60",[q.uid])).rows)));
 // ---- reel comments (Bellygram comments for every reel, whatever platform)
 app.get('/api/reels/:id/comments',auth,wrap(async(q,s)=>s.json((await db.query(`select c.id,u.username,c.body,c.created,(c.user_id=$1) mine from reel_comments c join users u on u.id=c.user_id where c.reel_id=$2 and not u.deactivated and ${blockedSQL('c.user_id')} order by c.id limit 200`,[q.uid,parseInt(q.params.id)||0])).rows)));
 app.post('/api/reels/:id/comments',auth,wrap(async(q,s)=>{const b=String(q.body.body||'').trim().slice(0,500);if(!b)return s.status(400).json({error:'Write a comment first'});
  const r=await db.query('insert into reel_comments(reel_id,user_id,body) select id,$2,$3 from reels where id=$1',[parseInt(q.params.id)||0,q.uid,b]);r.rowCount?s.status(201).json({}):s.status(404).json({error:'Reel not found'})}));
 app.delete('/api/reel-comments/:id',auth,wrap(async(q,s)=>{await db.query('delete from reel_comments where id=$1 and user_id=$2',[parseInt(q.params.id)||0,q.uid]);s.json({})}));
 app.post('/api/reels/:id/story',auth,wrap(async(q,s)=>{const r=(await db.query('select platform,ref from reels where id=$1',[parseInt(q.params.id)||0])).rows[0];if(!r)return s.status(404).json({error:'Reel not found'});
  let media=`embed:${r.platform}:${r.ref}`;
  if(r.platform=='bellygram'){const n=require('crypto').randomUUID()+path.extname(r.ref);await fs.promises.copyFile(path.join(UPLOAD_DIR,path.basename(r.ref)),path.join(UPLOAD_DIR,n));media='/uploads/'+n}
  await db.query('insert into stories(user_id,media,close_only) values($1,$2,false)',[q.uid,media]);s.status(201).json({})}));
 // ---- stories (24h)
 app.get('/api/stories',auth,wrap(async(q,s)=>s.json((await db.query(`select s.id,s.media,s.close_only,s.song,s.created,u.username,u.avatar from stories s join users u on u.id=s.user_id where s.created>now()-interval '24 hours' and not u.deactivated
  and (s.user_id=$1 or (${blockedSQL('s.user_id')} and (not u.private or exists(select 1 from user_follows f where f.follower=$1 and f.followee=s.user_id and f.approved))
  and (not s.close_only or exists(select 1 from user_lists c where c.kind='close' and c.user_id=s.user_id and c.target=$1)))) order by (s.user_id=$1) desc,u.username,s.created`,[q.uid])).rows)));
 app.delete('/api/stories/:id',auth,wrap(async(q,s)=>{const r=await db.query('delete from stories where id=$1 and (user_id=$2 or $3::boolean) returning media',[parseInt(q.params.id)||0,q.uid,await isAdmin(q.uid)]);r.rows.forEach(x=>rm(x.media));s.json({})}));
 const sweep=async()=>{try{(await db.query("delete from stories where created<now()-interval '24 hours' returning media")).rows.forEach(x=>rm(x.media));await db.query("delete from notes where created<now()-interval '24 hours'")}catch(e){console.error('sweep',e.message)}};
 setTimeout(sweep,3000);setInterval(sweep,600000).unref();
 // ---- notes (24h, shown to people you follow and mutuals)
 app.post('/api/notes',auth,wrap(async(q,s)=>{const b=String(q.body.body||'').trim().slice(0,60);if(!b)return s.status(400).json({error:'Write a note first'});const bg=/^#[0-9a-fA-F]{6}$/.test(q.body.bg||'')?q.body.bg:'#4a5df9';
  await db.query('insert into notes(user_id,body,bg,song,created) values($1,$2,$3,$4,now()) on conflict(user_id) do update set body=$2,bg=$3,song=$4,created=now()',[q.uid,b,bg,String(q.body.song||'').slice(0,500)||null]);s.json({})}));
 app.delete('/api/notes',auth,wrap(async(q,s)=>{await db.query('delete from notes where user_id=$1',[q.uid]);s.json({})}));
 app.get('/api/notes',auth,wrap(async(q,s)=>s.json((await db.query(`select u.username,u.avatar,n.body,n.bg,n.song from notes n join users u on u.id=n.user_id where n.created>now()-interval '24 hours' and not u.deactivated and (n.user_id=$1 or (exists(select 1 from user_follows f where f.follower=$1 and f.followee=n.user_id and f.approved) and ${blockedSQL('n.user_id')})) order by (n.user_id=$1) desc,n.created desc`,[q.uid])).rows)));
 // ---- admin
 app.get('/api/admin/users/:name',auth,adm,wrap(async(q,s)=>{const t=await byName(q.params.name);if(!t)return s.status(404).json({error:'User not found'});
  s.json({posts:(await db.query('select id,media,body from posts where user_id=$1 order by id desc limit 50',[t.id])).rows,reels:(await db.query('select id,ref media,title body from reels where owner=$1 order by id desc limit 50',[t.id])).rows,stories:(await db.query("select id,media,close_only from stories where user_id=$1 and created>now()-interval '24 hours' order by id",[t.id])).rows})}));
 app.post('/api/admin/users/:name/username',auth,adm,wrap(async(q,s)=>{const t=await byName(q.params.name);if(!t)return s.status(404).json({error:'User not found'});await rename(t.id,String(q.body.username||'').trim().toLowerCase(),s,t.is_admin)}));
 app.post('/api/admin/users/:name/deactivate',auth,adm,wrap(async(q,s)=>{const t=await byName(q.params.name);if(!t||t.is_admin)return s.status(400).json({error:'Cannot deactivate this account'});await db.query('update users set deactivated=true where id=$1',[t.id]);s.json({})}));
 app.delete('/api/admin/posts/:id',auth,adm,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,r=await db.query('select media,thumb from posts where id=$1',[id]);await db.query('delete from likes where post_id=$1',[id]);await db.query("delete from saved where kind='post' and item_id=$1",[id]);await db.query('delete from posts where id=$1',[id]);r.rows.forEach(x=>{rm(x.media);rm(x.thumb)});s.json({})}));
 app.delete('/api/admin/users/:name',auth,adm,wrap(async(q,s)=>{const t=await byName(q.params.name);if(!t)return s.status(404).json({error:'User not found'});if(t.is_admin)return s.status(400).json({error:'The admin account cannot be deleted'});await wipe(t.id);s.json({})}));
};
