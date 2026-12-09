const assert=require('assert'),http=require('http'),B='http://localhost:3000';
http.createServer((q,s)=>s.end(JSON.stringify(q.url.startsWith('/search')?{items:[{id:{videoId:'short1'}},{id:{videoId:'long1'}}]}:
 {items:[['short1','PT45S'],['long1','PT3M50S']].map(([id,duration])=>({id,status:{embeddable:true},contentDetails:{duration},snippet:{channelTitle:'Chan',title:id}}))}))).listen(4000,run);
async function run(){await new Promise(r=>setTimeout(r,3000));let t;
 const call=async(p,body)=>{const r=await fetch(B+p,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:body&&JSON.stringify(body)});return[r.status,await r.json()]};
 t=(await call('/api/register',{username:'r'+Date.now()%1e9,password:'testpass123',dob:'1999-05-05'}))[1].token;
 const code='T'+Date.now(),reel={url:`https://www.instagram.com/reel/${code}/`,creator:'chef',category:'food',tags:'#pasta'};
 assert.equal((await call('/api/reels',reel))[0],201);assert.equal((await call('/api/reels',reel))[0],409);
 assert.equal((await call('/api/reels',{...reel,url:'https://evil.test/reel/abcdef'}))[0],400);
 const all=(await call('/api/reels?search=short1'))[1];assert.equal(all[0].ref,'short1');assert.equal((await call('/api/reels?search=long1'))[1].length,0);
 await call('/api/follow',{platform:'instagram',creator:'chef'});assert((await call('/api/reels?tab=following'))[1].every(r=>r.creator=='chef'));
 await call('/api/interests',{categories:['food']});assert.equal((await call('/api/reels'))[1][0].category,'food');
 assert.equal((await call('/api/reels?tab=trending&page=0'))[0],200);console.log('REELS PASS');process.exit(0)}
