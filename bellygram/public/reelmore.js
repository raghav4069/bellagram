'use strict';
(()=>{
const say=t=>setTimeout(()=>alert(t),50);
function quality(s){const f=s.querySelector('iframe.youtube-reel-player');if(!f)return say('Quality can only be changed on YouTube reels.');
 const u=new URL(f.src);u.searchParams.set('controls','1');f.src=u.href;s.classList.add('px-ytc');say('Tap the video, then the YouTube gear, then Quality (if YouTube shows it).')}
function open(s){
 const r=s.r,url=new URL(orig(r),location.origin).href;
 const item=(label,fn)=>h('button',{className:'btn full',type:'button',onclick:()=>{d.close();fn()}},label);
 const d=modal([h('div',{className:'mt'},'More'),
  item('Repost',async()=>{try{await api('reels/'+r.id+'/repost',{});say('Repost updated')}catch(e){say(e.error||'Could not repost')}}),
  item('Video quality',()=>quality(s)),
  item('Mute or unmute',()=>s.querySelector('.reel-mute')?.click()),
  item('Copy link',()=>navigator.clipboard?.writeText(url).then(()=>say('Link copied'),()=>say(url))),
  item('Open original',()=>window.open(url,'_blank','noopener')),
  item('Not interested',()=>{let l=[];try{l=JSON.parse(localStorage.pxHidden||'[]')}catch{}localStorage.pxHidden=JSON.stringify([...l,r.id].slice(-500));s.querySelector('video')?.pause();s.remove()}),
  item('Report a problem',()=>reportDlg()),
  h('button',{className:'btn full',type:'button',onclick:()=>d.close()},'Close')]);
}
document.addEventListener('click',e=>{const b=e.target.closest?.('.rb-more');const s=b?.closest('.reel');if(!s?.r)return;e.preventDefault();e.stopImmediatePropagation();open(s)},true);
})();
