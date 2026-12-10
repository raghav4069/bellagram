module.exports=(app,db,auth,wrap)=>{
 const clean=(v,n)=>String(v??'').trim().slice(0,n);
 const songUrl=value=>{
  if(!value)return '';
  try{
   const u=new URL(String(value));
   if(u.protocol!=='https:')return '';
   const host=u.hostname.toLowerCase();
   if(host==='open.spotify.com'||host==='music.apple.com'||host==='itunes.apple.com')return u.href.slice(0,500);
   if(/\.(mp3|m4a|ogg|wav)$/i.test(u.pathname))return u.href.slice(0,500);
  }catch{}
  return '';
 };
 app.get('/api/notes',auth,wrap(async(q,s)=>{
  const rows=await db.query(`select u.username,u.avatar,n.body,n.bg,n.song,
   n.song_provider provider,n.song_title title,n.song_artist artist,n.song_album album,
   n.song_artwork artwork,n.song_preview preview,n.created
   from notes n join users u on u.id=n.user_id
   where n.created>now()-interval '24 hours' and not u.deactivated
    and (n.user_id=$1 or (
     exists(select 1 from user_follows f where f.follower=$1 and f.followee=n.user_id and f.approved)
     and not exists(select 1 from user_lists b where b.kind='blocked'
      and ((b.user_id=$1 and b.target=n.user_id) or (b.user_id=n.user_id and b.target=$1)))
     and not exists(select 1 from user_lists m where m.kind='muted' and m.user_id=$1 and m.target=n.user_id)
    ))
   order by (n.user_id=$1) desc,n.created desc limit 100`,[q.uid]);
  s.json(rows.rows);
 }));
 app.post('/api/notes',auth,wrap(async(q,s)=>{
  const body=clean(q.body?.body,60);
  if(!body)return s.status(400).json({error:'Write a note first'});
  const bg=clean(q.body?.bg||'#4a5df9',7);
  if(!/^#[0-9a-fA-F]{6}$/.test(bg))return s.status(400).json({error:'Choose a valid note colour'});
  const info=q.body?.songInfo&&typeof q.body.songInfo==='object'?q.body.songInfo:{};
  const song=songUrl(info.url||q.body?.song);
  if((info.url||q.body?.song)&&!song)return s.status(400).json({error:'Use a Spotify, Apple Music or direct audio link over HTTPS'});
  const provider=clean(info.provider||(song.includes('spotify.com')?'spotify':song.includes('apple.com')||song.includes('itunes.com')?'apple':song?'audio':''),20);
  const title=clean(info.title,150),artist=clean(info.artist,150),album=clean(info.album,150);
  const artwork=(()=>{try{const u=new URL(String(info.artwork||''));return u.protocol==='https:'?u.href.slice(0,500):''}catch{return ''}})();
  const preview=songUrl(info.preview);
  await db.query(`insert into notes(user_id,body,bg,song,song_provider,song_title,song_artist,song_album,song_artwork,song_preview,created)
   values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())
   on conflict(user_id) do update set body=excluded.body,bg=excluded.bg,song=excluded.song,
    song_provider=excluded.song_provider,song_title=excluded.song_title,song_artist=excluded.song_artist,
    song_album=excluded.song_album,song_artwork=excluded.song_artwork,song_preview=excluded.song_preview,created=now()`,
   [q.uid,body,bg,song||null,provider||null,title||null,artist||null,album||null,artwork||null,preview||null]);
  s.status(201).json({ok:true});
 }));
 app.delete('/api/notes',auth,wrap(async(q,s)=>{
  await db.query('delete from notes where user_id=$1',[q.uid]);
  s.json({ok:true});
 }));
};
