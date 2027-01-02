'use strict';
(()=>{
const view=window.noteView;
if(view)window.noteView=(n,load,mine)=>{view(n,load,mine);if(mine||!n?.username)return;
 const d=[...document.querySelectorAll('dialog[open]')].pop(),box=d?.querySelector('.mb');if(!box||box.querySelector('.nt-reply'))return;
 const i=h('input',{className:'inp',placeholder:'Reply to '+n.username,maxLength:200}),msg=h('small');
 const send=async text=>{if(!text.trim())return;try{await api('messages/'+encodeURIComponent(n.username),{body:'Replied to your note "'+(n.body||'')+'": '+text.trim()});i.value='';msg.textContent='Reply sent'}catch(e){msg.textContent=e.error||'Could not send'}};
 i.onkeydown=e=>{if(e.key==='Enter')send(i.value)};
 box.append(h('div',{className:'nt-reply'},h('div',{className:'nt-chips'},...['Love this','So true','Tell me more'].map(t=>h('button',{type:'button',className:'nt-chip',onclick:()=>send(t)},t))),h('div',{className:'nt-row'},i,h('button',{type:'button',className:'btn pri',onclick:()=>send(i.value)},'Send')),msg))};
function editor(){document.querySelectorAll('dialog .ig-text,textarea.note-editor').forEach(t=>{if(t.dataset.nt)return;t.dataset.nt=1;
 const count=h('small',{className:'nt-count'}),paint=()=>count.textContent=t.value.length+'/60';
 const chips=h('div',{className:'nt-chips'},...['Studying','Gaming now','Listening to music','Free to chat','Busy today'].map(x=>h('button',{type:'button',className:'nt-chip',onclick:()=>{t.value=x;t.dispatchEvent(new Event('input',{bubbles:true}))}},x)));
 t.addEventListener('input',paint);paint();t.after(count,chips)})}
new MutationObserver(editor).observe(document.body,{childList:true,subtree:true});
})();
