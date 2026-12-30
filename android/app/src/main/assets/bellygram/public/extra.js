'use strict';
window.BellygramNative?.setToken(localStorage.getItem('t')||'');
const linkify=t=>String(t).split(/(https?:\/\/\S+)/).map((x,i)=>i%2?h('a',{href:x,target:x.startsWith(location.origin)?'_self':'_blank',rel:'noopener',style:'text-decoration:underline;color:inherit'},x):x);

/* share sheet: send to friends, add to story, download */
function shareSheet(r){
 const msg=h('div',{className:'ok'}),list=h('div',{className:'people-list'}),q=h('input',{className:'inp',placeholder:'Search friends'}),link=reelLink(r);
 const rows=us=>list.replaceChildren(...us.map(u=>{const n=u.username||u,b=h('button',{className:'btn pri',onclick:async()=>{b.disabled=true;try{await api('messages/'+encodeURIComponent(n),{body:(r.title||'Reel')+' '+link});b.textContent='Sent'}catch(e){b.disabled=false;msg.textContent=e.error||'Could not send'}}},'Send');return h('div',{className:'srow'},av(n),h('b',{className:'grow'},n),b)}));
 const friends=()=>api(`people/${encodeURIComponent(me)}/following`).then(rows).catch(()=>{});
 q.oninput=async()=>{const v=q.value.trim();v?rows(await api('search?q='+encodeURIComponent(v))):friends()};
 const story=h('button',{className:'btn full',onclick:async()=>{story.disabled=true;try{await api(`reels/${r.id}/story`,{});msg.textContent='Added to your story.'}catch(e){story.disabled=false;msg.textContent=e.error||'Could not add'}}},'Add to my story');
 const d=modal([h('div',{className:'mt'},'Share'),q,list,story,
  r.platform=='bellygram'?h('a',{className:'btn full',href:r.ref,download:''},'Download video'):null,
  h('button',{className:'btn full',onclick:async()=>{if(await shareLink(link,r.title||'Reel'))msg.textContent='Link copied.'}},'Copy / share link'),msg,
  h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);friends()}

/* message requests box */
async function messageRequests(open,reload){const list=h('div'),d=modal([h('div',{className:'mt'},'Message requests'),list,h('button',{className:'btn full',onclick:()=>d.close()},'Close')]);d.classList.add('share-sheet');
 const load=async()=>{const l=await api('message-requests');list.replaceChildren(...(l.length?l.map(x=>{const url='message-requests/'+encodeURIComponent(x.username);return h('div',{className:'srow'},av(x.username),h('div',{className:'grow'},h('b',{},x.username),h('div',{className:'mut sm'},String(x.body).slice(0,60))),
  h('button',{className:'btn pri',onclick:async()=>{await api(url,{});d.close();open(x.username)}},'Accept'),h('button',{className:'btn',onclick:async()=>{await api(url,null,'DELETE');load();reload()}},'Delete'))}):[h('div',{className:'empty'},h('h3',{},'No message requests yet'),'Messages from people you don’t follow appear here.')]))};load()}

/* Instagram-style note editor with free music search */
window.noteDlg=(cur,done)=>{let bg=cur?.bg||'#262a30',song=cur?.song||'';
 const t=h('textarea',{className:'ig-text',placeholder:'Today’s vibe…',maxLength:56,value:noteText(cur?.body||'')}),badge=h('span',{className:'note-badge'},(cur?.body||'').includes(SEP)?cur.body.split(SEP)[0]:''),bubble=h('div',{className:'ig-bubble'},badge,t),paint=()=>bubble.style.background=bg;
 const colors=h('div',{className:'note-colors',hidden:true},['#262a30',...NOTE_BG].map(c=>h('button',{style:'background:'+c,onclick:()=>{bg=c;paint()}})));
 const emojis=h('div',{className:'ig-emojis',hidden:true},EMOJI.map(e=>h('button',{onclick:()=>{badge.textContent=badge.textContent===e?'':e}},e)));
 const q=h('input',{className:'inp',placeholder:'Search songs'}),results=h('div',{className:'spotify-results'}),player=h('audio',{controls:true,hidden:!song}),link=h('input',{className:'inp',placeholder:'Or paste a Spotify / MP3 link',value:song}),err=h('div',{className:'err'});
 const from=h('input',{type:'range',min:0,max:29,step:1,value:0}),fromText=h('div',{className:'sm'}),pickRow=h('div',{hidden:true},fromText,from);
 const showFrom=()=>fromText.textContent='Play from 0:'+String(from.value).padStart(2,'0');
 from.oninput=()=>{showFrom();song=song.split('#')[0]+'#t='+from.value;link.value=song;player.currentTime=+from.value;player.play().catch(()=>{})};
 player.onloadedmetadata=()=>{from.max=Math.max(0,Math.floor(player.duration)-5);from.value=+(song.split('#t=')[1]||0);showFrom()};
 const setSong=u=>{song=u;link.value=u;const direct=/\.(mp3|m4a|ogg|wav)([?#].*)?$/i.test(u);player.hidden=!direct;pickRow.hidden=!direct;if(direct)player.src=u;else player.removeAttribute('src')};link.oninput=()=>setSong(link.value.trim());setSong(song);
 let timer;q.oninput=()=>{clearTimeout(timer);timer=setTimeout(async()=>{if(!q.value.trim())return results.replaceChildren();try{const l=await api('music/search?q='+encodeURIComponent(q.value));results.replaceChildren(...l.map(x=>h('button',{className:'spotify-result',onclick:()=>{setSong(x.url);player.play().catch(()=>{});results.replaceChildren()}},h('img',{src:x.image,alt:''}),h('span',{},h('b',{},x.title),h('small',{},x.artist)))))}catch(e){err.textContent=e.error||'Search failed'}},350)};
 const music=h('div',{hidden:true,className:'ig-music'},q,results,player,pickRow,link,h('div',{className:'mut sm'},'30-second previews provided courtesy of iTunes'));
 const d=modal([h('button',{className:'ib ig-x',title:'Close',onclick:()=>d.close()},ic('close')),
  h('div',{className:'ig-center'},bubble,h('div',{className:'ig-av'},av(me,'lg'),h('button',{className:'ig-emo',title:'Emoji',onclick:()=>emojis.hidden=!emojis.hidden},'☺'),h('button',{className:'ig-pal',title:'Background',onclick:()=>colors.hidden=!colors.hidden},'🎨')),colors,emojis,h('button',{className:'btn',onclick:()=>music.hidden=!music.hidden},'♫ Music'),music,err),
  h('div',{className:'ig-foot'},h('span',{className:'sm'},'Visible for 24 hours'),h('button',{className:'btn pri',onclick:async()=>{try{await api('notes',{body:badge.textContent&&t.value.trim()?badge.textContent+SEP+t.value.slice(0,56):t.value,bg,song});d.close();done()}catch(e){err.textContent=e.error||'Could not share'}}},'Share'))],'call-full');
 d.classList.add('note-full');d.addEventListener('close',()=>player.pause());paint()};

/* note emoji sticker */
const SEP='\u2063';
function noteText(b){return String(b).split(SEP).pop()}
function noteBadge(b){return String(b).includes(SEP)?h('span',{className:'note-badge'},b.split(SEP)[0]):null}
