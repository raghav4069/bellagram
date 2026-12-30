'use strict';
(()=>{
const key=v=>'bgpos:'+v.getAttribute('src');
const reel=e=>e.target.tagName==='VIDEO'&&e.target.closest('.reel')?e.target:null;
document.addEventListener('timeupdate',e=>{const v=reel(e);if(v&&v.currentTime>1)try{sessionStorage.setItem(key(v),v.currentTime)}catch{}},true);
document.addEventListener('loadedmetadata',e=>{const v=reel(e);if(!v)return;const t=Number(sessionStorage.getItem(key(v)));if(t&&t<v.duration-2)v.currentTime=t},true);
const view=document.getElementById('view');
if(view)new MutationObserver(()=>{if(!document.documentElement.classList.contains('rm'))view.animate([{opacity:.4},{opacity:1}],180)}).observe(view,{childList:true});
})();
