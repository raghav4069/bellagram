const CATS=['comedy','gaming','music','food','sports','tech'];
module.exports=(app,db,auth,wrap,sockets)=>{
 const{YOUTUBE_API_KEY:key,YT_API_BASE:base='https://www.googleapis.com/youtube/v3',SPOTIFY_CLIENT_ID:spId,SPOTIFY_CLIENT_SECRET:spSecret}=process.env;
 let spToken='',spExpires=0;
 let reelViewsSchema;const ensureReelViewsSchema=()=>reelViewsSchema||(reelViewsSchema=db.query(`create table if not exists reel_views(reel_id int not null references reels on delete cascade,user_id int not null references users on delete cascade,viewed_at timestamptz not null default now(),primary key(reel_id,user_id));create index if not exists reel_views_owner_idx on reel_views(reel_id,viewed_at desc)`).catch(e=>{reelViewsSchema=null;throw e}));
 async function spotifyAccess(){if(spToken&&Date.now()<spExpires-60000)return spToken;if(!spId||!spSecret)throw new Error('Spotify search is not configured. Add Spotify Client ID and Client Secret to the server environment.');const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(spId+':'+spSecret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});if(!r.ok)throw new Error('Spotify authorization failed ('+r.status+')');const d=await r.json();spToken=d.access_token;spExpires=Date.now()+(d.expires_in||3600)*1000;return spToken;}
 let ytCooldownUntil=0;
 const yt=async(path,p)=>{
  if(Date.now()<ytCooldownUntil)throw new Error('YouTube search is temporarily rate-limited. Web search and other results can still be used.');
  const r=await fetch(`${base}/${path}?${new URLSearchParams({...p,key})}`);
  if(r.status===429){ytCooldownUntil=Date.now()+60000;throw new Error('YouTube search is temporarily rate-limited. Please try again in about a minute.')}
  if(!r.ok)throw new Error('YouTube search unavailable ('+r.status+')');
  return r.json()
 };
 const seconds=d=>{const m=/^PT(?:(\d+)M)?(?:(\d+)S)?$/.exec(d);return m?(+m[1]||0)*60+(+m[2]||0):1e9};
 const ytSearchCache=new Map();
 async function sync(){
  await db.query(`insert into reels(platform,ref,creator,title,category,owner) select 'bellygram',p.media,u.username,left(p.body,150),'general',p.user_id from posts p join users u on u.id=p.user_id where not u.private and not u.deactivated and not p.close_only and p.media ~* '(mp4|webm)$' on conflict(platform,ref) do update set owner=excluded.owner where reels.owner is null`);
  // YouTube data may not be kept stale: drop anything not re-fetched in 29 days
  await db.query("delete from reels where platform='youtube' and fetched<now()-interval '29 days'");
  if(!key||process.env.ENABLE_YOUTUBE_REEL_SYNC!=='true')return;
  for(const c of CATS){try{
   const found=await yt('search',{part:'id',q:c+' #shorts',type:'video',videoDuration:'short',videoEmbeddable:'true',safeSearch:'strict',maxResults:50});
   const ids=found.items.map(i=>i.id.videoId).join(',');if(!ids)continue;
   for(const v of (await yt('videos',{part:'snippet,contentDetails,status',id:ids})).items){
    if(!v.status.embeddable||seconds(v.contentDetails.duration)>180)continue;
    await db.query(`insert into reels(platform,ref,creator,title,category,tags,thumb) values('youtube',$1,$2,$3,$4,$5,$6) on conflict(platform,ref) do update set title=$3,creator=$2,tags=$5,thumb=$6,fetched=now()`,
     [v.id,v.snippet.channelTitle,v.snippet.title,c,(v.snippet.tags||[]).slice(0,10).map(t=>t.toLowerCase()),v.snippet.thumbnails?.high?.url||v.snippet.thumbnails?.medium?.url||('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg')]);}
  }catch(e){console.error('sync',c,e.message)}}
 }
 if(process.env.ENABLE_YOUTUBE_REEL_SYNC==='true'){setTimeout(()=>sync().catch(console.error),1000);setInterval(()=>sync().catch(console.error),6*60*60e3).unref()}else{setTimeout(()=>sync().catch(console.error),1000)} // YouTube sync is opt-in to avoid quota/rate-limit bursts
 app.get('/api/discover/search',auth,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,120);
  if(!term)return s.json({web:[],videos:[],otherVideos:[],errors:[]});
  const googleKey=process.env.GOOGLE_SEARCH_API_KEY,googleCx=process.env.GOOGLE_SEARCH_ENGINE_ID,source=String(q.query.source||'both');
  const wantGoogle=source!=='youtube',wantYoutube=source!=='google';
  const errors=[],web=[],videos=[],otherVideos=[];
  const tasks=[];
  if(wantGoogle&&googleKey&&googleCx)tasks.push((async()=>{
   const url='https://www.googleapis.com/customsearch/v1?'+new URLSearchParams({key:googleKey,cx:googleCx,q:term,num:'10',safe:'active'});
   const r=await fetch(url);if(!r.ok)throw new Error('Google search unavailable ('+r.status+')');
   const data=await r.json();
   for(const x of data.items||[]){
    const item={title:String(x.title||'Website result'),snippet:String(x.snippet||''),url:x.link||'',displayLink:x.displayLink||'',type:'website'};
    if(!item.url)continue;
    const host=(()=>{try{return new URL(item.url).hostname.toLowerCase()}catch{return''}})();
    const videoHost=/youtube\\.com|youtu\\.be|vimeo\\.com|dailymotion\\.com|twitch\\.tv|facebook\\.com|instagram\\.com/.test(host);
    if(videoHost||x.pagemap?.videoobject?.length){item.type='video';otherVideos.push(item)}else web.push(item);
   }
  })().catch(e=>errors.push(e.message)));
  else if(wantGoogle)errors.push('Google web search is not configured. Add GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_ENGINE_ID to the server environment.');
  if(wantYoutube&&key)tasks.push((async()=>{
   const found=await yt('search',{part:'snippet',q:term,type:'video',safeSearch:'strict',maxResults:12,order:'relevance'});
   const ids=(found.items||[]).map(x=>x.id?.videoId).filter(Boolean);
   const details=ids.length?await yt('videos',{part:'contentDetails',id:ids.join(',')}):{items:[]};
   const durationById=new Map((details.items||[]).map(v=>[v.id,seconds(v.contentDetails?.duration)]));
   for(const x of found.items||[]){const id=x.id?.videoId;if(!id)continue;const duration=durationById.get(id)||0;videos.push({title:x.snippet?.title||'YouTube video',snippet:x.snippet?.description||'',creator:x.snippet?.channelTitle||'YouTube',url:'https://www.youtube.com/watch?v='+id,thumb:x.snippet?.thumbnails?.high?.url||x.snippet?.thumbnails?.medium?.url||x.snippet?.thumbnails?.default?.url||('https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'),isShort:duration>0&&duration<=180})}
  })().catch(e=>errors.push(e.message)));
  else if(wantYoutube)errors.push('YouTube video search is not configured. Add YOUTUBE_API_KEY to the server environment.');
  await Promise.all(tasks);
  s.json({web,videos,otherVideos,errors});
 }));
 app.get('/api/spotify/search',auth,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,100);if(!term)return s.json({items:[]});
  if(!spId||!spSecret)return s.status(503).json({error:'Spotify search is not configured yet. Add Spotify Client ID and Client Secret to the server environment.'});
  const access=await spotifyAccess(),r=await fetch('https://api.spotify.com/v1/search?'+new URLSearchParams({q:term,type:'track,album,playlist',limit:'12'}),{headers:{Authorization:'Bearer '+access}});
  if(!r.ok)throw new Error('Spotify search failed ('+r.status+')');const d=await r.json(),items=[];
  for(const x of d.tracks?.items||[])items.push({type:'track',title:x.name,subtitle:(x.artists||[]).map(a=>a.name).join(', '),url:x.external_urls?.spotify,image:x.album?.images?.[2]?.url||x.album?.images?.[0]?.url});
  for(const x of d.albums?.items||[])items.push({type:'album',title:x.name,subtitle:(x.artists||[]).map(a=>a.name).join(', ')+' · Album',url:x.external_urls?.spotify,image:x.images?.[2]?.url||x.images?.[0]?.url});
  for(const x of d.playlists?.items||[])if(x)items.push({type:'playlist',title:x.name,subtitle:(x.owner?.display_name||'Spotify')+' · Playlist',url:x.external_urls?.spotify,image:x.images?.[0]?.url});
  s.json({items:items.filter(x=>x.url).slice(0,18)});
 }));
 app.post('/api/reels',auth,wrap(async(q,s)=>{
  const{url,creator='',category='music',title='',description='',tags='',platform='instagram'}=q.body;
  if(platform==='spotify'){
   let u;try{u=new URL(String(url||''))}catch{return s.status(400).json({error:'Paste a valid Spotify link'})}
   const m=u.hostname==='open.spotify.com'&&u.pathname.match(/^\/(track|album|playlist|artist|show|episode)\/([A-Za-z0-9]+)\/?$/);
   if(!m)return s.status(400).json({error:'Use a Spotify track, album, playlist, artist, show or episode link'});
   const clean=`https://open.spotify.com/${m[1]}/${m[2]}`;
   const r=await db.query(`insert into reels(platform,ref,creator,title,description,category,tags,owner) values('spotify',$1,$2,$3,$4,'music',$5,$6) on conflict(platform,ref) do update set title=excluded.title,description=excluded.description,tags=excluded.tags returning id`,[clean,'Spotify',String(title||'Spotify').slice(0,150),String(description||'').slice(0,1000),String(tags).toLowerCase().match(/[a-z0-9_]+/g)?.slice(0,10)||[],q.uid]);
   sockets.forEach(set=>set.forEach(w=>w.send('reel')));return s.status(201).json({ok:true,id:r.rows[0].id});
  }
  const m=/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|reels)\/([\w-]{5,40})\/?(?:\?.*)?$/.exec(String(url||''));
  if(!m|| (creator&&!/^[\w.]{1,30}$/.test(creator)) || !CATS.includes(category))return s.status(400).json({error:'Need a public Instagram Reel link and a valid category'});
  const r=await db.query(`insert into reels(platform,ref,creator,title,description,category,tags,owner) values('instagram',$1,$2,$3,$4,$5,$6,$7) on conflict do nothing`,[m[1],creator||'instagram',String(title).slice(0,150),String(description||'').slice(0,1000),category,String(tags).toLowerCase().match(/[a-z0-9_]+/g)?.slice(0,10)||[],q.uid]);
  if(r.rowCount)sockets.forEach(set=>set.forEach(w=>w.send('reel')));
  s.status(r.rowCount?201:409).json(r.rowCount?{ok:true}:{error:'Already in the directory'});
 }));
 app.get('/api/reels',auth,wrap(async(q,s)=>{
  
  const{tab='foryou',category='',search=''}=q.query,page=Math.max(0,parseInt(q.query.page)||0),term=String(search).trim().replace(/^#/,'').slice(0,100).toLowerCase(),args=[q.uid,String(category),term,String(q.query.platform||'')],prefs=(await db.query('select settings from users where id=$1',[q.uid])).rows[0]?.settings||{},topics=Array.isArray(prefs.topics)?prefs.topics:[];
  if(term&&key&&q.query.liveYoutube==='1'){
   const cached=ytSearchCache.get(term);
   if(!cached||Date.now()-cached.at>180000){
    const found=await yt('search',{part:'id',q:term,type:'video',videoDuration:'short',videoEmbeddable:'true',safeSearch:'strict',maxResults:20});
    const ids=(found.items||[]).map(x=>x.id?.videoId).filter(Boolean);
    if(ids.length){
     const details=await yt('videos',{part:'snippet,contentDetails,status',id:ids.join(',')});
     for(const v of details.items||[]){
      if(!v.status?.embeddable||seconds(v.contentDetails?.duration)>180)continue;
      const tags=(v.snippet.tags||[]).slice(0,10).map(t=>String(t).toLowerCase()),title=String(v.snippet.title||'');
      const cat=CATS.includes(String(category))?String(category):(CATS.find(c=>term.includes(c))||'comedy');
      await db.query("insert into reels(platform,ref,creator,title,category,tags,thumb) values('youtube',$1,$2,$3,$4,$5,$6) on conflict(platform,ref) do update set title=$3,creator=$2,tags=$5,thumb=$6,fetched=now()",
       [v.id,v.snippet.channelTitle,title,cat,tags,v.snippet.thumbnails?.high?.url||v.snippet.thumbnails?.medium?.url||('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg')]);
     }
    }
    ytSearchCache.set(term,{at:Date.now()});
   }
  }
  const where=tab=='following'?'and exists(select 1 from follows f where f.user_id=$1 and f.platform=r.platform and f.creator=r.creator)':'';
  const shuffle=`md5(r.id::text || $1::text || '${parseInt(q.query.seed)||Math.floor(Date.now()/36e5)}')`;const order=tab=='trending'?'opens desc,added desc,id desc':tab=='foryou'?`(category in(select category from interests where user_id=$1)) desc,${shuffle}`:shuffle;
  s.json((await db.query(`select id,platform,ref,thumb,creator,title,description,category,tags,added,(select count(*) from reel_likes x where x.reel_id=r.id)::int likes,exists(select 1 from reel_likes x where x.reel_id=r.id and x.user_id=$1) liked,exists(select 1 from saved sv where sv.kind='reel' and sv.item_id=r.id and sv.user_id=$1) saved,exists(select 1 from reel_reposts rp where rp.reel_id=r.id and rp.user_id=$1) reposted,(select count(*) from reel_reposts rp where rp.reel_id=r.id)::int reposts from reels r where $1::int>0 and ($2='' or category=$2) and ($4='' or platform=$4) and ($3='' or strpos(lower(title||' '||creator),$3)>0 or $3=any(tags)) and (cardinality($5::text[])=0 or r.category=any($5::text[]) or r.tags && $5::text[]) and (not coalesce(r.sensitive,false) or (extract(year from age(current_date,(select dob from users where id=$1)))>=18 and coalesce((select settings->>'sensitiveLevel' from users where id=$1),'teen')='adult' and coalesce((select (settings->>'hideAdultContent')::boolean from users where id=$1),true)=false)) ${where} order by ${order} limit 8 offset ${page*8}`,[...args,topics])).rows)}));
 app.post('/api/reels/:id/open',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const id=parseInt(q.params.id)||0,r=await db.query('select owner from reels where id=$1',[id]);if(!r.rowCount)return s.status(404).json({error:'Reel not found'});await db.query('update reels set opens=opens+1 where id=$1',[id]);if(r.rows[0].owner&&r.rows[0].owner!==q.uid)await db.query('insert into reel_views(reel_id,user_id) values($1,$2) on conflict(reel_id,user_id) do update set viewed_at=now()',[id,q.uid]);s.json({ok:true})}));
 app.get('/api/my/reel-history',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const rows=await db.query(`select r.id,r.title,r.creator,r.platform,r.ref,r.thumb,count(v.user_id)::int viewer_count from reels r left join reel_views v on v.reel_id=r.id where r.owner=$1 group by r.id order by r.added desc limit 100`,[q.uid]);s.json(rows.rows)}));
 app.get('/api/reels/:id/viewers',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const id=parseInt(q.params.id)||0,owner=await db.query('select 1 from reels where id=$1 and owner=$2',[id,q.uid]);if(!owner.rowCount)return s.status(404).json({error:'Reel not found or not owned by you'});const rows=await db.query('select u.username,v.viewed_at from reel_views v join users u on u.id=v.user_id where v.reel_id=$1 order by v.viewed_at desc',[id]);s.json(rows.rows)}));
 app.post('/api/follow',auth,wrap(async(q,s)=>{await db.query('insert into follows values($1,$2,$3) on conflict do nothing',[q.uid,String(q.body.platform),String(q.body.creator)]);s.json({})}));
 app.post('/api/interests',auth,wrap(async(q,s)=>{await db.query('delete from interests where user_id=$1',[q.uid]);
  for(const c of CATS.filter(c=>[].concat(q.body.categories).includes(c)))await db.query('insert into interests values($1,$2)',[q.uid,c]);s.json({})}));
 app.post('/api/posts/:id/like',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,r=await db.query('delete from likes where user_id=$1 and post_id=$2',[q.uid,id]);
  if(!r.rowCount){const i=await db.query('insert into likes select $1,id from posts where id=$2 on conflict do nothing',[q.uid,id]);if(i.rowCount)await db.query("insert into notifications(user_id,actor,kind) select user_id,$1,'like' from posts where id=$2 and user_id<>$1",[q.uid,id])}s.json({})}));
 app.get('/api/search',auth,wrap(async(q,s)=>s.json((await db.query("select username from users u where username like $1 and id<>$2 and not deactivated and not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$2 and b.target=u.id) or (b.user_id=u.id and b.target=$2))) order by username limit 20",[String(q.query.q||'').toLowerCase().replace(/[^a-z0-9_]/g,'')+'%',q.uid])).rows)));
 app.post('/api/reels/bulk',auth,wrap(async(q,s)=>{const cat=CATS.includes(q.body.category)?q.body.category:'comedy',re=/https:\/\/(?:www\.)?instagram\.com\/(?:([\w.]{1,30})\/)?reels?\/([\w-]{5,40})/g,seen=new Set,txt=String(q.body.urls||'').slice(0,60000);let n=0,m;
  while((m=re.exec(txt))&&seen.size<300){if(seen.has(m[2]))continue;seen.add(m[2]);n+=(await db.query("insert into reels(platform,ref,creator,category) values('instagram',$1,$2,$3) on conflict do nothing",[m[2],m[1]||'instagram',cat])).rowCount}
  if(n)sockets.forEach(set=>set.forEach(w=>w.send('reel')));s.json({found:seen.size,added:n})}));
 app.post('/api/reels/:id/repost',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,owner=(await db.query('select owner from reels where id=$1',[id])).rows[0];if(!owner)return s.status(404).json({error:'Reel not found'});if(owner.owner){const pref=(await db.query('select settings from users where id=$1',[owner.owner])).rows[0]?.settings||{};if(pref.storyResharePolicy==='following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,owner.owner])).rowCount)return s.status(403).json({error:'This creator only allows resharing by people they follow.'});if(pref.storyResharePolicy==='followers_following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,owner.owner])).rowCount&&!(await db.query('select 1 from user_follows where follower=$2 and followee=$1 and approved',[q.uid,owner.owner])).rowCount)return s.status(403).json({error:'This creator limits resharing to followers and following.'});}const r=await db.query('delete from reel_reposts where user_id=$1 and reel_id=$2',[q.uid,id]);let reposted=false;if(!r.rowCount)reposted=!!(await db.query('insert into reel_reposts select $1,id from reels where id=$2 on conflict do nothing returning reel_id',[q.uid,id])).rowCount;s.json({reposted})}));
 app.post('/api/reels/:id/like',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,r=await db.query('delete from reel_likes where user_id=$1 and reel_id=$2',[q.uid,id]);
  if(!r.rowCount)await db.query('insert into reel_likes select $1,id from reels where id=$2 on conflict do nothing',[q.uid,id]);s.json({})}));
 const REQ=`exists(select 1 from messages x where x.sender=u.id and x.recipient=$1) and not exists(select 1 from messages x where x.sender=$1 and x.recipient=u.id) and not exists(select 1 from user_follows f where f.follower=$1 and f.followee=u.id and f.approved) and not exists(select 1 from dm_accepted a where a.user_id=$1 and a.other=u.id)`;
 const NOBLOCK=`not exists(select 1 from user_lists l where l.kind='blocked' and ((l.user_id=$1 and l.target=u.id) or (l.user_id=u.id and l.target=$1)))`;
 app.get('/api/conversations',auth,wrap(async(q,s)=>{await db.query("update call_events set status='missed' where recipient=$1 and status='ringing' and created<now()-interval '45 seconds'",[q.uid]);s.json((await db.query(`select u.username,
 (select count(*)::int from messages m where m.sender=u.id and m.recipient=$1 and m.read_at is null) unread_count,
 (select m.body from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1) order by m.id desc limit 1) last_message,
 (select m.created from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1) order by m.id desc limit 1) last_message_at,
 (select case when ce.status='missed' and ce.seen_at is null then 'missed' when ce.status='ringing' then 'ringing' else null end from call_events ce where ce.recipient=$1 and ce.caller=u.id order by ce.id desc limit 1) call_status,
 greatest(coalesce((select max(m.created) from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1)),to_timestamp(0)),coalesce((select max(ce.created) from call_events ce where (ce.caller=$1 and ce.recipient=u.id) or (ce.caller=u.id and ce.recipient=$1)),to_timestamp(0))) last_activity
 from users u where not u.deactivated and (exists(select 1 from messages m where (m.sender=$1 and m.recipient=u.id) or (m.recipient=$1 and m.sender=u.id)) or exists(select 1 from call_events ce where (ce.caller=$1 and ce.recipient=u.id) or (ce.recipient=$1 and ce.caller=u.id))) and not (${REQ}) order by last_activity desc,u.username asc`,[q.uid])).rows)}));
 app.get('/api/message-requests',auth,wrap(async(q,s)=>s.json((await db.query(`select u.username,(select body from messages m where m.sender=u.id and m.recipient=$1 order by m.id desc limit 1) body from users u where ${REQ} and ${NOBLOCK} and not u.deactivated order by 1`,[q.uid])).rows)));
 app.post('/api/message-requests/:name',auth,wrap(async(q,s)=>{await db.query('insert into dm_accepted select $1,id from users where username=$2 on conflict do nothing',[q.uid,q.params.name]);s.json({})}));
 app.delete('/api/message-requests/:name',auth,wrap(async(q,s)=>{await db.query(`delete from messages where recipient=$1 and sender=(select u.id from users u where u.username=$2 and ${REQ})`,[q.uid,q.params.name]);s.json({})}));
 app.get('/api/music/search',auth,wrap(async(q,s)=>{const r=await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=15&country=IN&term='+encodeURIComponent(String(q.query.q||'').slice(0,100)));if(!r.ok)return s.status(502).json({error:'Music search is busy. Try again.'});
  s.json((await r.json()).results.filter(x=>x.previewUrl).map(x=>({title:x.trackName,artist:x.artistName,image:x.artworkUrl60,url:x.previewUrl})))}));
};
 on conflict(platform,ref) do update set owner=excluded.owner where reels.owner is null");
  // YouTube data may not be kept stale: drop anything not re-fetched in 29 days
  await db.query("delete from reels where platform='youtube' and fetched<now()-interval '29 days'");
  if(!key||process.env.ENABLE_YOUTUBE_REEL_SYNC!=='true')return;
  for(const c of CATS){try{
   const found=await yt('search',{part:'id',q:c+' #shorts',type:'video',videoDuration:'short',videoEmbeddable:'true',safeSearch:'strict',maxResults:50});
   const ids=found.items.map(i=>i.id.videoId).join(',');if(!ids)continue;
   for(const v of (await yt('videos',{part:'snippet,contentDetails,status',id:ids})).items){
    if(!v.status.embeddable||seconds(v.contentDetails.duration)>180)continue;
    await db.query(`insert into reels(platform,ref,creator,title,category,tags,thumb) values('youtube',$1,$2,$3,$4,$5,$6) on conflict(platform,ref) do update set title=$3,creator=$2,tags=$5,thumb=$6,fetched=now()`,
     [v.id,v.snippet.channelTitle,v.snippet.title,c,(v.snippet.tags||[]).slice(0,10).map(t=>t.toLowerCase()),v.snippet.thumbnails?.high?.url||v.snippet.thumbnails?.medium?.url||('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg')]);}
  }catch(e){console.error('sync',c,e.message)}}
 }
 if(process.env.ENABLE_YOUTUBE_REEL_SYNC==='true'){setTimeout(()=>sync().catch(console.error),1000);setInterval(()=>sync().catch(console.error),6*60*60e3).unref()}else{setTimeout(()=>sync().catch(console.error),1000)} // YouTube sync is opt-in to avoid quota/rate-limit bursts
 app.get('/api/discover/search',auth,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,120);
  if(!term)return s.json({web:[],videos:[],otherVideos:[],errors:[]});
  const googleKey=process.env.GOOGLE_SEARCH_API_KEY,googleCx=process.env.GOOGLE_SEARCH_ENGINE_ID,source=String(q.query.source||'both');
  const wantGoogle=source!=='youtube',wantYoutube=source!=='google';
  const errors=[],web=[],videos=[],otherVideos=[];
  const tasks=[];
  if(wantGoogle&&googleKey&&googleCx)tasks.push((async()=>{
   const url='https://www.googleapis.com/customsearch/v1?'+new URLSearchParams({key:googleKey,cx:googleCx,q:term,num:'10',safe:'active'});
   const r=await fetch(url);if(!r.ok)throw new Error('Google search unavailable ('+r.status+')');
   const data=await r.json();
   for(const x of data.items||[]){
    const item={title:String(x.title||'Website result'),snippet:String(x.snippet||''),url:x.link||'',displayLink:x.displayLink||'',type:'website'};
    if(!item.url)continue;
    const host=(()=>{try{return new URL(item.url).hostname.toLowerCase()}catch{return''}})();
    const videoHost=/youtube\\.com|youtu\\.be|vimeo\\.com|dailymotion\\.com|twitch\\.tv|facebook\\.com|instagram\\.com/.test(host);
    if(videoHost||x.pagemap?.videoobject?.length){item.type='video';otherVideos.push(item)}else web.push(item);
   }
  })().catch(e=>errors.push(e.message)));
  else if(wantGoogle)errors.push('Google web search is not configured. Add GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_ENGINE_ID to the server environment.');
  if(wantYoutube&&key)tasks.push((async()=>{
   const found=await yt('search',{part:'snippet',q:term,type:'video',safeSearch:'strict',maxResults:12,order:'relevance'});
   const ids=(found.items||[]).map(x=>x.id?.videoId).filter(Boolean);
   const details=ids.length?await yt('videos',{part:'contentDetails',id:ids.join(',')}):{items:[]};
   const durationById=new Map((details.items||[]).map(v=>[v.id,seconds(v.contentDetails?.duration)]));
   for(const x of found.items||[]){const id=x.id?.videoId;if(!id)continue;const duration=durationById.get(id)||0;videos.push({title:x.snippet?.title||'YouTube video',snippet:x.snippet?.description||'',creator:x.snippet?.channelTitle||'YouTube',url:'https://www.youtube.com/watch?v='+id,thumb:x.snippet?.thumbnails?.high?.url||x.snippet?.thumbnails?.medium?.url||x.snippet?.thumbnails?.default?.url||('https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'),isShort:duration>0&&duration<=180})}
  })().catch(e=>errors.push(e.message)));
  else if(wantYoutube)errors.push('YouTube video search is not configured. Add YOUTUBE_API_KEY to the server environment.');
  await Promise.all(tasks);
  s.json({web,videos,otherVideos,errors});
 }));
 app.get('/api/spotify/search',auth,wrap(async(q,s)=>{
  const term=String(q.query.q||'').trim().slice(0,100);if(!term)return s.json({items:[]});
  if(!spId||!spSecret)return s.status(503).json({error:'Spotify search is not configured yet. Add Spotify Client ID and Client Secret to the server environment.'});
  const access=await spotifyAccess(),r=await fetch('https://api.spotify.com/v1/search?'+new URLSearchParams({q:term,type:'track,album,playlist',limit:'12'}),{headers:{Authorization:'Bearer '+access}});
  if(!r.ok)throw new Error('Spotify search failed ('+r.status+')');const d=await r.json(),items=[];
  for(const x of d.tracks?.items||[])items.push({type:'track',title:x.name,subtitle:(x.artists||[]).map(a=>a.name).join(', '),url:x.external_urls?.spotify,image:x.album?.images?.[2]?.url||x.album?.images?.[0]?.url});
  for(const x of d.albums?.items||[])items.push({type:'album',title:x.name,subtitle:(x.artists||[]).map(a=>a.name).join(', ')+' · Album',url:x.external_urls?.spotify,image:x.images?.[2]?.url||x.images?.[0]?.url});
  for(const x of d.playlists?.items||[])if(x)items.push({type:'playlist',title:x.name,subtitle:(x.owner?.display_name||'Spotify')+' · Playlist',url:x.external_urls?.spotify,image:x.images?.[0]?.url});
  s.json({items:items.filter(x=>x.url).slice(0,18)});
 }));
 app.post('/api/reels',auth,wrap(async(q,s)=>{
  const{url,creator='',category='music',title='',description='',tags='',platform='instagram'}=q.body;
  if(platform==='spotify'){
   let u;try{u=new URL(String(url||''))}catch{return s.status(400).json({error:'Paste a valid Spotify link'})}
   const m=u.hostname==='open.spotify.com'&&u.pathname.match(/^\/(track|album|playlist|artist|show|episode)\/([A-Za-z0-9]+)\/?$/);
   if(!m)return s.status(400).json({error:'Use a Spotify track, album, playlist, artist, show or episode link'});
   const clean=`https://open.spotify.com/${m[1]}/${m[2]}`;
   const r=await db.query(`insert into reels(platform,ref,creator,title,description,category,tags,owner) values('spotify',$1,$2,$3,$4,'music',$5,$6) on conflict(platform,ref) do update set title=excluded.title,description=excluded.description,tags=excluded.tags returning id`,[clean,'Spotify',String(title||'Spotify').slice(0,150),String(description||'').slice(0,1000),String(tags).toLowerCase().match(/[a-z0-9_]+/g)?.slice(0,10)||[],q.uid]);
   sockets.forEach(set=>set.forEach(w=>w.send('reel')));return s.status(201).json({ok:true,id:r.rows[0].id});
  }
  const m=/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|reels)\/([\w-]{5,40})\/?(?:\?.*)?$/.exec(String(url||''));
  if(!m|| (creator&&!/^[\w.]{1,30}$/.test(creator)) || !CATS.includes(category))return s.status(400).json({error:'Need a public Instagram Reel link and a valid category'});
  const r=await db.query(`insert into reels(platform,ref,creator,title,description,category,tags,owner) values('instagram',$1,$2,$3,$4,$5,$6,$7) on conflict do nothing`,[m[1],creator||'instagram',String(title).slice(0,150),String(description||'').slice(0,1000),category,String(tags).toLowerCase().match(/[a-z0-9_]+/g)?.slice(0,10)||[],q.uid]);
  if(r.rowCount)sockets.forEach(set=>set.forEach(w=>w.send('reel')));
  s.status(r.rowCount?201:409).json(r.rowCount?{ok:true}:{error:'Already in the directory'});
 }));
 app.get('/api/reels',auth,wrap(async(q,s)=>{
  
  const{tab='foryou',category='',search=''}=q.query,page=Math.max(0,parseInt(q.query.page)||0),term=String(search).trim().replace(/^#/,'').slice(0,100).toLowerCase(),args=[q.uid,String(category),term,String(q.query.platform||'')],prefs=(await db.query('select settings from users where id=$1',[q.uid])).rows[0]?.settings||{},topics=Array.isArray(prefs.topics)?prefs.topics:[];
  if(term&&key&&q.query.liveYoutube==='1'){
   const cached=ytSearchCache.get(term);
   if(!cached||Date.now()-cached.at>180000){
    const found=await yt('search',{part:'id',q:term,type:'video',videoDuration:'short',videoEmbeddable:'true',safeSearch:'strict',maxResults:20});
    const ids=(found.items||[]).map(x=>x.id?.videoId).filter(Boolean);
    if(ids.length){
     const details=await yt('videos',{part:'snippet,contentDetails,status',id:ids.join(',')});
     for(const v of details.items||[]){
      if(!v.status?.embeddable||seconds(v.contentDetails?.duration)>180)continue;
      const tags=(v.snippet.tags||[]).slice(0,10).map(t=>String(t).toLowerCase()),title=String(v.snippet.title||'');
      const cat=CATS.includes(String(category))?String(category):(CATS.find(c=>term.includes(c))||'comedy');
      await db.query("insert into reels(platform,ref,creator,title,category,tags,thumb) values('youtube',$1,$2,$3,$4,$5,$6) on conflict(platform,ref) do update set title=$3,creator=$2,tags=$5,thumb=$6,fetched=now()",
       [v.id,v.snippet.channelTitle,title,cat,tags,v.snippet.thumbnails?.high?.url||v.snippet.thumbnails?.medium?.url||('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg')]);
     }
    }
    ytSearchCache.set(term,{at:Date.now()});
   }
  }
  const where=tab=='following'?'and exists(select 1 from follows f where f.user_id=$1 and f.platform=r.platform and f.creator=r.creator)':'';
  const shuffle=`md5(r.id::text || $1::text || '${parseInt(q.query.seed)||Math.floor(Date.now()/36e5)}')`;const order=tab=='trending'?'opens desc,added desc,id desc':tab=='foryou'?`(category in(select category from interests where user_id=$1)) desc,${shuffle}`:shuffle;
  s.json((await db.query(`select id,platform,ref,thumb,creator,title,description,category,tags,added,(select count(*) from reel_likes x where x.reel_id=r.id)::int likes,exists(select 1 from reel_likes x where x.reel_id=r.id and x.user_id=$1) liked,exists(select 1 from saved sv where sv.kind='reel' and sv.item_id=r.id and sv.user_id=$1) saved,exists(select 1 from reel_reposts rp where rp.reel_id=r.id and rp.user_id=$1) reposted,(select count(*) from reel_reposts rp where rp.reel_id=r.id)::int reposts from reels r where $1::int>0 and ($2='' or category=$2) and ($4='' or platform=$4) and ($3='' or strpos(lower(title||' '||creator),$3)>0 or $3=any(tags)) and (cardinality($5::text[])=0 or r.category=any($5::text[]) or r.tags && $5::text[]) and (not coalesce(r.sensitive,false) or (extract(year from age(current_date,(select dob from users where id=$1)))>=18 and coalesce((select settings->>'sensitiveLevel' from users where id=$1),'teen')='adult' and coalesce((select (settings->>'hideAdultContent')::boolean from users where id=$1),true)=false)) ${where} order by ${order} limit 8 offset ${page*8}`,[...args,topics])).rows)}));
 app.post('/api/reels/:id/open',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const id=parseInt(q.params.id)||0,r=await db.query('select owner from reels where id=$1',[id]);if(!r.rowCount)return s.status(404).json({error:'Reel not found'});await db.query('update reels set opens=opens+1 where id=$1',[id]);if(r.rows[0].owner&&r.rows[0].owner!==q.uid)await db.query('insert into reel_views(reel_id,user_id) values($1,$2) on conflict(reel_id,user_id) do update set viewed_at=now()',[id,q.uid]);s.json({ok:true})}));
 app.get('/api/my/reel-history',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const rows=await db.query(`select r.id,r.title,r.creator,r.platform,r.ref,r.thumb,count(v.user_id)::int viewer_count from reels r left join reel_views v on v.reel_id=r.id where r.owner=$1 group by r.id order by r.added desc limit 100`,[q.uid]);s.json(rows.rows)}));
 app.get('/api/reels/:id/viewers',auth,wrap(async(q,s)=>{await ensureReelViewsSchema();const id=parseInt(q.params.id)||0,owner=await db.query('select 1 from reels where id=$1 and owner=$2',[id,q.uid]);if(!owner.rowCount)return s.status(404).json({error:'Reel not found or not owned by you'});const rows=await db.query('select u.username,v.viewed_at from reel_views v join users u on u.id=v.user_id where v.reel_id=$1 order by v.viewed_at desc',[id]);s.json(rows.rows)}));
 app.post('/api/follow',auth,wrap(async(q,s)=>{await db.query('insert into follows values($1,$2,$3) on conflict do nothing',[q.uid,String(q.body.platform),String(q.body.creator)]);s.json({})}));
 app.post('/api/interests',auth,wrap(async(q,s)=>{await db.query('delete from interests where user_id=$1',[q.uid]);
  for(const c of CATS.filter(c=>[].concat(q.body.categories).includes(c)))await db.query('insert into interests values($1,$2)',[q.uid,c]);s.json({})}));
 app.post('/api/posts/:id/like',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,r=await db.query('delete from likes where user_id=$1 and post_id=$2',[q.uid,id]);
  if(!r.rowCount){const i=await db.query('insert into likes select $1,id from posts where id=$2 on conflict do nothing',[q.uid,id]);if(i.rowCount)await db.query("insert into notifications(user_id,actor,kind) select user_id,$1,'like' from posts where id=$2 and user_id<>$1",[q.uid,id])}s.json({})}));
 app.get('/api/search',auth,wrap(async(q,s)=>s.json((await db.query("select username from users u where username like $1 and id<>$2 and not deactivated and not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$2 and b.target=u.id) or (b.user_id=u.id and b.target=$2))) order by username limit 20",[String(q.query.q||'').toLowerCase().replace(/[^a-z0-9_]/g,'')+'%',q.uid])).rows)));
 app.post('/api/reels/bulk',auth,wrap(async(q,s)=>{const cat=CATS.includes(q.body.category)?q.body.category:'comedy',re=/https:\/\/(?:www\.)?instagram\.com\/(?:([\w.]{1,30})\/)?reels?\/([\w-]{5,40})/g,seen=new Set,txt=String(q.body.urls||'').slice(0,60000);let n=0,m;
  while((m=re.exec(txt))&&seen.size<300){if(seen.has(m[2]))continue;seen.add(m[2]);n+=(await db.query("insert into reels(platform,ref,creator,category) values('instagram',$1,$2,$3) on conflict do nothing",[m[2],m[1]||'instagram',cat])).rowCount}
  if(n)sockets.forEach(set=>set.forEach(w=>w.send('reel')));s.json({found:seen.size,added:n})}));
 app.post('/api/reels/:id/repost',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,owner=(await db.query('select owner from reels where id=$1',[id])).rows[0];if(!owner)return s.status(404).json({error:'Reel not found'});if(owner.owner){const pref=(await db.query('select settings from users where id=$1',[owner.owner])).rows[0]?.settings||{};if(pref.storyResharePolicy==='following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,owner.owner])).rowCount)return s.status(403).json({error:'This creator only allows resharing by people they follow.'});if(pref.storyResharePolicy==='followers_following'&&!(await db.query('select 1 from user_follows where follower=$1 and followee=$2 and approved',[q.uid,owner.owner])).rowCount&&!(await db.query('select 1 from user_follows where follower=$2 and followee=$1 and approved',[q.uid,owner.owner])).rowCount)return s.status(403).json({error:'This creator limits resharing to followers and following.'});}const r=await db.query('delete from reel_reposts where user_id=$1 and reel_id=$2',[q.uid,id]);let reposted=false;if(!r.rowCount)reposted=!!(await db.query('insert into reel_reposts select $1,id from reels where id=$2 on conflict do nothing returning reel_id',[q.uid,id])).rowCount;s.json({reposted})}));
 app.post('/api/reels/:id/like',auth,wrap(async(q,s)=>{const id=parseInt(q.params.id)||0,r=await db.query('delete from reel_likes where user_id=$1 and reel_id=$2',[q.uid,id]);
  if(!r.rowCount)await db.query('insert into reel_likes select $1,id from reels where id=$2 on conflict do nothing',[q.uid,id]);s.json({})}));
 const REQ=`exists(select 1 from messages x where x.sender=u.id and x.recipient=$1) and not exists(select 1 from messages x where x.sender=$1 and x.recipient=u.id) and not exists(select 1 from user_follows f where f.follower=$1 and f.followee=u.id and f.approved) and not exists(select 1 from dm_accepted a where a.user_id=$1 and a.other=u.id)`;
 const NOBLOCK=`not exists(select 1 from user_lists l where l.kind='blocked' and ((l.user_id=$1 and l.target=u.id) or (l.user_id=u.id and l.target=$1)))`;
 app.get('/api/conversations',auth,wrap(async(q,s)=>{await db.query("update call_events set status='missed' where recipient=$1 and status='ringing' and created<now()-interval '45 seconds'",[q.uid]);s.json((await db.query(`select u.username,
 (select count(*)::int from messages m where m.sender=u.id and m.recipient=$1 and m.read_at is null) unread_count,
 (select m.body from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1) order by m.id desc limit 1) last_message,
 (select m.created from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1) order by m.id desc limit 1) last_message_at,
 (select case when ce.status='missed' and ce.seen_at is null then 'missed' when ce.status='ringing' then 'ringing' else null end from call_events ce where ce.recipient=$1 and ce.caller=u.id order by ce.id desc limit 1) call_status,
 greatest(coalesce((select max(m.created) from messages m where (m.sender=$1 and m.recipient=u.id) or (m.sender=u.id and m.recipient=$1)),to_timestamp(0)),coalesce((select max(ce.created) from call_events ce where (ce.caller=$1 and ce.recipient=u.id) or (ce.caller=u.id and ce.recipient=$1)),to_timestamp(0))) last_activity
 from users u where not u.deactivated and (exists(select 1 from messages m where (m.sender=$1 and m.recipient=u.id) or (m.recipient=$1 and m.sender=u.id)) or exists(select 1 from call_events ce where (ce.caller=$1 and ce.recipient=u.id) or (ce.recipient=$1 and ce.caller=u.id))) and not (${REQ}) order by last_activity desc,u.username asc`,[q.uid])).rows)}));
 app.get('/api/message-requests',auth,wrap(async(q,s)=>s.json((await db.query(`select u.username,(select body from messages m where m.sender=u.id and m.recipient=$1 order by m.id desc limit 1) body from users u where ${REQ} and ${NOBLOCK} and not u.deactivated order by 1`,[q.uid])).rows)));
 app.post('/api/message-requests/:name',auth,wrap(async(q,s)=>{await db.query('insert into dm_accepted select $1,id from users where username=$2 on conflict do nothing',[q.uid,q.params.name]);s.json({})}));
 app.delete('/api/message-requests/:name',auth,wrap(async(q,s)=>{await db.query(`delete from messages where recipient=$1 and sender=(select u.id from users u where u.username=$2 and ${REQ})`,[q.uid,q.params.name]);s.json({})}));
 app.get('/api/music/search',auth,wrap(async(q,s)=>{const r=await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=15&country=IN&term='+encodeURIComponent(String(q.query.q||'').slice(0,100)));if(!r.ok)return s.status(502).json({error:'Music search is busy. Try again.'});
  s.json((await r.json()).results.filter(x=>x.previewUrl).map(x=>({title:x.trackName,artist:x.artistName,image:x.artworkUrl60,url:x.previewUrl})))}));
};
