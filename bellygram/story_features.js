const multer=require('multer'),crypto=require('crypto'),path=require('path');
module.exports=(app,db,auth,wrap,{UPLOAD_DIR,fs})=>{
 const types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4','video/webm':'.webm'};
 const up=multer({storage:multer.diskStorage({destination:UPLOAD_DIR,filename:(q,f,cb)=>cb(null,crypto.randomUUID()+types[f.mimetype])}),limits:{fileSize:50e6},fileFilter:(q,f,cb)=>cb(null,!!types[f.mimetype])});
 const clean=x=>{if(x&&String(x).startsWith('/uploads/'))fs.unlink(path.join(UPLOAD_DIR,path.basename(x)),()=>{})};
 const safeBg=x=>/^#[0-9a-fA-F]{6}$/.test(String(x||''))?String(x):'#18243a';
 const getStory=(id,uid)=>db.query('select * from stories where id=$1 and user_id=$2',[id,uid]);
 app.post('/api/story-features/stories',auth,up.fields([{name:'media',maxCount:1},{name:'thumb',maxCount:1}]),wrap(async(q,s)=>{
  const m=q.files?.media?.[0],t=q.files?.thumb?.[0],b=q.body||{},body=String(b.body||'').slice(0,700),background=safeBg(b.background);
  const kind=['poll','question','none'].includes(b.stickerKind)?b.stickerKind:'none';let payload={};
  if(kind==='poll'){let opts=[];try{opts=JSON.parse(b.options||'[]')}catch{}opts=[...new Set(opts.map(x=>String(x).trim().slice(0,48)).filter(Boolean))].slice(0,4);if(opts.length<2||!body)return s.status(400).json({error:'Add a story question and at least two poll options'});payload={options:opts}}
  if(kind==='question'&&!body)return s.status(400).json({error:'Write a question for your viewers'});
  if(!m&&!body)return s.status(400).json({error:'Choose a photo/video or write a text story'});
  const media=m?'/uploads/'+m.filename:null,thumb=t?'/uploads/'+t.filename:null,song=String(b.song||'').slice(0,500)||null;
  const r=await db.query('insert into stories(user_id,media,thumb,close_only,song,body,background,sticker_kind,sticker_payload) values($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb) returning id',[q.uid,media,thumb,b.audience==='close',song,body,background,kind==='none'?null:kind,JSON.stringify(payload)]);s.status(201).json({id:r.rows[0].id});
 }));
 app.get('/api/story-features/drafts',auth,wrap(async(q,s)=>s.json((await db.query('select id,media,thumb,body,background,song,sticker_kind,sticker_payload,close_only,created from story_drafts where user_id=$1 order by created desc limit 50',[q.uid])).rows)));
 app.post('/api/story-features/drafts',auth,up.fields([{name:'media',maxCount:1},{name:'thumb',maxCount:1}]),wrap(async(q,s)=>{
  const m=q.files?.media?.[0],t=q.files?.thumb?.[0],b=q.body||{},body=String(b.body||'').slice(0,700);if(!m&&!body)return s.status(400).json({error:'Choose media or add text before saving a draft'});
  let payload={};try{payload=JSON.parse(b.stickerPayload||'{}')}catch{}
  const r=await db.query('insert into story_drafts(user_id,media,thumb,body,background,song,sticker_kind,sticker_payload,close_only) values($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9) returning id',[q.uid,m?'/uploads/'+m.filename:null,t?'/uploads/'+t.filename:null,body,safeBg(b.background),String(b.song||'').slice(0,500),['poll','question'].includes(b.stickerKind)?b.stickerKind:null,JSON.stringify(payload),b.audience==='close']);s.status(201).json({id:r.rows[0].id});
 }));
 app.post('/api/story-features/drafts/:id/publish',auth,wrap(async(q,s)=>{const d=(await db.query('select * from story_drafts where id=$1 and user_id=$2',[Number(q.params.id),q.uid])).rows[0];if(!d)return s.status(404).json({error:'Draft not found'});
  const r=await db.query('insert into stories(user_id,media,thumb,body,background,song,sticker_kind,sticker_payload,close_only) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id',[q.uid,d.media,d.thumb,d.body,d.background,d.song,d.sticker_kind,d.sticker_payload,d.close_only]);await db.query('delete from story_drafts where id=$1',[d.id]);s.status(201).json({id:r.rows[0].id});
 }));
 app.delete('/api/story-features/drafts/:id',auth,wrap(async(q,s)=>{const r=await db.query('delete from story_drafts where id=$1 and user_id=$2 returning media,thumb',[Number(q.params.id),q.uid]);r.rows.forEach(x=>{clean(x.media);clean(x.thumb)});s.json({ok:true})}));
 app.post('/api/story-features/:id/view',auth,wrap(async(q,s)=>{const id=Number(q.params.id);const r=await db.query("insert into story_views(story_id,user_id) select id,$2 from stories where id=$1 and user_id<>$2 and created>now()-interval '24 hours' on conflict do nothing",[id,q.uid]);s.json({ok:true,recorded:!!r.rowCount})}));
 app.post('/api/story-features/:id/respond',auth,wrap(async(q,s)=>{const id=Number(q.params.id),kind=String(q.body.kind||''),answer=String(q.body.answer||'').trim().slice(0,500);if(!['poll','question'].includes(kind)||!answer)return s.status(400).json({error:'Enter a response'});
  const st=(await db.query("select sticker_kind,sticker_payload,user_id,close_only from stories where id=$1 and created>now()-interval '24 hours'",[id])).rows[0];if(!st||st.user_id===q.uid||st.sticker_kind!==kind)return s.status(404).json({error:'This story sticker is unavailable'});
  const owner=(await db.query('select private from users where id=$1',[st.user_id])).rows[0];if(owner?.private&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,st.user_id])).rowCount)return s.status(403).json({error:'Follow this private account to reply'});if(st.close_only&&!(await db.query("select 1 from user_lists where kind='close' and user_id=$1 and target=$2",[st.user_id,q.uid])).rowCount)return s.status(403).json({error:'This story is for close friends only'});
  if(kind==='poll'&&!(st.sticker_payload?.options||[]).includes(answer))return s.status(400).json({error:'Choose one of the poll options'});if(kind==='poll')await db.query("delete from story_responses where story_id=$1 and user_id=$2 and kind='poll'",[id,q.uid]);await db.query('insert into story_responses(story_id,user_id,kind,choice) values($1,$2,$3,$4)',[id,q.uid,kind,answer]);s.status(201).json({ok:true});
 }));
 app.get('/api/story-features/:id/insights',auth,wrap(async(q,s)=>{const id=Number(q.params.id),st=(await getStory(id,q.uid)).rows[0];if(!st)return s.status(404).json({error:'Story not found'});
  const views=(await db.query('select u.username,u.avatar,v.created from story_views v join users u on u.id=v.user_id where v.story_id=$1 order by v.created desc',[id])).rows;
  const responses=(await db.query('select r.kind,r.choice,r.created,u.username from story_responses r join users u on u.id=r.user_id where r.story_id=$1 order by r.created desc',[id])).rows;s.json({views,responses,viewCount:views.length,responseCount:responses.length});
 }));
 app.get('/api/story-features/highlights/:username',auth,wrap(async(q,s)=>{const u=(await db.query('select id,private from users where username=$1 and not deactivated',[String(q.params.username).toLowerCase()])).rows[0];if(!u)return s.status(404).json({error:'Profile not found'});
  if(u.private&&u.id!==q.uid&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,u.id])).rowCount)return s.status(403).json({error:'Follow this private account to see highlights'});
  const rows=await db.query("select h.id,h.title,h.cover,h.created,coalesce(json_agg(json_build_object('id',i.id,'media',i.media,'thumb',i.thumb,'body',i.body,'background',i.background,'song',i.song,'created',i.created) order by i.created) filter(where i.id is not null),'[]') items from story_highlights h left join story_highlight_items i on i.highlight_id=h.id where h.user_id=$1 group by h.id order by h.created desc",[u.id]);s.json(rows.rows);
 }));
 app.post('/api/story-features/highlights',auth,up.single('cover'),wrap(async(q,s)=>{const title=String(q.body.title||'').trim().slice(0,32),storyId=Number(q.body.storyId);if(!title||!storyId)return s.status(400).json({error:'Choose a title and story'});
  const st=(await getStory(storyId,q.uid)).rows[0];if(!st)return s.status(404).json({error:'Choose one of your stories'});const cover=q.file?'/uploads/'+q.file.filename:(st.thumb||st.media);const h=(await db.query('insert into story_highlights(user_id,title,cover) values($1,$2,$3) returning id',[q.uid,title,cover])).rows[0];
  await db.query('insert into story_highlight_items(highlight_id,story_id,media,thumb,body,background,song) values($1,$2,$3,$4,$5,$6,$7)',[h.id,st.id,st.media,st.thumb,st.body,st.background,st.song]);s.status(201).json({id:h.id});
 }));
 app.post('/api/story-features/highlights/:id/items',auth,wrap(async(q,s)=>{const hid=Number(q.params.id),sid=Number(q.body.storyId),h=(await db.query('select id from story_highlights where id=$1 and user_id=$2',[hid,q.uid])).rows[0],st=(await getStory(sid,q.uid)).rows[0];if(!h||!st)return s.status(404).json({error:'Highlight or story not found'});
  await db.query('insert into story_highlight_items(highlight_id,story_id,media,thumb,body,background,song) values($1,$2,$3,$4,$5,$6,$7)',[hid,st.id,st.media,st.thumb,st.body,st.background,st.song]);s.json({ok:true});
 }));
 app.delete('/api/story-features/highlights/:id',auth,wrap(async(q,s)=>{await db.query('delete from story_highlights where id=$1 and user_id=$2',[Number(q.params.id),q.uid]);s.json({ok:true})}));
};