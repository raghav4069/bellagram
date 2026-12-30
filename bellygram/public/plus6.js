'use strict';
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
function hideDlg(){const inp=h('input',{className:'inp',placeholder:'Usernames, separated by commas'}),msg=h('small');
 const save=async()=>{const list=[...new Set(inp.value.toLowerCase().split(/[\s,@]+/).filter(Boolean))];try{await api('settings',{storyHide:list});msg.textContent='Saved. Hidden from '+list.length+' people.'}catch(e){msg.textContent=e.error||'Could not save'}};
 const d=modal([h('div',{className:'mt'},'Hide story from'),h('small',{},'Saving replaces the previous list.'),inp,msg,h('button',{className:'btn pri full',onclick:save},'Save'),h('button',{className:'btn full',onclick:()=>d.close()},'Close')])}
async function privacy(){const next=!ME.private;if(!confirm(next?'Make your account private?':'Make your account public?'))return;try{await api('me/private',{private:next});ME.private=next;alert(next?'Account is private.':'Account is public.')}catch(e){alert(e.error||'Could not change')}}
async function blocked(){try{const l=await api('lists/blocked');alert(l.length?'Blocked: '+l.map(x=>x.username).join(', '):'You have not blocked anyone.')}catch(e){alert(e.error||'Could not load')}}
const setType=async t=>{try{const cur=(await api('settings',{})).accountType,next=cur===t?'personal':t;await api('settings',{accountType:next});alert('Account type: '+next)}catch(e){alert(e.error||'Could not change')}};
async function insights(){try{const p=await api('profile/'+encodeURIComponent(me));const d=modal([h('div',{className:'mt'},'Insights'),...[['Followers',p.followers],['Following',p.following]].map(([k,v])=>h('div',{className:'sr'},h('div',{className:'st'},k),h('b',{},String(v??0)))),h('button',{className:'btn full',onclick:()=>d.close()},'Close')])}catch(e){alert(e.error||'Could not load insights')}}
const ACT={'Creator account':['Switch',()=>setType('creator')],'Business account':['Switch',()=>setType('business')],'Insights':['View',insights],'Hide story from selected people':['Choose',hideDlg],'Account privacy':['Change',privacy],'Blocked accounts':['View',blocked],'Report a problem':['Open',()=>reportDlg()]};
function scan(){
 $$('#view p').forEach(p=>{if(p.textContent.startsWith('Professional creator and business'))p.textContent='Choose your account type and view basic insights. Tap Switch again to go back to personal.'});
 $$('#view .sr').forEach(r=>{const tag=r.querySelector(':scope>.mut'),name=r.querySelector(':scope>.st')?.textContent;if(tag?.textContent!=='Not available'||!ACT[name])return;tag.replaceWith(h('button',{className:'btn',type:'button',onclick:ACT[name][1]},ACT[name][0]))});
 $$('#view h2,#view h3,#view b,#view .mt').forEach(t=>{if(!/^(Create your theme|Saved themes)$/.test(t.textContent.trim()))return;let n=t;do{n.classList.add('px-gone');n=n.nextElementSibling}while(n&&!/Saved themes|Glass appearance/.test(n.textContent))});
 $$('#view button').forEach(b=>{if(b.textContent.trim()==='Delete'&&[...b.parentElement.children].some(c=>c.textContent.trim()==='Save'))b.parentElement.classList.add('px-wrap')});
 const fest=document.documentElement.dataset.newYear==='on';let sky=document.querySelector('.ny-sky');
 if(fest&&!sky){sky=h('div',{className:'ny-sky'});for(let i=0;i<18;i++){const p=h('i');p.style.cssText='left:'+(i*5.6)+'%;animation-delay:-'+(i*1.3%7)+'s;animation-duration:'+(6+i%4)+'s';sky.append(p)}document.body.append(sky)}else if(!fest)sky?.remove();
}
let queued=0;const run=()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;scan()})};
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
new MutationObserver(run).observe(document.documentElement,{attributes:true,attributeFilter:['data-new-year']});run();
})();
