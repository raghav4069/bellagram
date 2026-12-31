'use strict';
(()=>{
const root=document.documentElement;let fx;
function make(){
 const box=document.createElement('div');box.className='sp-fx';
 const lava=document.createElement('div');lava.className='sp-lava';lava.append(...[1,2,3].map(()=>document.createElement('i')));
 for(let n=0;n<10;n++){const e=document.createElement('b');e.style.cssText='left:'+(n*10+3)+'%;animation-delay:-'+(n*1.7%9)+'s;animation-duration:'+(7+n%4)+'s';lava.append(e)}
 const s=document.createElement('div');s.className='sp-spider';
 s.innerHTML='<svg viewBox="0 0 64 64" width="42" height="42" fill="none" stroke="#ff5a36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><g class="sp-a"><path d="M26 28 14 20 8 8M26 33 10 30 3 20M38 37 54 42 60 54M38 42 48 52 50 62"/></g><g class="sp-b"><path d="M38 28 50 20 56 8M38 33 54 30 61 20M26 37 10 42 4 54M26 42 16 52 14 62"/></g><g fill="#140405"><ellipse cx="32" cy="42" rx="9" ry="12"/><circle cx="32" cy="25" r="7"/></g></svg>';
 box.append(lava,s);return box;
}
function sync(){const on=root.dataset.theme==='spidey';if(on&&!fx)document.body.append(fx=make());else if(!on&&fx){fx.remove();fx=null}}
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});sync();
})();
