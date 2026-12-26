(()=>{'use strict';
const offline=document.getElementById('bg-offline'),indicator=document.getElementById('bg-refresh');
let startY=0,active=false,armed=false,root=null;
const showOffline=()=>{if(offline)offline.hidden=false};
const hideOffline=()=>{if(offline)offline.hidden=true};
window.BellygramRefresh={showOffline,hideOffline};
window.addEventListener('offline',showOffline);
window.addEventListener('online',hideOffline);
function scrollContainer(node){
 let el=node instanceof Element?node:null;
 while(el&&el!==document.body){
  const s=getComputedStyle(el);
  if((s.overflowY==='auto'||s.overflowY==='scroll')&&el.scrollHeight>el.clientHeight+2)return el;
  el=el.parentElement;
 }
 return document.scrollingElement||document.documentElement;
}
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||document.querySelector('dialog[open]')||document.documentElement.classList.contains('reels-active'))return;
 const t=e.target;
 if(t.closest('input,textarea,select,[contenteditable="true"],video,audio,iframe,.story,.reel'))return;
 root=scrollContainer(t);
 if(root&&root.scrollTop>1)return;
 startY=e.touches[0].clientY;active=true;armed=false;
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(!active||e.touches.length!==1)return;
 const delta=e.touches[0].clientY-startY;
 if(delta>14&&indicator){indicator.hidden=false;indicator.style.transform='translateY('+Math.min(38,Math.max(0,delta-14))+'px)'}
 if(delta>82){armed=true;e.preventDefault()}
},{passive:false});
document.addEventListener('touchend',()=>{
 if(!active)return;
 active=false;
 if(indicator){indicator.style.transform='translateY(0)';indicator.hidden=true}
 if(armed){if(indicator){indicator.hidden=false;indicator.style.transform='translateY(8px)'}setTimeout(()=>location.reload(),120)}
 armed=false;root=null;
},{passive:true});
document.addEventListener('touchcancel',()=>{active=false;armed=false;root=null;if(indicator){indicator.hidden=true;indicator.style.transform='translateY(0)'}},{passive:true});
})();