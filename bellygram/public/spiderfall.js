'use strict';
(()=>{
const hit=e=>e.target.closest?.('.sp-walker,.sp-hang');
document.addEventListener('click',e=>{const s=hit(e);if(!s)return;e.preventDefault();e.stopPropagation();if(s.dataset.busy)return;s.dataset.busy=1;
 const art=s.querySelector('svg'),r=art.getBoundingClientRect(),host=s.closest('dialog[open]')||document.body,ghost=art.cloneNode(true);
 ghost.style.cssText='position:fixed;margin:0;z-index:30000;pointer-events:none;left:'+r.left+'px;top:'+r.top+'px';
 host.append(ghost);if(ghost.showPopover){ghost.setAttribute('popover','manual');try{ghost.showPopover()}catch{}ghost.style.cssText+=';border:0;padding:0;background:none;overflow:visible;right:auto;bottom:auto'}
 s.style.visibility='hidden';
 ghost.animate([{transform:'none'},{transform:'translateY(-14px) rotate(-20deg)',offset:.15},{transform:'translateY('+(innerHeight-r.top+40)+'px) rotate(540deg)'}],{duration:900,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).onfinish=()=>{ghost.remove();setTimeout(()=>{s.style.visibility='';art.animate([{transform:'translateY(-30px)',opacity:0},{transform:'translateY(4px)',opacity:1,offset:.7},{transform:'none'}],500);delete s.dataset.busy},700)};
},true);
})();
