(()=>{'use strict';
const offline=document.getElementById('bg-offline'),indicator=document.getElementById('bg-refresh');
let startY=0,active=false,armed=false,root=null;
const showOffline=(message='Bellygram could not connect. Check the server, then reload.')=>{
 if(!offline)return;
 offline.hidden=false;
 let card=offline.querySelector('.bg-offline-card');
 if(!card){
  card=document.createElement('div');card.className='bg-offline-card';
  card.style.cssText='box-sizing:border-box;width:min(360px,calc(100vw - 40px));padding:24px;border:1px solid #ffffff35;border-radius:22px;background:#101827;color:#f7f9ff;box-shadow:0 20px 70px #0009;text-align:center;font:14px/1.5 system-ui,sans-serif;pointer-events:auto';
  const title=document.createElement('div');title.textContent='Bellygram is temporarily unavailable';title.style.cssText='font-size:19px;font-weight:750;margin-bottom:10px';
  const detail=document.createElement('p');detail.className='bg-offline-message';detail.style.cssText='margin:0 0 18px;color:#c7d2e4';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Reload';retry.style.cssText='min-height:44px;width:100%;border:0;border-radius:13px;background:linear-gradient(135deg,#668bff,#765ef2);color:white;font:700 14px system-ui;cursor:pointer';retry.addEventListener('click',()=>location.reload());
  card.append(title,detail,retry);offline.replaceChildren(card);
 }
 const detail=card.querySelector('.bg-offline-message');if(detail)detail.textContent=message;
};
const hideOffline=()=>{if(offline)offline.hidden=true};
window.BellygramRefresh={showOffline,hideOffline};
window.addEventListener('offline',()=>showOffline('Your internet connection is offline. Reconnect, then tap Reload.'));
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