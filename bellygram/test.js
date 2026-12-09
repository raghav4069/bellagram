const assert=require('assert'),WebSocket=require('ws'),B=process.env.BASE||'http://localhost:3000';
const call=async(p,body,t,method)=>{const f=body instanceof FormData,r=await fetch(B+p,{method:method||(body?'POST':'GET'),headers:{...(t&&{Authorization:'Bearer '+t}),...(body&&!f&&{'Content-Type':'application/json'})},body:f?body:body&&JSON.stringify(body)});return[r.status,await r.json().catch(()=>null)]};
const yearsAgo=n=>{const d=new Date();d.setUTCFullYear(d.getUTCFullYear()-n);return d.toISOString().slice(0,10)};
(async()=>{const n=Date.now()%1e9,a='a'+n,b='b'+n,c='c'+n,password='testpass123',dob=yearsAgo(25);
 assert((await call('/health'))[1].ok);

 // --- sign-up asks for a date of birth ---
 assert.equal((await call('/api/register',{username:a,password}))[0],400,'dob required');
 assert.equal((await call('/api/register',{username:a,password,dob:'2000-02-31'}))[0],400,'impossible date');
 assert.equal((await call('/api/register',{username:a,password,dob:'not-a-date'}))[0],400);
 assert.equal((await call('/api/register',{username:a,password,dob:yearsAgo(-1)}))[0],400,'future dob');
 const young=await call('/api/register',{username:a,password,dob:yearsAgo(12)});assert.equal(young[0],400);assert(/13/.test(young[1].error));
 assert.equal((await call('/api/register',{username:a,password,dob:yearsAgo(200)}))[0],400);
 const A=(await call('/api/register',{username:a,password,dob}))[1].token,Bt=(await call('/api/register',{username:b,password,dob}))[1].token,C=(await call('/api/register',{username:c,password,dob}))[1].token;
 assert.equal((await call('/api/register',{username:a,password,dob}))[0],409);
 assert.equal((await call('/api/login',{username:a,password}))[0],200);
 assert.equal((await call('/api/login',{username:a,password:'nope'}))[0],401);
 assert.equal((await call('/api/posts'))[0],401);
 assert.equal((await call('/api/me',null,A))[1].username,a);assert(!('dob' in (await call('/api/me',null,A))[1]),'dob not exposed');

 // --- posts, media, websocket messages ---
 const f=new FormData();f.set('body','hi');f.set('media',new Blob(['x'],{type:'video/mp4'}),'r.mp4');
 const[s,d]=await call('/api/posts',f,A);assert.equal(s,201);assert((await fetch(B+d.media)).ok);
 const w=new WebSocket(B.replace('http','ws')+'/ws'),got=[];await new Promise(r=>w.on('open',r));w.on('message',m=>got.push(String(m)));w.send(Bt);
 await new Promise(r=>setTimeout(r,300));await call('/api/messages/'+b,{body:'yo'},A);await new Promise(r=>setTimeout(r,300));
 assert.deepEqual(got,['ready','message']);assert.equal((await call('/api/messages/'+a,null,Bt))[1][0].body,'yo');w.close();

 const feed=()=>call('/api/posts',null,Bt).then(r=>r[1]),pid=(await feed())[0].id;

 // --- saved ---
 assert.equal((await call('/api/saved/post/'+pid,{},Bt))[1].saved,true);
 assert.equal((await call('/api/saved',null,Bt))[1].length,1);assert.equal((await feed())[0].saved,true);
 assert.equal((await call('/api/saved/post/'+pid,{},Bt))[1].saved,false);assert.equal((await call('/api/saved',null,Bt))[1].length,0);
 assert.equal((await call('/api/saved/post/999999',{},Bt))[0],404);

 // --- comments + comment controls + hidden words ---
 assert.equal((await call(`/api/posts/${pid}/comments`,{body:'nice one'},Bt))[0],201);
 let cm=(await call(`/api/posts/${pid}/comments`,null,Bt))[1];assert.equal(cm.comments.length,1);assert.equal(cm.comments[0].mine,true);
 assert((await call('/api/notifications',null,A))[1].some(x=>x.kind=='comment'&&x.username==b));
 await call('/api/settings',{commentsFrom:'followers'},A);
 assert.equal((await call(`/api/posts/${pid}/comments`,{body:'blocked by setting'},C))[0],403,'non-follower cannot comment');
 assert.equal((await call(`/api/posts/${pid}/comments`,null,C))[1].allowed,false);
 await call('/api/settings',{commentsFrom:'off'},A);assert.equal((await call(`/api/posts/${pid}/comments`,{body:'x'},Bt))[0],403);
 await call('/api/settings',{commentsFrom:'everyone',hideCustom:true,hiddenWords:['Spoiler']},A);
 await call(`/api/posts/${pid}/comments`,{body:'big SPOILER here'},Bt);
 assert.equal((await call(`/api/posts/${pid}/comments`,null,C))[1].comments.length,1,'hidden word comment filtered for others');
 assert.equal((await call(`/api/posts/${pid}/comments`,null,Bt))[1].comments.length,2,'author still sees own comment');
 assert.equal((await call('/api/settings',{commentsFrom:'bogus'},A))[0],400);assert.equal((await call('/api/settings',{evil:true},A))[0],400);
 // restricted
 await call('/api/lists/restricted/'+b,{},A);assert.equal((await call(`/api/posts/${pid}/comments`,null,C))[1].comments.length,0,'restricted comments hidden');
 await call('/api/lists/restricted/'+b,{},A);
 const myC=(await call('/api/activity/comments',null,Bt))[1];assert.equal(myC.length,2);
 assert.equal((await call('/api/comments/'+myC[0].id,null,Bt,'DELETE'))[0],200);

 // --- activity: likes ---
 await call(`/api/posts/${pid}/like`,{},Bt);assert.equal((await call('/api/activity/likes',null,Bt))[1].length,1);

 // --- lists, block ---
 assert.equal((await call('/api/lists/close/'+b,{},A))[1].on,true);assert.equal((await call('/api/lists/close',null,A))[1][0].username,b);
 assert.equal((await call('/api/lists/nope',null,A))[0],404);assert.equal((await call('/api/lists/blocked/'+a,{},A))[0],400,'cannot block self');
 await call('/api/people/'+a+'/follow',{},Bt);
 assert.equal((await call('/api/lists/blocked/'+b,{},A))[1].on,true);
 assert.equal((await call('/api/messages/'+a,{body:'hello?'},Bt))[0],403,'blocked cannot message');
 assert.equal((await call('/api/profile/'+a,null,Bt))[0],404,'blocked cannot see profile');
 assert.equal((await feed()).filter(p=>p.username==a).length,0,'blocked posts hidden');
 assert.equal((await call('/api/people/'+a+'/follow',{},Bt))[0],400);
 await call('/api/lists/blocked/'+b,{},A);assert.equal((await feed()).filter(p=>p.username==a).length,1);

 // --- close-friends-only post ---
 const cf=new FormData();cf.set('body','secret');cf.set('close','1');assert.equal((await call('/api/posts',cf,A))[0],201);
 assert(!(await call('/api/posts',null,C))[1].some(p=>p.body=='secret'),'non close friend cannot see');
 assert((await feed()).some(p=>p.body=='secret'&&p.close),'close friend sees it');

 // --- message controls + mute ---
 await call('/api/settings',{msgFrom:'following'},C);assert.equal((await call('/api/messages/'+c,{body:'hi'},A))[0],403);
 await call('/api/lists/muted/'+a,{},Bt);assert.equal((await feed()).filter(p=>p.username==a).length,0,'muted hidden from feed');await call('/api/lists/muted/'+a,{},Bt);

 // --- private account + follow requests ---
 assert.equal((await call('/api/me/private',{private:true},A))[1].private,true);

 const fr=(await call('/api/people/'+a+'/follow',{},C))[1];assert.equal(fr.requested,true);assert.equal(fr.following,false);
 let pr=(await call('/api/profile/'+a,null,C))[1];assert.equal(pr.locked,true);assert.equal(pr.posts.length,0);assert.equal(pr.requested,true);
 assert(!(await call('/api/posts',null,C))[1].some(p=>p.username==a),'private posts hidden from non-followers');
 assert(!(await call('/api/explore',null,C))[1].some(p=>p.username==a),'private posts hidden from explore');
 assert.equal((await call('/api/requests',null,A))[1][0].username,c);
 assert.equal((await call(`/api/requests/${c}/approve`,{},A))[0],200);
 assert(((await call('/api/posts',null,C))[1]).some(p=>p.username==a),'approved follower sees posts');
 pr=(await call('/api/profile/'+a,null,C))[1];assert.equal(pr.locked,false);assert.equal(pr.isFollowing,true);assert.equal(pr.followers,1);
 // decline + cancel + auto-approve on going public
 await call('/api/people/'+a+'/follow',{},Bt);assert.equal((await call(`/api/requests/${b}/decline`,{},A))[0],200);assert.equal((await call('/api/requests',null,A))[1].length,0);
 assert.equal((await call('/api/people/'+a+'/follow',{},Bt))[1].requested,true);const cancel=(await call('/api/people/'+a+'/follow',{},Bt))[1];assert.equal(cancel.requested,false);assert.equal(cancel.following,false);
 await call('/api/people/'+a+'/follow',{},Bt);await call('/api/me/private',{private:false},A);assert.equal((await call('/api/profile/'+a,null,Bt))[1].isFollowing,true);

 // --- reels from video posts can be saved, then removed with the post ---
 const reel=(await call('/api/reels?platform=bellygram',null,Bt))[1][0];assert(reel&&reel.saved===false);
 assert.equal((await call('/api/saved/reel/'+reel.id,{},Bt))[1].saved,true);assert.equal((await call('/api/saved',null,Bt))[1].length,1);

 // --- delete post (owner only), cleans up media, reel, saves ---
 assert.equal((await call('/api/posts/'+pid,null,Bt,'DELETE'))[0],404,'non-owner cannot delete');
 assert.equal((await call('/api/posts/'+pid,null,A,'DELETE'))[0],200);
 assert(!(await feed()).some(p=>p.id==pid));assert.equal((await fetch(B+d.media)).status,404);
 assert.equal((await call('/api/saved',null,Bt))[1].length,0);assert.equal((await call('/api/reels?platform=bellygram',null,Bt))[1].filter(r=>r.ref==d.media).length,0);

 // --- settings persistence, activity, report ---
 await call('/api/settings',{hideCounts:true,reduceMotion:true,notifLikes:false},A);const me=(await call('/api/me',null,A))[1];
 assert.equal(me.settings.hideCounts,true);assert.equal(me.settings.commentsFrom,'everyone');assert(me.created);
 await call(`/api/posts/${(await feed())[0].id}/like`,{},Bt);assert(!(await call('/api/notifications',null,A))[1].some(x=>x.kind=='like'),'like notifications can be turned off');
 assert.equal((await call('/api/activity/posts',null,A))[1].length,1);
 assert.equal((await call('/api/report',{body:'x'},A))[0],400);assert.equal((await call('/api/report',{body:'The feed does not refresh'},A))[0],201);
 assert.equal((await call('/api/report',{body:'no auth here'}))[0],401);
 console.log('ALL PASS')})().catch(e=>{console.error(e);process.exit(1)});
