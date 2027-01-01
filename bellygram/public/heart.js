'use strict';
(()=>{
let last=0,x=0,y=0;
document.addEventListener('pointerup',e=>{
 if(!e.target.closest?.('.reel-gesture-layer'))return;
 const now=Date.now(),twice=now-last<330&&Math.hypot(e.clientX-x,e.clientY-y)<50;
 last=twice?0:now;x=e.clientX;y=e.clientY;if(!twice)return;
 const s=document.createElement('div');s.className='px-heart';s.style.left=x+'px';s.style.top=y+'px';
 s.innerHTML='<svg viewBox="0 0 24 24" width="110" height="110" fill="#ff3040"><path d="M12 21s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z"/></svg>';
 document.body.append(s);setTimeout(()=>s.remove(),1000);
},true);
})();
