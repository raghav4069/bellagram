'use strict';
const $=s=>document.querySelector(s);
const I18N={
 hi:{Home:'होम',Search:'खोजें',Reels:'रील्स',Messages:'संदेश',Notifications:'सूचनाएँ',Create:'बनाएँ',Profile:'प्रोफ़ाइल',More:'और',Settings:'सेटिंग्स','Settings and privacy':'सेटिंग्स और गोपनीयता','Settings and privacy':'सेटिंग्स और गोपनीयता','Your activity':'आपकी गतिविधि',Saved:'सेव किए गए','Switch appearance':'थीम बदलें','Report a problem':'समस्या की रिपोर्ट करें','Switch accounts':'खाते बदलें','Log out':'लॉग आउट','Tags and mentions':'टैग और मेंशन','Allow tags from':'कौन टैग कर सकता है','Allow mentions from':'कौन मेंशन कर सकता है',Everyone:'सभी','Followers & following':'फ़ॉलोअर्स और फ़ॉलोइंग','Only following':'केवल फ़ॉलो किए गए',Sharing:'शेयरिंग','Allow resharing to stories':'स्टोरी में दोबारा शेयर करने दें','Allow sharing in messages':'मैसेज में शेयर करने दें','Allow downloads':'डाउनलोड की अनुमति दें','Content preferences':'कंटेंट प्राथमिकताएँ','Content level':'कंटेंट स्तर','Hide pornography and nudity':'अश्लील और नग्न सामग्री छिपाएँ','Topics you are interested in':'आपकी पसंद के विषय','Creator subscriptions':'क्रिएटर सब्सक्रिप्शन','Archiving and downloading':'आर्काइव और डाउनलोड','Save stories to archive':'स्टोरी को आर्काइव में सेव करें','Save original photos':'मूल फ़ोटो सेव करें','Download your information':'अपनी जानकारी डाउनलोड करें',Language:'भाषा','Save language':'भाषा सेव करें','Belly Verified':'बेली वेरिफ़ाइड','QR code':'QR कोड',Help:'मदद','Download QR code':'QR कोड डाउनलोड करें','Copy profile link':'प्रोफ़ाइल लिंक कॉपी करें','Bellygram Help Centre':'बेलीग्राम सहायता केंद्र','Report a problem':'समस्या की रिपोर्ट करें',Cancel:'रद्द करें',Save:'सेव करें',Delete:'हटाएँ',Close:'बंद करें'},
 fr:{Home:'Accueil',Search:'Rechercher',Reels:'Reels',Messages:'Messages',Notifications:'Notifications',Create:'Créer',Profile:'Profil',More:'Plus',Settings:'Paramètres','Settings and privacy':'Paramètres et confidentialité','Your activity':'Votre activité',Saved:'Enregistrés','Switch appearance':'Changer le thème','Report a problem':'Signaler un problème','Switch accounts':'Changer de compte','Log out':'Se déconnecter','Tags and mentions':'Tags et mentions','Allow tags from':'Autoriser les tags de','Allow mentions from':'Autoriser les mentions de',Everyone:'Tout le monde','Followers & following':'Abonnés et abonnements','Only following':'Abonnements uniquement',Sharing:'Partage','Allow resharing to stories':'Autoriser le partage dans les stories','Allow sharing in messages':'Autoriser le partage par message','Allow downloads':'Autoriser les téléchargements','Content preferences':'Préférences de contenu','Content level':'Niveau de contenu','Hide pornography and nudity':'Masquer le contenu explicite','Topics you are interested in':'Vos centres d’intérêt','Creator subscriptions':'Abonnements aux créateurs','Archiving and downloading':'Archivage et téléchargement','Save stories to archive':'Archiver les stories','Save original photos':'Enregistrer les photos originales','Download your information':'Télécharger vos données',Language:'Langue','Save language':'Enregistrer la langue','Belly Verified':'Belly Verified','QR code':'Code QR',Help:'Aide','Download QR code':'Télécharger le code QR','Copy profile link':'Copier le lien du profil','Bellygram Help Centre':'Centre d’aide Bellygram',Cancel:'Annuler',Save:'Enregistrer',Delete:'Supprimer',Close:'Fermer'},
 raj:{Home:'घर',Search:'खोजो',Reels:'रील्स',Messages:'संदेसा',Notifications:'सूचना',Create:'बणाओ',Profile:'प्रोफाइल',More:'और',Settings:'सेटिंग', 'Settings and privacy':'सेटिंग अर निजता','Your activity':'थारी गतिविधि',Saved:'सहेज्या', 'Switch appearance':'रूप बदलो','Report a problem':'दिक्कत बतावो','Switch accounts':'खाता बदलो','Log out':'बाहर निकलो','Tags and mentions':'टैग अर मेंशन','Allow tags from':'कुण टैग कर सके', 'Allow mentions from':'कुण मेंशन कर सके',Everyone:'सब कोई','Followers & following':'फॉलोअर अर फॉलोइंग','Only following':'जिणने फॉलो करो',Sharing:'शेयरिंग','Allow resharing to stories':'स्टोरी में फेर शेयर करबा दो','Allow sharing in messages':'मैसेज में शेयर करबा दो','Allow downloads':'डाउनलोड करबा दो','Content preferences':'कंटेंट पसंद','Content level':'कंटेंट स्तर','Hide pornography and nudity':'अनुचित सामग्री छुपाओ','Topics you are interested in':'थारी पसंद रा विषय','Creator subscriptions':'क्रिएटर सदस्यता','Archiving and downloading':'आर्काइव अर डाउनलोड','Save stories to archive':'स्टोरी आर्काइव में राखो','Save original photos':'असली फोटो राखो','Download your information':'थारी जानकारी डाउनलोड करो',Language:'भाषा','Save language':'भाषा सहेजो','Belly Verified':'बेली वेरिफाइड','QR code':'QR कोड',Help:'मदद','Download QR code':'QR कोड डाउनलोड करो','Copy profile link':'प्रोफाइल लिंक कॉपी करो','Bellygram Help Centre':'बेलीग्राम मदद केंद्र',Cancel:'रद्द करो',Save:'सहेजो',Delete:'हटाओ',Close:'बंद करो'}
};
const translate=x=>I18N[localStorage.bellyLanguage||'en']?.[x]||x;
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p)){if(v===undefined||v===null||v===false)continue;if(a=='style')e.style.cssText=v;else if(a=='dataset')Object.assign(e.dataset,v);else e[a]=typeof v==='string'&&['placeholder','title','aria-label'].includes(a)?translate(v):v}e.append(...k.flat(9).filter(x=>x!=null&&x!==false).map(x=>typeof x==='string'?translate(x):x));return e};
const CATS={comedy:'😂',gaming:'🎮',music:'🎵',food:'🍜',sports:'⚽',tech:'💡'};
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

/* ---------- icons ---------- */
const P={home:'<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h4v-6h3v6h4a1 1 0 0 0 1-1V9.5"/>',search:'<circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 4.3 4.3"/>',reels:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m3.5 9 17 0M8 4l3 5M15 4l3 5"/><path d="m10 12 5 3-5 3z"/>',chat:'<path d="M21 4 3.8 10.7a1 1 0 0 0 .1 1.9l6.6 2.1 2.1 6.6a1 1 0 0 0 1.9.1L21 4Z"/><path d="m10.5 14.5 4.2-4.2"/>',
 me:'<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="9" r="3.1"/><path d="M5.8 19.2c.8-3.1 3.1-4.8 6.2-4.8s5.4 1.7 6.2 4.8"/>',heart:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',open:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12l5 5 9-10"/>',
 back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',create:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
 activity:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',bookmark:'<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 report:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4M12 14h.01"/>',switch:'<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',comment:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
 close:'<path d="M18 6L6 18M6 6l12 12"/>',request:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',play:'<path d="M7 4l13 8-13 8z"/>'};
P.more='<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>';P.notif=P.heart;P.mic='<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>';P.phone='<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>';P.video='<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>';P['volume-2']='<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>';P['volume-x']='<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="m17 9 5 6m0-6-5 6"/>'; 
const ic=(n,sz=24)=>h('span',{style:'display:inline-flex',innerHTML:`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`});
const avatarCache=Object.create(null);const av=(n,cls='')=>{const e=h('div',{className:'av '+cls,title:n||''});if(avatarCache[n])e.append(h('img',{src:avatarCache[n],alt:(n||'')+' profile photo'}));else e.append(h('span',{className:'avatar-placeholder',innerHTML:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="13"/><path d="M8 60c1-15 10-23 24-23s23 8 24 23z"/></svg>'}));return e};

/* ---------- state / api ---------- */
const store={get accounts(){try{return JSON.parse(localStorage.accounts||'[]')}catch{return[]}},set accounts(v){localStorage.accounts=JSON.stringify(v)}};
let tok=localStorage.t,me=localStorage.me,view='home',adminTab='users',adminSearchTimer=null,pu='',peer='',ME={},S={},rq={tab:'foryou',platform:'',category:'',search:''},ws,wsAuthenticated=false,redraw=()=>{};
async function api(p,body,method){const f=body instanceof FormData,r=await fetch('/api/'+p,{method:method||(body?'POST':'GET'),headers:{Authorization:'Bearer '+tok,...(body&&!f&&{'Content-Type':'application/json'})},body:f?body:body&&JSON.stringify(body)}),d=await r.json().catch(()=>({}));
 if(r.status==401&&tok){logout();throw d}if(!r.ok)throw d;return d}
const post_=async(p,b)=>{const r=await fetch('/api/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}),d=await r.json().catch(()=>({}));if(!r.ok)throw d;return d};
function setSession(t,u){tok=localStorage.t=t;me=localStorage.me=u;store.accounts=[{u,t},...store.accounts.filter(x=>x.u!=u)]}
function logout(){try{fetch('/api/logout',{method:'POST',headers:{Authorization:'Bearer '+tok},keepalive:true})}catch{}store.accounts=store.accounts.filter(x=>x.u!=me);delete localStorage.t;delete localStorage.me;location.reload()}
const ago=t=>{if(!t)return'';const s=(Date.now()-new Date(t))/1000;return s<3600?Math.max(1,s/60|0)+'m':s<86400?(s/3600|0)+'h':(s/86400|0)+'d'};
const cnt=n=>S.hideCounts?'':n;
const user=n=>{pu=n;go('me')},nameLink=n=>h('b',{style:'cursor:pointer',onclick:()=>user(n)},n);
const reduce=()=>!!S.reduceMotion;
function playBellygramEntrance(){
 const app=document.getElementById('app');
 if(!app||app.hidden)return;
 app.classList.remove('bellygram-entrance');
 void app.offsetWidth;
 requestAnimationFrame(()=>app.classList.add('bellygram-entrance'));
}
function applyNewYearTheme(){
 document.documentElement.dataset.newYear=localStorage.bellyNewYearTheme==='on'?'on':'off';
 playBellygramEntrance();
}
const bellygramEntranceRoot=document.getElementById('app');
if(bellygramEntranceRoot&&'MutationObserver'in window){
 new MutationObserver(()=>{
  if(!bellygramEntranceRoot.hidden)playBellygramEntrance();
 }).observe(bellygramEntranceRoot,{attributes:true,attributeFilter:['hidden']});
}
applyNewYearTheme();

/* ---------- dialogs ---------- */
function modal(content,cls=''){const d=h('dialog',{className:'md '+cls},h('div',{className:'mb'},content));d.onclose=()=>d.remove();d.addEventListener('click',e=>{if(e.target==d)d.close()});document.body.append(d);d.showModal();return d}
function openAvatarPreview(src,username='Profile photo'){
 if(!src)return;
 const photo=h('img',{src,alt:username+' profile photo',className:'profile-photo-full'});
 const stage=h('div',{className:'profile-photo-stage'},photo);
 const zoom=h('input',{type:'range',className:'profile-photo-zoom',min:100,max:300,step:10,value:100,'aria-label':'Zoom profile photo'});
 const apply=()=>{photo.style.transform='scale('+Number(zoom.value)/100+')'};
 zoom.oninput=apply;
 let lastTap=0;
 photo.addEventListener('click',()=>{const now=Date.now();if(now-lastTap<320){zoom.value=Number(zoom.value)>100?100:200;apply()}lastTap=now});
 const d=modal([h('div',{className:'profile-photo-head'},h('b',{},username),h('button',{className:'ib',title:'Close photo preview','aria-label':'Close photo preview',onclick:()=>d.close()},ic('close',20))),stage,h('div',{className:'profile-photo-zoom-row'},ic('search',17),zoom,h('span',{className:'sm'},'Zoom'))],'profile-photo-viewer');
 d.addEventListener('wheel',e=>{e.preventDefault();zoom.value=Math.max(100,Math.min(300,Number(zoom.value)+(e.deltaY<0?10:-10)));apply()},{passive:false});
}
document.addEventListener('click',e=>{
 const avatar=e.target.closest?.('.av');
 if(!avatar)return;
 const img=avatar.querySelector('img');
 const src=img?.currentSrc||img?.src||avatarCache[avatar.title||''];
 if(!src)return;
 e.preventDefault();e.stopPropagation();openAvatarPreview(src,avatar.title||'Profile photo');
});
function confirmDlg(title,text,okLabel,fn){const d=modal([h('div',{className:'mt'},title),h('div',{className:'mut',style:'text-align:center'},text),h('button',{className:'btn pri full',onclick:async()=>{d.close();await fn()}},okLabel),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')])}


window.bellygramHandleBack=function(){
 const dialogs=[...document.querySelectorAll('dialog[open]')];
 if(dialogs.length){dialogs[dialogs.length-1].close();return true}
 if(view==='chat'&&peer){peer='';document.querySelector('.dm')?.classList.remove('mobile-thread');setChatNavigationHidden(false);draw();return true}
 const stack=window.__bgRouteStack||[];
 if(stack.length){restoreNavState(stack.pop());return true}
 if(view!=='home'){go('home',true);return true}
 return true
};
function armBellygramBackTrap(){try{history.pushState({bellygramApp:true},'',location.href)}catch{}}
if(!window.__bgBackTrapInstalled){window.__bgBackTrapInstalled=true;addEventListener('popstate',()=>{if(window.__bgBackTrapBusy)return;window.__bgBackTrapBusy=true;if(tok){if(view==='chat'&&peer){peer='';document.querySelector('.dm')?.classList.remove('mobile-thread');document.documentElement.classList.remove('chat-open');draw()}else window.bellygramHandleBack?.();armBellygramBackTrap()}setTimeout(()=>{window.__bgBackTrapBusy=false},0)});if(tok)armBellygramBackTrap()}

/* ---------- auth screen ---------- */
function dobPicker(){const yr=new Date().getFullYear(),
 m=h('select',{className:'inp','aria-label':'Month'},h('option',{value:''},'Month'),MONTHS.map((x,i)=>h('option',{value:i+1},x))),
 d=h('select',{className:'inp','aria-label':'Day'},h('option',{value:''},'Day'),[...Array(31)].map((_,i)=>h('option',{value:i+1},String(i+1)))),
 y=h('select',{className:'inp','aria-label':'Year'},h('option',{value:''},'Year'),[...Array(121)].map((_,i)=>h('option',{value:yr-i},String(yr-i))));
 return{el:h('div',{className:'dob'},m,d,y),value(){if(!m.value||!d.value||!y.value)return null;const iso=`${y.value}-${m.value.padStart(2,'0')}-${d.value.padStart(2,'0')}`,t=new Date(iso+'T00:00:00Z');return t.toISOString().slice(0,10)==iso?iso:'invalid'}}}
const ageOf=iso=>{const t=new Date(iso+'T00:00:00Z'),n=new Date();let a=n.getUTCFullYear()-t.getUTCFullYear();if(n.getUTCMonth()<t.getUTCMonth()||(n.getUTCMonth()==t.getUTCMonth()&&n.getUTCDate()<t.getUTCDate()))a--;return a};
function authScreen(mode='login'){const box=$('#auth'),err=h('div',{className:'err',role:'alert'}),
 u=h('input',{className:'inp',placeholder:'Username',autocomplete:'username',autocapitalize:'none'}),p=h('input',{className:'inp',type:'password',placeholder:'Password',autocomplete:mode=='login'?'current-password':'new-password'}),dp=dobPicker(),cs=countrySelect();
 const go_=async()=>{err.textContent='';const username=u.value.trim().toLowerCase(),body={username,password:p.value};
  if(mode=='register'){const dob=dp.value();if(!dob){err.textContent='Enter your date of birth';return}if(dob=='invalid'){err.textContent='Enter a valid date of birth';return}
   const a=ageOf(dob);if(a<0||a>120){err.textContent='Enter a valid date of birth';return}if(a<13){err.textContent='You must be at least 13 years old to create an account';return}body.dob=dob;if(!cs.value){err.textContent='Choose your country';return}body.country=cs.value}
  try{const r=await post_(mode,body);setSession(r.token,username);location.reload()}catch(e){err.textContent=e.error||'Something went wrong'}};
 [u,p].forEach(i=>i.onkeydown=e=>{if(e.key=='Enter')go_()});
 const saved=store.accounts.map(a=>h('button',{className:'btn full',onclick:()=>{tok=localStorage.t=a.t;me=localStorage.me=a.u;location.reload()}},'Continue as '+a.u));
 box.replaceChildren(h('div',{className:'au'},
  h('div',{className:'card'},h('div',{className:'auth-brand'},h('img',{src:'/logo.svg?v=greenmark-20261222',alt:'Bellygram logo'}),h('div',{className:'logo-t'},'Bellygram')),
   mode=='register'?h('div',{className:'sub'},'Sign up to see photos and reels from your friends.'):null,
   u,p,mode=='register'?[h('div',{className:'sm',style:'font-weight:600;margin-top:6px'},'Birthday'),dp.el,h('div',{className:'fine'},'Add your own date of birth. This won\u2019t be part of your public profile.'),h('div',{className:'sm',style:'font-weight:600;margin-top:6px'},'Country'),cs]:null,
   err,h('button',{className:'btn pri full',onclick:go_},mode=='login'?'Log in':'Sign up'),saved.length?[h('hr'),...saved]:null),
  h('div',{className:'card plain'},mode=='login'?['Don\u2019t have an account? ',h('a',{className:'link',href:'#',onclick:e=>{e.preventDefault();authScreen('register')}},'Sign up')]:['Have an account? ',h('a',{className:'link',href:'#',onclick:e=>{e.preventDefault();authScreen('login')}},'Log in')]))) ;applyAppLogo()}

/* ---------- selectable Bellygram app marks ---------- */
const markShape=(variant)=> {
 const core='<path d="M25 24h48c23 0 37 13 37 34 0 12-5 21-14 27 11 5 17 14 17 26v3H25z" fill="url(#g)"/><path d="M42 43h29c9 0 14 5 14 13 0 7-5 12-13 13l-18 2v31H42z" fill="#17432c"/>';
 const plane='<path d="M38 70 94 48 74 100 62 82 50 91z" fill="url(#p)" stroke="#e5ffeb" stroke-width="2" stroke-linejoin="round"/><path d="m62 82 32-34" fill="none" stroke="#8df0aa" stroke-width="3" stroke-linecap="round"/>';
 const swoosh='<path d="M14 93c18 20 79 18 101-17" fill="none" stroke="#a9f4c2" stroke-width="4" stroke-linecap="round"/>';
 if(variant===1)return core+plane+swoosh;
 if(variant===2)return core+plane.replace('M38 70','M34 68').replace('94 48 74 100','98 42 73 104')+swoosh;
 if(variant===3)return core+plane+'<circle cx="95" cy="30" r="7" fill="#d6ffe4"/>'+swoosh;
 if(variant===4)return core+plane+'<path d="M17 84c25 18 68 16 94-5" fill="none" stroke="#d6ffe4" stroke-width="2" stroke-linecap="round"/>';
 if(variant===5)return core+plane+'<path d="M18 18h18M18 18v18M110 110H92m18 0V92" fill="none" stroke="#a9f4c2" stroke-width="4" stroke-linecap="round"/>'+swoosh;
 if(variant===6)return core+'<path d="M38 70 94 48 74 100 62 82 50 91z" fill="#fff" stroke="#e5ffeb" stroke-width="3" stroke-linejoin="round"/><path d="M62 82 94 48" stroke="#078b50" stroke-width="4" stroke-linecap="round"/>'+swoosh;
 if(variant===7)return core+plane+'<circle cx="64" cy="64" r="53" fill="none" stroke="#a9f4c2" stroke-opacity=".55" stroke-width="2"/>'+swoosh;
 if(variant===8)return core+plane+'<path d="M21 105c24 8 66 5 89-18" fill="none" stroke="#e5ffeb" stroke-width="2" stroke-linecap="round"/>';
 if(variant===9)return core+plane+'<path d="M16 64h8M104 64h8M64 16v8M64 104v8" stroke="#d6ffe4" stroke-width="3" stroke-linecap="round"/>'+swoosh;
 return core+plane+swoosh;
};
const APP_MARKS=Object.fromEntries(['emerald','mint','forest','glacier','motion','classic','halo','flow','spark','signature'].map((name,i)=>[name,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+(['#e5ffeb','#d9ffea','#b8f5cc','#e8fff0','#8cf0b0'][i%5])+'"/><stop offset=".5" stop-color="'+(['#55df82','#42cf78','#39c875','#6ce39a','#2abf70'][i%5])+'"/><stop offset="1" stop-color="'+(['#078b50','#087b49','#075d3b','#15965a','#087443'][i%5])+'"/></linearGradient><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d6ffe3"/></linearGradient></defs><rect x="4" y="4" width="120" height="120" rx="'+([34,30,38,26,34][i%5])+'" fill="'+(['#092218','#0b2b20','#071c16','#102a20','#09271b'][i%5])+'"/>'+markShape(i)+'</svg>']));
const APP_LOGO_COLORS=[['green','Green','none'],['blue','Blue','hue-rotate(105deg) saturate(1.12)'],['purple','Purple','hue-rotate(205deg) saturate(1.12)'],['pink','Pink','hue-rotate(245deg) saturate(1.08)'],['orange','Orange','hue-rotate(300deg) saturate(1.18)'],['red','Red','hue-rotate(330deg) saturate(1.18)']];
function applyAppLogo(){const key=localStorage.bellyAppLogo||'emerald',svg=APP_MARKS[key]||APP_MARKS.emerald,url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),color=APP_LOGO_COLORS.find(x=>x[0]===(localStorage.bellyLogoColor||'green'))||APP_LOGO_COLORS[0];document.querySelectorAll('.auth-brand img,.logo .lg-s,.newyear-header-logo,#bg-startup .bg-brand img').forEach(img=>{img.src=url;img.style.filter=color[2]});let fav=document.querySelector('link[rel="icon"]');if(fav)fav.href=url;document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach(m=>m.content=url)}
applyAppLogo();
/* ---------- shell: corner sidebar + More menu ---------- */
const NAV=[['home','Home'],['search','Search'],['reels','Reels'],['chat','Messages'],['me','Profile']];
function buildShell(){
 $('#sb').replaceChildren(h('div',{className:'logo',onclick:()=>{pu='';go('home')}},h('img',{className:'lg-s',src:'/logo.svg?v=greenmark-20261222',alt:'Bellygram logo'}),h('span',{className:'lg-f'},'Bellygram')),
  h('nav',{},...NAV.map(([v,t])=>h('button',{className:'ni n-'+v,dataset:{v},title:t,'aria-label':t,onclick:()=>{pu='';go(v)}},ic(v),h('span',{className:'lb'},t)))),
  h('button',{className:'ni nmore',title:'More','aria-label':'More',onclick:toggleMore},ic('menu'),h('span',{className:'lb'},'More')));
 $('#mtop').replaceChildren(h('div',{className:'newyear-header-left'},h('button',{className:'ib newyear-menu-button',title:'More','aria-label':'More',onclick:toggleMore},ic('menu')),h('div',{className:'logo-t newyear-header-brand',onclick:()=>go('home')},h('img',{className:'newyear-header-logo',src:'/logo.svg?v=greenmark-20261222',alt:'Bellygram logo'}),h('span',{className:'newyear-brand-name'},'Bellygram'),h('span',{className:'newyear-hanging-sign','aria-label':'Happy New Year'},'HAPPY NEW YEAR'))),h('div',{className:'newyear-header-actions'},h('button',{className:'ib',title:'Create',onclick:()=>go('create')},ic('create'))));
 let navToggle=document.getElementById('landscape-nav-toggle');
 if(!navToggle){navToggle=h('button',{id:'landscape-nav-toggle',type:'button',title:'Hide navigation','aria-label':'Hide navigation',onclick:e=>{e.stopPropagation();if(view==='reels'){const hidden=document.documentElement.classList.toggle('reels-actions-hidden');document.querySelectorAll('.reels-page .reel .rail').forEach(rail=>{rail.style.setProperty('display',hidden?'none':'flex','important');rail.style.setProperty('visibility',hidden?'hidden':'visible','important');rail.style.setProperty('opacity',hidden?'0':'1','important');rail.style.setProperty('pointer-events',hidden?'none':'auto','important')});navToggle.textContent=hidden?'‹':'›';navToggle.title=hidden?'Show reel actions':'Hide reel actions';navToggle.setAttribute('aria-label',navToggle.title)}else{const hidden=document.documentElement.classList.toggle('landscape-nav-hidden');navToggle.textContent=hidden?'‹':'›';navToggle.title=hidden?'Show navigation':'Hide navigation';navToggle.setAttribute('aria-label',navToggle.title)}}} ,'›');document.body.append(navToggle)}
 applyAppLogo()}
function toggleMore(e){e?.stopPropagation();if($('#mm')){closeMore();return}
 const dark=document.documentElement.dataset.a=='dark',item=(i,t,fn)=>h('button',{className:'mi',onclick:()=>{closeMore();fn()}},ic(i,20),t);
 document.body.append(h('div',{id:'mm',className:'mm',onclick:e=>e.stopPropagation()},item('settings','Settings',()=>{spanel=null;go('settings')}),item('bookmark','Saved',()=>go('saved')),
  item(dark?'sun':'moon','Switch appearance',toggleAppearance),...(ME.is_admin?[item('settings','Admin panel',()=>{adminTab='users';go('admin')})]:[]),item('report','Report a problem',reportDlg),h('hr'),item('switch','Switch accounts',switchDlg),item('logout','Log out',logout)))}
function closeMore(){$('#mm')?.remove();$('#sb')?.classList.remove('open')}
document.addEventListener('click',e=>{if($('#mm')&&!e.target.closest('#mm'))closeMore()});
function toggleAppearance(){const n=document.documentElement.dataset.a=='dark'?'light':'dark';localStorage.appearance=document.documentElement.dataset.a=n}
function showAppearanceSetup(){
 if(localStorage.appearanceSetupDone==='1')return;
 const mode=h('select',{className:'inp','aria-label':'Colour appearance'},h('option',{value:'dark'},'Dark'),h('option',{value:'light'},'Light'));
 const theme=h('select',{className:'inp','aria-label':'Colour theme'},...[['glass','Arctic Glass'],['instagram','Classic'],['rose','Rose'],['ocean','Ocean'],['forest','Forest'],['sunset','Sunset'],['lavender','Lavender'],['spidey','Spidey']].map(([v,n])=>h('option',{value:v},n)));
 mode.value=localStorage.appearance==='light'?'light':'dark';
 theme.value=['glass','instagram','rose','ocean','forest','sunset','lavender','spidey'].includes(localStorage.bellyTheme)?localStorage.bellyTheme:'ocean';
 const d=modal([
  h('div',{className:'appearance-setup-mark'},h('img',{src:'/logo.svg?v=greenmark-20261222',alt:'Bellygram logo'})),
  h('div',{className:'mt'},'Make Bellygram yours'),
  h('div',{className:'mut sm'},'Choose how Bellygram looks. You can change these options anytime in Settings.'),
  h('label',{className:'appearance-field'},'Appearance',mode),
  h('label',{className:'appearance-field'},'Theme',theme),
  h('button',{className:'btn pri full',onclick:()=>{
   localStorage.appearance=document.documentElement.dataset.a=mode.value;
   localStorage.bellyTheme=document.documentElement.dataset.theme=theme.value;
   localStorage.appearanceSetupDone='1';d.close();
  }},'Continue')
 ],'appearance-setup');
 d.addEventListener('cancel',e=>e.preventDefault());
}
function reportDlg(){const t=h('textarea',{className:'inp',placeholder:'What went wrong? Tell us what you were doing when it happened.',maxLength:2000}),msg=h('div',{className:'err'}),b=h('button',{className:'btn pri full',onclick:async()=>{b.disabled=true;msg.className='err';msg.textContent='';
  try{await api('report',{body:t.value});msg.className='ok';msg.textContent='Thanks \u2014 your report was sent.';t.value='';setTimeout(()=>d.close(),1400)}catch(e){msg.textContent=e.error||'Could not send';b.disabled=false}}},'Send report');
 const d=modal([h('div',{className:'mt'},'Report a problem'),h('div',{className:'mut sm'},'Tell us about a bug or something that isn\u2019t working. Your username is attached so we can follow up.'),t,msg,b,h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')])}
function switchDlg(){const err=h('div',{className:'err'}),u=h('input',{className:'inp',placeholder:'Username',autocapitalize:'none'}),p=h('input',{className:'inp',type:'password',placeholder:'Password'}),
 add=async()=>{err.textContent='';const username=u.value.trim().toLowerCase();try{const r=await post_('login',{username,password:p.value});setSession(r.token,username);location.reload()}catch(e){err.textContent=e.error||'Could not log in'}};p.onkeydown=e=>{if(e.key=='Enter')add()};
 const d=modal([h('div',{className:'mt'},'Switch accounts'),...store.accounts.map(a=>h('div',{className:'acc'},av(a.u,'md'),h('b',{className:'grow'},a.u),a.u==me?h('span',{className:'mut sm'},'Current'):h('button',{className:'btn pri',onclick:()=>{tok=localStorage.t=a.t;me=localStorage.me=a.u;location.reload()}},'Switch'))),
  h('hr'),h('div',{className:'sm',style:'font-weight:600'},'Log into an existing account'),u,p,err,h('button',{className:'btn pri full',onclick:add},'Log in'),
  h('button',{className:'btn full',onclick:()=>{delete localStorage.t;delete localStorage.me;location.reload()}},'Sign up with a new account')])}

/* ---------- navigation ---------- */
const prefs=()=>document.documentElement.classList.toggle('rm',!!S.reduceMotion);
function captureNavState(){const sels=['#view','.setl','.setr','.dml','.thr','.dmr','.admin-content'];return{view,spanel,pu,peer,scrollY:window.scrollY||0,viewTop:$('#view')?.scrollTop||0,positions:sels.map(sel=>{const e=document.querySelector(sel);return e?{sel,top:e.scrollTop,left:e.scrollLeft}:null}).filter(Boolean)}}
function pushNavState(){window.__bgRouteStack=window.__bgRouteStack||[];window.__bgRouteStack.push(captureNavState())}
function restoreNavState(s){if(!s)return;spanel=s.spanel??null;pu=s.pu||'';peer=s.peer||'';go(s.view||'home',true);requestAnimationFrame(()=>requestAnimationFrame(()=>{window.scrollTo(0,s.scrollY||0);const v=$('#view');if(v)v.scrollTop=s.viewTop||0;(s.positions||[]).forEach(p=>{const e=document.querySelector(p.sel);if(e){e.scrollTop=p.top||0;e.scrollLeft=p.left||0}});if(s.view==='chat'&&s.peer&&innerWidth<=767)document.querySelector('.dm')?.classList.add('mobile-thread')}))}
function setChatNavigationHidden(hidden){
 document.documentElement.classList.toggle('chat-open',!!hidden);
 ['sb','mtop','landscape-nav-toggle'].forEach(id=>{
  const el=document.getElementById(id);if(!el)return;
  if(hidden){el.style.setProperty('display','none','important');el.setAttribute('aria-hidden','true')}
  else{el.style.removeProperty('display');el.removeAttribute('aria-hidden')}
 });
}
function go(v,fromBack=false){setChatNavigationHidden(v==='chat'&&!!peer);if(v=='create'){createDlg();return}if(!fromBack&&v!==view)pushNavState();closeMore();view=v;try{sessionStorage.setItem('bg:last-route',JSON.stringify({view:v,pu,spanel,peer:view==='chat'?peer:''}))}catch{}document.documentElement.classList.toggle('reels-active',v=='reels');document.documentElement.classList.remove('reels-actions-hidden');if(v==='reels'&&matchMedia('(orientation:landscape)').matches)document.documentElement.classList.add('reels-actions-hidden');if(v!=='reels')document.documentElement.classList.remove('landscape-nav-hidden');const navArrow=document.getElementById('landscape-nav-toggle');if(navArrow){const showActions=v==='reels'&&matchMedia('(orientation:landscape)').matches;navArrow.textContent=showActions?'‹':'›';navArrow.title=v==='reels'?(showActions?'Show reel actions':'Hide reel actions'):'Hide navigation';navArrow.setAttribute('aria-label',navArrow.title)}
 document.querySelectorAll('.sb [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v==v&&(v!='me'||!pu||pu==me)));
 const m=$('#view');m.className=v=='settings'?'flush':'';m.replaceChildren();scrollTo(0,0);({home,search,reels,chat,notif:notifs,me:profile,settings,activity,saved,admin})[v]();requestAnimationFrame(syncHomeCallBar)}
const isVid=m=>!!m&&/mp4|webm$/.test(m);
const reelDescription=t=>{const words=String(t||'').trim().split(/\s+/);return words.length>=4?words.slice(0,3).join(' ')+'…':String(t||'')};
function followBtn(n,on=false,after,req=false){const lab=r=>r.following?'Following':r.requested?'Requested':'Follow',b=h('button',{className:on||req?'btn':'btn pri',onclick:async()=>{try{const r=await api(`people/${n}/follow`,{});b.textContent=lab(r);b.className=r.following||r.requested?'btn':'btn pri';after?.()}catch{}}},on?'Following':req?'Requested':'Follow');return b}

/* ---------- home / posts ---------- */
async function home(){const feed=h('div'),side=h('aside',{className:'side'}),
 stories=storiesRow();
 $('#view').append(h('div',{className:'hm'},h('div',{},stories,feed),side));
 side.append(h('div',{className:'srow'},av(me,'md'),h('div',{className:'grow'},nameLink(me)),h('button',{className:'link sm',onclick:switchDlg},'Switch')),h('b',{className:'mut'},'Suggested for you'));
 api('suggested').then(l=>side.append(...l.map(u=>h('div',{className:'srow'},av(u.username),h('div',{className:'grow'},nameLink(u.username)),followBtn(u.username))),h('div',{className:'mut sm'},'\u00a9 2026 Bellygram'))).catch(()=>{});
 const [ps,rs]=await Promise.all([api('posts'),api('reels?page=0')]);
 const cards=ps.map(p=>({id:'p'+p.id,created:p.created,node:post(p)}));
 rs.forEach(r=>cards.push({id:'r'+r.id,created:r.added||r.created||'',node:homeReelCard(r)}));
 cards.sort((a,b)=>new Date(b.created||0)-new Date(a.created||0));
 feed.replaceChildren(...(cards.length?cards.map(x=>x.node):[h('div',{className:'empty'},h('h3',{},'No posts or reels yet'),'Share a post, story or reel to get started.')]))}
let homeReelObserver=null;
function observeHomeReel(card,el,r){
 if(!homeReelObserver)homeReelObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  const item=entry.target.__homeMedia;if(!item)return;const active=entry.isIntersecting&&entry.intersectionRatio>=.62;
  if(active&&!item.recorded&&item.r.id){item.recorded=true;api('reels/'+item.r.id+'/open',{}).catch(()=>{})}
  if(item.r.platform==='bellygram'){if(active)item.el.play?.().catch(()=>{});else item.el.pause?.()}
  else if(item.r.platform==='youtube'){
   if(active&&!item.started){item.started=true;item.el.src='https://www.youtube-nocookie.com/embed/'+item.r.ref+'?playsinline=1&rel=0&autoplay=1&mute=1&enablejsapi=1'}
   else if(active&&item.started){try{item.el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}), '*')}catch{}}
   else if(!active&&item.started){try{item.el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), '*')}catch{}}
  }else if(item.r.platform==='instagram'){
   if(active&&!item.started){item.started=true;item.el.src='https://www.instagram.com/reel/'+encodeURIComponent(item.r.ref)+'/embed/'}
   else if(!active&&item.started){item.el.src='about:blank';item.started=false}
  }
 }),{threshold:[0,.25,.5,.62,.8,1]});
 card.__homeMedia={el,r,started:false,recorded:false};homeReelObserver.observe(card);
}
function homeReelCard(r){
 const card=h('article',{className:'post home-reel-card'}),media=h('div',{className:'home-reel-media'});let el;
 if(r.platform==='youtube')el=h('iframe',{src:'https://www.youtube-nocookie.com/embed/'+r.ref+'?playsinline=1&rel=0&enablejsapi=1',title:r.title||'YouTube Short',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,loading:'lazy'});
 else if(r.platform==='instagram')el=h('iframe',{src:'about:blank',title:r.title||'Instagram Reel',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,loading:'lazy'});
 else if(r.platform==='bellygram')el=h('video',{src:r.ref,poster:r.thumb||'',controls:true,playsInline:true,preload:'metadata',loop:true});
 else el=player(r);
 media.append(el);
 card.append(h('div',{className:'ph'},av(r.creator),r.platform==='spotify'?h('b',{},'Spotify'):nameLink(r.creator),h('span',{className:'badge'},r.platform),h('span',{className:'grow'}),h('button',{className:'btn',onclick:()=>{rq={tab:'foryou',platform:r.platform,category:'',search:''};go('reels')}},'More reels')),
  media,h('div',{className:'pbody'},h('b',{},r.title||'Reel'),r.description?h('div',{className:'tx'},reelDescription(r.description)):null,h('div',{className:'tx'},(r.tags||[]).map(t=>'#'+t).join(' '))));
 if(r.platform==='bellygram'||r.platform==='youtube'||r.platform==='instagram')observeHomeReel(card,el,r);
 return card
}
function post(p){
 const art=h('article',{className:'post'}),likes=h('div',{style:'font-weight:700'}),
 heart=h('button',{className:'ab heart',title:'Like',onclick:async()=>{try{await api(`posts/${p.id}/like`,{});p.liked=!p.liked;p.likes+=p.liked?1:-1;paint()}catch{}}},ic('heart')),
 sv=h('button',{className:'ab sv',title:'Save',onclick:async()=>{try{p.saved=(await api(`saved/post/${p.id}`,{})).saved;paint()}catch{}}},ic('bookmark')),
 list=h('div'),inp=h('input',{placeholder:'Add a comment\u2026',maxLength:500}),pb=h('button',{disabled:true},'Post'),
 cbox=h('div',{className:'cm',hidden:true},list,h('div',{className:'cin'},inp,pb)),
 viewAll=h('button',{className:'mut',style:'text-align:left',onclick:()=>toggleC()});
 function paint(){heart.classList.toggle('on',!!p.liked);sv.classList.toggle('on',!!p.saved);likes.textContent=S.hideCounts||!p.likes?'':p.likes==1?'1 like':p.likes+' likes';
  viewAll.textContent=cbox.hidden?(p.comments?`View all ${p.comments} comments`:''):'Hide comments';viewAll.hidden=!viewAll.textContent}
 async function loadC(){const r=await api(`posts/${p.id}/comments`);p.comments=r.comments.length;
  list.replaceChildren(...(r.comments.length?r.comments.map(c=>h('div',{className:'c'},av(c.username),h('b',{},c.username),h('span',{},c.body),c.mine||p.username==me?h('button',{title:'Delete comment',onclick:async()=>{await api('comments/'+c.id,null,'DELETE');loadC()}},'Delete'):null)):[h('div',{className:'mut sm'},'No comments yet.')]));
  inp.disabled=!r.allowed;inp.placeholder=r.allowed?'Add a comment\u2026':'Comments are limited on this post';pb.disabled=!r.allowed||!inp.value.trim();paint()}
 async function toggleC(){cbox.hidden=!cbox.hidden;if(!cbox.hidden)await loadC();paint();if(!cbox.hidden)inp.focus()}
 inp.oninput=()=>pb.disabled=inp.disabled||!inp.value.trim();inp.onkeydown=e=>{if(e.key=='Enter'&&!pb.disabled)pb.click()};
 pb.onclick=async()=>{pb.disabled=true;try{await api(`posts/${p.id}/comments`,{body:inp.value});inp.value='';await loadC()}catch(e){inp.placeholder=e.error||'Could not comment'}};
 art.append(h('div',{className:'ph'},av(p.username),nameLink(p.username),h('span',{className:'mut'},'\u2022 '+ago(p.created)),p.close?h('span',{className:'cf'},'\u2605 Close friends'):null,h('span',{className:'grow'}),
   p.username==me?h('button',{className:'ib',title:'Delete post',onclick:()=>confirmDlg('Delete post?','This permanently removes the post along with its likes and comments.','Delete',async()=>{await api('posts/'+p.id,null,'DELETE');art.remove()})},ic('trash',20)):null),
  p.media?h(isVid(p.media)?'video':'img',{src:p.media,poster:p.thumb||'',controls:isVid(p.media),playsInline:true,preload:'metadata',alt:''}):null,
  p.song?h('div',{className:'post-song-wrap'},h('audio',{src:readSong(p.song).url,controls:true,preload:'none',className:'post-song'}),readSong(p.song).title?h('small',{},readSong(p.song).title+(readSong(p.song).artist?' · '+readSong(p.song).artist:'')):null):null,
  h('div',{className:'acts'},heart,h('button',{className:'ab',title:'Comment',onclick:()=>toggleC()},ic('comment')),h('button',{className:'ab',title:'Share',onclick:async()=>{await shareLink(location.origin+'/?u='+encodeURIComponent(p.username),p.username+' on Bellygram')}},ic('share')),h('span',{className:'grow'}),sv),
  h('div',{className:'pbody'},likes,p.body?h('div',{className:'tx'},h('b',{},p.username+' '),p.body):null,viewAll),cbox);
 paint();return art}

/* ---------- lightbox / tiles / explore ---------- */
function lightbox(it){const yt=it.kind=='yt',rl=it.kind=='reel';
 const frameStyle=it.isShort?'display:block;width:auto;height:min(82dvh,760px);min-height:50dvh;max-width:calc(100vw - 24px);aspect-ratio:9/16;border:0;border-radius:14px;background:#000;margin:0 auto':'display:block;width:100%;height:auto;max-height:82dvh;aspect-ratio:16/9;min-height:50dvh;border:0;border-radius:14px;background:#000';
 const frame=yt?h('iframe',{className:it.isShort?'discover-reel-youtube-short':'',src:'https://www.youtube-nocookie.com/embed/'+it.ref+'?playsinline=1&autoplay=1&rel=0&modestbranding=1',style:frameStyle,referrerPolicy:'strict-origin-when-cross-origin',allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',allowFullscreen:true,title:it.title||'YouTube video'}):null;
 const body=yt?h('div',{className:'discover-reel-player-stage'},frame):rl?h('div',{className:'pl discover-reel-player-stage'},player(it)):it.media?h(isVid(it.media)?'video':'img',{src:it.media,controls:true,autoplay:true,playsInline:true}):h('p',{className:'tx'},it.body);
 const d=modal([body,h('div',{className:'tx'},h('b',{},(it.username||it.creator)+' '),(yt||rl?it.title:it.media?it.body:'')||''),h('button',{className:'btn full',onclick:()=>d.close()},'Close')],'wide discover-reel-viewer');window.instgrm?.Embeds.process()}
function tile(it,extra){const bel=it.kind=='reel'&&it.platform=='bellygram',src=bel?it.ref:it.media,vid=isVid(src),
 t=h('div',{className:'tile',onclick:()=>lightbox(it)},it.kind=='yt'?h('img',{src:`https://i.ytimg.com/vi/${it.ref}/hqdefault.jpg`,alt:''}):src?h(vid?'video':'img',{src,poster:it.thumb||'',muted:true,preload:'metadata',alt:''}):h('span',{},it.kind=='reel'?'@'+it.creator+' \u00b7 reel':it.body));
 if(vid||it.kind=='yt'||it.kind=='reel')t.append(h('span',{className:'tt'},ic('reels',20)));if(extra)t.append(extra);return t}
async function search(){
 const out=h('div'),grid=h('div',{className:'xg'}),i=h('input',{className:'inp discover-search',placeholder:'Search Google, YouTube and Bellygram'});
 let timer,request=0,source=(localStorage.discoverSource||'both'),menuOpen=false;
 const clean=v=>String(v??'').replace(/\b(null|undefined)\b/gi,'').replace(/\s+/g,' ').trim();
 const menu=h('div',{className:'discover-source-menu',style:'position:relative;'});
 const menuBtn=h('button',{className:'btn discover-menu-button',type:'button',title:'Search sources','aria-label':'Choose search sources',style:'width:44px;height:42px;min-width:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px;'},...Array.from({length:3},()=>h('span',{style:'display:block;width:19px;height:2px;min-height:2px;background:currentColor;border-radius:2px;'})));
 const menuPanel=h('div',{className:'discover-source-options',style:'display:none;position:absolute;right:0;top:44px;z-index:30;min-width:170px;padding:8px;border:1px solid var(--line);border-radius:14px;background:var(--sec);box-shadow:0 12px 34px #0003;'});
 const options=[['both','Google + YouTube'],['google','Google only'],['youtube','YouTube only']];
 const renderOptions=()=>{menuPanel.replaceChildren(...options.map(([v,label])=>h('button',{className:'btn full'+(source===v?' pri':''),type:'button',style:'display:block;width:100%;margin:3px 0;text-align:left',onclick:()=>{source=v;localStorage.discoverSource=v;renderOptions();menuPanel.style.display='none';menuOpen=false;runSearch()}},label)))};
 menuBtn.onclick=()=>{menuOpen=!menuOpen;menuPanel.style.display=menuOpen?'block':'none'};
 renderOptions();menu.append(menuBtn,menuPanel);
 const section=(title,items,kind)=>{const valid=(items||[]).filter(x=>x&&x.url&&clean(x.title||x.snippet||x.creator||x.displayLink));return valid.length?[h('div',{className:'discover-section-title'},title),...valid.map(x=>{
  const label=clean(x.title)||'Open result',detail=clean(x.snippet||x.creator||x.displayLink);
  return h('a',{className:'srow discover-result',href:x.url,target:'_blank',rel:'noopener noreferrer'},
   x.thumb?h('img',{src:x.thumb,alt:'',loading:'lazy',style:'width:76px;height:52px;object-fit:cover;border-radius:9px'}):h('span',{className:'discover-reel-icon'},kind==='video'?'▶':'↗'),
   h('span',{className:'grow'},h('b',{},label),detail?h('small',{className:'mut'},detail):null),
   h('span',{className:'mut sm'},kind==='video'?'Watch':'Visit'));
 })]:[]};
 async function runSearch(){
  const q=i.value.trim(),id=++request;if(q.length<2){out.replaceChildren();return}
  out.replaceChildren(h('div',{className:'mut sm'},'Searching…'));
  const safe=encodeURIComponent(q),wantWeb=source!=='youtube',wantYoutube=source!=='google';
  const tasks=[api('discover/search?'+new URLSearchParams({q,source})),api('search?q='+safe),api('reels?'+new URLSearchParams({tab:'foryou',search:q,page:0}))];
  const results=await Promise.allSettled(tasks);if(id!==request)return;
  const global=results[0].status==='fulfilled'?results[0].value:{web:[],videos:[],otherVideos:[],errors:[results[0].reason?.error||'Search provider temporarily unavailable.']};
  const people=results[1].status==='fulfilled'&&Array.isArray(results[1].value)?results[1].value:[];
  const reels=results[2].status==='fulfilled'&&Array.isArray(results[2].value)?results[2].value:[];
  const blocks=[];
  if(wantWeb){
   blocks.push(...section('Google websites',global.web||[],'web'));
   blocks.push(...section('Other video results',global.otherVideos||[],'video'));
   blocks.push(h('a',{className:'srow discover-result',href:'https://www.google.com/search?q='+safe,target:'_blank',rel:'noopener noreferrer'},h('span',{className:'grow'},h('b',{},'Search Google'),h('small',{className:'mut'},'Open Google web results')),h('span',{className:'mut sm'},'Open')));
  }
  if(wantYoutube){
   const ytItems=(global.videos||[]).filter(v=>v&&v.url&&clean(v.title||v.snippet||v.creator));
   if(ytItems.length){blocks.push(h('div',{className:'discover-section-title'},'YouTube videos'));blocks.push(...ytItems.map(v=>{
    const match=String(v.url).match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{6,})/),id=match?.[1];
    const thumb=v.thumb||(id?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'');
    return h('button',{className:'srow discover-result discover-video-result',type:'button',onclick:()=>id&&lightbox({kind:'yt',ref:id,title:clean(v.title),creator:clean(v.creator),isShort:!!v.isShort})},
     thumb?h('img',{src:thumb,alt:'',loading:'lazy',style:'width:112px;height:70px;object-fit:cover;border-radius:10px;background:#000'}):h('span',{className:'discover-reel-icon'},'▶'),
     h('span',{className:'grow'},h('b',{},clean(v.title)||'YouTube video'),h('small',{className:'mut'},clean(v.creator||'YouTube')+(v.isShort?' · Short':''))),
     h('span',{className:'mut sm'},v.isShort?'Play Short':'Play'));
   }))}
   blocks.push(h('a',{className:'srow discover-result',href:'https://www.youtube.com/results?search_query='+safe,target:'_blank',rel:'noopener noreferrer'},h('span',{className:'grow'},h('b',{},'Search YouTube'),h('small',{className:'mut'},'Open YouTube video results')),h('span',{className:'mut sm'},'Open')));
  }
  if(people.length){blocks.push(h('div',{className:'discover-section-title'},'Bellygram people'));blocks.push(...people.filter(u=>u&&clean(u.username)).map(u=>h('div',{className:'srow discover-result'},av(u.username,'md'),h('div',{className:'grow'},nameLink(u.username)),h('button',{className:'btn',onclick:()=>{peer=u.username;go('chat')}},'Message'))))}
  if(reels.length){blocks.push(h('div',{className:'discover-section-title'},'Bellygram reels'));blocks.push(...reels.filter(r=>r&&clean(r.title||r.creator)).map(r=>h('button',{className:'srow discover-result discover-reel-result',onclick:()=>{rq={tab:'foryou',platform:'',category:'',search:q};go('reels')}},h('span',{className:'discover-reel-icon'},'▶'),h('span',{className:'grow'},h('b',{},clean(r.title)||'Reel'),clean(r.creator)?h('small',{className:'mut'},' by '+clean(r.creator)):null),h('span',{className:'mut sm'},'Open'))))}
  const errors=(global.errors||[]).map(clean).filter(Boolean).filter(e=>wantWeb&&/Google web search/i.test(e)||wantYoutube&&!/Google web search/i.test(e));
  if(errors.length)blocks.push(h('div',{className:'mut sm'},errors.join(' · ')));
  out.replaceChildren(...(blocks.length?blocks:[h('div',{className:'empty'},'No results found. Try another search.')]));
 }
 i.oninput=()=>{clearTimeout(timer);timer=setTimeout(runSearch,700)};
 i.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(timer);runSearch()}};
 $('#view').append(h('div',{className:'discover-page'},h('div',{className:'bar'},h('h2',{},'Discover'),menu),i,out,h('div',{style:'height:16px'}),grid));
 const items=await api('explore');grid.append(...(items.length?items.map(x=>tile(x)):[h('div',{className:'empty',style:'grid-column:1/-1'},'Nothing to explore yet. Share a post or add reels.')]));
}
async function notifs(){const l=await api('notifications'),rq_=await api('requests'),T={follow:'started following you.',like:'liked your post.',comment:'commented on your post.',request:'requested to follow you.',message:'sent you a message.',post:'shared a new post.',story:'added a story.',report_received:'submitted a report about your profile. You can review your profile status and appeal if needed.',group_call:'started a group voice call.'};
 const reqs=rq_.map(u=>{const r=h('div',{className:'srow',style:'padding:10px 0'},av(u.username,'md'),h('div',{className:'grow'},nameLink(u.username),' wants to follow you'),
  h('button',{className:'btn pri',onclick:async()=>{await api(`requests/${u.username}/approve`,{});r.remove()}},'Confirm'),h('button',{className:'btn',onclick:async()=>{await api(`requests/${u.username}/decline`,{});r.remove()}},'Ignore'));return r});
 $('#view').append(h('div',{style:'max-width:600px;margin:0 auto;padding:0 12px'},h('div',{className:'bar'},h('button',{className:'ib notif-back',type:'button',title:'Back','aria-label':'Back',onclick:()=>window.bellygramHandleBack?.()},ic('back',20)),h('h2',{},'Notifications')),reqs.length?[h('b',{},'Follow requests'),...reqs,h('hr',{style:'margin:12px 0'})]:null,...(l.length?l.map(n=>h('div',{className:'srow',style:'padding:10px 0'},av(n.username,'md'),h('div',{},nameLink(n.username),' '+(T[n.kind]||''),n.preview?h('div',{className:'mut sm notif-preview'},n.preview):null,h('div',{className:'mut sm'},ago(n.created))))):[h('div',{className:'empty'},'No notifications yet.')])))}

/* ---------- reels ---------- */
function spotifyEmbedUrl(value){
 try{const u=new URL(String(value||''));if(!['open.spotify.com','www.open.spotify.com'].includes(u.hostname))return'';
  const m=u.pathname.match(/^\/(track|album|playlist|artist|show|episode)\/([A-Za-z0-9]+)\/?$/);return m?`https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`:'';
 }catch{return''}
}
function readSong(value){try{const x=JSON.parse(String(value||''));if(x&&typeof x.url==='string')return{url:x.url,title:String(x.title||''),artist:String(x.artist||'')}}catch{}return{url:String(value||''),title:'',artist:''}}
async function musicSearchInto(query,container,onPick){const term=String(query||'').trim();if(!term){container.replaceChildren(h('div',{className:'mut sm'},'Type a song or artist first.'));return}container.replaceChildren(h('div',{className:'mut sm'},'Searching songs…'));try{const data=await api('music/search?q='+encodeURIComponent(term)),items=Array.isArray(data)?data.filter(x=>x&&x.url&&x.title):[];container.replaceChildren(...(items.length?items.map(x=>h('button',{className:'spotify-result',type:'button',onclick:()=>onPick(x)},x.image?h('img',{src:x.image,alt:x.title,loading:'lazy'}):h('span',{className:'spotify-art-fallback'},'♪'),h('span',{},h('b',{},x.title),h('small',{},x.artist||'Music preview')))):[h('div',{className:'mut sm'},'No playable previews found for that search. Try another song.')]))}catch(e){container.replaceChildren(h('div',{className:'err'},e.error||'Music search is unavailable.'))}}
async function spotifySearchInto(query,container,onPick){
 const term=query.trim();if(!term){container.replaceChildren(h('div',{className:'mut sm'},'Type a song or artist first.'));return}
 container.replaceChildren(h('div',{className:'mut sm'},'Searching Spotify…'));
 try{const data=await api('spotify/search?q='+encodeURIComponent(term)),items=Array.isArray(data.items)?data.items.filter(x=>x&&x.url&&x.title):[];
  container.replaceChildren(...(items.length?items.map(item=>h('button',{className:'spotify-result',type:'button',onclick:()=>onPick(item)},item.image?h('img',{src:item.image,alt:item.title,loading:'lazy'}):h('span',{className:'spotify-art-fallback'},'♪'),h('span',{},h('b',{},item.title),h('small',{},item.subtitle||'Spotify')))):[h('div',{className:'mut sm'},'No playable results found. Try another song or artist.')]))
 }catch(e){container.replaceChildren(h('div',{className:'err'},e.error||'Spotify search is unavailable.'))}
}
function addSpotifyDlg(){
 const search=h('input',{className:'inp',placeholder:'Search songs, artists, albums or playlists'}),results=h('div',{className:'spotify-results'}),url=h('input',{className:'inp',placeholder:'Or paste a Spotify link'}),title=h('input',{className:'inp',placeholder:'Title'}),desc=h('textarea',{className:'inp',placeholder:'Description (optional)',maxLength:1000}),tags=h('input',{className:'inp',placeholder:'Tags (optional)'}),preview=h('div',{className:'spotify-preview'}),err=h('div',{className:'err'});
 const show=()=>{const src=spotifyEmbedUrl(url.value);preview.replaceChildren(src?h('iframe',{src,title:'Spotify preview',allow:'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',allowFullscreen:true,loading:'lazy'}):null)};
 const pick=x=>{url.value=x.url;title.value=x.title;show()};
 const searchBtn=h('button',{className:'btn',onclick:()=>spotifySearchInto(search.value,results,pick)},'Search');search.onkeydown=e=>{if(e.key==='Enter')searchBtn.click()};url.oninput=show;
 const d=modal([h('div',{className:'mt'},'Share Spotify music or video'),h('div',{className:'spotify-search-row'},search,searchBtn),results,url,title,desc,tags,preview,h('div',{className:'mut sm'},'Playback is handled by Spotify’s official player. Eligible tracks may include a music video. Spotify tracks cannot be synchronized as background sound with your own video or story.'),err,
  h('button',{className:'btn pri full',onclick:async()=>{if(!spotifyEmbedUrl(url.value)){err.textContent='Choose a search result or paste a valid open.spotify.com link.';return}try{await api('reels',{platform:'spotify',url:url.value,title:title.value||'Spotify',description:desc.value,tags:tags.value});d.close();rq.platform='spotify';go('reels')}catch(e){err.textContent=e.error||'Could not share Spotify link'}}},'Share Spotify'),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')],'wide');
}
function player(r,warm=false){
 if(r.platform=='spotify')return h('iframe',{className:'spotify-player',src:spotifyEmbedUrl(r.ref),title:r.title||'Spotify player',allow:'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',allowFullscreen:true,loading:'eager'});
 if(r.platform=='youtube'){
  const frame=h('iframe',{className:'youtube-reel-player',src:'https://www.youtube-nocookie.com/embed/'+r.ref+'?playsinline=1&autoplay=0&mute=1&controls=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'&rel=0',referrerPolicy:'strict-origin-when-cross-origin',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,title:r.title||'YouTube Short',loading:'eager'});
  frame.addEventListener('load',()=>{if(frame.dataset.bgActive==='1'){frame.contentWindow?.postMessage(JSON.stringify({event:'command',func:'unMute',args:[]}), '*');frame.contentWindow?.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[100]}), '*');frame.contentWindow?.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}), '*')}});
  return frame;
 }
 if(r.platform=='bellygram'){const v=h('video',{src:r.ref,poster:r.thumb||'',controls:false,playsInline:true,loop:true,muted:true,autoplay:false,preload:'auto'});v.volume=1;return v}
 return h('iframe',{className:'instagram-player',src:`https://www.instagram.com/reel/${encodeURIComponent(r.ref)}/embed/`,title:r.title||'Instagram Reel',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,loading:'eager',referrerPolicy:'strict-origin-when-cross-origin'});
}
function startReel(s){
 const el=s?.querySelector('.pl video,.pl iframe');if(!el)return;
 if(el.tagName==='VIDEO'){el.muted=false;el.volume=1;const p=el.play();if(p?.catch)p.catch(()=>{});return}
 if(el.classList.contains('youtube-reel-player')){el.dataset.bgActive='1';el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'unMute',args:[]}), '*');el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[100]}), '*');el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}), '*');return}
}
function stopReel(s){
 const el=s?.querySelector('.pl>*');if(!el)return;
 if(el.tagName==='VIDEO'){el.pause();return}
 if(el.classList.contains('youtube-reel-player')){el.dataset.bgActive='0';el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), '*');return}
 const box=s.querySelector('.pl');if(box)box.replaceChildren();
}
function warmNextReel(s){
 const next=s?.nextElementSibling;if(!next||next.querySelector('.pl video,.pl iframe'))return;
 const r=next.r;if(!r||!['youtube','bellygram','instagram'].includes(r.platform))return;
 const box=next.querySelector('.pl');if(!box)return;
 box.append(player(r,true));
 if(r.platform==='instagram')window.instgrm?.Embeds.process();
}
const orig=r=>r.platform=='youtube'?'https://www.youtube.com/watch?v='+r.ref:r.platform=='instagram'?`https://www.instagram.com/reel/${r.ref}/`:r.ref;
addEventListener('keydown',e=>{if(view=='reels'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&(e.key=='ArrowDown'||e.key=='ArrowUp')){e.preventDefault();$('#rv')?.scrollBy({top:(e.key=='ArrowDown'?1:-1)*$('#rv').clientHeight,behavior:reduce()?'auto':'smooth'})}});
function reels(){let page=0,busy=0,done=0,active=null;rq.tab=['friends','categories'].includes(rq.tab)?rq.tab:'categories';const visible=new Map(),feed=h('div',{id:'rv'}),
 refresh=h('div',{className:'reel-refresh',hidden:true},h('img',{src:'/logo.svg?v=greenmark-20261222',alt:''}),h('span',{},'Refreshing…')),
 categoryMenu=h('div',{className:'reel-category-menu',hidden:true},
  ...['All','Comedy','Gaming','Music','Food','Sports','Tech'].map(label=>h('button',{className:'reel-category-option'+((label==='All'?!rq.category:rq.category===label.toLowerCase())?' active':''),onclick:async()=>{rq.category=label==='All'?'':label.toLowerCase();categoryMenu.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===['All','Comedy','Gaming','Music','Food','Sports','Tech'].indexOf(label)));categoryMenu.hidden=true;await reload()}},label))),
 sectionTabs=h('div',{className:'reel-section-tabs'},
  h('button',{className:'reel-section-tab reel-tab-reels'+(rq.tab==='categories'?' active':''),onclick:()=>{if(rq.tab!=='categories'){switchSection('categories');categoryMenu.hidden=false}else categoryMenu.hidden=!categoryMenu.hidden}},'Reels',ic('down',13)),
  h('button',{className:'reel-section-tab'+(rq.tab==='friends'?' active':''),onclick:()=>{categoryMenu.hidden=true;switchSection('friends')}},'Friends'));
 const switchSection=async tab=>{if(rq.tab===tab)return;rq.tab=tab;sectionTabs.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===(tab==='friends'?1:0)));await reload()};
 let pullStart=0,pullDistance=0;
 feed.addEventListener('touchstart',e=>{pullStart=feed.scrollTop<=2?e.touches[0].clientY:0;pullDistance=0},{passive:true});
 feed.addEventListener('touchmove',e=>{if(pullStart)pullDistance=Math.max(0,e.touches[0].clientY-pullStart)},{passive:true});
 feed.addEventListener('touchend',()=>{const shouldRefresh=!!pullStart&&pullDistance>78&&feed.scrollTop<=2;pullStart=0;pullDistance=0;if(shouldRefresh&&!busy){refresh.hidden=false;reload().finally(()=>{refresh.hidden=true})}},{passive:true});
 feed.addEventListener('touchcancel',()=>{pullStart=0;pullDistance=0},{passive:true});
 let seed=Date.now();
 const syncActive=()=>{let best=null,bestRatio=0;for(const [node,ratio] of visible){if(ratio>bestRatio){best=node;bestRatio=ratio}}
  const next=bestRatio>=.55?best:null;
  if(next!==active){
   stopReel(active);active=next;
   if(active){if(active.r?.id)api('reels/'+active.r.id+'/open',{}).catch(()=>{});const box=active.querySelector('.pl');if(box&&!box.querySelector('video,iframe')){box.append(player(active.r));if(active.r.platform==='instagram')window.instgrm?.Embeds.process()}startReel(active);warmNextReel(active)}
  }else if(active)warmNextReel(active);
  const idx=best?[...feed.children].indexOf(best):-1;
  if(best&&bestRatio>=.25&&idx>=Math.max(0,feed.children.length-3))more();
 };
 const reload=async()=>{if(busy)return;seed=Date.now();feed.scrollTop=0;page=0;busy=0;done=0;visible.clear();stop(active);active=null;feed.replaceChildren();await more()};
 const seen=new IntersectionObserver(es=>{es.forEach(e=>{visible.set(e.target,e.isIntersecting?e.intersectionRatio:0)});syncActive()},{root:feed,rootMargin:'0px',threshold:[0,.15,.25,.5,.55,.7,.85,1]});
 $('#view').append(h('div',{className:'reels-page'},h('button',{className:'reel-exit',title:'Back', 'aria-label':'Back to home',onclick:()=>go('home')},ic('back',22)),h('div',{className:'reel-top-switcher'},sectionTabs,categoryMenu),h('div',{className:'rw'},refresh,feed)));
 async function more(){if(busy||done)return;busy=1;try{const l=await api('reels?'+new URLSearchParams({tab:rq.tab||'categories',platform:rq.platform||'',category:rq.tab==='categories'?(rq.category||''):'',search:rq.search||'',page,seed}));page++;done=l.length<8;
  if(page==1&&!l.length)feed.append(h('div',{className:'empty'},'No reels yet. Share a reel to get started.'));
  l.forEach(r=>{const lk=h('button',{className:'rb',onclick:async()=>{await api(`reels/${r.id}/like`,{});r.liked=!r.liked;r.likes+=r.liked?1:-1;paint()}}),sv=h('button',{className:'rb sv',onclick:async()=>{r.saved=(await api(`saved/reel/${r.id}`,{})).saved;paint()}}),rp=h('button',{className:'rb rp',title:'Repost',onclick:async()=>{const x=await api(`reels/${r.id}/repost`,{});r.reposted=x.reposted;r.reposts=Math.max(0,(r.reposts||0)+(r.reposted?1:-1));paint()}}),
   paint=()=>{lk.className='rb'+(r.liked?' on':'');lk.replaceChildren(ic('heart'),h('small',{},String(cnt(r.likes)??'')));sv.className='rb sv'+(r.saved?' on':'');sv.replaceChildren(ic('bookmark'),h('small',{},r.saved?'Saved':r.platform==='spotify'?'Save music':'Save'));rp.className='rb rp'+(r.reposted?' on':'');rp.replaceChildren(ic('share'),h('small',{},r.reposted?'Reposted':'Repost'))};paint();
   const pl=h('div',{className:'pl'}),s=h('div',{className:'reel'},pl,h('div',{className:'rail'},lk,sv,h('button',{className:'rb',title:'Comments',onclick:()=>reelComments(r)},ic('comment'),h('small',{},'Comment')),h('button',{className:'rb',title:'Share',onclick:()=>shareSheet(r)},ic('share'),h('small',{},'Share'))),h('div',{className:'meta'},h('div',{className:'srow'},av(r.creator),h('b',{},r.creator)),r.platform==='youtube'?null:r.title?h('div',{},r.title):null,r.platform==='youtube'?null:h('div',{style:'color:var(--link)'},(r.tags||[]).map(t=>'#'+t).join(' '))));s.r=r;if(r.platform==='bellygram'||r.platform==='youtube'){const pauseMark=h('div',{className:'reel-pause-mark'},ic('play',42)),heartFlash=h('div',{className:'reel-like-flash'},ic('heart',76)),mute=h('button',{className:'reel-mute',type:'button',title:'Mute video','aria-label':'Mute video'},ic('volume-2',18)),layer=h('div',{className:'reel-gesture-layer','aria-label':'Double tap to like. Tap to pause or play.'});pl.style.position='relative';pl.append(layer,pauseMark,heartFlash,mute);let paused=false,muted=false,tapTimer=null,lastTap=0;const video=()=>pl.querySelector('video'),frame=()=>pl.querySelector('iframe.youtube-reel-player');const command=func=>{const f=frame();if(f?.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:[]}), '*')};const sync=()=>{const v=video();if(v)paused=v.paused;pl.classList.toggle('is-paused',paused);pauseMark.style.display=paused?'flex':'none';mute.replaceChildren(ic(muted?'volume-x':'volume-2',16));mute.title=muted?'Unmute video':'Mute video';mute.setAttribute('aria-label',mute.title)};const like=()=>{heartFlash.classList.remove('show');void heartFlash.offsetWidth;heartFlash.classList.add('show');if(!r.liked){api('reels/'+r.id+'/like',{}).then(()=>{r.liked=true;r.likes=(r.likes||0)+1;paint()}).catch(()=>{})}};const togglePlayback=()=>{const v=video();if(r.platform==='bellygram'&&v){if(v.paused){paused=false;v.play().catch(()=>{});}else{paused=true;v.pause();}pl.classList.toggle('is-paused',paused);pauseMark.style.display=paused?'flex':'none';}else{paused=!paused;command(paused?'pauseVideo':'playVideo');sync()}};mute.onclick=e=>{e.preventDefault();e.stopPropagation();muted=!muted;const v=video();if(v)v.muted=muted;else command(muted?'mute':'unMute');sync()};layer.addEventListener('pointerup',e=>{e.preventDefault();e.stopPropagation();const now=Date.now();if(now-lastTap<330){clearTimeout(tapTimer);lastTap=0;like();return}lastTap=now;clearTimeout(tapTimer);tapTimer=setTimeout(()=>{togglePlayback();sync()},330)});if(r.platform==='bellygram'){['play','pause','volumechange','ended'].forEach(ev=>pl.addEventListener(ev,sync))}else{const f=frame();if(f){f.addEventListener('load',()=>{if(f.dataset.bgActive==='1'){command('playVideo');if(muted)command('mute');else command('unMute')}});paused=false;}}sync();}feed.append(s);visible.set(s,0);seen.observe(s)});
 }catch(e){if(page==0)feed.append(h('div',{className:'empty'},e.error||'Could not load reels'))}finally{busy=0}}
 more()
}
function addReelDlg(){const f=n=>h('input',{className:'inp',placeholder:n}),url=f('https://www.instagram.com/reel/…'),cr=f('Creator handle (without @)'),ti=f('Title'),desc=h('textarea',{className:'inp',placeholder:'Description (optional)',maxLength:1000}),tg=f('Tags (optional), e.g. dance, funny'),cat=h('select',{className:'inp'},Object.keys(CATS).map(c=>h('option',{value:c},CATS[c]+' '+c))),err=h('div',{className:'err'});
 const d=modal([h('div',{className:'mt'},'Add Instagram Reel'),url,cr,ti,desc,tg,cat,err,
 h('button',{className:'btn pri full',onclick:async()=>{try{await api('reels',{platform:'instagram',url:url.value,creator:cr.value,title:ti.value,description:desc.value,tags:tg.value,category:cat.value});d.close();rq.platform='instagram';go('reels')}catch(e){err.textContent=e.error||'Could not add'}}},'Add Instagram Reel'),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')],'wide')}


/* ---------- peer-to-peer audio/video calls ---------- */
let activeCall=null,pendingIncomingDialog=null,pendingIncomingIce=[];

function applyCallGlassSettings(alpha,blur){
 const a=Math.max(.18,Math.min(.92,Number(alpha)||.72)),b=Math.max(4,Math.min(32,Number(blur)||20));
 document.documentElement.style.setProperty('--call-glass-alpha',a);
 document.documentElement.style.setProperty('--call-glass-blur',b+'px');
 localStorage.setItem('bgCallGlassAlpha',String(a));localStorage.setItem('bgCallGlassBlur',String(b));
}
function callGlassSettings(){
 const alpha=h('input',{type:'range',min:'.18',max:'.92',step:'.02',value:localStorage.bgCallGlassAlpha||'.72',className:'call-glass-range'}),
 blur=h('input',{type:'range',min:'4',max:'32',step:'1',value:localStorage.bgCallGlassBlur||'20',className:'call-glass-range'});
 const preview=h('div',{className:'call-glass-preview'},'Bellygram call panel');
 const apply=()=>{applyCallGlassSettings(alpha.value,blur.value);preview.style.background='rgba(20,25,36,'+alpha.value+')';preview.style.backdropFilter='blur('+blur.value+'px)'};
 alpha.addEventListener('input',apply);blur.addEventListener('input',apply);
 const d=modal([h('div',{className:'mt'},'Call panel appearance'),h('label',{className:'call-glass-label'},'Transparency',alpha),h('label',{className:'call-glass-label'},'Blur',blur),preview,h('button',{className:'btn pri full',onclick:()=>d.close()},'Done')],'call-glass-settings');
}
function syncHomeCallBar(){
 const old=document.getElementById('bg-home-callbar');if(old)old.remove();
 if(!activeCall&&window.BellygramNative?.getActiveCallInfo){try{const raw=window.BellygramNative.getActiveCallInfo(),info=JSON.parse(raw||'{}');if(info.active&&info.peer){activeCall={name:info.peer,media:info.media||'audio',nativeRestored:true,status:{textContent:info.status||'Call in progress'}}}}catch(e){console.warn('[CALL RESTORE]',e?.message||e)}}
 const visible=!!activeCall&&view!=='reels'&&!activeCall.dialog?.open;
 document.documentElement.classList.toggle('bg-callbar-active',visible);
 if(!visible)return;
 const a=activeCall,bar=h('div',{id:'bg-home-callbar',className:'bg-home-callbar',role:'region','aria-label':'Ongoing Bellygram call'});
 const details=h('div',{className:'bg-home-call-details'},av(a.name),h('span',{className:'bg-home-call-copy'},h('b',{},a.name),h('small',{},(a.media==='video'?'Video':'Voice')+' call · '+(a.status?.textContent||'Connecting…'))));
 const settings=h('button',{className:'bg-home-call-settings',type:'button',title:'Call panel appearance','aria-label':'Call panel appearance',onclick:callGlassSettings},ic('settings',18));
 const end=h('button',{className:'bg-home-call-end',type:'button',title:'Hang up','aria-label':'Hang up call',onclick:()=>callCleanup(true)},ic('phone',20));
 bar.append(details,settings,end);document.body.append(bar);
}
applyCallGlassSettings(localStorage.bgCallGlassAlpha||'.72',localStorage.bgCallGlassBlur||'20');

let refreshChatList=()=>{};
const callSignal=(action,extra={})=>{if(!ws||ws.readyState!==1||!wsAuthenticated||!activeCall)return false;ws.send(JSON.stringify({type:'call',action,to:activeCall.name,media:activeCall.media,...extra}));return true};
function callCleanup(send=true){stopCallTone();if(!activeCall)return;const a=activeCall;if(a.nativeRestored){try{window.BellygramNative?.endActiveCall()}catch{}activeCall=null;syncHomeCallBar();return}if(a.groupCall){if(send)groupCallSignal('leave');try{window.BellygramNative?.setGroupCallState(false,String(a.groupId),a.name)}catch{}for(const p of a.peers?.values()||[])try{p.pc.close()}catch{};for(const el of a.remoteAudios?.values()||[])el.remove();a.stream?.getTracks().forEach(t=>t.stop());a.dialog?.close();activeCall=null;syncHomeCallBar();return}if(send)callSignal('end');try{a.pc?.close()}catch{};a.stream?.getTracks().forEach(t=>t.stop());a.remote?.getTracks().forEach(t=>t.stop());a.dialog?.close();a.mini?.remove();try{window.BellygramNative?.endCallAudio();window.BellygramNative?.setCallState(false,false,'');window.BellygramNative?.setCallUiActive(false)}catch{}activeCall=null;syncHomeCallBar()}
window.bellygramHangupCall=()=>callCleanup(true);
function openSelfVideoSettings(frame,video){
 const shapes=[['rounded','Rounded'],['circle','Circle'],['square','Square'],['star','Star'],['arch','Arch'],['hex','Hexagon']];
 const shape=h('div',{className:'self-video-shapes'},...shapes.map(([v,label])=>h('button',{className:'self-shape-option'+(frame.dataset.shape===v?' active':''),dataset:{shape:v},onclick:()=>{frame.dataset.shape=v;frame.classList.remove('shape-rounded','shape-circle','shape-square','shape-star','shape-arch','shape-hex');frame.classList.add('shape-'+v);d.querySelectorAll('.self-shape-option').forEach(x=>x.classList.toggle('active',x.dataset.shape===v))}},label)));
 const zoom=h('input',{type:'range',min:'1',max:'2.5',step:'.05',value:frame.dataset.zoom||'1'}),x=h('input',{type:'range',min:'0',max:'100',value:frame.dataset.x||'50'}),y=h('input',{type:'range',min:'0',max:'100',value:frame.dataset.y||'50'});
 const colors=['#101827','#263b5c','#54386d','#f2eee8','#172f2b','#d7a66b'];
 const bg=h('div',{className:'self-video-colors'},...colors.map(c=>h('button',{className:'self-color'+(frame.dataset.bg===c?' active':''),style:'--swatch:'+c,title:c,onclick:e=>{frame.dataset.bg=c;frame.style.setProperty('--self-bg',c);d.querySelectorAll('.self-color').forEach(z=>z.classList.toggle('active',z===e.currentTarget))}})));
 const d=modal([h('div',{className:'mt'},'Your video appearance'),h('div',{className:'mut sm'},'These settings change your preview only.'),h('label',{className:'self-editor-label'},'Shape',shape),h('label',{className:'self-editor-label'},'Frame colour',bg),h('label',{className:'self-editor-label'},'Zoom',zoom),h('label',{className:'self-editor-label'},'Horizontal crop',x),h('label',{className:'self-editor-label'},'Vertical crop',y),h('button',{className:'btn pri full',onclick:()=>d.close()},'Done')],'self-video-editor');
 const apply=()=>{video.style.transform='scale('+zoom.value+')';video.style.objectPosition=x.value+'% '+y.value+'%';frame.dataset.zoom=zoom.value;frame.dataset.x=x.value;frame.dataset.y=y.value};
 [zoom,x,y].forEach(el=>el.addEventListener('input',apply));
}
function callPanel(name,media){
 const remote=media==='video'?h('video',{autoplay:true,playsInline:true,className:'call-remote'}):h('audio',{autoplay:true,className:'call-audio'}),
 local=media==='video'?h('video',{autoplay:true,muted:true,playsInline:true,className:'call-local'}):null,
 remotePaused=media==='video'?h('div',{className:'call-paused'},av(name),h('b',{},name),h('span',{},'Camera paused')):null,
 localPaused=media==='video'?h('div',{className:'call-local-paused'},av(me),h('span',{},'Camera off')):null,
 status=h('div',{className:'call-status'},'Connecting…'),stage=h('div',{className:'call-stage'+(media==='video'?' video-stage':'' )}),
 head=h('div',{className:'call-head'},h('div',{},h('b',{},name),h('span',{className:'call-sub'},media==='video'?'Video call':'Voice call')),h('span',{className:'call-live'},'● CALLING')),
 controls=h('div',{className:'call-controls'}),
 toggle=h('button',{className:'call-controls-toggle',title:'Show or hide controls',onclick:()=>{const hidden=controls.classList.toggle('controls-hidden');toggle.textContent=hidden?'⌃':'⌄'}},'⌄'),
 d=modal([head,stage,status,h('div',{className:'call-action-dock'},toggle,controls)],'call-full');
 if(media==='video'){
  const remoteWrap=h('div',{className:'call-remote-wrap'},remote,remotePaused),localWrap=h('button',{className:'call-local-wrap shape-rounded',type:'button',title:'Long-press to edit your video preview'},local,localPaused);
  stage.append(remoteWrap,localWrap);let hold=null,held=false;
  localWrap.addEventListener('pointerdown',()=>{held=false;hold=setTimeout(()=>{held=true;openSelfVideoSettings(localWrap,local)},520)});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>localWrap.addEventListener(ev,()=>clearTimeout(hold)));
  localWrap.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(held){held=false;return}stage.classList.toggle('local-main')});
  remote.addEventListener('playing',()=>{remotePaused.hidden=true;status.textContent='Connected'});
  remote.addEventListener('pause',()=>{remotePaused.hidden=false});
  remote.addEventListener('waiting',()=>{status.textContent='Optimising video…'});
  remote.addEventListener('stalled',()=>{status.textContent='Reconnecting video…'});
  remote.addEventListener('click',()=>stage.classList.remove('local-main'));
  local.addEventListener('playing',()=>{localPaused.hidden=true});local.addEventListener('pause',()=>{localPaused.hidden=false});
 }else stage.append(h('div',{className:'call-audio-avatar'},av(name),h('b',{},name),h('span',{},'Secure voice call')));
 const glyph={Mute:'◉',Camera:'▣',Flip:'↻',Swap:'⇄',Speaker:'◖',End:ic('phone',22)},control=(label,cls,fn)=>h('button',{className:'call-control '+(cls||''),type:'button',onclick:fn},h('span',{className:'call-control-icon'},glyph[label]||'•'),h('small',{},label));
 const home=control('Home','call-home',()=>{try{d.close()}catch{}go('home')});home.querySelector('.call-control-icon').replaceChildren(ic('home',22));const mute=control('Mute','',()=>{const t=activeCall?.stream?.getAudioTracks()||[];if(!t.length)return;const on=!t[0].enabled;t.forEach(x=>x.enabled=on);mute.classList.toggle('is-off',!on);mute.lastChild.textContent=on?'Mute':'Unmute'});controls.append(home,mute);
 if(media==='video'){const cam=control('Camera','',()=>{const t=activeCall?.stream?.getVideoTracks()||[];if(!t.length)return;const on=!t[0].enabled;t.forEach(x=>x.enabled=on);localPaused.hidden=on;cam.classList.toggle('is-off',!on);cam.lastChild.textContent=on?'Camera':'Camera off'}),flip=control('Flip','',()=>switchCallCamera()),swap=control('Swap','',()=>stage.classList.toggle('local-main'));controls.append(cam,flip,swap)}
 const speaker=control('Speaker','',()=>{activeCall.speaker=!activeCall.speaker;try{window.BellygramNative?.setSpeaker(!!activeCall.speaker)}catch{}speaker.classList.toggle('is-on',!!activeCall.speaker)});
 const end=control('End','end-call end-call-round',()=>callCleanup());controls.append(speaker,end);
 activeCall.dialog=d;activeCall.remoteEl=remote;activeCall.localEl=local;activeCall.status=status;activeCall.remotePaused=remotePaused;activeCall.localPaused=localPaused;
 try{window.BellygramNative?.setCallState(true,media==='video',name)}catch{}return status;
}
async function switchCallCamera(){
 const a=activeCall;if(!a||a.media!=='video')return;
 try{
  const old=a.stream.getVideoTracks()[0],facing=old?.getSettings?.().facingMode==='environment'?'user':'environment';
  const fresh=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30,max:30}},audio:false});
  const track=fresh.getVideoTracks()[0],sender=a.pc?.getSenders().find(x=>x.track?.kind==='video');
  if(sender)await sender.replaceTrack(track);
  if(old){a.stream.removeTrack(old);old.stop()}
  a.stream.addTrack(track);a.localEl.srcObject=new MediaStream([track]);a.localEl.play?.().catch(()=>{});
 }catch(e){if(a.status)a.status.textContent='Could not switch camera';}
}
function makePeer(){
 const a=activeCall;a.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]});
 a.pc.onicecandidate=e=>{if(e.candidate)callSignal('ice',{candidate:e.candidate})};
 a.pc.ontrack=e=>{a.remote=e.streams?.[0]||new MediaStream([e.track]);a.remoteEl.srcObject=a.remote;a.remoteEl.play?.().catch(()=>{});if(a.status)a.status.textContent='Connected';try{window.BellygramNative?.setCallStatus('Connected')}catch{}const t=e.track;if(t){t.onmute=()=>{if(a.remotePaused)a.remotePaused.hidden=false};t.onunmute=()=>{if(a.remotePaused)a.remotePaused.hidden=true};t.onended=()=>{if(a.remotePaused)a.remotePaused.hidden=false}}};
 a.pc.onconnectionstatechange=()=>{if(a.status)a.status.textContent=a.pc.connectionState==='connected'?'Connected':a.pc.connectionState==='failed'?'Connection failed — retrying…':a.pc.connectionState};
 a.stream.getTracks().forEach(t=>{if(t.kind==='video')t.contentHint='motion';const sender=a.pc.addTrack(t,a.stream);if(t.kind==='video'){try{const p=sender.getParameters();p.encodings=p.encodings?.length?p.encodings:[{}];p.encodings[0].maxBitrate=1200000;p.degradationPreference='balanced';sender.setParameters(p).catch(()=>{})}catch{}}});
 if(a.localEl){a.localEl.srcObject=a.stream;a.localEl.play?.().catch(()=>{})}
}
async function callMediaStream(media){return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:media==='video'?{width:{ideal:960,max:1280},height:{ideal:540,max:720},frameRate:{ideal:24,max:30},facingMode:'user'}:false})}
let callToneCtx=null,callToneTimer=null;
function unlockCallAudio(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve();if(!callToneCtx)callToneCtx=new C();if(callToneCtx.state==='suspended'||callToneCtx.state==='interrupted')return callToneCtx.resume().catch(()=>{});return Promise.resolve()}catch{return Promise.resolve()}}
document.addEventListener('pointerdown',()=>{unlockCallAudio()},{capture:true});
document.addEventListener('keydown',()=>{unlockCallAudio()},{capture:true});
function stopCallTone(){if(callToneTimer){clearInterval(callToneTimer);callToneTimer=null}try{window.BellygramNative?.stopCallTone?.()}catch{}}
async function callTone(freqs=[440,480],duration=.32){try{await unlockCallAudio();const ctx=callToneCtx;if(!ctx||ctx.state!=='running')return;for(let i=0;i<freqs.length;i++){const o=ctx.createOscillator(),g=ctx.createGain(),start=ctx.currentTime+i*.025;o.type='sine';o.frequency.value=freqs[i];g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.16,start+.035);g.gain.setTargetAtTime(.0001,start+Math.max(.08,duration-.06),.035);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration)}}catch(e){console.warn('[CALL AUDIO]',e?.message||e)}}
async function startRingback(){stopCallTone();try{if(window.BellygramNative?.startCallTone?.())return}catch(e){console.warn('[NATIVE CALL AUDIO]',e?.message||e)}await unlockCallAudio();const play=()=>{callTone([440,480],1.55)};play();callToneTimer=setInterval(play,4000)}
function startIncomingCallTone(){stopCallTone();try{if(window.BellygramNative?.startCallTone?.())return}catch(e){console.warn('[NATIVE CALL AUDIO]',e?.message||e)}const ring=()=>callTone([523],.72);ring();callToneTimer=setInterval(ring,1450)}
function playPickupTone(){stopCallTone();callTone([660,880],.28)}
function playDeclineTone(){stopCallTone();callTone([480,360],.5)}
async function startCall(name,media='audio'){if(activeCall)return;await unlockCallAudio();try{if(!ws||ws.readyState!==1||!wsAuthenticated)throw new Error('Bellygram is still connecting securely. Please wait a moment and try again.');activeCall={name,media,stream:await callMediaStream(media),pending:[]};activeCall.status=callPanel(name,media);makePeer();const offer=await activeCall.pc.createOffer();await activeCall.pc.setLocalDescription(offer);if(!callSignal('offer',{description:activeCall.pc.localDescription}))throw new Error('Could not send the call invitation.');activeCall.status.textContent='Calling '+name+'…';try{window.BellygramNative?.setCallStatus('Calling…')}catch{}startRingback()}catch(e){callCleanup(false);alert(e.message||'Could not start call. Check camera and microphone permissions.')}}
async function waitForCallSocket(timeout=10000){const until=Date.now()+timeout;while(Date.now()<until){if(ws&&ws.readyState===1&&wsAuthenticated)return true;await new Promise(resolve=>setTimeout(resolve,120))}return false}
async function acceptCall(from,media,description){if(activeCall)return;await unlockCallAudio();try{if(!await waitForCallSocket())throw new Error('Bellygram is reconnecting. Please try answering again.');activeCall={name:from,media,stream:await callMediaStream(media),pending:pendingIncomingIce.splice(0),incoming:true};activeCall.status=callPanel(from,media);makePeer();await activeCall.pc.setRemoteDescription(description);for(const c of activeCall.pending)await activeCall.pc.addIceCandidate(c);activeCall.pending=[];const answer=await activeCall.pc.createAnswer();await activeCall.pc.setLocalDescription(answer);callSignal('answer',{description:activeCall.pc.localDescription})}catch(e){callCleanup(false);alert(e.message||'Could not accept call. Check camera and microphone permissions.')}}
window.bellygramHandleNativeIncomingCall=(raw,answerNow=false)=>{try{const m=typeof raw==='string'?JSON.parse(raw):raw;if(answerNow){stopCallTone();if(pendingIncomingDialog?.open)pendingIncomingDialog.close();acceptCall(m.from,m.media,m.description)}else handleCallSignal(m)}catch(e){console.error('[NATIVE INCOMING CALL]',e)}};
async function handleCallSignal(m){
 if(m.action==='offer'){
  if(pendingIncomingDialog?.open)return;
  if(!activeCall){try{window.BellygramNative?.setCallUiActive(true)}catch{}startIncomingCallTone()}
  if(activeCall){ws?.send(JSON.stringify({type:'call',action:'reject',to:m.from,media:m.media}));return}
  const answer=h('button',{className:'incoming-answer',type:'button','aria-label':'Answer call',onclick:()=>{stopCallTone();d.close();acceptCall(m.from,m.media,m.description)}},ic('phone',24)),
   decline=h('button',{className:'incoming-decline',type:'button','aria-label':'Decline call',onclick:()=>{stopCallTone();playDeclineTone();try{window.BellygramNative?.setCallUiActive(false)}catch{}ws?.send(JSON.stringify({type:'call',action:'reject',to:m.from,media:m.media}));d.close()}},ic('phone',24));
  const d=modal([h('div',{className:'incoming-glass-top'},h('span',{className:'incoming-call-pulse'}),h('span',{},'BELLYGRAM CALL'),h('button',{className:'incoming-call-settings',type:'button',title:'Call panel appearance','aria-label':'Call panel appearance',onclick:callGlassSettings},ic('settings',17))),h('div',{className:'incoming-notch-avatar'},av(m.from)),h('div',{className:'incoming-notch-copy'},h('b',{},m.from),h('span',{},'Incoming '+(m.media==='video'?'video':'voice')+' call · receiving as @'+me)),h('div',{className:'incoming-notch-actions'},answer,decline)],'incoming-call-notch');
  d.dataset.caller=m.from;pendingIncomingIce=[];pendingIncomingDialog=d;d.addEventListener('close',()=>{if(pendingIncomingDialog===d)pendingIncomingDialog=null;if(!activeCall){try{window.BellygramNative?.setCallUiActive(false)}catch{}}});return;
 }
 if(!activeCall||activeCall.name!==m.from)return;
 if(m.action==='answer'&&m.description){playPickupTone();await activeCall.pc.setRemoteDescription(m.description);for(const c of activeCall.pending)await activeCall.pc.addIceCandidate(c);activeCall.pending=[];activeCall.connected=true;activeCall.status.textContent='Connecting…';try{window.BellygramNative?.setCallStatus('Connected')}catch{}const live=activeCall.dialog?.querySelector('.call-live');if(live)live.textContent='● CONNECTED'}
 else if(m.action==='ice'&&m.candidate){if(activeCall.pc?.remoteDescription)await activeCall.pc.addIceCandidate(m.candidate);else activeCall.pending.push(m.candidate)}
 else if(m.action==='timeout'){playDeclineTone();if(pendingIncomingDialog&&pendingIncomingDialog.open)pendingIncomingDialog.close();if(activeCall&&activeCall.name===m.from){callCleanup(false);alert('No answer. The call timed out.')}}
 else if(m.action==='end'||m.action==='reject'){if(m.action==='reject')playDeclineTone();else stopCallTone();const msg=m.action==='reject'?'Call declined':'Call ended';callCleanup(false);alert(msg)}
}
/* ---------- group voice calls ---------- */
let groupCallInviteDialog=null;
function updateGroupCallButton(id,active){const b=document.querySelector('.group-chat-call[data-group-call-id="'+String(id)+'"]');if(!b)return;b.dataset.callActive=active?'1':'0';b.title=active?'Join ongoing group voice call':'Start group voice call';b.setAttribute('aria-label',b.title);b.classList.toggle('is-call-active',!!active)}
function groupCallSignal(action,extra={}){const a=activeCall;if(!a?.groupCall||!ws||ws.readyState!==1||!wsAuthenticated)return false;ws.send(JSON.stringify({type:'group-call',action,groupId:String(a.groupId),...extra}));return true}
async function refreshGroupCallHistory(id){try{const rows=await api('groups/'+id+'/messages'),b=document.querySelector('.group-chat-call[data-group-call-id="'+String(id)+'"]'),d=b?.closest('dialog'),feed=d?.querySelector('.group-chat-feed');if(feed){const old=feed.scrollTop;feed.replaceChildren(...rows.map(messageNode));feed.scrollTop=old}}catch(e){console.warn('[GROUP CALL HISTORY]',e?.message||e)}}
function groupCallRoster(){const a=activeCall;if(!a?.groupCall)return;const list=a.dialog?.querySelector('.group-call-roster');if(!list)return;list.replaceChildren(...[...a.participants.entries()].map(([username,state])=>h('div',{className:'group-call-person'},av(username,'md'),h('span',{},username+(username===me?' · You':'')),h('small',{},state||'Joining…'))));const status=a.dialog.querySelector('.group-call-status');if(status)status.textContent=a.participants.size+' of 6 participants'}
function groupCallPanel(name){const roster=h('div',{className:'group-call-roster'}),status=h('div',{className:'group-call-status'},'Starting group call…'),mute=h('button',{className:'btn group-call-mute',type:'button'},'Mute microphone'),end=h('button',{className:'btn danger group-call-end',type:'button'},'Leave call'),hidden=h('div',{className:'group-call-audio-bin',hidden:true});const d=modal([h('div',{className:'group-call-heading'},h('b',{},name),h('span',{},'Group voice call')),roster,status,h('div',{className:'group-call-actions'},mute,end),hidden],'group-call-dialog');mute.onclick=()=>{const tracks=activeCall?.stream?.getAudioTracks()||[],on=tracks.some(t=>t.enabled);tracks.forEach(t=>t.enabled=!on);mute.textContent=on?'Unmute microphone':'Mute microphone';mute.classList.toggle('is-off',on)};end.onclick=()=>callCleanup(true);activeCall.dialog=d;groupCallRoster();d.addEventListener('close',()=>{if(activeCall?.groupCall&&activeCall.dialog===d)callCleanup(true)});return d}
async function groupCallPeer(username,offer=false){const a=activeCall;if(!a?.groupCall||username===me||a.peers.has(username))return;const pc=new RTCPeerConnection({iceServers:a.iceServers?.length?a.iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]});const peer={pc,pending:a.earlyIce?.get(username)||[]};a.earlyIce?.delete(username);a.peers.set(username,peer);a.participants.set(username,'Connecting');pc.onicecandidate=e=>{if(e.candidate)groupCallSignal('ice',{to:username,candidate:e.candidate})};pc.ontrack=e=>{let audio=a.remoteAudios.get(username);if(!audio){audio=h('audio',{autoplay:true,playsInline:true});a.remoteAudios.set(username,audio);a.dialog?.querySelector('.group-call-audio-bin')?.append(audio)}audio.srcObject=e.streams?.[0]||new MediaStream([e.track]);audio.play?.().catch(()=>{})};pc.onconnectionstatechange=()=>{if(!activeCall?.groupCall)return;const state=pc.connectionState;a.participants.set(username,state==='connected'?'Connected':state==='failed'?'Connection failed':state);groupCallRoster()};a.stream.getAudioTracks().forEach(t=>pc.addTrack(t,a.stream));if(offer){const desc=await pc.createOffer();await pc.setLocalDescription(desc);groupCallSignal('offer',{to:username,description:pc.localDescription})}groupCallRoster();return peer}
async function startGroupCall(id,name){
 if(activeCall){if(activeCall.groupCall&&String(activeCall.groupId)===String(id)){try{activeCall.dialog?.showModal()}catch{}return}return alert('Finish your current call first.')}
 try{
  if(!await waitForCallSocket())throw new Error('Bellygram is reconnecting. Please try again in a moment.');
  await unlockCallAudio();
  const stream=await callMediaStream('audio');
  activeCall={groupCall:true,groupId:String(id),name,media:'audio',stream,peers:new Map(),participants:new Map([[me,'You']]),remoteAudios:new Map(),earlyIce:new Map()};
  try{window.BellygramNative?.setGroupCallState(true,String(id),name)}catch{}
  const panel=groupCallPanel(name),status=panel.querySelector('.group-call-status');
  if(status)status.textContent='Connecting to group members…';
  if(!groupCallSignal('start'))throw new Error('Could not send the group-call request. Check your connection and try again.');
 }catch(e){callCleanup(false);alert(e.message||'Could not start the group call. Check microphone permission.')}
}
async function joinGroupCall(invite){if(activeCall)return;try{await unlockCallAudio();if(!await waitForCallSocket())throw new Error('Bellygram is reconnecting. Try again.');const stream=await callMediaStream('audio');activeCall={groupCall:true,groupId:String(invite.groupId),name:invite.groupName||'Group call',media:'audio',stream,peers:new Map(),participants:new Map([[me,'You']]),remoteAudios:new Map(),earlyIce:new Map()};try{window.BellygramNative?.setGroupCallState(true,String(invite.groupId),activeCall.name)}catch{}groupCallPanel(activeCall.name);groupCallSignal('join')}catch(e){callCleanup(false);alert(e.message||'Could not join the group call. Check microphone permission.')}}
function showGroupCallInvite(m){if(activeCall||groupCallInviteDialog?.open)return;const d=modal([h('div',{className:'group-call-invite-mark'},'BELLYGRAM GROUP CALL'),h('h3',{},m.groupName||'Group voice call'),h('p',{className:'mut'},(m.from||'A group member')+' started a voice call.'),h('div',{className:'group-call-invite-actions'},h('button',{className:'btn',onclick:()=>{if(ws?.readyState===1&&wsAuthenticated)ws.send(JSON.stringify({type:'group-call',action:'decline',groupId:String(m.groupId)}));updateGroupCallButton(m.groupId,false);d.close()}},'Not now'),h('button',{className:'btn pri',onclick:()=>{d.close();joinGroupCall(m)}},'Join call'))],'group-call-invite');groupCallInviteDialog=d;d.addEventListener('close',()=>{if(groupCallInviteDialog===d)groupCallInviteDialog=null})}
window.bellygramHandleNativeGroupCallInvite=(raw,answerNow=false)=>{try{const m=typeof raw==='string'?JSON.parse(raw):raw;if(answerNow)joinGroupCall(m);else showGroupCallInvite(m)}catch(e){console.error('[NATIVE GROUP CALL]',e)}};
async function handleGroupCallSignal(m){if(m.action==='status'){updateGroupCallButton(m.groupId,!!m.active);return}if(m.action==='invite'){if(!activeCall)showGroupCallInvite(m);return}if(m.action==='active'){updateGroupCallButton(m.groupId,true);return}if(m.action==='ended'){updateGroupCallButton(m.groupId,false);if(activeCall?.groupCall&&String(activeCall.groupId)===String(m.groupId))callCleanup(false);refreshGroupCallHistory(m.groupId);return}const a=activeCall;if(!a?.groupCall||String(a.groupId)!==String(m.groupId))return;
 if(m.action==='started'){a.callId=m.callId;a.iceServers=m.iceServers||null;updateGroupCallButton(m.groupId,true);if(a.dialog?.querySelector('.group-call-status'))a.dialog.querySelector('.group-call-status').textContent='Calling group members… Waiting for others to join.';groupCallRoster();return}
 if(m.action==='joined'){a.callId=m.callId;a.iceServers=m.iceServers||a.iceServers||null;const peers=(m.participants||[]).filter(n=>n!==me);peers.forEach(n=>a.participants.set(n,'Connecting'));if(a.dialog?.querySelector('.group-call-status'))a.dialog.querySelector('.group-call-status').textContent='Connected to the call room. Connecting audio…';groupCallRoster();for(const n of peers){try{await groupCallPeer(n,true)}catch(e){console.warn('[GROUP CALL OFFER]',e?.message||e)}}return}
 if(m.action==='participant-joined'){a.participants.set(m.username,'Joining');groupCallRoster();return}
 if(m.action==='offer'&&m.description){try{const p=await groupCallPeer(m.from,false);if(!p)return;await p.pc.setRemoteDescription(m.description);for(const c of p.pending)await p.pc.addIceCandidate(c);p.pending=[];const answer=await p.pc.createAnswer();await p.pc.setLocalDescription(answer);groupCallSignal('answer',{to:m.from,description:p.pc.localDescription})}catch(e){console.warn('[GROUP CALL ANSWER]',e?.message||e)}return}
 if(m.action==='answer'&&m.description){const p=a.peers.get(m.from);if(p)try{await p.pc.setRemoteDescription(m.description);for(const c of p.pending)await p.pc.addIceCandidate(c);p.pending=[]}catch(e){console.warn('[GROUP CALL REMOTE ANSWER]',e?.message||e)}return}
 if(m.action==='ice'&&m.candidate){const p=a.peers.get(m.from);if(p){try{if(p.pc.remoteDescription)await p.pc.addIceCandidate(m.candidate);else p.pending.push(m.candidate)}catch(e){console.warn('[GROUP CALL ICE]',e?.message||e)}}else{if(!a.earlyIce)a.earlyIce=new Map;if(!a.earlyIce.has(m.from))a.earlyIce.set(m.from,[]);a.earlyIce.get(m.from).push(m.candidate)}return}
 if(m.action==='participant-left'){const p=a.peers.get(m.username);if(p){try{p.pc.close()}catch{}a.peers.delete(m.username)}a.remoteAudios.get(m.username)?.remove();a.remoteAudios.delete(m.username);a.participants.delete(m.username);groupCallRoster();return}
 if(m.action==='removed'){callCleanup(false);alert('You were removed from the group call.');return}
 
 if(m.action==='full'){callCleanup(false);alert('This group call already has 6 participants.');return}
}
/* Shared reel links in direct and group chats */
function chatReelPreview(body){
 const text=String(body||'');
 const yt=text.match(/(?:https?:\\/\\/)?(?:www\\.)?(?:youtube\\.com\\/(?:shorts\\/|watch\\?v=)|youtu\\.be\\/)([A-Za-z0-9_-]{11})/i);
 const ig=text.match(/(?:https?:\\/\\/)?(?:www\\.)?instagram\\.com\\/(?:reel|reels)\\/([A-Za-z0-9_-]+)/i);
 if(!yt&&!ig)return null;
 const vertical=!!ig||/youtube\\.com\\/shorts\\//i.test(text);
 const src=ig?'https://www.instagram.com/reel/'+encodeURIComponent(ig[1])+'/embed/':'https://www.youtube-nocookie.com/embed/'+yt[1]+'?playsinline=1&rel=0';
 return h('div',{className:'chat-reel-preview'+(vertical?' vertical':' landscape')},
  h('iframe',{className:'chat-reel-frame',src,title:ig?'Shared Instagram Reel':'Shared YouTube video',
   allow:'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen',
   allowFullscreen:true,loading:'lazy',referrerPolicy:'strict-origin-when-cross-origin'}));
}
\n/* ---------- messages ---------- */

async function openGroupCreate(){
 const name=h('input',{className:'inp',placeholder:'Group name (required)',maxLength:60}),query=h('input',{className:'inp',placeholder:'Search people to add'}),results=h('div',{className:'group-picker-results'}),file=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true}),preview=h('div',{className:'group-create-avatar'},av('Group','lg')),chosen=new Map,foot=h('div',{className:'mut sm'},'0 of 40 participants selected · You are included');
 const pick=h('button',{className:'btn group-create-icon-btn',type:'button',onclick:()=>file.click()},ic('image',17),' Add optional group icon');
 file.onchange=()=>{const f=file.files?.[0];if(!f)return;if(f.size>5e6){alert('Choose an image under 5 MB.');file.value='';return}const u=URL.createObjectURL(f);preview.replaceChildren(h('img',{src:u,alt:'Group icon preview'}))};
 const refreshCount=()=>{foot.textContent=(chosen.size+1)+' of 40 participants selected · You are included'};
 let timer;
 const render=rows=>results.replaceChildren(...(rows.length?rows.map(u=>{const checked=chosen.has(u.username),b=h('button',{type:'button',className:'group-picker-row'+(checked?' selected':''),onclick:()=>{if(chosen.has(u.username))chosen.delete(u.username);else if(chosen.size<39)chosen.set(u.username,u);else return alert('Groups can have up to 40 participants, including you');b.classList.toggle('selected',chosen.has(u.username));b.querySelector('.group-picker-check').textContent=chosen.has(u.username)?'✓':'';refreshCount()}},av(u.username,'md'),h('span',{className:'grow'},h('b',{},u.username)),h('span',{className:'group-picker-check'},checked?'✓':''));return b}):[h('div',{className:'empty sm'},query.value.trim()?'No matching people.':'Search for people to add.')])); 
 query.oninput=()=>{clearTimeout(timer);timer=setTimeout(async()=>{const q=query.value.trim();if(!q){render([]);return}try{render(await api('search?q='+encodeURIComponent(q)))}catch(e){results.replaceChildren(h('div',{className:'err'},e.error||'Search failed'))}},250)};
 let d;d=modal([h('div',{className:'chat-context-head'},h('b',{},'Create group'),h('button',{className:'ib',title:'Close',onclick:()=>d.close()},ic('close',18))),h('div',{className:'group-create-step'},h('b',{},'1. Group icon'),h('div',{className:'group-create-icon-row'},preview,pick),h('small',{className:'mut'},'Optional · PNG, JPG or WebP')),h('div',{className:'group-create-step'},h('b',{},'2. Group name'),name),h('div',{className:'group-create-step'},h('b',{},'3. Who do you want to add?'),query,results,foot),h('button',{className:'btn pri full',onclick:async()=>{if(!name.value.trim())return alert('Enter a group name first.');const b=d.querySelector('.btn.pri');b.disabled=true;try{const r=await api('groups',{name:name.value.trim(),members:[...chosen.keys()]});if(file.files?.[0]){const fd=new FormData();fd.append('avatar',file.files[0]);await api('groups/'+r.id+'/avatar',fd)}d.close();await refreshChatList();openGroupChat(r.id)}catch(e){alert(e.error||'Could not create group')}finally{b.disabled=false}}},'Create group')],'group-create-dialog');
 name.focus();
}
async function openGroupDetails(id,after){
 let g,rows=[];try{[g,rows]=await Promise.all([api('groups/'+id),api('groups/'+id+'/messages')])}catch(e){alert(e.error||'Could not load group details');return}
 const isAdmin=g.role==='admin',members=h('div',{className:'group-members-list'}),name=h('input',{className:'inp',value:g.name,maxLength:60,disabled:!isAdmin}),file=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true}),status=h('div',{className:'mut sm'},g.members.length+' of 40 participants'),media=rows.filter(x=>x.media&&!x.deleted_at),photos=media.filter(x=>x.message_type==='image'),files=media.filter(x=>x.message_type==='document'||x.message_type==='video'||x.message_type==='voice'),deleted=rows.filter(x=>x.deleted_at),pinned=rows.find(x=>x.pinned&&!x.deleted_at);
 let d;
 const showItems=(title,items,empty)=>{d.close();let listDialog;listDialog=modal([h('div',{className:'chat-context-head'},h('b',{},title),h('button',{className:'ib',onclick:()=>listDialog.close(),title:'Close'},ic('close',18))),...(items.length?items:[h('div',{className:'empty sm'},empty)])],'group-details-list-dialog')};
 const draw=()=>members.replaceChildren(...g.members.map(m=>h('div',{className:'srow people-row group-member-row'},m.avatar?h('img',{className:'av md',src:m.avatar,alt:m.username}):av(m.username,'md'),h('div',{className:'grow'},h('b',{},m.username),h('small',{className:'mut',style:'display:block'},m.role==='admin'?'Admin':'Member')),h('button',{className:'btn',onclick:()=>{d.close();peer=m.username;go('chat')}},'Message'),isAdmin&&m.role!=='admin'?h('button',{className:'btn danger',onclick:()=>confirmDlg('Remove member?','Remove '+m.username+' from this group?','Remove',async()=>{try{await api('groups/'+id+'/members/'+m.id,null,'DELETE');g=await api('groups/'+id);status.textContent=g.members.length+' of 40 participants';draw()}catch(e){alert(e.error||'Could not remove member')}})},'Remove'):null)));
 const viewMembers=h('button',{className:'btn full group-view-members',type:'button',onclick:()=>{let md;const rows=g.members.map(m=>h('div',{className:'srow people-row group-member-row'},m.avatar?h('img',{className:'av md',src:m.avatar,alt:m.username}):av(m.username,'md'),h('div',{className:'grow'},h('b',{},m.username),h('small',{className:'mut',style:'display:block'},m.role==='admin'?'Admin':'Member')),h('button',{className:'btn',onclick:()=>{md.close();peer=m.username;go('chat')}},'Message'),isAdmin&&m.role!=='admin'?h('button',{className:'btn danger',onclick:()=>confirmDlg('Remove member?','Remove '+m.username+' from this group?','Remove',async()=>{try{await api('groups/'+id+'/members/'+m.id,null,'DELETE');g=await api('groups/'+id);status.textContent=g.members.length+' of 40 participants';draw();md.close();viewMembers.click()}catch(e){alert(e.error||'Could not remove member')}})},'Remove'):null));md=modal([h('div',{className:'chat-context-head'},h('b',{},'Group members · '+g.members.length),h('button',{className:'ib',title:'Close members',onclick:()=>md.close()},ic('close',18))),h('div',{className:'group-members-list group-members-list-modal'},...rows)],'group-members-dialog') }},'View all members · '+g.members.length);
 const add=h('button',{className:'btn',disabled:g.members.length>=40,onclick:()=>openGroupAddMembers(id,async()=>{g=await api('groups/'+id);status.textContent=g.members.length+' of 40 participants';viewMembers.textContent='View all members · '+g.members.length;draw()})},'Add people');
 const logo=h('div',{className:'group-details-logo'},g.avatar?h('img',{src:g.avatar,alt:'Group icon'}):av(g.name,'lg'));
 d=modal([h('div',{className:'chat-context-head'},h('b',{},'Group details'),h('button',{className:'ib',title:'Close',onclick:()=>{d.close();after?.()}},ic('close',18))),logo,isAdmin?h('button',{className:'btn',onclick:()=>file.click()},'Change group icon'):null,file,h('label',{className:'group-details-label'},'Group name',name),isAdmin?h('button',{className:'btn pri full',onclick:async()=>{try{await api('groups/'+id,{name:name.value},'PATCH');g=await api('groups/'+id);alert('Group name updated');after?.()}catch(e){alert(e.error||'Could not update group name')}}},'Save name'):null,h('div',{className:'group-members-heading'},h('b',{},'Participants'),status),viewMembers,members,isAdmin?add:null,h('div',{className:'chat-detail-grid'},h('button',{className:'chat-detail-item',onclick:()=>showItems('Photos',photos.map(x=>h('a',{href:x.media,target:'_blank',rel:'noopener'},x.body||'Open photo')),'No shared photos yet.')},'Photos · '+photos.length),h('button',{className:'chat-detail-item',onclick:()=>showItems('Shared files',files.map(x=>h('a',{href:x.media,target:'_blank',rel:'noopener'},x.body||'Open file')),'No shared files yet.')},'Files · '+files.length),h('button',{className:'chat-detail-item',onclick:()=>showItems('Deleted messages',deleted.map(x=>h('div',{className:'chat-history-row'},(x.username||'Member')+': This message was deleted')),'No deleted messages.')},'Deleted messages · '+deleted.length),h('button',{className:'chat-detail-item',onclick:()=>showItems('Pinned message',pinned?[h('div',{className:'chat-history-row'},pinned.username+': '+pinned.body)]:[],'No pinned message.')},'Pinned message')),h('button',{className:'btn full',onclick:()=>{d.close();after?.()}},'Back to group'),h('button',{className:'btn full',onclick:()=>confirmDlg('Leave group?','You will no longer receive messages from this group.','Leave group',async()=>{try{await api('groups/'+id+'/leave',{});d.close();await refreshChatList()}catch(e){alert(e.error||'Could not leave group')}})},'Leave group'),isAdmin?h('button',{className:'btn danger full',onclick:()=>confirmDlg('Delete group?','This permanently deletes the group and its messages for everyone.','Delete group',async()=>{try{await api('groups/'+id,null,'DELETE');d.close();await refreshChatList()}catch(e){alert(e.error||'Could not delete group')}})},'Delete group'):null],'group-details-dialog');
 file.onchange=async()=>{if(!file.files?.[0])return;const fd=new FormData();fd.append('avatar',file.files[0]);try{const r=await api('groups/'+id+'/avatar',fd);g=await api('groups/'+id);logo.replaceChildren(h('img',{src:r.avatar,alt:'Group icon'}));after?.()}catch(e){alert(e.error||'Could not update group icon')}};
 draw();
}
async function openGroupAddMembers(id,done){
 const query=h('input',{className:'inp',placeholder:'Search people'}),results=h('div',{className:'group-picker-results'}),selected=new Set;let timer;
 const d=modal([h('div',{className:'chat-context-head'},h('b',{},'Add people'),h('button',{className:'ib',title:'Close',onclick:()=>d.close()},ic('close',18))),query,results,h('button',{className:'btn pri full',onclick:async()=>{if(!selected.size)return alert('Select at least one person');try{await api('groups/'+id+'/members',{members:[...selected]});d.close();done?.()}catch(e){alert(e.error||'Could not add people')}}},'Add selected people')],'group-add-dialog');
 query.oninput=()=>{clearTimeout(timer);timer=setTimeout(async()=>{if(!query.value.trim()){results.replaceChildren();return}try{const rows=await api('search?q='+encodeURIComponent(query.value.trim()));results.replaceChildren(...rows.map(u=>{const b=h('button',{type:'button',className:'group-picker-row',onclick:()=>{if(selected.has(u.username))selected.delete(u.username);else selected.add(u.username);b.classList.toggle('selected',selected.has(u.username));b.querySelector('.group-picker-check').textContent=selected.has(u.username)?'✓':''}},av(u.username,'md'),h('span',{className:'grow'},h('b',{},u.username)),h('span',{className:'group-picker-check'},''));return b}))}catch(e){results.replaceChildren(h('div',{className:'err'},e.error||'Search failed'))}},250)};
}
function renderMessageReactionRow(node,message,endpoint){
 node.querySelector('.chat-reactions')?.remove();
 if(!message.reactions?.length)return;
 const wrap=h('div',{className:'chat-reactions'},...message.reactions.map(r=>h('button',{className:'chat-reaction'+(r.mine?' active':''),type:'button',onclick:async()=>{try{await toggleMessageReaction(node,message,r.emoji,endpoint)}catch(e){console.error('Reaction failed',e)}}},r.emoji+' '+r.count)));
 const seen=node.querySelector('.chat-seen-indicator');node.insertBefore(wrap,seen||null);
}
async function toggleMessageReaction(node,message,emoji,endpoint){
 const result=await api(endpoint,{emoji}),rows=Array.isArray(message.reactions)?message.reactions.slice():[],index=rows.findIndex(r=>r.emoji===emoji);
 if(result.active){
  if(index>=0)rows[index]={...rows[index],count:(Number(rows[index].count)||0)+1,mine:true};
  else rows.push({emoji,count:1,mine:true});
 }else if(index>=0){
  const count=Number(rows[index].count)||0;
  if(count<=1)rows.splice(index,1);else rows[index]={...rows[index],count:count-1,mine:false};
 }
 message.reactions=rows;renderMessageReactionRow(node,message,endpoint);
}
function showMessageReactionBar(anchor,onSelect){
 document.querySelector('.message-reaction-picker')?.remove();
 const emojis=['👍','❤️','😂','😮','😢','👏','🔥'];
 const bar=h('div',{className:'message-reaction-picker',role:'group','aria-label':'Choose a reaction'});
 emojis.forEach(emoji=>bar.append(h('button',{type:'button',className:'message-reaction-choice','aria-label':'React '+emoji,onclick:async e=>{e.preventDefault();e.stopPropagation();bar.remove();await onSelect(emoji)}},emoji)));
 (anchor.closest('dialog[open]')||document.body).append(bar);bar.popover='manual';bar.showPopover?.();
 const rect=anchor.getBoundingClientRect(),width=Math.min(324,window.innerWidth-24);
 bar.style.width=width+'px';
 bar.style.left=Math.max(12,Math.min(window.innerWidth-width-12,rect.left+(rect.width-width)/2))+'px';
 bar.style.top=(rect.top>76?Math.max(12,rect.top-58):Math.min(window.innerHeight-64,rect.bottom+8))+'px';
 clearTimeout(bar._dismissTimer);bar._dismissTimer=setTimeout(()=>bar.remove(),5000);
}
async function openGroupChat(id){
 let g,replyTarget=null,lastMessageKey='',messageRows=[],recorder=null,chunks=[];
 try{g=await api('groups/'+id)}catch(e){alert(e.error||'Group unavailable');return}
 const feed=h('div',{className:'thr group-chat-feed'}),search=h('input',{className:'inp group-chat-search',type:'search',placeholder:'Search in group chat…','aria-label':'Search messages'}),input=h('input',{className:'inp',placeholder:'Message…'}),error=h('div',{className:'err'}),send=h('button',{className:'btn pri',type:'button'},'Send'),mediaInput=h('input',{type:'file',accept:'image/*,video/mp4,video/webm,.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx',hidden:true}),attachMenu=h('div',{className:'chat-attach-menu',hidden:true});
 const head=h('button',{className:'chat-head-profile group-chat-head',type:'button',onclick:()=>openGroupDetails(id,load)},g.avatar?h('img',{src:g.avatar,alt:'Group icon'}):av(g.name),h('span',{className:'chat-head-identity'},h('b',{},g.name),h('small',{className:'chat-presence-label'},g.members?.length+' participants')));
 const back=h('button',{className:'ib chat-back',type:'button',title:'Back to chats','aria-label':'Back to chats',onclick:()=>d.close()},ic('back',20));
 const call=h('button',{className:'ib chat-head-icon group-chat-call',type:'button',title:'Group voice call','aria-label':'Group voice call',dataset:{groupCallId:String(id),callActive:'0'},onclick:()=>startGroupCall(String(id),g.name)},ic('phone',20));
 const details=h('button',{className:'ib chat-head-icon',type:'button',title:'Group details','aria-label':'Group details',onclick:()=>openGroupDetails(id,load)},ic('more',20));
 const messageListKey=rows=>rows.map(m=>m.id+':'+(m.edited_at||'')+':'+(m.deleted_at||'')+':'+(m.call_status||'')+':'+(m.media||'')).join('|');
 const renderMessages=keep=>{const q=search.value.trim().toLowerCase(),rows=q?messageRows.filter(m=>String(m.body||'').toLowerCase().includes(q)||String(m.username||'').toLowerCase().includes(q)):messageRows,oldTop=feed.scrollTop,nearBottom=feed.scrollHeight-feed.scrollTop-feed.clientHeight<100;feed.replaceChildren(...(rows.length?rows.map(messageNode):[h('div',{className:'empty sm'},q?'No matching messages.':'No messages yet. Start the conversation.')]));if(keep)feed.scrollTop=nearBottom?feed.scrollHeight:oldTop;else feed.scrollTop=feed.scrollHeight};
 const load=async()=>{try{g=await api('groups/'+id);head.querySelector('.chat-head-identity b').textContent=g.name;head.querySelector('.chat-head-identity small').textContent=g.members.length+' participants';if(g.avatar)head.querySelector('img')?.setAttribute('src',g.avatar);messageRows=await api('groups/'+id+'/messages');lastMessageKey=messageListKey(messageRows);renderMessages(false)}catch(e){error.textContent=e.error||'Could not load group messages'}};
 const messageNode=m=>{
  if(m.message_type==='call'){const status=m.call_status==='ongoing'?'Ongoing':m.call_status==='declined'?'Declined':m.call_status==='missed'?'Missed':'Ended';return h('div',{className:'group-call-history'},ic('phone',17),h('span',{},(m.username||'A member')+' started a voice call'),h('small',{},status),h('time',{},ago(m.created)))}
  const b=h('div',{className:'bub chat-message-enter'+(m.mine?' me':'')});b.dataset.groupMessageId=String(m.id);
  if(m.deleted_at){b.classList.add('chat-deleted-message');b.append(h('span',{},m.mine?'You deleted this message':'This message was deleted'));return b}
  if(m.reply)b.append(h('div',{className:'chat-reply-quote'},m.reply.username+': '+String(m.reply.body||'').slice(0,100)));
  b.append(h('small',{},m.mine?'You':m.username));
  if(m.message_type==='image'&&m.media)b.append(h('img',{className:'chat-shared-image',src:m.media,alt:'Shared photo',loading:'lazy',onclick:()=>window.open(m.media,'_blank')}));
  else if(m.message_type==='video'&&m.media)b.append(h('video',{className:'chat-shared-video',src:m.media,controls:true,playsInline:true,preload:'metadata'}));
  else if(m.message_type==='document'&&m.media)b.append(h('a',{className:'chat-shared-document',href:m.media,target:'_blank',rel:'noopener'},ic('file-text',20),m.body||'Open document'));
  else if(m.message_type==='voice'&&m.media)b.append(h('audio',{className:'group-voice-audio',src:m.media,controls:true,preload:'metadata'}));
  else {const preview=chatReelPreview(m.body);if(preview)b.append(preview);else b.append(h('div',{},m.body));}
  if(m.edited_at)b.append(h('small',{className:'chat-edited'},' · edited'));b.append(h('time',{},ago(m.created)));
  if(m.reactions?.length)renderMessageReactionRow(b,m,'groups/'+id+'/messages/'+m.id+'/react');
  if(m.deleted_at)return b;
  let hold=null,longPressed=false,lastTap=0;
  const menu=()=>{const actions=[h('div',{className:'chat-context-head'},h('b',{},'Message options'),h('button',{className:'ib',onclick:()=>dMenu.close()},ic('close',18))),h('button',{className:'chat-context-action',onclick:()=>{dMenu.close();replyTarget=m;input.placeholder='Reply to: '+String(m.body||'').slice(0,45);showReply()}},'Reply'),h('button',{className:'chat-context-action',onclick:()=>{dMenu.close();GenUI.copy(String(m.body||''))}},'Copy message'),h('button',{className:'chat-context-action',onclick:()=>{dMenu.close();forwardMessage(m)}},'Forward'),...(m.mine&&m.message_type==='text'?[h('button',{className:'chat-context-action',onclick:()=>{dMenu.close();editMessage(m)}},'Edit message')]:[]),...(m.mine||g.role==='admin'?[h('button',{className:'chat-context-action danger',onclick:()=>{dMenu.close();confirmDlg('Delete message?','Delete this message from the group for everyone?','Delete',async()=>{try{await api('groups/'+id+'/messages/'+m.id,null,'DELETE');await load()}catch(e){error.textContent=e.error||'Could not delete message'}})}},'Delete message')]:[]),...(g.role==='admin'?[h('button',{className:'chat-context-action',onclick:async()=>{try{await api('groups/'+id+'/messages/'+m.id+'/pin',{messageId:m.pinned?null:m.id});dMenu.close();await load()}catch(e){error.textContent=e.error||'Could not pin message'}}},m.pinned?'Unpin message':'Pin message')]:[]),h('button',{className:'btn full',onclick:()=>dMenu.close()},'Cancel')];let dMenu=modal(actions,'chat-context-menu');};
  const reactFromDoubleTap=e=>{if(longPressed||e.target.closest('.chat-reactions,button,a,input,textarea,video,audio'))return;e.preventDefault();e.stopPropagation();showMessageReactionBar(b,async emoji=>{try{await toggleMessageReaction(b,m,emoji,'groups/'+id+'/messages/'+m.id+'/react')}catch(err){error.textContent=err.error||'Could not react'}})};
  b.addEventListener('dblclick',reactFromDoubleTap);let sw=null;b.addEventListener('touchstart',e=>{sw=e.touches.length===1?e.touches[0]:null},{passive:true});b.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(sw&&t.clientX-sw.clientX>60&&Math.abs(t.clientY-sw.clientY)<40){replyTarget=m;showReply()}sw=null},{passive:true});
  b.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;if(longPressed||e.target.closest('.chat-reactions,button,a,input,textarea,video,audio'))return;const now=Date.now();if(now-lastTap<420){lastTap=0;reactFromDoubleTap(e)}else lastTap=now});
  b.addEventListener('pointerdown',e=>{if(e.target.closest('.chat-reactions')||(e.pointerType==='mouse'&&e.button!==0))return;clearTimeout(hold);longPressed=false;hold=setTimeout(()=>{longPressed=true;menu()},520)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>clearTimeout(hold)));b.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(hold);longPressed=true;menu()});
  b.setAttribute('aria-label','Group message. Double tap to react or long press for options.');return b;
 };
 const showReply=()=>{feed.querySelector('.group-reply-bar')?.remove();const bar=h('div',{className:'group-reply-bar chat-reply-bar'},'Replying to: '+String(replyTarget?.body||'').slice(0,70),h('button',{className:'ib',title:'Cancel reply',onclick:()=>{replyTarget=null;input.placeholder='Message…';bar.remove()}},'×'));feed.before(bar)};
 const editMessage=m=>{const field=h('textarea',{className:'inp chat-edit-field',rows:3,value:m.body,placeholder:'Edit message'});let ed;ed=modal([h('div',{className:'chat-edit-title'},'Edit message'),field,h('div',{className:'chat-edit-actions'},h('button',{className:'btn',onclick:()=>ed.close()},'Cancel'),h('button',{className:'btn pri',onclick:async()=>{try{await api('groups/'+id+'/messages/'+m.id+'/edit',{body:field.value.trim()});ed.close();await load()}catch(e){error.textContent=e.error||'Could not edit message'}}},'Save changes'))],'chat-edit-dialog');field.focus()};
 const forwardMessage=m=>{const target=h('input',{className:'inp',placeholder:'Recipient username'});let fw;fw=modal([h('div',{className:'chat-context-head'},h('b',{},'Forward message'),h('button',{className:'ib',onclick:()=>fw.close()},ic('close',18))),target,h('button',{className:'btn pri full',onclick:async()=>{const n=target.value.trim().replace(/^@/,'');if(!n)return;try{await api('messages/'+encodeURIComponent(n),{body:m.body});fw.close()}catch(e){error.textContent=e.error||'Could not forward message'}}},'Forward')],'chat-context-menu')};
 const refreshMessages=async()=>{try{const rows=await api('groups/'+id+'/messages'),key=messageListKey(rows);if(key!==lastMessageKey){messageRows=rows;lastMessageKey=key;renderMessages(true);return}const old=new Map(messageRows.map(m=>[String(m.id),m]));for(const latest of rows){const current=old.get(String(latest.id));if(!current)continue;current.reactions=latest.reactions||[];const node=feed.querySelector('[data-group-message-id="'+String(latest.id)+'"]');if(node)renderMessageReactionRow(node,current,'groups/'+id+'/messages/'+latest.id+'/react')}messageRows=rows}catch(e){error.textContent=e.error||'Could not refresh group messages'}};
 const sendMessage=async()=>{const body=input.value.trim();if(!body)return;send.disabled=true;try{await api('groups/'+id+'/messages',{body,replyTo:replyTarget?.id||null});input.value='';replyTarget=null;input.placeholder='Message…';feed.querySelector('.group-reply-bar')?.remove();error.textContent='';await load()}catch(e){error.textContent=e.error||'Could not send message'}finally{send.disabled=false}};
 const chooseMedia=()=>{mediaInput.accept='image/*,video/mp4,video/webm';mediaInput.click();attachMenu.hidden=true},chooseDoc=()=>{mediaInput.accept='.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx';mediaInput.click();attachMenu.hidden=true};
 attachMenu.append(h('button',{className:'chat-attach-option',onclick:chooseMedia},ic('image',17),'Photo or video'),h('button',{className:'chat-attach-option',onclick:chooseDoc},ic('file-text',17),'Document'));
 const attachBtn=h('button',{className:'ib chat-attach-btn',type:'button',title:'Add attachment','aria-label':'Add attachment',onclick:()=>{attachMenu.hidden=!attachMenu.hidden}},ic('plus',21));
 mediaInput.onchange=async()=>{const f=mediaInput.files?.[0];if(!f)return;const fd=new FormData();fd.append('media',f,f.name);try{await api('groups/'+id+'/media',fd);await load()}catch(e){error.textContent=e.error||'Could not send attachment'}finally{mediaInput.value=''}};
 const voiceBtn=h('button',{className:'ib voice-record-btn',type:'button',title:'Record a voice message','aria-label':'Record a voice message',onclick:async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Voice recording is not supported here');if(voiceBtn.dataset.recording==='1'){recorder?.stop();voiceBtn.dataset.recording='0';voiceBtn.replaceChildren(ic('mic',20));voiceBtn.title='Record a voice message';return}const stream=await navigator.mediaDevices.getUserMedia({audio:true}),mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());try{const fd=new FormData();fd.append('voice',new Blob(chunks,{type:recorder.mimeType||'audio/webm'}),'voice.webm');await api('groups/'+id+'/voice',fd);await load()}catch(e){error.textContent=e.error||'Could not send voice message'}};recorder.start();voiceBtn.dataset.recording='1';voiceBtn.replaceChildren(ic('square',18));voiceBtn.title='Stop recording'}catch(e){error.textContent=e.message||'Microphone access unavailable'}}},ic('mic',20));
 search.oninput=()=>renderMessages(true);send.onclick=sendMessage;input.onkeydown=e=>{if(e.key==='Enter')sendMessage()}; 
 let d;d=modal([h('div',{className:'ph chat-thread-head group-chat-top'},back,head,h('span',{className:'grow'}),call,details),search,feed,error,h('div',{className:'chat-attach-wrap'},attachMenu,h('div',{className:'mf chat-composer group-chat-compose'},attachBtn,input,voiceBtn,send)),mediaInput],'group-chat-dialog');
 await load();if(ws?.readyState===1&&wsAuthenticated)ws.send(JSON.stringify({type:'group-call',action:'status',groupId:String(id)}));const timer=setInterval(()=>{if(!d.open){clearInterval(timer);return}refreshMessages()},8000);d.addEventListener('close',()=>{clearInterval(timer);if(recorder?.state==='recording')recorder.stop()});
}

async function chat(){const list=h('div'),thr=h('div',{className:'dmr'}),res=h('div'),who=h('input',{className:'inp',placeholder:'Search people'});let t,replyTarget=null;
 const row=x=>{const n=typeof x==='string'?x:x.username,ind=[];if(x.unread_count>0)ind.push(h('span',{className:'chat-dot unread-dot',title:'Unread messages','aria-label':'Unread messages'}));if(x.call_status==='missed')ind.push(h('span',{className:'chat-dot missed-dot',title:'Missed call','aria-label':'Missed call'}));if(x.call_status==='ringing')ind.push(h('span',{className:'chat-dot incoming-dot',title:'Incoming call','aria-label':'Incoming call'}));const preview=typeof x==='object'&&x.last_message?h('small',{className:'chat-list-preview',style:'display:block;max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mut);font-size:11px;margin-top:3px'},String(x.last_message).slice(0,54)):null;const el=h('div',{className:'srow cv chat-conversation-row'+(n==peer?' on':''),role:'button','aria-label':'Chat with '+n+'. Long press for chat options.',onclick:()=>{if(el.dataset.longPressed!=='1')openChat(n);el.dataset.longPressed=''}} ,av(n),h('div',{className:'chat-list-user'},h('b',{},n),preview),ind.length?h('span',{className:'chat-indicators'},...ind):null);let hold=null;const showMenu=()=>{const d=modal([h('div',{className:'chat-context-head'},h('b',{},n),h('button',{className:'ib',title:'Close',onclick:()=>d.close()},ic('close',18))),h('button',{className:'chat-context-action',onclick:()=>{d.close();openChat(n)}},'Open chat'),h('button',{className:'chat-context-action',onclick:async()=>{try{const s=await api('chat/'+encodeURIComponent(n)+'/settings');await api('chat/'+encodeURIComponent(n)+'/settings',{action:'muted',enabled:!s.muted});d.close();await loadList()}catch(e){alert(e.error||'Could not update mute setting')}}},'Mute / unmute notifications'),h('button',{className:'chat-context-action',onclick:async()=>{try{const s=await api('chat/'+encodeURIComponent(n)+'/settings');await api('chat/'+encodeURIComponent(n)+'/settings',{action:'hidden_chat',enabled:!s.hidden_chat});d.close();if(peer===n){peer='';draw()}await loadList()}catch(e){alert(e.error||'Could not update hidden chat setting')}}},'Hide / unhide conversation'),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')],'chat-context-menu')};el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;el.dataset.longPressed='';clearTimeout(hold);hold=setTimeout(()=>{el.dataset.longPressed='1';showMenu()},520)});['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>clearTimeout(hold)));el.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(hold);el.dataset.longPressed='1';showMenu()});return el};
 async function loadList(){const settled=await Promise.allSettled([api('conversations'),api('requests'),api('chat-hidden'),api('groups')]);const [a,rqv,hv,gv]=settled;const all=a.status==='fulfilled'&&Array.isArray(a.value)?a.value:[],requests=rqv.status==='fulfilled'&&Array.isArray(rqv.value)?rqv.value:[],hidden=hv.status==='fulfilled'&&Array.isArray(hv.value)?hv.value:[],groups=gv.status==='fulfilled'&&Array.isArray(gv.value)?gv.value:[];const c=all.filter(x=>!hidden.includes(x.username));const groupRows=groups.map(g=>h('div',{className:'srow cv chat-conversation-row group-conversation-row',role:'button',onclick:()=>openGroupChat(g.id)},g.avatar?h('img',{className:'av',src:g.avatar,alt:'Group logo'}):av(g.name),h('div',{className:'chat-list-user'},h('b',{},g.name),h('small',{className:'chat-list-preview'},g.last_message||g.member_count+' members')),h('span',{className:'mut sm'},String(g.member_count))));const requestRows=requests.map(x=>{const item=h('div',{className:'request-row'},av(x.username),h('b',{className:'grow'},x.username),h('button',{className:'btn pri',onclick:async()=>{try{await api(`requests/${encodeURIComponent(x.username)}/approve`,{});item.remove();openChat(x.username)}catch(e){alert(e.error||'Could not approve request')}}},'Confirm'),h('button',{className:'btn',onclick:async()=>{try{await api(`requests/${encodeURIComponent(x.username)}/decline`,{});item.remove()}catch(e){alert(e.error||'Could not decline request')}}},'Ignore'));return item});const combined=[...groupRows,...c.map(x=>row(x))];list.replaceChildren(...(requestRows.length?[h('div',{className:'chat-section'},'Follow requests'),...requestRows]:[]),h('div',{className:'chat-section'},'Chats'),...(combined.length?combined:[h('div',{className:'mut'},a.status==='rejected'?'Could not load chats. Please refresh and try again.':'Chats and groups will appear here after a conversation starts.')]),gv.status==='rejected'?h('div',{className:'mut sm'},'Group service is not responding. Restart the updated Bellygram server to enable group chats.'):'')}
 async function draw(){if(!peer){setChatNavigationHidden(false);thr.replaceChildren(h('div',{className:'empty'},h('h3',{},'Your messages'),'Search for a person on the left to start a chat.'));return}
  setChatNavigationHidden(true);
  const [l,pin]=await Promise.all([api('chat/'+encodeURIComponent(peer)+'/messages'),api('chat/'+encodeURIComponent(peer)+'/pin')]);
  const box=h('div',{className:'thr'}),lastMineId=[...l].reverse().find(z=>z.mine)?.id;
  thr.dataset.chatTheme=localStorage.getItem('bellyChatTheme:'+peer)||'default';const savedWallpaper=localStorage.getItem('bellyChatWallpaper:'+peer);thr.style.setProperty('--chat-wallpaper',savedWallpaper?'url("'+savedWallpaper+'")':'none');
  if(pin)box.append(h('div',{className:'chat-pinned'},h('b',{},'Pinned message'),h('span',{},pin.body),h('button',{className:'ib',title:'Unpin',onclick:async()=>{try{await api('chat/'+encodeURIComponent(peer)+'/pin',{messageId:null});await draw()}catch(e){alert(e.error||'Could not unpin message')}}})));

  const messageNode=x=>{const b=h('div',{className:'bub chat-message-enter'+(x.mine?' me':'')});if(x.deleted_at){b.classList.add('chat-deleted-message');b.append(h('span',{},x.mine?'You deleted this message':'This message was deleted'));return b;}
   if(x.reply)b.append(h('div',{className:'chat-reply-quote'},x.reply.mine?'You: ':'Reply: ',String(x.reply.body||'').slice(0,120)));
   if(x.message_type==='image'&&x.media){b.append(h('img',{className:'chat-shared-image',src:x.media,alt:'Shared photo',loading:'lazy',onclick:()=>window.open(x.media,'_blank')}))}
   else if(x.message_type==='video'&&x.media){b.append(h('video',{className:'chat-shared-video',src:x.media,controls:true,playsInline:true,preload:'metadata'}))}
   else if(x.message_type==='document'&&x.media){b.append(h('a',{className:'chat-shared-document',href:x.media,target:'_blank',rel:'noopener'},ic('file-text',20),String(x.body||'Open document')))}
   else if(x.message_type==='voice'&&x.media){
    const audio=h('audio',{preload:'metadata',src:x.media}),play=h('button',{className:'voice-wave-play',title:'Play voice message','aria-label':'Play voice message',onclick:async()=>{try{if(audio.paused)await audio.play();else audio.pause()}catch{}}},ic('play',16)),wave=h('div',{className:'voice-wave-bars','aria-label':'Voice message waveform'}),time=h('span',{className:'voice-wave-time'},'0:00'),player=h('div',{className:'voice-wave-player'});
    audio.hidden=true;const bars=Array.from({length:36},(_,i)=>{const v=28+((Number(x.id)*17+i*29+i*i*7)%68);return h('i',{style:'--bar-height:'+v+'%'})});wave.append(...bars);player.append(play,wave,time,audio);b.append(player);
    const fmt=n=>{if(!Number.isFinite(n))return'0:00';return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')};
    const speed=h('button',{className:'voice-speed-btn',type:'button',title:'Playback speed',onclick:()=>{const next=audio.playbackRate===1?1.5:audio.playbackRate===1.5?2:1;audio.playbackRate=next;speed.textContent=next+'×';speed.setAttribute('aria-label','Playback speed '+next+' times')}},'1×');player.insertBefore(speed,audio);
    audio.addEventListener('loadedmetadata',()=>{time.textContent=fmt(audio.duration)});
    audio.addEventListener('timeupdate',()=>{time.textContent=fmt(audio.currentTime);wave.style.setProperty('--voice-progress',audio.duration?audio.currentTime/audio.duration:0)});
    audio.addEventListener('play',()=>{play.replaceChildren(ic('pause',16));play.title='Pause voice message'});
    audio.addEventListener('pause',()=>{play.replaceChildren(ic('play',16));play.title='Play voice message'});
    audio.addEventListener('ended',()=>{audio.currentTime=0;wave.style.setProperty('--voice-progress',0)});
    fetch(x.media).then(r=>r.arrayBuffer()).then(buf=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC();return ctx.decodeAudioData(buf).then(data=>{const samples=data.getChannelData(0),step=Math.max(1,Math.floor(samples.length/bars.length));bars.forEach((bar,i)=>{let peak=0;for(let j=i*step;j<Math.min(samples.length,(i+1)*step);j++)peak=Math.max(peak,Math.abs(samples[j]));bar.style.setProperty('--bar-height',Math.max(12,peak*100)+'%')});ctx.close()})}).catch(()=>{});
   }else {const preview=chatReelPreview(x.body);if(preview)b.append(preview);else b.append(linkify(x.body))}if(x.edited_at)b.append(h('small',{className:'chat-edited'},' · edited'));
   if(x.reactions?.length)renderMessageReactionRow(b,x,'chat/'+encodeURIComponent(peer)+'/messages/'+x.id+'/react');
   if(x.mine&&x.id===lastMineId&&x.read_at)b.append(h('small',{className:'chat-seen-indicator'},'Seen'));
    const openMessageMenu=()=>{
     const actions=[
      h('div',{className:'chat-context-head'},h('b',{},'Message options'),h('button',{className:'ib',title:'Close',onclick:()=>menu.close()},ic('close',18))),
      h('button',{className:'chat-context-action',onclick:async()=>{menu.close();replyTarget=x;m.placeholder='Reply to: '+String(x.body||'').slice(0,45);m.focus();await draw()}},'Reply'),
      h('button',{className:'chat-context-action',onclick:async()=>{menu.close();try{await api('chat/'+encodeURIComponent(peer)+'/unread',{messageId:x.id});await draw();loadList()}catch(e){alert(e.error||'Could not mark unread')}}},'Mark unread'),
      
      h('button',{className:'chat-context-action',onclick:async()=>{menu.close();try{await api('chat/'+encodeURIComponent(peer)+'/pin',{messageId:x.id});await draw()}catch(e){alert(e.error||'Could not pin message')} }},'Pin message'),
      ...(x.mine?[
       h('button',{className:'chat-context-action',onclick:async()=>{menu.close();const field=h('textarea',{className:'inp chat-edit-field',rows:4,value:x.body||'',placeholder:'Edit your message'}),d=modal([h('div',{className:'chat-edit-title'},'Edit message'),field,h('div',{className:'chat-edit-actions'},h('button',{className:'btn',onclick:()=>d.close()},'Cancel'),h('button',{className:'btn pri',onclick:async()=>{const body=field.value.trim();if(!body)return;try{await api('chat/'+encodeURIComponent(peer)+'/messages/'+x.id+'/edit',{body});d.close();await draw()}catch(e){alert(e.error||'Could not edit message')}}},'Save changes'))],'chat-edit-dialog');field.focus()}},'Edit message'),
       h('button',{className:'chat-context-action danger',onclick:()=>{menu.close();confirmDlg('Delete message?','This message will be removed from the conversation.','Delete',async()=>{await api('chat/'+encodeURIComponent(peer)+'/messages/'+x.id,null,'DELETE');draw()})}},'Delete message')
      ]:[]),
      h('button',{className:'btn full',onclick:()=>menu.close()},'Cancel')
     ];
     const menu=modal(actions,'chat-context-menu');const rect=b.getBoundingClientRect(),mw=Math.min(270,window.innerWidth-24),gap=10;menu.style.position='fixed';menu.style.margin='0';menu.style.width=mw+'px';menu.style.maxWidth='calc(100vw - 24px)';menu.style.maxHeight='min(72vh,560px)';menu.style.overflowY='auto';const left=x.mine?rect.left-mw-gap:rect.right+gap;menu.style.left=Math.max(12,Math.min(window.innerWidth-mw-12,left))+'px';const mh=Math.min(menu.offsetHeight,window.innerHeight-24);menu.style.top=Math.max(12,Math.min(window.innerHeight-mh-12,rect.top+(rect.height-mh)/2))+'px';
    };
   let pressTimer=null,longPressed=false,lastTap=0;
   b.addEventListener('pointerup',e=>{if(longPressed)return;const now=Date.now();if(now-lastTap<320){lastTap=0;e.preventDefault();e.stopPropagation();showMessageReactionBar(b,async emoji=>{try{await toggleMessageReaction(b,x,emoji,'chat/'+encodeURIComponent(peer)+'/messages/'+x.id+'/react')}catch(err){alert(err.error||'Could not react')}})}else lastTap=now});
   const startPress=()=>{clearTimeout(pressTimer);longPressed=false;pressTimer=setTimeout(()=>{longPressed=true;openMessageMenu()},520)};
   const stopPress=()=>clearTimeout(pressTimer);
   b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;startPress()});
   ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,stopPress));
   b.addEventListener('contextmenu',e=>{e.preventDefault();stopPress();longPressed=true;openMessageMenu()});
   b.addEventListener('click',e=>{if(longPressed){e.preventDefault();e.stopPropagation();longPressed=false}});
   let markUnreadSwipe=null;b.addEventListener('touchstart',e=>{if(e.touches.length===1)markUnreadSwipe={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});b.addEventListener('touchend',async e=>{if(!markUnreadSwipe||!e.changedTouches.length)return;const p=e.changedTouches[0],dy=p.clientY-markUnreadSwipe.y,dx=p.clientX-markUnreadSwipe.x;markUnreadSwipe=null;if(dx>60&&Math.abs(dy)<40){replyTarget=x;await draw();return}if(dy<-52&&Math.abs(dy)>Math.abs(dx)*1.2&&l[l.length-1]?.id===x.id){try{await api('chat/'+encodeURIComponent(peer)+'/unread',{messageId:x.id});await draw();loadList()}catch(err){alert(err.error||'Could not mark unread')}}},{passive:true});
   b.setAttribute('aria-label',x.mine?'Your message. Long press for options.':'Message. Long press for options.');
   return b};
  box.append(...(l.length?l.flatMap(x=>x.marked_unread?[h('div',{className:'chat-unread-separator',style:'margin:14px 0;padding:7px 12px;text-align:center;border-radius:12px;background:var(--glass,rgba(120,150,190,.14));color:var(--mut);font-size:12px;font-weight:700'},'Unread messages'),messageNode(x)]:[messageNode(x)]):[h('div',{className:'empty'},'No messages yet. Say hi 👋')]));
  const messageSearch=h('input',{className:'inp chat-message-search',type:'search',placeholder:'Search chat',hidden:true});messageSearch.oninput=()=>{const q=messageSearch.value.trim().toLowerCase();box.querySelectorAll('.bub').forEach((node,i)=>{node.hidden=!!q&&!String(l[i]?.body||'').toLowerCase().includes(q)})};const searchBtn=h('button',{className:'ib chat-head-icon',title:'Chat details', 'aria-label':'Chat details',onclick:()=>openDetails()},h('span',{className:'chat-info-glyph','aria-hidden':'true'}));
  const err=h('div',{className:'err',style:'padding:0 16px'}),replyBar=h('div',{className:'chat-reply-bar',hidden:!replyTarget},replyTarget?'Replying to: '+String(replyTarget.body).slice(0,70):'',h('button',{className:'ib',title:'Cancel reply',onclick:()=>{replyTarget=null;m.placeholder='Message…';replyBar.hidden=true}},'×'));
  let typingTimer=null,typingActive=false;const sendTyping=active=>{if(!ws||ws.readyState!==1||!peer)return;if(active!==typingActive){typingActive=active;ws.send(JSON.stringify({type:'typing',to:peer,active}))}};const send=async()=>{if(!m.value.trim())return;sendTyping(false);clearTimeout(typingTimer);try{await api('messages/'+encodeURIComponent(peer),{body:m.value,replyTo:replyTarget?.id||null});m.value='';replyTarget=null;await draw();loadList()}catch(e){err.textContent=e.error||'Could not send'}};
  const m=h('input',{className:'inp',placeholder:'Message…',oninput:()=>{sendTyping(!!m.value.trim());clearTimeout(typingTimer);if(m.value.trim())typingTimer=setTimeout(()=>sendTyping(false),1500)},onkeydown:e=>{if(e.key=='Enter')send()}});
  const mediaInput=h('input',{type:'file',accept:'image/*,video/mp4,video/webm,.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx',hidden:true});
  const attachMenu=h('div',{className:'chat-attach-menu',hidden:true});
  const attachBtn=h('button',{className:'ib chat-attach-btn',title:'Add attachment','aria-label':'Add attachment',onclick:()=>{attachMenu.hidden=!attachMenu.hidden;attachBtn.classList.toggle('active',!attachMenu.hidden)}},ic('plus',21));
  const chooseMedia=()=>{mediaInput.accept='image/*,video/mp4,video/webm';mediaInput.click();attachMenu.hidden=true};
  const chooseDoc=()=>{mediaInput.accept='.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx';mediaInput.click();attachMenu.hidden=true};
  const sendPoll=()=>{attachMenu.hidden=true;const q=h('input',{className:'inp',placeholder:'Ask a question'}),o1=h('input',{className:'inp',placeholder:'Option 1'}),o2=h('input',{className:'inp',placeholder:'Option 2'}),o3=h('input',{className:'inp',placeholder:'Option 3 (optional)'}),o4=h('input',{className:'inp',placeholder:'Option 4 (optional)'});let d;d=modal([h('h3',{},'Create poll'),q,o1,o2,o3,o4,h('p',{className:'mut sm'},'Poll is shared as a formatted chat message in this version.'),h('button',{className:'btn pri full',onclick:async()=>{const opts=[o1.value,o2.value,o3.value,o4.value].map(x=>x.trim()).filter(Boolean);if(!q.value.trim()||opts.length<2){alert('Add a question and at least two options.');return}try{await api('messages/'+encodeURIComponent(peer),{body:'Poll: '+q.value.trim()+'\\n'+opts.map((x,i)=>(i+1)+'. '+x).join('\\n')});d.close();await draw();loadList()}catch(e){err.textContent=e.error||'Could not send poll'}}},'Send poll'),h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')],'chat-poll-dialog')};
  attachMenu.append(h('button',{className:'chat-attach-option',onclick:chooseMedia},ic('image',17),'Photo or video'),h('button',{className:'chat-attach-option',onclick:sendPoll},ic('chart-no-axes-column',17),'Poll'),h('button',{className:'chat-attach-option',onclick:chooseDoc},ic('file-text',17),'Document'));
  mediaInput.onchange=async()=>{const file=mediaInput.files?.[0];if(!file)return;const fd=new FormData();fd.append('media',file,file.name);try{await api('chat/'+encodeURIComponent(peer)+'/media',fd);await draw();loadList()}catch(e){err.textContent=e.error||'Could not send attachment'}finally{mediaInput.value=''}};

  const voiceBtn=h('button',{className:'ib voice-record-btn',title:'Record a voice message','aria-label':'Record a voice message',onclick:async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Voice recording is not supported in this browser');if(voiceBtn.dataset.recording==='1'){recorder?.stop();voiceBtn.dataset.recording='0';voiceBtn.replaceChildren(ic('mic',20));voiceBtn.title='Record a voice message';voiceBtn.setAttribute('aria-label','Record a voice message');return}const stream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());try{const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'}),fd=new FormData();fd.append('voice',blob,'voice.webm');await api('chat/'+encodeURIComponent(peer)+'/voice',fd);await draw();loadList()}catch(e){err.textContent=e.error||'Could not send voice message'}};recorder.start();voiceBtn.dataset.recording='1';voiceBtn.replaceChildren(ic('square',18));voiceBtn.title='Stop voice recording';voiceBtn.setAttribute('aria-label','Stop voice recording')}catch(e){err.textContent=e.message||'Microphone access was not available'}}},ic('mic',20));let recorder=null,chunks=[];
  const openDetails=async()=>{const settings=await api('chat/'+encodeURIComponent(peer)+'/settings');const media=l.filter(x=>x.media&&!x.deleted_at),deleted=l.filter(x=>x.deleted_at),photos=media.filter(x=>/image/i.test(x.message_type||'')||/\.(png|jpe?g|gif|webp)(\?|$)/i.test(x.media||'')),files=media.filter(x=>!photos.includes(x));let details;const shortcut=(label,icon,fn)=>h('button',{className:'chat-detail-shortcut',onclick:fn},h('span',{className:'chat-detail-icon'},ic(icon,21)),label);const item=(label,fn)=>h('button',{className:'chat-detail-item',onclick:fn},label);const showList=(title,items,empty)=>{details.close();modal([h('h3',{},title),...(items.length?items:[h('p',{className:'mut'},empty)])])};const change=async(kind)=>{try{await api('chat/'+encodeURIComponent(peer)+'/settings',{action:kind,enabled:!settings[kind]});details.close();if(kind==='hidden_chat'){peer='';document.querySelector('.dm')?.classList.remove('mobile-thread');document.documentElement.classList.remove('chat-open');await draw();await loadList()}else if(kind!=='blocked')openDetails()}catch(e){alert(e.error||'Could not update setting')}};details=modal([h('div',{className:'chat-details-top'},h('b',{},'Chat details'),h('span',{className:'grow'}),h('button',{className:'ib',onclick:()=>details.close()},ic('close',18))),h('div',{className:'chat-detail-profile'},av(peer),h('h3',{},peer)),h('div',{className:'chat-detail-shortcuts'},shortcut('Voice call','phone',()=>{details.close();startCall(peer,'audio')}),shortcut('Video call','video',()=>{details.close();startCall(peer,'video')}),shortcut('Profile','me',()=>{details.close();user(peer)})),h('div',{className:'chat-detail-grid'},item('Search in chat',()=>{details.close();messageSearch.hidden=false;messageSearch.focus()}),item('Deleted messages · '+deleted.length,()=>showList('Deleted messages',deleted.map(x=>h('div',{className:'chat-history-row'},x.mine?'You deleted this message':'This message was deleted')),'No deleted messages.')),item('Photos · '+photos.length,()=>showList('Photos',photos.map(x=>h('a',{href:x.media,target:'_blank'},x.media)),'No shared photos yet.')),item('Files · '+files.length,()=>showList('Files',files.map(x=>h('a',{href:x.media,target:'_blank'},x.media)),'No shared files yet.')),item('Call history',async()=>{try{const calls=await api('chat/'+encodeURIComponent(peer)+'/calls');showList('Call history',calls.map(x=>h('div',{className:'chat-history-row'},(x.media==='video'?'Video':'Voice')+' call · '+x.status+' · '+ago(x.created))),'No calls yet.')}catch(e){alert(e.error||'Could not load call history')}}),item('Pinned message',()=>showList('Pinned message',pin?[h('p',{},pin.body)]:[],'No pinned message yet.')),item('Chat appearance',()=>{details.close();let picker;const themes=['default','ocean','sunset','lavender'];const controls=[h('h3',{},'Chat appearance'),h('p',{className:'mut sm'},'Themes and wallpaper are saved on this device for this conversation.'),h('div',{className:'chat-theme-choices'},...themes.map(theme=>h('button',{className:'chat-theme-choice'+((thr.dataset.chatTheme||'default')===theme?' active':''),onclick:()=>{thr.dataset.chatTheme=theme;localStorage.setItem('bellyChatTheme:'+peer,theme);picker.close()}},h('span',{className:'chat-theme-swatch '+theme}),theme[0].toUpperCase()+theme.slice(1)))),h('label',{className:'btn full',style:'display:block;text-align:center'},'Choose wallpaper',h('input',{type:'file',accept:'image/*',hidden:true,onchange:e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>1500000){alert('Choose an image under 1.5 MB.');return}const reader=new FileReader();reader.onload=()=>{try{localStorage.setItem('bellyChatWallpaper:'+peer,reader.result);thr.style.setProperty('--chat-wallpaper','url("'+reader.result+'")')}catch{alert('This image is too large to save on this device.')}};reader.readAsDataURL(file)}})),h('button',{className:'btn full',onclick:()=>{localStorage.removeItem('bellyChatWallpaper:'+peer);thr.style.setProperty('--chat-wallpaper','none')}},'Remove wallpaper')];picker=modal(controls,'chat-appearance-modal')})),h('div',{className:'chat-detail-settings'},...['muted','restricted','blocked','hidden_chat'].map(k=>h('button',{className:'chat-detail-setting'+(settings[k]?' active':''),onclick:()=>change(k)},({muted:'Mute notifications',restricted:'Restrict account',blocked:'Block account',hidden_chat:settings.hidden_chat?'Unhide chat':'Hide chat'}[k]),h('span',{className:'mut'},settings[k]?'On':'Off')))),h('p',{className:'mut sm'},'Hidden chats are removed from your chat list, not deleted. Search for the person to open the chat and unhide it here.')],'chat-details-modal')};const presenceLabel=h('small',{className:'chat-presence-label'},'Checking status…'),typingLabel=h('small',{className:'chat-typing-label','aria-live':'polite'});const profileTap=h('button',{className:'chat-head-profile',onclick:openDetails},av(peer),h('span',{className:'chat-head-identity'},h('b',{},peer),presenceLabel));if(ws?.readyState===1&&wsAuthenticated)ws.send(JSON.stringify({type:'presence-check',to:peer}));thr.replaceChildren(h('div',{className:'ph chat-thread-head'},h('button',{className:'ib chat-back',title:'Back to chats',onclick:()=>{sendTyping(false);clearTimeout(typingTimer);peer='';document.querySelector('.dm')?.classList.remove('mobile-thread');document.documentElement.classList.remove('chat-open');draw()}},ic('back')),profileTap,h('span',{className:'grow'}),searchBtn,h('button',{className:'btn call-btn',title:'Voice call',onclick:()=>startCall(peer,'audio')},ic('phone',18)),h('button',{className:'btn call-btn',title:'Video call',onclick:()=>startCall(peer,'video')},ic('video',18))),messageSearch,typingLabel,box,replyBar,err,h('div',{className:'mf chat-composer'},h('div',{className:'chat-attach-wrap'},attachBtn,attachMenu,mediaInput),m,voiceBtn,h('button',{className:'btn pri',onclick:send},'Send')));
  box.scrollTop=box.scrollHeight}
 refreshChatList=()=>{if(view==='chat')loadList().catch(()=>{})};
 const openChat=async n=>{peer=n;setChatNavigationHidden(true);replyTarget=null;res.replaceChildren();who.value='';document.querySelector('.dm')?.classList.add('mobile-thread');if(innerWidth<=767)history.pushState({bellygramChat:true},'','#chat');try{await api('message-requests/'+encodeURIComponent(n),{})}catch{}await draw();loadList().catch(()=>{})};redraw=draw;
 addEventListener('popstate',()=>{if(view=='chat'&&peer){peer='';document.querySelector('.dm')?.classList.remove('mobile-thread');document.documentElement.classList.remove('chat-open');draw()}});
 who.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const q=who.value.trim().toLowerCase();if(!q){res.replaceChildren();return}const us=await api('search?q='+encodeURIComponent(q));res.replaceChildren(...us.map(u=>row(u.username)),us.length?'':h('div',{className:'mut'},'No people found.'))},250)};
 $('#view').append(h('div',{className:'dm'},h('div',{className:'dml'},h('div',{className:'chat-title'},h('b',{},'Messages'),h('span',{className:'mut sm'},me)),who,res,h('div',{className:'chat-list-heading'},h('b',{style:'margin-top:12px'},'Chats'),h('div',{className:'chat-list-actions'},(()=>{const menu=h('div',{className:'chat-list-more-menu',hidden:true});const more=h('button',{className:'chat-list-more',type:'button',title:'More message options','aria-label':'More message options',onclick:()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))}},ic('more',19));const group=h('button',{className:'chat-list-more-item',type:'button',onclick:()=>{menu.hidden=true;openGroupCreate();}},ic('users',16),' Create group');menu.append(group);const wrap=h('div',{className:'chat-list-more-wrap'},more,menu);document.addEventListener('click',e=>{if(!wrap.contains(e.target)){menu.hidden=true;more.setAttribute('aria-expanded','false')}},{once:false});return wrap})(),h('button',{className:'request-shortcut',onclick:()=>messageRequests(openChat,loadList)},h('span',{},ic('request',15),' Requests')))),list),thr));loadList();draw()}
async function showPeople(name,kind){const d=modal([h('div',{className:'mt'},kind[0].toUpperCase()+kind.slice(1)),h('div',{className:'people-list'},h('div',{className:'mut sm'},'Loading…'))]);const list=d.querySelector('.people-list');try{const rows=await api(`people/${encodeURIComponent(name)}/${kind}`);list.replaceChildren(...(rows.length?rows.map(u=>{if(u.avatar)avatarCache[u.username]=u.avatar;return h('div',{className:'srow people-row'},av(u.username,'md'),h('b',{className:'grow',onclick:()=>{d.close();user(u.username)}},u.username),u.username==me?null:h('button',{className:'btn',onclick:()=>{peer=u.username;d.close();go('chat')}},'Message'))}):[h('div',{className:'empty sm'},'No '+kind+' yet.')]))}catch(e){list.replaceChildren(h('div',{className:'empty sm'},e.error||'Could not load list'))}}
/* ---------- profile ---------- */
async function showMutuals(name){const d=modal([h('div',{className:'mt'},'People you both follow'),h('div',{className:'people-list'},h('div',{className:'mut sm'},'Loading…'))]);const list=d.querySelector('.people-list');try{const rows=await api('people/'+encodeURIComponent(name)+'/mutual');list.replaceChildren(...(rows.length?rows.map(u=>{if(u.avatar)avatarCache[u.username]=u.avatar;return h('div',{className:'srow people-row'},av(u.username,'md'),h('b',{className:'grow',onclick:()=>{d.close();user(u.username)}},u.username),h('button',{className:'btn',onclick:()=>{peer=u.username;d.close();go('chat')}},'Message'))}):[h('div',{className:'empty sm'},'No shared connections yet.')]))}catch(e){list.replaceChildren(h('div',{className:'empty sm'},e.error||'Could not load shared connections.'))}}
let ptab='posts',ptabOwner='',profileGridRequest=0,profileRenderRequest=0;
async function profile(){const render=profileRenderRequest,name=pu||me,v=$('#view');if(ptabOwner!==name){ptab='posts';ptabOwner=name}let p;
 try{p=await api('profile/'+encodeURIComponent(name))}catch{if(render===profileRenderRequest&&view==='me')v.append(h('div',{className:'empty'},ic('me',64),h('h3',{},'Bellygram user'),'This account isn\u2019t available.'));return}
 if(render!==profileRenderRequest||view!=='me')return;
 const mineP=name==me,mine=new Set,grid=h('div',{className:'xg'}),acts=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'});
 acts.className='profile-actions';
 if(mineP)acts.append(h('button',{className:'btn profile-edit-action',onclick:()=>{spanel='edit';go('settings')}},'Edit profile'));
 else acts.append(followBtn(name,p.isFollowing,()=>go('me'),p.requested),h('button',{className:'btn',onclick:()=>{peer=name;go('chat')}},'Message'),h('button',{className:'btn profile-mutuals-action',onclick:()=>showMutuals(name)},'Mutuals · '+(p.mutual_count||0)));
 acts.append(h('button',{className:'btn profile-share-action',onclick:async()=>{const result=await shareLink(location.origin+'/?profile='+encodeURIComponent(name),'Bellygram profile');if(result==='copied')alert('Profile link copied. You can now paste it anywhere.');else if(result==='failed')alert('Sharing is unavailable. Please copy this profile URL from the address bar: '+location.origin+'/?profile='+encodeURIComponent(name))}},'Share profile'),h('button',{className:'btn profile-more-action',title:'More options','aria-label':'More profile options',onclick:()=>profileMenu(name,p,mineP)},'\u22EF'));
 const drawGrid=async()=>{const request=++profileGridRequest;grid.replaceChildren(h('div',{className:'mut sm profile-grid-loading',style:'grid-column:1/-1;text-align:center;padding:24px'},'Loading…'));
  try{
   if(ptab=='saved'&&mineP){const l=await api('saved');if(request!==profileGridRequest)return;grid.replaceChildren(...(l.length?l.map(x=>tile(x)):[h('div',{className:'empty',style:'grid-column:1/-1'},'Only you can see what you’ve saved. Tap the bookmark on a post or reel.')]));return}
   if(ptab=='reels'&&mineP){const reels=await api('my/reels');if(request!==profileGridRequest)return;grid.replaceChildren(...(reels.length?reels.map(v=>{const t=h('div',{className:'tile reel-profile-tile'},h('video',{src:v.ref,poster:v.thumb||'',muted:true,preload:'metadata',playsInline:true}),h('button',{className:'del',title:'Delete reel',onclick:e=>{e.stopPropagation();confirmDlg('Delete reel?','This permanently removes the reel.','Delete',async()=>{await api('reels/'+v.id,null,'DELETE');t.remove();if(!grid.querySelector('.tile'))grid.append(h('div',{className:'empty',style:'grid-column:1/-1'},'You haven’t uploaded any reels yet.'))})}},ic('trash',16)));t.onclick=()=>lightbox({kind:'post',username:me,media:v.ref,body:v.title});return t}):[h('div',{className:'empty',style:'grid-column:1/-1'},'You haven’t uploaded any reels yet.')]));return}
   if(request!==profileGridRequest)return;grid.replaceChildren(...(p.posts.length?p.posts.map(x=>tile({kind:'post',username:name,...x})):[h('div',{className:'empty',style:'grid-column:1/-1'},mineP?'Tap Create to share your first post.':'No posts yet.')]));
  }catch(e){if(request===profileGridRequest)grid.replaceChildren(h('div',{className:'empty',style:'grid-column:1/-1'},e.error||'Could not load this section.'))}
 };
 const tabButtons=[];const makeTab=(key,label)=>{const b=h('button',{className:ptab===key?'on':'',type:'button',onclick:()=>{if(ptab===key)return;ptab=key;tabButtons.forEach(x=>x.classList.toggle('on',x.dataset.tab===key));drawGrid()}},label);b.dataset.tab=key;tabButtons.push(b);return b};
 const tabs=h('div',{className:'tabs'},makeTab('posts','Posts'),mineP?makeTab('reels','Reels'):null,mineP?makeTab('saved','Saved'):null);
 v.append(h('div',{className:'pf profile-redesign'},h('div',{className:'pfh profile-hero'},av(name,'lg'),h('div',{className:'pfi'},h('div',{className:'pfn'},h('span',{},name),p.private?ic('lock',18):null),
   h('div',{className:'stats profile-stats'},h('span',{},h('b',{},String(p.postCount)),' posts'),h('button',{className:'stat-link',onclick:()=>showPeople(name,'followers')},h('b',{},String(p.followers)),' followers'),h('button',{className:'stat-link',onclick:()=>showPeople(name,'following')},h('b',{},String(p.following)),' following')),acts,p.bio?h('div',{className:'tx profile-bio'},p.bio):null)),
  tabs,p.locked?h('div',{className:'empty'},ic('lock',44),h('h3',{style:'margin-top:8px'},'This account is private'),'Follow this account to see their photos and videos.'):h('div',{className:'profile-tab-content',style:'padding-top:4px'},grid)));
 if(!p.locked)drawGrid()}

/* ---------- settings ---------- */
let spanel=null;
const GROUPS=[
 ['How you use Bellygram',[['edit','Edit profile','me'],['activity','Your activity','activity'],['notifs','Notifications','heart']]],
 ['Account and access',[['account','Account controls','me'],['security','Security and login','lock']]],
 ['Who can see your content',[['privacy','Profile privacy','lock'],['close','Close friends','check'],['blocked','Blocked','lock'],['story','Story, live and location','heart']]],
 ['How others can interact with you',[['messages','Messages and story replies','chat'],['tags','Tags and mentions','me'],['comments','Comments','comment'],['sharing','Sharing','switch'],['restricted','Restricted','lock'],['hidden','Hidden words','report']]],
 ['What you see',[['muted','Muted','moon'],['content','Content preferences','settings'],['counts','Like and share counts','heart'],['subscriptions','Creator subscriptions','check']]],
 ['Your app and media',[['archive','Archiving and downloading','bookmark'],['history','Reel viewing history','activity'],['access','Accessibility','settings'],['appearance','Switch appearance','sun'],['language','Language','settings'],]],
 ['Family Centre',[['family','Supervision for Teen Accounts','lock']]],
 ['For professionals',[['professional','Profile type and tools','activity'],['verified','Belly Verified','check']]],
 ['More info and support',[['qr','QR code','open'],['help','Help','report'],['status','Profile status','check'],['report','Report a problem','report'],,['logout','Log out','logout']]]
];
const isDesk=()=>matchMedia('(min-width:900px)').matches;
const toggle=(on,fn)=>{const b=h('button',{className:'tg'+(on?' on':''),role:'switch',title:'Toggle'},h('i'));b.setAttribute('aria-checked',on);
 b.onclick=async()=>{const n=!on;b.classList.toggle('on',n);b.setAttribute('aria-checked',n);try{await fn(n);on=n}catch{b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}};return b};
const save=async(k,val)=>{S=await api('settings',{[k]:val});ME.settings=S;if(k==='language'){localStorage.bellyLanguage=val;location.reload();return}prefs()};
const srow=(t,sub,ctl)=>h('div',{className:'sr'},h('div',{},h('div',{className:'st'},t),sub?h('div',{className:'ss'},sub):null),ctl);
const radios=(name,opts,cur,fn,extraClass='')=>h('div',{className:'sbox '+extraClass},opts.map(([val,label,sub])=>h('label',{className:'rd'},h('div',{},h('div',{className:'st'},label),sub?h('div',{className:'ss'},sub):null),h('input',{type:'radio',name,checked:val==cur,onchange:()=>fn(val).catch(()=>{})}))));
function listPanel(kind,title,desc,empty){const box=h('div'),res=h('div'),q=h('input',{className:'inp',placeholder:'Search people'});let cur=[],t;
 const row=(n,on)=>h('div',{className:'lrow'},av(n,'md'),h('div',{className:'grow'},h('b',{},n)),h('button',{className:on?'btn':'btn pri',onclick:async()=>{await api(`lists/${kind}/${n}`,{});await load()}},on?'Remove':kind=='blocked'?'Block':'Add'));
 async function find(){const us=await api('search?q='+encodeURIComponent(q.value.trim()));res.replaceChildren(...us.map(u=>row(u.username,cur.includes(u.username))))}
 async function load(){cur=(await api('lists/'+kind)).map(x=>x.username);box.replaceChildren(...(cur.length?cur.map(n=>row(n,true)):[h('div',{className:'empty sm'},empty)]));if(q.value.trim())await find()}
 q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>q.value.trim()?find():res.replaceChildren(),250)};load();
 return h('div',{},h('h3',{},title),h('div',{className:'mut',style:'margin-bottom:16px'},desc),q,res,h('hr',{style:'margin:12px 0'}),h('b',{},'Your list'),box)}
function applyBellyWallpaper(){
 let layer=document.getElementById('belly-wallpaper-layer');
 const src=localStorage.bellyWallpaper||'';
 if(!src){layer?.remove();return}
 if(!layer){layer=document.createElement('div');layer.id='belly-wallpaper-layer';document.body.append(layer)}
 const zoom=Number(localStorage.bellyWallpaperZoom||100),x=Number(localStorage.bellyWallpaperX||50),y=Number(localStorage.bellyWallpaperY||50),blur=Number(localStorage.bellyGlassBlur||24);
 layer.style.backgroundImage='url("'+src+'")';layer.style.backgroundSize=zoom+'%';layer.style.backgroundPosition=x+'% '+y+'%';
 document.documentElement.style.setProperty('--glass-blur',blur+'px');
 document.documentElement.style.setProperty('--wallpaper-blur',(blur/3)+'px');
 document.documentElement.style.setProperty('--glass-blur-cards',(localStorage.bellyBlurCards||20)+'px');
 document.documentElement.style.setProperty('--glass-blur-nav',(localStorage.bellyBlurNav||24)+'px');
 document.documentElement.style.setProperty('--glass-blur-popups',(localStorage.bellyBlurPopups||24)+'px');
}
function applyBellyCustomTheme(){
 try{
  const themes=JSON.parse(localStorage.bellyCustomThemes||'[]'),id=localStorage.bellyActiveCustomTheme;
  const t=themes.find(x=>x.id===id);
  if(!t){['--pri','--prih','--link','--ring'].forEach(k=>document.documentElement.style.removeProperty(k));return}
  const c=t.accent||'#398bfa',dark=document.documentElement.dataset.a!=='light';
  document.documentElement.style.setProperty('--pri',c);
  document.documentElement.style.setProperty('--prih',c);
  document.documentElement.style.setProperty('--link',c);
  document.documentElement.style.setProperty('--ring','linear-gradient(135deg,#ffffff,'+c+','+c+')');
 }catch(e){}
}
if(document.body)applyBellyWallpaper();
applyBellyCustomTheme();
const PANEL={
 edit(){const bio=h('textarea',{className:'inp',maxLength:150,value:ME.bio||''}),msg=h('div',{className:'ok'});
  return h('div',{},h('h3',{},'Edit profile'),h('div',{className:'srow',style:'margin-bottom:16px'},av(me,'md'),h('div',{},h('b',{},me),h('div',{className:'mut sm'},'You can change it below'))),h('div',{style:'font-weight:600;margin-bottom:6px'},'Bio'),bio,h('div',{className:'mut sm',style:'margin:4px 0 12px'},'Up to 150 characters'),msg,
   h('button',{className:'btn pri',onclick:async()=>{try{await api('me/bio',{bio:bio.value});ME.bio=bio.value;msg.textContent='Saved.'}catch(e){msg.textContent=e.error||'Could not save'}}},'Submit'))},
 notifs(){return h('div',{},h('h3',{},'Notifications'),h('div',{className:'sbox'},srow('Likes and comments','Get notified when someone likes or comments on your posts.',toggle(S.notifLikes!==false,v=>save('notifLikes',v))),srow('New followers','Get notified when someone starts following you.',toggle(S.notifFollows!==false,v=>save('notifFollows',v)))))},
 privacy(){return h('div',{},h('h3',{},'Profile privacy'),h('div',{className:'sbox'},srow('Private account','When your account is private, people have to request to follow you and only approved followers can see your posts. Your current followers stay approved.',toggle(!!ME.private,async v=>{await api('me/private',{private:v});ME.private=v}))))},
 close:()=>listPanel('close','Close friends','Posts you mark \u201cClose friends only\u201d are visible only to people on this list. We don\u2019t send notifications when you edit it.','Your close friends list is empty. Search for people to add.'),
 blocked:()=>listPanel('blocked','Blocked accounts','Blocked people can\u2019t see your posts, message you or comment. Blocking also removes any follow between you.','You haven\u2019t blocked anyone.'),
 restricted:()=>listPanel('restricted','Restricted accounts','Protect yourself from unwanted interactions without blocking. Comments from restricted people on your posts are only visible to them.','You haven\u2019t restricted anyone.'),
 muted:()=>listPanel('muted','Muted accounts','Posts from muted accounts won\u2019t appear in your feed. They aren\u2019t told you muted them.','You haven\u2019t muted anyone.'),
 messages(){return h('div',{},h('h3',{},'Messages'),h('div',{className:'st',style:'margin-bottom:8px'},'Who can message you'),radios('msg',[['everyone','Everyone'],['following','People you follow']],S.msgFrom||'everyone',v=>save('msgFrom',v)))},
 comments(){return h('div',{},h('h3',{},'Comments'),h('div',{className:'st',style:'margin-bottom:8px'},'Allow comments from'),radios('cm',[['everyone','Everyone'],['followers','Your followers'],['mutual','Followers you follow back'],['off','Off']],S.commentsFrom||'everyone',v=>save('commentsFrom',v)))},
 hidden(){const words=[...(S.hiddenWords||[])],list=h('div',{className:'wd'}),inp=h('input',{className:'inp',placeholder:'Add a word or phrase',maxLength:40});
  const draw=()=>list.replaceChildren(...words.map(w=>h('span',{},w,h('button',{className:'ib',title:'Remove',onclick:async()=>{words.splice(words.indexOf(w),1);await save('hiddenWords',words);draw()}},'\u2715'))));
  const add=async()=>{const w=inp.value.trim().toLowerCase();if(w&&!words.includes(w)&&words.length<100){words.push(w);await save('hiddenWords',words);inp.value='';draw()}};inp.onkeydown=e=>{if(e.key=='Enter')add()};draw();
  return h('div',{},h('h3',{},'Hidden words'),h('div',{className:'sbox'},srow('Hide comments with my custom words','Comments on your posts containing these words are hidden from everyone except their authors.',toggle(!!S.hideCustom,v=>save('hideCustom',v)))),
   h('div',{style:'font-weight:600;margin-bottom:6px'},'Custom words and phrases'),h('div',{style:'display:flex;gap:8px'},inp,h('button',{className:'btn pri',onclick:add},'Add')),list)},
 counts(){return h('div',{},h('h3',{},'Like counts'),h('div',{className:'sbox'},srow('Hide like counts','Hide like totals on posts and reels you see.',toggle(!!S.hideCounts,v=>save('hideCounts',v)))))},
 account(){const pw=h('input',{className:'inp',inputType:'password',type:'password',placeholder:'Enter your account password'}),msg=h('div',{className:'err'});return h('div',{},h('h3',{},'Account controls'),h('div',{className:'sbox'},srow('Signed in as','@'+me,h('span',{className:'security-current'},'Active')),srow('Privacy settings','Choose who can see your posts and profile.',h('button',{className:'btn',onclick:()=>{spanel='privacy';go('settings')}},'Manage')),srow('Devices and sign-ins','Review active sessions and sign out devices you no longer use.',h('button',{className:'btn',onclick:()=>{spanel='security';go('settings')}},'Manage'))),h('button',{className:'btn full',style:'margin-top:12px',onclick:()=>confirmDlg('Log out of Bellygram?','You can sign back in anytime.','Log out',async()=>logout())},'Log out'),h('hr',{style:'margin:18px 0'}),h('h3',{},'Delete account'),h('div',{className:'mut sm'},'Permanently delete your Bellygram account and its content. Your password is required.'),pw,msg,h('button',{className:'btn danger full',onclick:()=>confirmDlg('Delete your account permanently?','This cannot be undone. Enter your account password to confirm.','Continue',async()=>{try{await api('me/delete',{password:pw.value});delete localStorage.t;delete localStorage.me;location.reload()}catch(e){msg.textContent=e.error||'Could not delete account'}})},'Delete account'))},
 access(){
  const logos=[['emerald','Emerald'],['mint','Mint'],['forest','Forest'],['glacier','Glacier'],['motion','Motion'],['classic','Classic'],['halo','Halo'],['flow','Flow'],['spark','Spark'],['signature','Signature']];
  const preview=h('div',{className:'app-logo-options'});
  const colorPreview=h('div',{className:'app-logo-colors'});
  const selectedColor=()=>APP_LOGO_COLORS.find(x=>x[0]===(localStorage.bellyLogoColor||'green'))||APP_LOGO_COLORS[0];
  const draw=()=>{
   preview.replaceChildren(...logos.map(([key,label])=>{
    const selected=(localStorage.bellyAppLogo||'emerald')===key;
    return h('button',{className:'app-logo-choice'+(selected?' active':''),title:label,onclick:()=>{localStorage.bellyAppLogo=key;applyAppLogo();draw()}},
     h('img',{className:'app-logo-preview-img',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(APP_MARKS[key]),alt:label,style:'filter:'+selectedColor()[2]}),
     h('span',{},label),h('span',{className:'app-logo-check'},selected?'✓':''));
   }));
  };
  const drawColors=()=>{
   colorPreview.replaceChildren(...APP_LOGO_COLORS.map(([key,label])=>{
    const active=(localStorage.bellyLogoColor||'green')===key;
    const swatches={green:'#20bd68',blue:'#398bfa',purple:'#9a63ed',pink:'#ec70b5',orange:'#f29a38',red:'#e65353'};
    return h('button',{className:'app-logo-color'+(active?' active':''),title:label,'aria-label':label,style:'--logo-swatch:'+swatches[key],onclick:()=>{localStorage.bellyLogoColor=key;applyAppLogo();drawColors();draw()}},h('span',{}),h('small',{},label));
   }));
  };
  const crop=h('div',{className:'wallpaper-crop-preview'});
  let wallSrc=localStorage.bellyWallpaper||'';
  let zoom=Number(localStorage.bellyWallpaperZoom||100),x=Number(localStorage.bellyWallpaperX||50),y=Number(localStorage.bellyWallpaperY||50);
  const blur=Number(localStorage.bellyGlassBlur||24);
  const file=h('input',{type:'file',accept:'image/*',className:'wallpaper-file'});
  const zoomInput=h('input',{type:'range',min:100,max:220,step:1,value:zoom,className:'glass-range'});
  const xInput=h('input',{type:'range',min:0,max:100,value:x,className:'glass-range'});
  const yInput=h('input',{type:'range',min:0,max:100,value:y,className:'glass-range'});
  const blurInput=h('input',{type:'range',min:0,max:32,step:1,value:blur,className:'glass-range'});
  const status=h('div',{className:'mut sm wallpaper-status'});
  const paint=()=>{
   crop.style.backgroundImage=wallSrc?'url("'+wallSrc+'")':'none';
   crop.style.backgroundSize=zoom+'%';crop.style.backgroundPosition=x+'% '+y+'%';
   zoomInput.value=zoom;xInput.value=x;yInput.value=y;
  };
  const blurCards=h('input',{type:'range',min:0,max:36,step:1,value:Number(localStorage.bellyBlurCards||20),className:'glass-range'});
  const blurNav=h('input',{type:'range',min:0,max:36,step:1,value:Number(localStorage.bellyBlurNav||24),className:'glass-range'});
  const blurPopups=h('input',{type:'range',min:0,max:36,step:1,value:Number(localStorage.bellyBlurPopups||24),className:'glass-range'});
  const applyBlurControls=()=>{
   const root=document.documentElement;
   root.style.setProperty('--glass-blur',blurInput.value+'px');
   root.style.setProperty('--wallpaper-blur',(Number(blurInput.value)/3)+'px');
   root.style.setProperty('--glass-blur-cards',blurCards.value+'px');
   root.style.setProperty('--glass-blur-nav',blurNav.value+'px');
   root.style.setProperty('--glass-blur-popups',blurPopups.value+'px');
   localStorage.bellyGlassBlur=blurInput.value;
   localStorage.bellyBlurCards=blurCards.value;
   localStorage.bellyBlurNav=blurNav.value;
   localStorage.bellyBlurPopups=blurPopups.value;
  };
  const setBlur=()=>{applyBlurControls()};
  [blurCards,blurNav,blurPopups].forEach(input=>input.oninput=applyBlurControls);
  crop.style.touchAction='none';
  let dragPoint=null;
  crop.addEventListener('pointerdown',e=>{if(!wallSrc)return;dragPoint={x:e.clientX,y:e.clientY,cx:x,cy:y};crop.setPointerCapture?.(e.pointerId)});
  crop.addEventListener('pointermove',e=>{
   if(!dragPoint)return;
   const rect=crop.getBoundingClientRect();
   x=Math.max(0,Math.min(100,dragPoint.cx-(e.clientX-dragPoint.x)/Math.max(1,rect.width)*100));
   y=Math.max(0,Math.min(100,dragPoint.cy-(e.clientY-dragPoint.y)/Math.max(1,rect.height)*100));
   paint();
  });
  const stopDrag=()=>{dragPoint=null};
  crop.addEventListener('pointerup',stopDrag);crop.addEventListener('pointercancel',stopDrag);
  zoomInput.oninput=()=>{zoom=Number(zoomInput.value);paint()};
  xInput.oninput=()=>{x=Number(xInput.value);paint()};
  yInput.oninput=()=>{y=Number(yInput.value);paint()};
  blurInput.oninput=setBlur;
  file.onchange=()=>{
   const f=file.files&&file.files[0];if(!f)return;
   if(!f.type.startsWith('image/')){status.textContent='Please choose an image file.';return}
   const reader=new FileReader();
   reader.onload=()=>{
    const img=new Image();
    img.onload=()=>{
     const scale=Math.min(1,1800/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
     canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
     canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
     wallSrc=canvas.toDataURL('image/jpeg',.84);zoom=100;x=50;y=50;paint();status.textContent='Preview ready. Adjust the crop, then save.';
    };
    img.onerror=()=>{status.textContent='This image could not be opened.'};img.src=reader.result;
   };
   reader.onerror=()=>{status.textContent='Could not read this image.'};reader.readAsDataURL(f);
  };
  const saveWall=h('button',{className:'btn pri',onclick:()=>{
   try{if(!wallSrc){status.textContent='Choose an image first.';return}
    localStorage.bellyWallpaper=wallSrc;localStorage.bellyWallpaperZoom=String(zoom);localStorage.bellyWallpaperX=String(x);localStorage.bellyWallpaperY=String(y);
    applyBellyWallpaper();status.textContent='Background saved on this device.';
   }catch(e){status.textContent='Image is too large for browser storage. Try a smaller image.'}
  }},'Save background');
  const removeWall=h('button',{className:'btn',onclick:()=>{
   wallSrc='';['bellyWallpaper','bellyWallpaperZoom','bellyWallpaperX','bellyWallpaperY'].forEach(k=>localStorage.removeItem(k));
   paint();applyBellyWallpaper();status.textContent='Custom background removed.';
  }},'Remove');
  draw();drawColors();paint();setBlur();
  const sizeLabels={small:'Small',medium:'Medium',large:'Large','extra-large':'Extra large'};
  const sizeCurrent=h('div',{className:'accessibility-size-current'},'Selected size: '+(sizeLabels[localStorage.bellyUiScale||'medium']||'Medium'));
  return h('div',{},
   h('h3',{},'Accessibility'),
   h('div',{className:'sbox'},
    srow('Reduce motion','Turn off decorative transitions and smooth scrolling.',toggle(!!S.reduceMotion,v=>save('reduceMotion',v))),
    srow('New Year theme','Snowfall, soft sparkles and festive glass highlights. Turn it off to restore the default theme.',toggle(localStorage.bellyNewYearTheme==='on',v=>{localStorage.bellyNewYearTheme=v?'on':'off';applyNewYearTheme();return Promise.resolve()})),
    srow('Text and interface size','Adjust text, buttons, pages and content across Bellygram.',h('div',{className:'accessibility-size-wrap'},sizeCurrent,radios('belly-ui-scale',[['small','Small',''],['medium','Medium',''],['large','Large',''],['extra-large','Extra large','']],localStorage.bellyUiScale||'medium',v=>{localStorage.bellyUiScale=v;sizeCurrent.textContent='Selected size: '+(sizeLabels[v]||'Medium');document.documentElement.style.setProperty('--belly-ui-scale',({small:'.9',medium:'1',large:'1.1','extra-large':'1.2'})[v]||'1');return Promise.resolve()},'accessibility-size-bar')))
   ),
   h('h3',{style:'margin-top:24px'},'App background'),
   h('p',{className:'mut'},'Choose a photo, adjust its crop and save it as your app background. This setting is stored on this device.'),
   crop,file,
   h('div',{className:'wallpaper-controls'},
    srow('Zoom', 'Zoom in or out to crop the image.',zoomInput),
    srow('Horizontal position','Move the crop left or right, or drag the preview.',xInput),
    srow('Vertical position','Move the crop up or down, or drag the preview.',yInput)
   ),
   h('div',{className:'wallpaper-buttons'},saveWall,removeWall),status,
   h('h3',{style:'margin-top:24px'},'Glass and blur'),
   h('p',{className:'mut'},'Preview the glass strength and tune cards, navigation and pop-ups separately.'),
   h('div',{className:'sbox'},
    srow('Overall glass intensity','Main glass and wallpaper softness.',blurInput),
    srow('Cards and content','Blur for cards and content panels.',blurCards),
    srow('Navigation bar','Blur for the floating navigation.',blurNav),
    srow('Pop-ups and menus','Blur for dialogs, menus and sheets.',blurPopups)
   ),
   h('div',{className:'wallpaper-buttons'},h('button',{className:'btn danger',onclick:()=>{
    ['bellyWallpaper','bellyWallpaperZoom','bellyWallpaperX','bellyWallpaperY','bellyGlassBlur','bellyBlurCards','bellyBlurNav','bellyBlurPopups','bellyActiveCustomTheme','bellyCustomThemes','bellyAppLogo','bellyLogoColor'].forEach(k=>localStorage.removeItem(k));
    localStorage.bellyTheme='forest';localStorage.appearance='dark';document.documentElement.dataset.theme='forest';document.documentElement.dataset.a='dark';
    wallSrc='';zoom=100;x=50;y=50;blurInput.value=24;blurCards.value=20;blurNav.value=24;blurPopups.value=24;
    ['--glass-blur','--wallpaper-blur','--glass-blur-cards','--glass-blur-nav','--glass-blur-popups'].forEach(k=>document.documentElement.style.removeProperty(k));
    applyBellyWallpaper();applyBellyCustomTheme();applyAppLogo();paint();status.textContent='Appearance settings reset to defaults.';
   }},'Reset all appearance settings')),
   h('h3',{style:'margin-top:24px'},'App icon'),
   h('p',{className:'mut'},'Choose the Bellygram logo design and colour used inside the app. Green is the default.'),
   preview,h('h4',{style:'margin-top:20px'},'Logo colour'),colorPreview
  );
 },
 history(){
  const tabs=h('div',{className:'reel-history-tabs'},h('button',{className:'btn pri',type:'button'},'Watched'),h('button',{className:'btn',type:'button'},'Your reel viewers'));
  const box=h('div',{className:'sbox reel-watch-history'},h('div',{className:'mut sm'},'Loading history…'));
  const root=h('div',{},h('h3',{},'Reel history'),h('p',{className:'mut sm'},'Review reels you watched and people who viewed reels you shared.'),tabs,box);
  const buttons=[...tabs.querySelectorAll('button')];
  const showError=e=>box.replaceChildren(h('div',{className:'err'},e.error||e.message||'Could not load history. Please try again.'));
  async function loadWatched(){
   box.replaceChildren(h('div',{className:'mut sm'},'Loading watched reels…'));
   try{
    const rows=await api('my/reel-watch-history');
    if(!Array.isArray(rows))throw new Error('The history service returned an unexpected response.');
    if(!rows.length){box.replaceChildren(h('div',{className:'empty'},'No watched reels yet. Reels you open will appear here.'));return}
    box.replaceChildren(...rows.map(r=>{
     const thumb=r.thumb?h('img',{src:r.thumb,alt:'',className:'reel-history-thumb',loading:'lazy'}):h('div',{className:'reel-history-thumb reel-history-placeholder'},r.platform==='youtube'?'YT':'▶');
     const url=r.platform==='youtube'?'https://www.youtube.com/watch?v='+encodeURIComponent(r.ref):r.platform==='instagram'?'https://www.instagram.com/reel/'+encodeURIComponent(r.ref)+'/':r.ref;
     return h('div',{className:'sr reel-history-row'},thumb,h('div',{className:'grow'},h('b',{},r.title||'Untitled reel'),h('div',{className:'ss'},(r.platform==='youtube'?'YouTube Short':r.platform==='instagram'?'Instagram Reel':r.platform==='bellygram'?'Bellygram Reel':'Reel')+' · '+(r.creator||'Unknown creator')),h('div',{className:'ss'},r.viewed_at?new Date(r.viewed_at).toLocaleString():'Recently viewed')),h('a',{className:'btn',href:url,target:'_blank',rel:'noopener'},'Open'));
    }));
   }catch(e){showError(e)}
  }
  async function loadOwned(){
   box.replaceChildren(h('div',{className:'mut sm'},'Loading your reel viewers…'));
   try{
    const rows=await api('my/reel-history');
    if(!Array.isArray(rows))throw new Error('The viewer-history service returned an unexpected response.');
    if(!rows.length){box.replaceChildren(h('div',{className:'empty'},'You have not shared any reels yet.'));return}
    box.replaceChildren(...rows.map(r=>{
     const thumb=r.thumb?h('img',{src:r.thumb,alt:'',className:'reel-history-thumb',loading:'lazy'}):h('div',{className:'reel-history-thumb reel-history-placeholder'},'▶');
     return h('div',{className:'sr reel-history-row'},thumb,h('div',{className:'grow'},h('b',{},r.title||'Untitled reel'),h('div',{className:'ss'},(r.platform||'reel')+' · '+(r.creator||'Unknown creator')),h('div',{className:'ss'},(r.viewer_count||0)+' viewers')),h('button',{className:'btn',type:'button',onclick:async()=>{try{const viewers=await api('reels/'+r.id+'/viewers');modal([h('h3',{},'Reel viewers'),...(viewers.length?viewers.map(v=>h('div',{className:'sr'},h('b',{},v.username),h('span',{className:'ss'},v.viewed_at?new Date(v.viewed_at).toLocaleString():''))):[h('p',{className:'mut'},'No viewers yet.')])],'wide')}catch(e){alert(e.error||e.message||'Could not load viewers')}}},'Viewers'));
    }));
   }catch(e){showError(e)}
  }
  buttons[0].onclick=()=>{buttons[0].className='btn pri';buttons[1].className='btn';loadWatched()};
  buttons[1].onclick=()=>{buttons[1].className='btn pri';buttons[0].className='btn';loadOwned()};
  loadWatched();
  return root;
 }
};

function comingSoon(id){
 const info={
 story:['Story, live and location','Control story audiences, live visibility and location sharing. These story-specific privacy controls are not active in Bellygram yet.',['Hide story from selected people','Choose who can reply to your stories','Manage live visibility','Review location sharing']],
 tags:['Tags and mentions','Manage how other people can tag or mention you. Tagging and mention controls are not yet implemented in Bellygram.',['Allow tags from','Allow mentions from','Manually approve tags']],
 sharing:['Sharing','Choose how your posts and reels can be reshared. These sharing controls are not active yet.',['Allow resharing to stories','Allow sharing in messages','Allow downloads']],
 content:['Content preferences','Personalize what appears in your feed and discovery. These ranking controls are not active yet.',['Sensitive content controls','Suggested content','Topics you are interested in']],
 subscriptions:['Creator subscriptions','Creator subscription tools are not available in Bellygram yet.',['Manage subscriptions','Subscription activity']],
 archive:['Archiving and downloading','Bellygram does not yet provide a private story archive or automatic media export. Your uploaded posts remain in your account.',['Save stories to archive','Save original photos','Download your information']],
 language:['Language','The current Bellygram interface is available in English. Additional interface languages are planned.',['App language: English']],
 permissions:['App website permissions','Bellygram uses permissions provided by your browser or Android WebView. Change camera, microphone, photos and notification access in device or browser settings.',['Camera and microphone','Photos and videos','Notifications','Location']],
 family:['Supervision for Teen Accounts','Bellygram does not currently offer a connected parent or guardian supervision dashboard. Keep your account private if you want to approve followers, and use Block or Report for unwanted interactions.',['Account privacy','Blocked accounts','Report a problem']],
 professional:['Profile type and tools','Professional creator and business account tools are not available yet. Your standard Bellygram profile remains active.',['Creator account','Business account','Insights']],
 verified:['Belly Verified','Bellygram does not offer Belly Verified or paid verification. Avoid third parties claiming they can verify a Bellygram account.',['Verification status: Not available']],
 qr:['QR code','A shareable Bellygram profile QR code is not available yet. You can share your profile username with friends.',['Your username: @'+me]],
 help:['Help','Find help with account access, posting, reels, messages and privacy. For an app problem, use Report a problem so the team can review it.',['Account and login help','Posting and sharing help','Privacy and safety help']],
 status:['Profile status','Your profile is active. Bellygram does not yet have an automated recommendation or policy-status dashboard.',['Profile status: Active','Recommendation eligibility: Not available']],
 
 };
 const [title,desc,items]=info[id]||['Settings','This setting is not available yet.',['Coming soon']];
 return h('div',{className:'settings-coming'},h('div',{className:'settings-panel-icon'},ic(({story:'heart',tags:'me',sharing:'switch',content:'settings',subscriptions:'check',archive:'bookmark',language:'settings',permissions:'lock',family:'lock',professional:'activity',verified:'check',qr:'open',help:'report',status:'check'})[id]||'settings',26)),h('h3',{},title),h('p',{className:'mut'},desc),h('div',{className:'sbox settings-info-list'},items.map(t=>h('div',{className:'sr'},h('div',{className:'st'},t),h('span',{className:'mut sm'},'Not available')))),id==='help'?h('button',{className:'btn pri',onclick:reportDlg},'Report a problem'):null,id==='family'?h('button',{className:'btn',onclick:()=>{spanel='privacy';go('settings')}},'Review profile privacy'):null);
}
Object.assign(PANEL,{
 story:()=>comingSoon('story'),
 tags(){const opts=[['everyone','Everyone'],['followers_following','Followers & following'],['following','Only following']];return h('div',{},h('h3',{},'Tags and mentions'),h('p',{className:'mut'},'Choose who can tag or mention you.'),h('h4',{},'Allow tags from'),radios('tagPolicy',opts,S.tagPolicy||'everyone',v=>save('tagPolicy',v)),h('h4',{},'Allow mentions from'),radios('mentionPolicy',opts,S.mentionPolicy||'everyone',v=>save('mentionPolicy',v)))},
 sharing(){const opts=[['everyone','Everyone'],['followers_following','Followers & following'],['following','Only following']];return h('div',{},h('h3',{},'Sharing'),h('p',{className:'mut'},'Control how people can share your content.'),h('h4',{},'Allow resharing to stories'),radios('storyResharePolicy',opts,S.storyResharePolicy||'everyone',v=>save('storyResharePolicy',v)),h('div',{className:'sbox'},srow('Allow sharing in messages','Let people share your reels and posts in direct messages.',toggle(S.shareInMessages!==false,v=>save('shareInMessages',v))),srow('Allow downloads','Let people download your Bellygram reels when the creator has enabled downloads.',toggle(S.allowDownloads!==false,v=>save('allowDownloads',v)))))},
 content(){const topics=['Art','Gaming','Music','Sports','Technology','Education','Travel','Food','Photography','Science','Comedy','Fashion'];const chosen=new Set(S.topics||[]),msg=h('div',{className:'mut sm'});const chips=h('div',{className:'theme-grid'});const draw=()=>chips.replaceChildren(...topics.map(t=>h('button',{className:'theme-choice'+(chosen.has(t)?' active':''),onclick:async()=>{chosen.has(t)?chosen.delete(t):chosen.add(t);try{await save('topics',[...chosen]);draw();msg.textContent='Preferences saved.'}catch(e){msg.textContent=e.error||'Could not save'}}},h('span',{},t))));draw();return h('div',{},h('h3',{},'Content preferences'),h('p',{className:'mut'},'Choose a content preference level and topics you are interested in.'),h('h4',{},'Content level'),radios('sensitiveLevel',ME.is_adult?[['adult','Adult'],['teen','Teen'],['child','Child']]:[['teen','Teen'],['child','Child']],ME.is_adult?(S.sensitiveLevel||'adult'):(['teen','child'].includes(S.sensitiveLevel)?S.sensitiveLevel:'teen'),v=>save('sensitiveLevel',v)),h('div',{className:'sbox'},srow('Hide mature themes and sensitive material','Hide posts, reels and stories that creators mark as containing mature non-explicit themes. Explicit sexual content is not permitted.',ME.is_adult?toggle(S.hideAdultContent!==false,v=>save('hideAdultContent',v)):h('span',{className:'mut sm'},'Always on for teen and child accounts'))),h('h4',{},'Topics you are interested in'),chips,msg,h('p',{className:'mut sm'},'Mature content marked by its creator is hidden for teen and child accounts. Your selected topics filter the Reels discovery feed. Adult-level preferences require an adult account.'))},
 subscriptions(){return h('div',{},h('h3',{},'Creator subscriptions'),h('div',{className:'settings-coming'},h('h2',{},'PAID PLANS COMING SOON ENJOY 😝'),h('p',{className:'mut'},'Creator subscriptions and paid plans are coming soon.')))},
 archive(){const msg=h('div',{className:'mut sm'}),stories=h('div',{className:'sbox'}),originals=h('div',{className:'sbox'});const download=async(url,name)=>{try{const r=await fetch(url.startsWith('/')?url:'/api/'+url,{headers:{Authorization:'Bearer '+tok}});if(!r.ok)throw new Error('Download failed');const blob=await r.blob(),u=URL.createObjectURL(blob),a=h('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}catch(e){msg.textContent=e.message||'Could not download file'}};const load=async()=>{try{const [ss,oo]=await Promise.all([api('archive/stories'),api('archive/originals')]);stories.replaceChildren(h('h4',{},'Archived stories'),...(ss.length?ss.map(x=>h('div',{className:'sr'},x.thumb?h('img',{src:x.thumb,style:'width:48px;height:64px;object-fit:cover;border-radius:9px'}):null,h('div',{className:'grow'},h('div',{className:'st'},new Date(x.created).toLocaleDateString()),h('div',{className:'ss'},'Story archive')),h('button',{className:'btn',onclick:async()=>{await download(x.media,'bellygram-story'+(x.media.match(/\\.[a-z0-9]+$/i)?.[0]||''))}},'Save'),h('button',{className:'btn',onclick:async()=>{await api('archive/stories/'+x.id,{},'DELETE');load()}},'Delete'))):[h('div',{className:'empty sm'},'No archived stories yet. Stories are archived after their 24-hour display period.') ]));originals.replaceChildren(h('h4',{},'Original photo backups'),...(oo.length?oo.map(x=>h('div',{className:'sr'},h('div',{className:'grow'},h('div',{className:'st'},'Original '+x.kind),h('div',{className:'ss'},new Date(x.created).toLocaleString())),h('button',{className:'btn',onclick:()=>download('archive/originals/'+x.id+'/download','bellygram-original-'+x.kind)} ,'Download'),h('button',{className:'btn',onclick:async()=>{await api('archive/originals/'+x.id,{},'DELETE');load()}},'Delete'))):[h('div',{className:'empty sm'},'No original photo backups yet. Enable Save original photos before uploading.') ]))}catch(e){msg.textContent=e.error||'Could not load archive'}};load();return h('div',{},h('h3',{},'Archiving and downloading'),h('div',{className:'sbox'},srow('Save stories to archive','Automatically keep your stories after they expire.',toggle(!!S.archiveStories,async v=>{await save('archiveStories',v);msg.textContent=v?'New stories will be archived after 24 hours.':'Automatic story archiving is off.'})),srow('Save original photos','Keep a separate original-quality backup of each uploaded photo.',toggle(!!S.saveOriginalPhotos,async v=>{await save('saveOriginalPhotos',v);msg.textContent=v?'New photo uploads will be backed up.':'Original photo backups are off.'}))),stories,originals,h('button',{className:'btn pri full',style:'margin-top:14px',onclick:()=>download('me/export','bellygram-account-export.json')},'Download your information'),msg)},
 language(){const sel=h('select',{className:'inp'},...[[ 'en','English'],['hi','हिन्दी (Hindi)'],['fr','Français (French)'],['raj','राजस्थानी (Rajasthani)']].map(([v,n])=>h('option',{value:v},n)));sel.value=S.language||'en';const msg=h('div',{className:'mut sm'});return h('div',{},h('h3',{},'Language'),h('p',{className:'mut'},'Choose your preferred app language.'),sel,h('button',{className:'btn pri full',style:'margin-top:12px',onclick:async()=>{try{await save('language',sel.value);msg.textContent='Language preference saved.'}catch(e){msg.textContent=e.error||'Could not save'}}},'Save language'),msg,h('p',{className:'mut sm'},'The main navigation and settings labels support English, Hindi, French and Rajasthani. User-written posts and external embeds remain in their original language.'))},
 permissions:()=>comingSoon('permissions'),family:()=>comingSoon('family'),professional:()=>comingSoon('professional'),
 verified(){const name=h('input',{className:'inp',placeholder:'Your full name',maxLength:100}),desc=h('textarea',{className:'inp',placeholder:'Describe why your account should receive Belly Verified (at least 20 characters)',maxLength:1200}),msg=h('div',{className:'mut sm'}),status=h('div',{className:'sbox'});(async()=>{try{const v=await api('verification/status');status.textContent=v?'Latest request: '+v.status:'No application submitted yet.'}catch(e){status.textContent=e.error||'Could not load status'}})();return h('div',{},h('h3',{},'Belly Verified'),h('p',{className:'mut'},'Apply for a Bellygram verification badge. Applications are reviewed by an administrator.'),name,desc,h('button',{className:'btn pri full',onclick:async()=>{try{const v=await api('verification/apply',{name:name.value,description:desc.value});msg.textContent='Application submitted. Request #'+v.id;status.textContent='Status: '+v.status}catch(e){msg.textContent=e.error||'Could not submit application'}}},'Submit application'),msg,status)},
 qr(){const link=location.origin+'/?profile='+encodeURIComponent(me),img=h('img',{alt:'Your Bellygram profile QR code',src:'/api/qr?t='+encodeURIComponent(link),style:'display:block;width:min(280px,75vw);aspect-ratio:1;margin:18px auto;padding:12px;background:#fff;border-radius:18px'}),msg=h('div',{className:'mut sm'});return h('div',{},h('h3',{},'Your profile QR code'),h('p',{className:'mut'},'Let people scan this code to find your Bellygram profile.'),img,h('div',{className:'sbox'},srow('Username',null,h('b',{},'@'+me))),h('button',{className:'btn pri full',onclick:()=>{const a=h('a',{href:img.src,download:'bellygram-'+me+'-qr.svg'});document.body.append(a);a.click();a.remove();msg.textContent='QR code download started.'}},'Download QR code'),h('button',{className:'btn full',style:'margin-top:8px',onclick:()=>{navigator.clipboard?.writeText(link);msg.textContent='Profile link copied.'}},'Copy profile link'),msg)},
 help(){const faq=[['I cannot log in','Check your username and password. If you still cannot access your account, use Report a problem and include the error message.'],['How do I share a post or reel?','Open the post or reel and use its sharing controls. Sharing and download options depend on the creator’s privacy settings.'],['How do I protect my account?','Set your profile to private, review followers, and use Block or Report for unwanted interactions.'],['How do I download my information?','Open Archiving and downloading in Settings, then choose Download your information.'],['How do I report a bug?','Use the Report a problem button below and describe what happened.']];return h('div',{},h('h3',{},'Bellygram Help Centre'),h('p',{className:'mut'},'Quick answers for account access, sharing, privacy and app issues.'),...faq.map(([q,a])=>h('details',{className:'sbox',style:'padding:14px;margin:10px 0'},h('summary',{className:'st',style:'cursor:pointer'},q),h('p',{className:'ss',style:'margin-top:10px'},a))),h('button',{className:'btn pri full',style:'margin-top:14px',onclick:reportDlg},'Report a problem'))},status(){const info=h('div',{className:'sbox'}),reason=h('textarea',{className:'inp',placeholder:'Explain why you are appealing a profile report (at least 20 characters)',maxLength:1500}),msg=h('div',{className:'mut sm'});(async()=>{try{const [p,a]=await Promise.all([api('profile/status'),api('profile/appeal')]);info.replaceChildren(srow('Reports received',null,h('b',{},String(p.reportCount))),srow('Moderation status',null,h('b',{},p.moderationStatus||'active')),srow('Report indicator',null,h('b',{},String(p.riskLevel)+'/100')),srow('Latest appeal',null,h('b',{},a?.status||'No appeal submitted')))}catch(e){info.textContent=e.error||'Could not load profile status'}})();return h('div',{},h('h3',{},'Profile status and appeals'),info,h('p',{className:'mut'},'If you believe a profile report or moderation decision is incorrect, you can submit an appeal.'),reason,h('button',{className:'btn pri full',onclick:async()=>{try{const a=await api('profile/appeal',{reason:reason.value});msg.textContent='Appeal submitted. Status: '+a.status;reason.value=''}catch(e){msg.textContent=e.error||'Could not submit appeal'}}},'Submit appeal'),msg)},
 appearance(){
  const themes=['instagram','rose','ocean','forest','sunset','lavender','glass','spidey'];
  const names={instagram:'Classic',rose:'Rose',ocean:'Ocean',forest:'Forest',sunset:'Sunset',lavender:'Lavender',glass:'Arctic Glass',spidey:'Spidey'};
  const apply=t=>{document.documentElement.dataset.theme=t;localStorage.bellyTheme=t;localStorage.removeItem('bellyActiveCustomTheme');applyBellyCustomTheme();};
  const mode=h('div',{className:'sbox'},srow('Dark appearance','Use a darker interface.',toggle(document.documentElement.dataset.a==='dark',v=>{localStorage.appearance=document.documentElement.dataset.a=v?'dark':'light';applyBellyCustomTheme()})));
  const themeGrid=h('div',{className:'theme-grid'});
  const drawPresets=()=>themeGrid.replaceChildren(...themes.map(t=>h('button',{className:'theme-choice'+((localStorage.bellyTheme||'ocean')==t&&!localStorage.bellyActiveCustomTheme?' active':''),onclick:()=>{apply(t);drawPresets();drawSaved()}},h('span',{className:'theme-swatch theme-'+t}),h('span',{},names[t]))));
  const accent=h('input',{type:'color',value:'#398bfa',className:'theme-accent-input','aria-label':'Custom accent colour'});
  const themeName=h('input',{className:'inp',placeholder:'Name your theme',maxLength:24});
  const status=h('div',{className:'mut sm theme-studio-status'});
  const saved=h('div',{className:'theme-saved-list'});
  const preview=h('div',{className:'theme-live-preview'},h('div',{className:'theme-preview-card'},h('div',{className:'theme-preview-top'},h('span',{className:'theme-preview-dot'}),'Bellygram'),h('div',{className:'theme-preview-line'}),h('div',{className:'theme-preview-line short'}),h('button',{className:'theme-preview-button'},'Preview button')));
  const drawSaved=()=>{
   let list=[];try{list=JSON.parse(localStorage.bellyCustomThemes||'[]')}catch{}
   saved.replaceChildren(...(list.length?list.map(t=>h('div',{className:'theme-saved-row'},h('button',{className:'theme-saved-apply',onclick:()=>{localStorage.bellyActiveCustomTheme=t.id;document.documentElement.dataset.theme=t.base||'glass';localStorage.bellyTheme=t.base||'glass';applyBellyCustomTheme();drawPresets();drawSaved();status.textContent='Applied '+t.name+'.'}},h('span',{className:'theme-swatch',style:'background:'+t.accent}),h('span',{},t.name)),h('button',{className:'ib',title:'Delete saved theme',onclick:()=>{localStorage.bellyCustomThemes=JSON.stringify(list.filter(x=>x.id!==t.id));if(localStorage.bellyActiveCustomTheme===t.id)localStorage.removeItem('bellyActiveCustomTheme');applyBellyCustomTheme();drawSaved()}},'×'))):[h('div',{className:'mut sm'},'Your saved themes will appear here.')]));
  };
  accent.oninput=()=>{preview.style.setProperty('--theme-preview-accent',accent.value)};
  const saveTheme=h('button',{className:'btn pri full',onclick:()=>{
   const name=themeName.value.trim();if(!name){status.textContent='Enter a name for your theme first.';return}
   let list=[];try{list=JSON.parse(localStorage.bellyCustomThemes||'[]')}catch{}
   const id='theme-'+Date.now();list.push({id,name,accent:accent.value,base:localStorage.bellyTheme||'glass'});
   try{localStorage.bellyCustomThemes=JSON.stringify(list);localStorage.bellyActiveCustomTheme=id;document.documentElement.dataset.theme=localStorage.bellyTheme=list[list.length-1].base;applyBellyCustomTheme();drawPresets();drawSaved();status.textContent='Theme saved on this device.';themeName.value=''}
   catch(e){status.textContent='Could not save this theme in browser storage.'}
  }},'Save custom theme');
  const blur=Number(localStorage.bellyGlassBlur||24),blurInput=h('input',{type:'range',min:0,max:40,step:1,value:blur,className:'glass-range'});
  blurInput.oninput=()=>{document.documentElement.style.setProperty('--glass-blur',blurInput.value+'px');document.documentElement.style.setProperty('--wallpaper-blur',(Number(blurInput.value)/3)+'px');localStorage.bellyGlassBlur=blurInput.value};
  document.documentElement.style.setProperty('--glass-blur',blur+'px');
  drawPresets();drawSaved();preview.style.setProperty('--theme-preview-accent',accent.value);
  return h('div',{},h('h3',{},'Theme Studio'),h('p',{className:'mut'},'Choose a preset or create and save a custom accent theme. Themes are stored on this device.'),mode,h('h3',{},'Preset themes'),themeGrid,h('h3',{style:'margin-top:22px'},'Create your theme'),preview,h('div',{className:'theme-studio-fields'},h('label',{},'Accent colour',accent),themeName),saveTheme,status,h('h3',{style:'margin-top:22px'},'Saved themes'),saved,h('h3',{style:'margin-top:22px'},'Glass appearance'),h('div',{className:'sbox'},srow('Blur intensity','Adjust the frosted-glass effect across supported panels.',blurInput)));
 }
});

Object.assign(PANEL,{security(){
 const root=h('div'),sessionsBox=h('div',{className:'sbox'}),historyBox=h('div',{className:'sbox'}),status=h('div',{className:'mut sm'}),refresh=h('button',{className:'btn',text:'Refresh',onclick:load});
 async function load(){sessionsBox.replaceChildren(h('div',{className:'mut sm'},'Loading active sessions…'));historyBox.replaceChildren(h('div',{className:'mut sm'},'Loading sign-in history…'));try{
  const [sessions,logs]=await Promise.all([api('security/sessions'),api('security/logins')]);const current=sessions.find(x=>x.current),others=sessions.filter(x=>!x.current);
  const revokeAll=h('button',{className:'btn danger',text:'Sign out other devices',disabled:!others.length,onclick:async()=>{if(!confirm('Sign out all other devices? This device will stay signed in.'))return;try{const r=await api('security/sessions/revoke-others',{},'POST');status.textContent=r.revoked+' other session(s) signed out.';await load()}catch(e){status.textContent=e.error||'Could not sign out other devices'}}});
  sessionsBox.replaceChildren(h('div',{className:'security-section-head'},h('b',{},'Active sessions'),revokeAll),...sessions.map(x=>h('div',{className:'sr security-session-row'},h('div',{className:'grow'},h('div',{className:'st'},x.current?'This device':'Other device'),h('div',{className:'ss'},x.user_agent||'Unknown device'),h('div',{className:'ss'},'IP: '+(x.ip||'Unavailable')),h('div',{className:'ss'},'Last active: '+new Date(x.last_seen||x.created).toLocaleString()),h('div',{className:'ss'},'Signed in: '+new Date(x.created).toLocaleString())),x.current?h('span',{className:'security-current'},'Current'):h('button',{className:'btn',text:'Sign out',onclick:async()=>{if(!confirm('Sign out this device?'))return;try{await api('security/sessions/'+encodeURIComponent(x.id),null,'DELETE');status.textContent='Device signed out.';await load()}catch(e){status.textContent=e.error||'Could not sign out device'}}}))),sessions.length?[]:[h('div',{className:'mut'},'No managed sessions yet. Sign out and sign back in on this device to register it.')]);
  historyBox.replaceChildren(h('b',{},'Recent sign-in activity'),...(logs.length?logs.map((r,i)=>h('div',{className:'sr'},h('div',{},h('div',{className:'st'},i===0?'Most recent sign-in':'Previous sign-in'),h('div',{className:'ss'},new Date(r.created).toLocaleString()),h('div',{className:'ss'},r.user_agent||'Unknown device'),h('div',{className:'ss'},'IP: '+(r.ip||'Unavailable'))))):[h('div',{className:'mut'},'No sign-in history is available yet.')]));
  if(!current)status.textContent='This login predates session management. Sign out and sign in again to enable device sign-out controls.';else status.textContent='Review devices that have access to your account. Signing out a device prevents its session token from being used again.';
 }catch(e){sessionsBox.replaceChildren(h('div',{className:'err'},e.error||'Could not load active sessions'));historyBox.replaceChildren()}}
 root.append(h('h3',{},'Security and login'),h('p',{className:'mut'},'Review recent sign-ins and manage devices currently signed in to your account.'),h('div',{className:'sbox security-2fa-card'},h('div',{},h('b',{},'Two-factor verification'),h('div',{className:'ss'},'An additional sign-in verification step is planned but is not available yet.')),h('strong',{className:'security-coming-soon'},'COMING SOON')),refresh,sessionsBox,historyBox,status);load();return root;
}});
function settings(){const id=spanel||(isDesk()?'edit':null);spanel=id;
 const search=h('input',{className:'inp settings-search',placeholder:'Search settings',type:'search','aria-label':'Search settings'});
 const makeGroups=()=>GROUPS.map(([g,items])=>{const visible=items.filter(([k,t])=>!search.value.trim()||(t+' '+g).toLowerCase().includes(search.value.trim().toLowerCase()));return visible.length?[h('div',{className:'sg'},g),...visible.map(([k,t,icon])=>h('button',{className:'sl'+(k==id?' on':''),onclick:()=>{if(k==='activity'){spanel=null;go('activity');return}if(k==='report'){reportDlg();return}if(k==='logout'){confirmDlg('Log out of Bellygram?','You can sign back in anytime.','Log out',async()=>logout());return}if(k==='more'){spanel='more';go('settings');return}if(k!==spanel){pushNavState();spanel=k;go('settings',true)}}},ic(icon||'settings',19),h('span',{},t),h('span',{className:'setting-chevron'},'›')))]:[]});
 const left=h('div',{className:'setl'},h('h2',{},'Settings and privacy'),h('p',{className:'mut sm settings-intro'},'Manage your account, privacy, security and app preferences in one place.'),search,...makeGroups());
 search.oninput=()=>{left.querySelectorAll('.sg,.sl').forEach(n=>n.remove());left.append(...makeGroups())};
 const right=h('div',{className:'setr'},h('button',{className:'btn back',onclick:()=>{spanel=null;go('settings')}},ic('back',18),' Settings and privacy'));
 if(id&&PANEL[id])right.append(PANEL[id]());else if(id)right.append(comingSoon(id));
 $('#view').append(h('div',{className:'set'+(id&&!isDesk()?' pane':''),},left,right))}
function adminUserMenu(u,refresh){
 const d=modal([h('div',{className:'admin-menu-head'},av(u.username,'md'),h('div',{className:'admin-user-main'},h('b',{},u.username),h('div',{className:'admin-user-meta'},u.is_admin?'Administrator':u.deactivated?'Deactivated account':'User account')),h('button',{className:'ib',title:'Close',onclick:()=>d.close()},ic('close',18)) )],'admin-user-menu');
 const action=(symbol,label,fn,kind='')=>h('button',{className:'admin-action '+kind,onclick:async()=>{await fn()}},ic(symbol,19),h('span',{},label));
 const items=[];
 items.push(action('me','View profile',()=>{d.close();pu=u.username;go('me')}));
 if(!u.is_admin){
  items.push(action('check','Give blue tick',async()=>{d.close();const c=adminConfirm('Give blue tick?','This will manually verify @'+u.username+'.','Confirm',async()=>{await api('admin/users/'+encodeURIComponent(u.username)+'/verify',{verified:true});refresh()});}));
  if(u.verified_manual)items[1]=action('check','Remove blue tick',async()=>{d.close();adminConfirm('Remove blue tick?','Remove manual verification from @'+u.username+'.','Remove',async()=>{await api('admin/users/'+encodeURIComponent(u.username)+'/verify',{verified:false});refresh()})});
  items.push(action(u.deactivated?'check':'lock',u.deactivated?'Reactivate account':'Deactivate account',async()=>{d.close();adminConfirm(u.deactivated?'Reactivate account?':'Deactivate account?',u.deactivated?'Allow @'+u.username+' to use Bellygram again.':'Temporarily deactivate @'+u.username+'.','Confirm',async()=>{await api('admin/users/'+encodeURIComponent(u.username)+(u.deactivated?'/reactivate':'/deactivate'),{});refresh()})}));
  items.push(h('div',{className:'admin-menu-divider'}));
  items.push(h('div',{className:'admin-menu-note'},'Permanent account deletion is disabled in this admin panel.'));
 }else items.push(h('div',{className:'admin-menu-note'},'Admin accounts are protected from these account actions.'));
 d.querySelector('.mb').append(...items,h('button',{className:'btn full admin-menu-close',onclick:()=>d.close()},'Close'));
}
async function admin(){
 if(!ME.is_admin){go('home');return}
 const root=h('div',{className:'admin-wrap'});
 const heading=h('div',{className:'admin-hero'},h('div',{className:'admin-kicker'},'BELLYGRAM CONTROL'),h('h2',{},'Admin panel'),h('p',{},'Manage users, Belly Verified applications, profile appeals, risk levels and reports.'),h('button',{className:'btn pri',style:'margin-top:14px',onclick:()=>{adminTab='maintenance';draw()}},'Maintenance mode'));
 const tabs=h('div',{className:'admin-tabs'}),content=h('div',{className:'admin-content'});
 const search=h('input',{className:'inp admin-search',placeholder:'Search users by username…',autocomplete:'off'});
 const names=['maintenance','dashboard','users','reports','verification','appeals','risk','signals','audit'];
 const labels={dashboard:'Overview',users:'All users',reports:'Reports',verification:'Belly Verified',appeals:'Appeals',risk:'Risk levels',signals:'Spam signals',audit:'Audit log',maintenance:'Maintenance mode'};
 const tab=(key)=>h('button',{className:'admin-tab'+(adminTab===key?' active':''),onclick:()=>{adminTab=key;draw()}},labels[key]);
 const panel=h('div',{className:'admin-list'});
 const showError=e=>panel.replaceChildren(h('div',{className:'empty'},e.error||'Could not load this admin section.'));
 async function loadDashboard(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading overview…'));try{const d=await api('admin/dashboard'),items=[['Total users',d.users.total],['Active accounts',d.users.active],['New users · 7 days',d.newUsers7d],['Sign-ins · 24 hours',d.logins24h],['Open reports',d.reports.pending],['Pending appeals',d.appeals.pending],['Verification requests',d.verification.pending]];panel.replaceChildren(h('div',{className:'admin-metrics'},...items.map(([k,v])=>h('div',{className:'admin-metric'},h('span',{},k),h('b',{},String(v))))),h('p',{className:'mut sm'},'Moderation signals are review aids, not automatic proof of wrongdoing.'));}catch(e){showError(e)}}
 async function loadMaintenance(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading maintenance controls…'));try{const m=await api('maintenance');const duration=h('input',{className:'inp',type:'number',min:'1',max:'43200',step:'1',value:'60',placeholder:'Duration'}),unit=h('select',{className:'inp'},h('option',{value:'1'},'Minutes'),h('option',{value:'60'},'Hours'),h('option',{value:'1440'},'Days')),message=h('textarea',{className:'inp',rows:3,maxLength:240,placeholder:'Maintenance message'});message.value=m.message||'We are improving Bellygram. Please check back soon.';const status=h('div',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},m.enabled?'Maintenance is ON':'Maintenance is OFF'),h('span',{className:'admin-tag '+(m.enabled?'admin-tag-open':'admin-tag-done')},m.enabled?'Active':'Inactive')),h('div',{className:'admin-report-by'},m.enabled&&m.ends_at?'Scheduled to end '+new Date(m.ends_at).toLocaleString():'All users can access Bellygram.'));const start=h('button',{className:'btn pri',onclick:async()=>{const mins=Number(duration.value)*Number(unit.value);if(!Number.isInteger(mins)||mins<1||mins>43200){alert('Choose a valid duration up to 30 days.');return}start.disabled=true;try{await api('admin/maintenance',{enabled:true,minutes:mins,message:message.value.trim()||'We are improving Bellygram. Please check back soon.'});await loadMaintenance()}catch(e){alert(e.error||'Could not enable maintenance');start.disabled=false}}},'Enable maintenance');const stop=h('button',{className:'btn',disabled:!m.enabled,onclick:async()=>{stop.disabled=true;try{await api('admin/maintenance',{enabled:false});await loadMaintenance()}catch(e){alert(e.error||'Could not disable maintenance');stop.disabled=false}}},'Turn off maintenance');panel.replaceChildren(status,h('div',{className:'admin-report'},h('b',{},'Schedule maintenance'),h('div',{className:'admin-report-by'},'Set how long the app should remain unavailable to regular users.'),duration,unit,message,h('div',{className:'admin-report-tools'},start,stop)));}catch(e){showError(e)}}
 async function loadSignals(){panel.replaceChildren(h('div',{className:'admin-loading'},'Reviewing moderation signals…'));try{const rows=await api('admin/moderation-signals');panel.replaceChildren(...(rows.length?rows.map(r=>h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},'@'+r.username),h('span',{className:'admin-tag admin-tag-open'},'Review suggested')),h('div',{className:'admin-report-by'},r.reports_received+' reports from '+r.distinct_reporters+' distinct reporters'),h('div',{className:'admin-report-by'},'Latest: '+new Date(r.latest_report).toLocaleString()))):[h('div',{className:'empty'},'No repeated-report signals found.')]))}catch(e){showError(e)}}
 async function loadAudit(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading audit log…'));try{const rows=await api('admin/audit');panel.replaceChildren(...(rows.length?rows.map(r=>h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},r.action.replaceAll('_',' ')),h('span',{className:'admin-tag'},new Date(r.created).toLocaleString())),h('div',{className:'admin-report-by'},'Admin @'+(r.admin||'unknown')+' · Target: '+(r.target||'—')))): [h('div',{className:'empty'},'No admin actions have been recorded yet.')]))}catch(e){showError(e)}}
 async function loadUsers(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading users…'));try{const users=await api('admin/users?q='+encodeURIComponent(search.value.trim()));panel.replaceChildren(...(users.length?users.map(u=>h('div',{className:'admin-row'},av(u.username,'md'),h('div',{className:'admin-user-main'},h('b',{},u.username),h('div',{className:'admin-user-meta'},'Joined '+new Date(u.created).toLocaleDateString()),h('div',{className:'admin-tags'},u.is_admin?h('span',{className:'admin-tag admin-tag-owner'},'Admin'):null,u.verified_manual?h('span',{className:'admin-tag admin-tag-verified'},'Belly Verified'):null,u.deactivated?h('span',{className:'admin-tag admin-tag-open'},'Deactivated'):h('span',{className:'admin-tag admin-tag-done'},'Active'))),h('button',{className:'admin-more',title:'Manage '+u.username,onclick:()=>adminUserMenu(u,loadUsers)},'⋮'))):[h('div',{className:'empty'},'No matching users found.')]));}catch(e){showError(e)}}
 async function loadReports(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading reports…'));try{const list=await api('admin/reports');panel.replaceChildren(...(list.length?list.map(r=>{const row=h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},'Report #'+r.id),h('span',{className:'admin-tag '+(r.status==='reviewed'?'admin-tag-done':'admin-tag-open')},r.status==='reviewed'?'Reviewed':'Needs review')),h('div',{className:'admin-report-by'},'Target @'+(r.target_username||'unknown')+' · From @'+(r.reporter||'deleted user')+' · '+new Date(r.created).toLocaleString()),h('b',{},r.title||'Profile report'),h('p',{},r.body));if(r.status!=='reviewed')row.append(h('button',{className:'btn pri',onclick:async()=>{try{await api('admin/reports/'+r.id+'/review',{});loadReports()}catch(e){showError(e)}}},'Mark reviewed'));return row}):[h('div',{className:'empty'},'No reports have been submitted.')]));}catch(e){showError(e)}}
 async function loadVerification(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading Belly Verified requests…'));try{const list=await api('admin/verification');panel.replaceChildren(...(list.length?list.map(v=>{const row=h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},v.applicant_name+' · @'+v.username),h('span',{className:'admin-tag '+(v.status==='pending'?'admin-tag-open':'admin-tag-done')},v.status)),h('p',{},v.description),h('div',{className:'admin-report-by'},'Request #'+v.id+' · '+new Date(v.created).toLocaleString()));if(v.status==='pending')row.append(h('div',{className:'admin-report-tools'},h('button',{className:'btn pri',onclick:async()=>{try{await api('admin/verification/'+v.id+'/accept',{});loadVerification()}catch(e){showError(e)}}},'Accept'),h('button',{className:'btn',onclick:async()=>{try{await api('admin/verification/'+v.id+'/decline',{});loadVerification()}catch(e){showError(e)}}},'Decline')));return row}):[h('div',{className:'empty'},'No Belly Verified applications yet.')]));}catch(e){showError(e)}}
 async function loadAppeals(){panel.replaceChildren(h('div',{className:'admin-loading'},'Loading profile appeals…'));try{const list=await api('admin/appeals');panel.replaceChildren(...(list.length?list.map(v=>{const row=h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},'@'+v.username),h('span',{className:'admin-tag '+(v.status==='pending'?'admin-tag-open':'admin-tag-done')},v.status)),h('p',{},v.reason),h('div',{className:'admin-report-by'},'Appeal #'+v.id+' · '+new Date(v.created).toLocaleString()));if(v.status==='pending')row.append(h('div',{className:'admin-report-tools'},h('button',{className:'btn pri',onclick:async()=>{try{await api('admin/appeals/'+v.id+'/accept',{});loadAppeals()}catch(e){showError(e)}}},'Accept appeal'),h('button',{className:'btn',onclick:async()=>{try{await api('admin/appeals/'+v.id+'/decline',{});loadAppeals()}catch(e){showError(e)}}},'Decline appeal')));return row}):[h('div',{className:'empty'},'No profile appeals yet.')]));}catch(e){showError(e)}}
 async function loadRisk(){panel.replaceChildren(h('div',{className:'admin-loading'},'Calculating account risk levels…'));try{const list=await api('admin/risk');panel.replaceChildren(...(list.length?list.map(v=>h('article',{className:'admin-report'},h('div',{className:'admin-report-top'},h('b',{},'@'+v.username),h('span',{className:'admin-tag '+(v.risk_level>=50?'admin-tag-open':'admin-tag-done')},'Risk '+v.risk_level+'/100')),h('div',{className:'admin-report-by'},v.report_count+' profile reports'))):[h('div',{className:'empty'},'No user risk data available.')]));}catch(e){showError(e)}}
 function draw(){tabs.replaceChildren(...names.map(tab));content.replaceChildren();search.hidden=adminTab!=='users';if(adminTab==='users')content.append(search);content.append(panel);({dashboard:loadDashboard,users:loadUsers,reports:loadReports,verification:loadVerification,appeals:loadAppeals,risk:loadRisk,signals:loadSignals,audit:loadAudit,maintenance:loadMaintenance}[adminTab]||loadDashboard)()}
 search.oninput=()=>{clearTimeout(adminSearchTimer);adminSearchTimer=setTimeout(loadUsers,250)};
 root.append(heading,tabs,content);$('#view').append(root);if(!names.includes(adminTab))adminTab='users';draw();
}
/* ---------- your activity / saved ---------- */
let asec='inter',atab='likes';
async function activity(){const right=h('div',{className:'actr'}),item=(k,t,sub)=>h('button',{className:asec==k?'on':'',onclick:()=>{asec=k;go('activity')}},h('b',{},t),h('span',{},sub));
 $('#view').append(h('div',{style:'padding:0 12px'},h('div',{className:'bar',style:'max-width:1000px;margin:0 auto 16px'},h('h2',{},'Your activity')),
  h('div',{className:'act'},h('div',{className:'actl'},item('inter','Interactions','Review and delete likes, comments and your other interactions.'),item('media','Photos and videos','View or delete photos and videos you\u2019ve shared.'),item('hist','Account history','Review details of your account since you created it.')),right)));
 if(asec=='inter'){right.append(h('div',{className:'tabs'},['likes','comments'].map(k=>h('button',{className:atab==k?'on':'',onclick:()=>{atab=k;go('activity')}},k))));
  if(atab=='likes'){const l=await api('activity/likes');right.append(h('div',{className:'xg'},...(l.length?l.map(x=>tile(x)):[h('div',{className:'empty',style:'grid-column:1/-1'},'You haven\u2019t liked anything yet.')])))}
  else{const l=await api('activity/comments');right.append(...(l.length?l.map(c=>{const r=h('div',{className:'srow',style:'padding:10px 0;border-bottom:1px solid var(--line)'},h('div',{className:'grow tx'},h('div',{},'On ',h('b',{},c.owner),'\u2019s post \u00b7 ',h('span',{className:'mut'},ago(c.created)+' ago')),h('div',{},c.body)),
    h('button',{className:'btn',onclick:()=>confirmDlg('Delete comment?','This comment will be removed.','Delete',async()=>{await api('comments/'+c.id,null,'DELETE');r.remove()})},'Delete'));return r}):[h('div',{className:'empty'},'You haven\u2019t commented on anything yet.')]))}}
 else if(asec=='media'){const l=await api('activity/posts'),g=h('div',{className:'xg'});
  g.append(...(l.length?l.map(x=>{let t;const b=h('button',{className:'del',title:'Delete',onclick:e=>{e.stopPropagation();confirmDlg('Delete post?','This permanently removes the post along with its likes and comments.','Delete',async()=>{await api('posts/'+x.id,null,'DELETE');t.remove()})}},ic('trash',16));t=tile({kind:'post',username:me,...x},b);return t}):[h('div',{className:'empty',style:'grid-column:1/-1'},'You haven\u2019t shared anything yet.')]));right.append(g)}
 else right.append(h('div',{className:'sbox'},srow('Username',null,h('b',{},me)),srow('Account created',null,h('b',{},ME.created?new Date(ME.created).toLocaleDateString(undefined,{dateStyle:'long'}):'\u2014')),srow('Account privacy',null,h('b',{},ME.private?'Private':'Public'))))}
async function saved(){const grid=h('div',{className:'xg'});
 $('#view').append(h('div',{style:'max-width:935px;margin:0 auto;padding:0 12px'},h('div',{className:'bar'},h('h2',{},'Saved')),h('div',{className:'mut sm',style:'margin-bottom:12px'},'Only you can see what you\u2019ve saved'),h('b',{},'All posts'),h('div',{style:'height:8px'}),grid));
 const l=await api('saved');grid.append(...(l.length?l.map(x=>tile(x)):[h('div',{className:'empty',style:'grid-column:1/-1'},'Nothing saved yet. Tap the bookmark on a post or reel.')]))}

/* ---------- boot ---------- */
function maintenanceScreen(m){$('#auth').hidden=true;$('#app').hidden=true;let page=document.getElementById('maintenance-screen');if(!page){page=h('main',{id:'maintenance-screen',style:'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 0%,#26394a 0%,#10131b 58%);color:#f5f7fb;font-family:system-ui,sans-serif;text-align:center'});document.body.append(page)}const end=m.ends_at?new Date(m.ends_at):null;const left=end?Math.max(0,end-Date.now()):0;const remain=end?Math.ceil(left/60000)+' minutes':'soon';page.replaceChildren(h('section',{style:'width:min(100%,440px);padding:34px 26px;border:1px solid #ffffff22;border-radius:28px;background:#ffffff0b;backdrop-filter:blur(28px);box-shadow:0 24px 80px #0006'},h('div',{style:'font-size:42px;margin-bottom:14px'},'⚙'),h('div',{style:'font-size:12px;letter-spacing:.18em;font-weight:800;color:#aab7c8'},'BELLYGRAM'),h('h1',{style:'font-size:30px;margin:12px 0'},'Under maintenance'),h('p',{style:'color:#c4ccd8;line-height:1.7'},m.message||'We are improving Bellygram. Please check back soon.'),h('div',{style:'margin-top:20px;padding:14px;border-radius:16px;background:#ffffff0c'},h('div',{style:'font-size:12px;color:#aab7c8'},'EXPECTED DURATION'),h('b',{style:'display:block;font-size:20px;margin-top:5px'},remain)),h('p',{style:'font-size:12px;color:#929dad;margin-top:18px'},'Access will return automatically when maintenance ends.'),h('button',{className:'btn',style:'margin-top:12px;background:#ffffff14;color:#fff;border:1px solid #ffffff30',onclick:()=>{page.remove();$('#auth').hidden=false;authScreen('login')}},'Admin sign in')));if(end){const refresh=()=>{if(Date.now()>=end.getTime())location.reload();else{const b=page.querySelector('section div b');if(b)b.textContent=Math.ceil((end-Date.now())/60000)+' minutes'}};clearInterval(window.__bgMaintenanceTimer);window.__bgMaintenanceTimer=setInterval(refresh,15000)}}
async function boot(){let maintenance={enabled:false};try{maintenance=await fetch('/api/maintenance').then(r=>r.json())}catch{}if(maintenance.enabled&&!tok){maintenanceScreen(maintenance);document.getElementById('bg-startup')?.remove();return}$('#auth').hidden=!!tok;$('#app').hidden=!tok;if(!tok){authScreen();showAppearanceSetup();document.getElementById('bg-startup')?.remove();return}
 if(me&&!store.accounts.some(a=>a.u==me))store.accounts=[{u:me,t:tok},...store.accounts];
 document.documentElement.dataset.theme=localStorage.bellyTheme||'ocean';try{ME=await api('me');S=ME.settings||{};localStorage.bellyLanguage=S.language||'en';me=ME.username;if(maintenance.enabled&&!ME.is_admin){maintenanceScreen(maintenance);return}buildShell();if(ME.avatar)avatarCache[me]=ME.avatar}catch(e){$('#app').hidden=true;window.BellygramRefresh?.showOffline('Bellygram could not load your account. Make sure PostgreSQL is running, then tap Reload.');console.error('Bellygram startup /api/me failed',e);return}prefs();showAppearanceSetup();
 wsAuthenticated=false;ws=new WebSocket(location.origin.replace('http','ws')+'/ws');ws.onopen=()=>{wsAuthenticated=false;ws.send(tok)};ws.onclose=()=>{wsAuthenticated=false;if(view==='chat'){const el=document.querySelector('.chat-presence-label');if(el)el.textContent='Offline'}};
 ws.onmessage=e=>{if(e.data==='ready'){wsAuthenticated=true;if(view==='chat'&&peer&&ws.readyState===1)ws.send(JSON.stringify({type:'presence-check',to:peer}));return}if((e.data==='message'||e.data==='chat-status')&&view==='chat'){if(peer)redraw();refreshChatList()}if(e.data=='reel'&&view=='reels')$('#new')?.removeAttribute('hidden');try{const m=JSON.parse(e.data);if(m.type==='call')handleCallSignal(m);if(m.type==='group-call')handleGroupCallSignal(m);if((m.type==='group-update'||m.type==='group-message')&&view==='chat')refreshChatList();if(m.type==='notification'){if(document.hidden&&'Notification'in window&&Notification.permission==='granted')new Notification('Bellygram · '+(m.from||'Update'),{body:m.preview||'New activity',silent:m.kind==='group_call'})}if(m.type==='presence'&&view==='chat'&&peer===m.username){const el=document.querySelector('.chat-presence-label');if(el)el.textContent=m.online?'Online':'Offline'}if(m.type==='typing'&&view==='chat'&&peer===m.from){const el=document.querySelector('.chat-typing-label');if(el)el.textContent=m.active?'Typing…':''}}catch{}};const sharedProfile=new URLSearchParams(location.search).get('profile');if(sharedProfile&&/^[a-z0-9_]{3,20}$/i.test(sharedProfile)){pu=sharedProfile.toLowerCase();go('me');history.replaceState(null,'',location.pathname)}else{let saved=null;try{saved=JSON.parse(sessionStorage.getItem('bg:last-route')||'null')}catch{}if(saved&&['home','search','reels','chat','notif','me','settings','activity','saved','admin'].includes(saved.view)){pu=saved.pu||'';spanel=saved.spanel||null;peer=saved.view==='chat'?(saved.peer||''):'';go(saved.view,true)}else go('home')}document.getElementById('bg-startup')?.remove()}
/* ---------- growth: country, stories, notes, upload, profile menu, admin ---------- */
P.share='<path d="M22 3L9 10.5l4 2.5 2.5 4z"/><path d="M22 3L13 13"/>';
const COUNTRIES=(()=>{const out=[];if(typeof Intl.DisplayNames==='function'){const dn=new Intl.DisplayNames(['en'],{type:'region'});for(let a=65;a<91;a++)for(let b=65;b<91;b++){const c=String.fromCharCode(a,b);let n;try{n=dn.of(c)}catch{continue}if(n&&n!==c&&!/Unknown|European Union|United Nations|Pseudo|Outlying|Antarctica$/.test(n))out.push([c,n])}}if(!out.length)out.push(['IN','India'],['US','United States'],['GB','United Kingdom'],['CA','Canada'],['AU','Australia'],['NZ','New Zealand'],['AE','United Arab Emirates'],['SG','Singapore'],['MY','Malaysia'],['NP','Nepal'],['BD','Bangladesh'],['PK','Pakistan'],['LK','Sri Lanka'],['DE','Germany'],['FR','France'],['IT','Italy'],['ES','Spain'],['JP','Japan'],['KR','South Korea'],['BR','Brazil']);return out.sort((x,y)=>x[1].localeCompare(y[1]))})();
const countryName=c=>{try{return c?new Intl.DisplayNames(['en'],{type:'region'}).of(c):'Not shared'}catch{return c||'Not shared'}};
const countrySelect=v=>{const s=h('select',{className:'inp','aria-label':'Country'},h('option',{value:''},'Country'),...COUNTRIES.map(([c,n])=>h('option',{value:c},n)));if(v)s.value=v;return s};
const vtick=()=>h('span',{className:'belly-verified-badge',title:'Bellygram verified','aria-label':'Verified account'},'\u2713');
const fmtDate=d=>new Date(d).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
const shareLink=async(url,title)=>{if(navigator.share){try{await navigator.share({title,text:'Check out this profile on Bellygram',url});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);return 'copied'}}catch{}try{const field=document.createElement('textarea');field.value=url;field.setAttribute('readonly','');field.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.append(field);field.select();field.setSelectionRange(0,field.value.length);const copied=document.execCommand('copy');field.remove();if(copied)return 'copied'}catch{}return 'failed'};

/* stories */
function storiesRow(){const row=h('div',{className:'stories'});
 const add=h('div',{className:'story add-story',onclick:()=>createDlg('story')},h('div',{className:'ring'},av(me,'story-avatar')),'Add story');row.append(add);
 api('stories').then(l=>{const by={};l.forEach(s=>{if(s.avatar)avatarCache[s.username]=s.avatar;(by[s.username]=by[s.username]||[]).push(s)});Object.keys(by).reverse().forEach(n=>{const items=by[n],s=items[0],cover=items.find(x=>x.thumb)?.thumb||s.avatar;const coverEl=cover?h('img',{className:'story-cover',src:cover,alt:'',loading:'lazy',decoding:'async'}):av(n,'story-avatar');row.append(h('div',{className:'story',onclick:()=>storyView(items)},h('div',{className:'ring'},coverEl),n==me?'Your story':n))})}).catch(()=>{});return row}
function storyView(list){let i=0,t,storyHoldPause=false;const o=h('div',{style:'position:fixed;inset:0;background:#000;z-index:300;display:flex;align-items:center;justify-content:center;color:#fff'}),bars=h('div',{style:'position:absolute;top:8px;left:8px;right:8px;display:flex;gap:4px;z-index:2'}),hd=h('div',{style:'position:absolute;top:20px;left:12px;right:12px;display:flex;align-items:center;gap:8px;z-index:3'}),box=h('div');
 const close=()=>{clearTimeout(t);o.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key=='Escape')close();if(e.key=='ArrowRight')next();if(e.key=='ArrowLeft')prev()},next=()=>i<list.length-1?(i++,show()):close(),prev=()=>{i=Math.max(0,i-1);show()};
 function show(){clearTimeout(t);const s=list[i];bars.replaceChildren(...list.map((_,k)=>h('div',{style:`flex:1;height:3px;border-radius:2px;background:${k<=i?'#fff':'#666'}`})));
  hd.replaceChildren(av(s.username,'md'),h('b',{},s.username),h('span',{style:'opacity:.7'},ago(s.created)),s.close_only?h('span',{style:'background:#1db954;border-radius:8px;padding:1px 8px;font-size:12px'},'Close friends'):null,h('span',{className:'grow'}),
   s.username==me?h('button',{className:'btn',onclick:async e=>{e.stopPropagation();await api('stories/'+s.id,null,'DELETE');list.splice(i,1);if(list.length){i=Math.min(i,list.length-1);show()}else close()}},'Delete'):null,h('button',{className:'btn',onclick:e=>{e.stopPropagation();close()}},'Close'));
  const em=s.media.startsWith('embed:')&&s.media.split(':'),vid=!em&&isVid(s.media),ytStory=!!em&&em[1]==='youtube',ytStoryId=ytStory?em.slice(2).join(':'):'',el=em?h('iframe',{src:ytStory?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(ytStoryId)+'?playsinline=1&autoplay=1&mute=1&controls=1&enablejsapi=1&rel=0':'',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowFullscreen:true,referrerPolicy:'strict-origin-when-cross-origin',style:'width:min(100vw,420px);height:80vh;border:0;background:#000'}):h(vid?'video':'img',{src:s.media,poster:s.thumb||'',controls:!!vid,playsInline:true,preload:'metadata',style:vid?'width:min(100vw,480px);max-width:calc(100vw - 24px);height:auto;max-height:calc(100dvh - 92px);object-fit:contain;display:block;margin:auto;box-sizing:border-box':'max-width:calc(100vw - 24px);max-height:calc(100dvh - 92px);width:auto;height:auto;object-fit:contain;display:block;margin:auto;box-sizing:border-box'});if(vid){el.autoplay=true;el.muted=false;el.playsInline=true;el.controls=true;el.onended=next;const start=()=>el.play().catch(()=>{box.append(h('button',{className:'btn pri story-play',onclick:()=>el.play().catch(()=>{})},'▶ Play story video with sound'))});el.addEventListener('loadeddata',start,{once:true});setTimeout(start,120)}else if(!em)t=setTimeout(next,15000);
  if(ytStory){el.addEventListener('load',()=>{el.contentWindow?.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}),'*')});}const songMeta=readSong(s.song),songUrl=songMeta.url,sp=spotifyEmbedUrl(songUrl),audioUrl=!!songUrl&&!sp;box.replaceChildren(el,songMeta.title?h('div',{style:'position:absolute;bottom:168px;left:8%;right:8%;text-align:center;text-shadow:0 0 8px #000;font-weight:700'},'\u266A '+songMeta.title+(songMeta.artist?' · '+songMeta.artist:'')):null,audioUrl?h('audio',{src:songUrl,controls:true,preload:'auto',autoplay:true,loop:true,playsInline:true,style:'position:absolute;z-index:5;bottom:14px;left:50%;transform:translateX(-50%);width:min(90vw,360px)'}):null,sp?h('iframe',{src:sp,title:'Story song player',allow:'autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture',allowFullscreen:true,loading:'eager',style:'position:absolute;z-index:5;bottom:14px;left:50%;transform:translateX(-50%);width:min(92vw,360px);height:152px;border:0;border-radius:14px;background:#fff'}):null)}
 o.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;storyHoldPause=true;clearTimeout(t);setTimeout(()=>{if(storyHoldPause){const v=box.querySelector('video');if(v)v.pause()}},180)});['pointerup','pointercancel','pointerleave'].forEach(ev=>o.addEventListener(ev,()=>{if(!storyHoldPause)return;storyHoldPause=false;const v=box.querySelector('video');if(v&&!v.ended)v.play().catch(()=>{});else if(!v)t=setTimeout(next,15000)}));
 o.append(box,bars,hd,h('div',{style:'position:absolute;left:0;top:70px;bottom:0;width:30%;z-index:1',onclick:prev}),h('div',{style:'position:absolute;right:0;top:70px;bottom:0;width:30%;z-index:1',onclick:next}));document.body.append(o);document.addEventListener('keydown',key);show()}

/* create: post / reel / story, with editable thumbnails */
function cropBlob(src,w,hh,ratio){return new Promise(res=>{let sw=w,sh=hh,sx=0,sy=0;if(ratio){const cur=w/hh;if(cur>ratio){sw=hh*ratio;sx=(w-sw)/2}else{sh=w/ratio;sy=(hh-sh)/2}}const c=document.createElement('canvas');c.width=Math.min(1080,Math.round(sw));c.height=Math.round(c.width*sh/sw);c.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);c.toBlob(res,'image/jpeg',.9)})}
function openThumbCrop(source,onSave){
 const image=source instanceof HTMLVideoElement||source instanceof HTMLImageElement?source:new Image();
 const begin=()=>{
  let ratio=.8,shape='rect',zoom=1,ox=0,oy=0,drag=null;
  const canvas=h('canvas',{className:'media-crop-canvas',width:300,height:375}),ctx=canvas.getContext('2d');
  const ratioOptions=[['circle','Circle'],['1','Square'],['0.8','4:5'],['0.5625','9:16']];
  const frame=()=>{const w=300,hh=Math.round(w/ratio),iw=image.videoWidth||image.naturalWidth,ih=image.videoHeight||image.naturalHeight,scale=Math.max(w/iw,hh/ih)*zoom;if(canvas.width!==w)canvas.width=w;if(canvas.height!==hh)canvas.height=hh;const dw=iw*scale,dh=ih*scale;ctx.clearRect(0,0,w,hh);ctx.save();if(shape==='circle'){ctx.beginPath();ctx.arc(w/2,hh/2,Math.min(w,hh)/2-2,0,Math.PI*2);ctx.clip()}ctx.drawImage(image,(w-dw)/2+ox,(hh-dh)/2+oy,dw,dh);ctx.restore();ctx.strokeStyle='#ffffffcc';ctx.lineWidth=2;ctx.strokeRect(1,1,w-2,hh-2)};
  const controls=h('div',{className:'media-crop-ratios'},...ratioOptions.map(([v,label])=>h('button',{type:'button',className:'media-crop-choice'+((v==='circle'&&shape==='circle'||v!=='circle'&&shape==='rect'&&Number(v)===ratio)?' active':''),onclick:()=>{shape=v==='circle'?'circle':'rect';if(v==='circle')ratio=1;else ratio=Number(v);controls.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===controls.children[ratioOptions.findIndex(x=>x[0]===v)]));frame()}},label)));
  const zoomInput=h('input',{type:'range',min:'1',max:'3',step:'.01',value:'1',className:'media-crop-zoom'});
  zoomInput.oninput=()=>{zoom=Number(zoomInput.value);frame()};
  canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox,oy};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag)return;ox=drag.ox+e.clientX-drag.x;oy=drag.oy+e.clientY-drag.y;frame()};
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  const d=modal([h('div',{className:'media-crop-head'},h('div',{},h('b',{},'Crop thumbnail'),h('div',{className:'mut sm'},'Drag to reposition and zoom to frame it.')),h('button',{className:'media-crop-close',onclick:()=>d.close()},'×')),canvas,controls,h('label',{className:'media-crop-zoom-row'},'Zoom',zoomInput),h('div',{className:'media-crop-actions'},h('button',{className:'btn',onclick:()=>d.close()},'Cancel'),h('button',{className:'btn pri',onclick:()=>{const w=512,hh=Math.round(w/ratio),out=document.createElement('canvas');out.width=w;out.height=hh;const c=out.getContext('2d'),iw=image.videoWidth||image.naturalWidth,ih=image.videoHeight||image.naturalHeight,scale=Math.max(w/iw,hh/ih)*zoom,dw=iw*scale,dh=ih*scale;c.save();if(shape==='circle'){c.beginPath();c.arc(w/2,hh/2,w/2,0,Math.PI*2);c.clip()}c.drawImage(image,(w-dw)/2+ox*w/300,(hh-dh)/2+oy*w/300,dw,dh);c.restore();out.toBlob(blob=>{if(blob){onSave(blob,shape,ratio);d.close()}},'image/png') }},'Use thumbnail'))],'media-crop-modal');
  frame();
 };
 if(image instanceof HTMLVideoElement){if(image.readyState<2){image.addEventListener('loadeddata',begin,{once:true});image.addEventListener('error',()=>{}, {once:true})}else begin()}
 else if(image===source){if(image.complete&&image.naturalWidth)begin();else image.onload=begin}else{image.onload=begin;image.onerror=()=>{};image.src=source}
}
function createDlg(kind){if(!kind){const opts=[['post','Post'],['reel','Reel'],['story','Story'],['instagram','Instagram Reel link'],['spotify','Spotify music / video'],['cancel','Cancel']];const d=modal([h('div',{className:'mt'},'Create'),h('div',{className:'create-options'},...opts.map(([k,label])=>h('button',{className:'btn full',onclick:()=>{d.close();if(k=='instagram')addReelDlg();else if(k=='spotify')addSpotifyDlg();else if(k!='cancel')createDlg(k)}},label)))]);return}
 let file,thumb,vidEl,thumbShape='rect',thumbRatio=.8;const title={post:'Create new post',reel:'Create new reel',story:'New story (disappears after 24 hours)'}[kind],err=h('div',{className:'err'}),prev=h('div'),cap=h('textarea',{className:'inp',placeholder:kind=='story'?'':'Write a caption…',maxLength:2000,hidden:true}),
 song=h('input',{className:'inp',placeholder:'Selected Spotify song link',maxLength:500,hidden:true}),songSearch=h('input',{className:'inp',placeholder:'Search songs or artists'}),songResults=h('div',{className:'spotify-results'}),songPreview=h('div',{className:'spotify-preview'}),songSearchBtn=h('button',{className:'btn',onclick:()=>musicSearchInto(songSearch.value,songResults,x=>{song.value=JSON.stringify({url:x.url,title:x.title,artist:x.artist});song.onchange();songResults.replaceChildren()})},'Search'),songSearchRow=h('div',{hidden:true,className:'spotify-search-row'},songSearch,songSearchBtn),
 aud=h('select',{className:'inp'},h('option',{value:'followers'},'Who can see it: my followers'),h('option',{value:'close'},'Close friends only')),
 sensitive=h('input',{type:'checkbox',style:'width:20px;height:20px'}),sensitiveRow=h('label',{className:'rd'},h('span',{},'Mature themes (non-explicit) — hide from teen and child feeds'),sensitive),
 cat=h('select',{className:'inp'},Object.keys(CATS).map(c=>h('option',{value:c},CATS[c]+' '+c))),also=h('input',{type:'checkbox',style:'width:20px;height:20px'}),alsoRow=h('label',{className:'rd'},h('span',{},'Also add to my story'),also),alsoReel=h('input',{type:'checkbox',style:'width:20px;height:20px'}),alsoReelRow=h('label',{className:'rd',hidden:true},h('span',{},'Also save this story video to Bellygram Reels'),alsoReel),
 inp=h('input',{type:'file',accept:kind=='reel'?'video/*':'image/*,video/*',hidden:true}),drop=h('label',{className:'drop'},ic('create',56),h('div',{style:'font-size:18px'},'Choose a '+(kind=='reel'?'video':'photo or video')),h('span',{className:'btn pri'},'Select from gallery'),inp),
 ratio=h('select',{className:'inp'},h('option',{value:''},'Crop: original'),h('option',{value:'1'},'Crop: square 1:1'),h('option',{value:'0.8'},'Crop: portrait 4:5'),h('option',{value:'0.5625'},'Crop: tall 9:16')),
 tprev=h('div',{className:'media-thumb-preview'}),tfile=h('input',{type:'file',accept:'image/*',hidden:true}),frameBtn=h('button',{className:'btn full media-thumb-action'},'Use current video frame'),galleryBtn=h('button',{className:'btn full media-thumb-action',style:'margin-top:6px'},'Choose thumbnail from gallery'),editThumbBtn=h('button',{className:'btn full media-thumb-action',style:'margin-top:6px',hidden:true},'Crop / change shape'),
 tpanel=h('div',{className:'media-thumb-panel',hidden:true},h('div',{className:'sm',style:'font-weight:700;margin:8px 0'},'Thumbnail / cover (optional)'),h('div',{className:'mut sm'},'Upload a custom cover from your gallery, or use a frame from your video.'),frameBtn,galleryBtn,editThumbBtn,tfile,ratio,tprev),
 share=h('button',{className:'btn pri full',hidden:true},'Share');
 const showThumb=(blob,shape='rect',r=.8)=>{thumb=blob;thumbShape=shape;thumbRatio=r;const url=URL.createObjectURL(blob),img=h('img',{src:url,alt:'Thumbnail preview',className:'media-thumb-img'+(shape==='circle'?' circle':'')});tprev.replaceChildren(img,h('div',{className:'mut sm'},'Thumbnail ready'),h('button',{className:'btn media-thumb-action',onclick:()=>openThumbCrop(img,(b,sh,ra)=>showThumb(b,sh,ra))},'Adjust crop'));editThumbBtn.hidden=false};
 frameBtn.onclick=()=>{if(vidEl&&vidEl.videoWidth)openThumbCrop(vidEl,(b,sh,ra)=>showThumb(b,sh,ra))};
 galleryBtn.onclick=()=>tfile.click();
 editThumbBtn.onclick=()=>{const img=tprev.querySelector('img');if(img)openThumbCrop(img,(b,sh,ra)=>showThumb(b,sh,ra))};
 tfile.onchange=()=>{const f=tfile.files&&tfile.files[0];if(!f)return;const url=URL.createObjectURL(f),im=new Image();im.onload=()=>openThumbCrop(im,(b,sh,ra)=>showThumb(b,sh,ra));im.onerror=()=>{err.textContent='Could not open that thumbnail image.'};im.src=url};
 const pick=f=>{if(f&&f.size>50e6){err.textContent='That file is too large (max 50 MB).';return}err.textContent='';file=f;const v=f&&f.type.startsWith('video');
  prev.replaceChildren();if(f){vidEl=v?h('video',{src:URL.createObjectURL(f),controls:true,muted:true,playsInline:true,preload:'auto',style:'width:100%;max-height:40vh'}):null;if(vidEl){let captured=false;const capture=async()=>{if(captured||thumb||!vidEl.videoWidth||!vidEl.videoHeight)return;captured=true;try{const b=await cropBlob(vidEl,vidEl.videoWidth,vidEl.videoHeight,.8);if(b)showThumb(b)}catch{captured=false}};vidEl.addEventListener('loadeddata',capture,{once:true});vidEl.addEventListener('loadedmetadata',()=>{if(vidEl.duration>0){try{vidEl.currentTime=Math.min(.15,vidEl.duration/10)}catch{}}},{once:true})}else if(f.type.startsWith('image/')){const im=new Image();im.onload=()=>{cropBlob(im,im.naturalWidth,im.naturalHeight,.8).then(b=>{if(b)showThumb(b)})};im.src=URL.createObjectURL(f)}prev.append(vidEl||h('img',{src:URL.createObjectURL(f),style:'width:100%;max-height:40vh;object-fit:contain'}))}
  drop.hidden=!!f;share.hidden=!f;alsoReelRow.hidden=!(kind=='story'&&v);cap.hidden=!f||kind=='story';song.hidden=!f||!['story','post'].includes(kind);songSearchRow.hidden=!f||!['story','post'].includes(kind);tpanel.hidden=!(kind=='reel'||kind=='story'||!!f);frameBtn.hidden=!v;aud.hidden=!f||kind=='reel';sensitiveRow.hidden=!f;alsoRow.hidden=!f||kind=='story';cat.hidden=!f||kind!='reel'};
 inp.onchange=()=>pick(inp.files[0]);drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();pick(e.dataTransfer.files[0])};
 share.onclick=async()=>{share.disabled=true;const fd=new FormData();fd.set('kind',kind);fd.set('media',file);if(thumb)fd.set('thumb',thumb,'thumb.png');fd.set('body',cap.value);fd.set('song',song.value);fd.set('category',cat.value);if(alsoReel.checked)fd.set('alsoReel','1');if(aud.value=='close'){fd.set('close','1');fd.set('audience','close')}if(also.checked)fd.set('alsoStory','1');if(sensitive.checked)fd.set('sensitive','1');
  try{await api('upload',fd);d.close();pu='';go(kind=='story'?'home':'me')}catch(e){err.textContent=e.error||'Could not share';share.disabled=false}};
 song.onchange=()=>{const meta=readSong(song.value.trim()),sp=spotifyEmbedUrl(meta.url);songPreview.replaceChildren(/^https?:\/\/.+\.(mp3|m4a|ogg|wav)(?:[?#].*)?$/i.test(meta.url)?h('audio',{src:meta.url,controls:true,preload:'none',style:'width:100%'}):sp?h('iframe',{src:sp,title:'Story song player',allow:'autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture',allowFullscreen:true,loading:'eager'}):null,meta.title?h('div',{className:'mut sm'},'Selected: '+meta.title+(meta.artist?' · '+meta.artist:'')):null)};song.oninput=song.onchange;tpanel.hidden=!(kind=='reel'||kind=='story');pick(null);const d=modal([h('div',{className:'mt'},title),drop,prev,cap,songSearchRow,songResults,song,tpanel,songPreview,aud,sensitiveRow,cat,alsoRow,alsoReelRow,err,share,h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')],'wide')}

/* notes in messages */
const NOTE_BG=['#4a5df9','#e1306c','#1db954','#f5a623','#8e44ad','#2d3436'],EMOJI=['😀','😂','😍','🥳','😎','🔥','💯','🎶','❤️','😴','🙌','✨','😊','🥰','😘','🤩','🤔','😇','😭','😡','🤯','🥹','😜','🤗','🫶','💖','💕','💫','⭐','🌈','☀️','🌙','🌸','🌷','🌻','🍀','🦋','🐱','🐶','🐼','🍓','🍒','🍕','☕','🎧','🎵','🎮','⚽','🏆','🎉','🎂','🎁','🚀','🌍','💻','📸','✈️','🏖️','🌊','💐','🧸','👑','💎','🪄','🧿','🕊️'];
function noteView(n,done,own=false){
 const audioUrl=/^https?:\/\/.+\.(mp3|m4a|ogg|wav)(?:[?#].*)?$/i.test(n.song||'');
 const sp=spotifyEmbedUrl(n.song);
 const audio=audioUrl?h('audio',{src:n.song,autoplay:true,preload:'auto',hidden:true}):null;
 // Spotify requires its own visible player; browsers may block hidden/cross-origin autoplay.
 const spotify=sp?h('iframe',{src:sp,title:'Play note music',allow:'autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture',allowFullscreen:true,loading:'eager',style:'display:block;width:100%;max-width:420px;height:152px;margin:14px auto 0;border:0;border-radius:12px'}):null;
 const preview=h('div',{className:'note-preview note-view-preview',style:'--note-bg:'+(n.bg||NOTE_BG[0])+';background:'+(n.bg||NOTE_BG[0])+' !important;min-height:220px;font-size:clamp(24px,5vw,34px);padding:28px;white-space:pre-wrap;overflow-wrap:anywhere;position:relative'},noteText(n.body),noteBadge(n.body));
 const err=h('div',{className:'err'});
 let d;
 const remove=async()=>{try{await api('notes',null,'DELETE');d.close();done();window.noteDlg(null,done)}catch(e){err.textContent=e.error||'Could not delete note'}};
 d=modal([preview,spotify,err,
  own?h('button',{className:'btn danger full',onclick:remove},'Delete note'):null,
  h('button',{className:'btn full',onclick:()=>d.close()},'Close')
 ],'note-full');
 if(audio)d.append(audio);
 d.addEventListener('close',()=>{if(audio){audio.pause();audio.removeAttribute('src')}},{once:true});
 if(audio)audio.play().catch(()=>{});
}
window.noteDlg = function noteDlg(cur,done){
 const t=h('textarea',{className:'note-editor',placeholder:'Share a thought…',maxLength:60,value:cur?.body||''}),
 song=h('input',{className:'inp',placeholder:'Spotify link or direct MP3/OGG URL (optional)',maxLength:500,value:cur?.song||''}),songSearch=h('input',{className:'inp',placeholder:'Search Spotify to add a song'}),songResults=h('div',{className:'spotify-results'}),audioPreview=h('audio',{controls:true,preload:'none',hidden:true,style:'width:100%'}),songPreview=h('div',{className:'spotify-preview'}),
 err=h('div',{className:'err'});let bg=cur?.bg||NOTE_BG[0],emoji='';
 const palette=h('div',{className:'note-palette'}),prev=h('div',{className:'note-preview'});
 const draw=()=>{prev.style.setProperty('background',bg,'important');prev.style.setProperty('--note-bg',bg);prev.replaceChildren(h('span',{className:'note-emoji'},emoji),h('span',{},t.value||'Your note'))};
 t.oninput=draw;
 const customColor=h('input',{type:'color',value:bg,title:'Choose custom note colour',className:'note-custom-color',oninput:e=>{bg=e.target.value;draw()}});
 const colors=h('div',{className:'note-colors'},NOTE_BG.map(c=>h('button',{title:'Set background',style:'background:'+c,onclick:()=>{bg=c;customColor.value=c;draw()}})),h('label',{className:'note-custom-color-wrap',title:'Choose a custom note colour'},h('span',{className:'note-custom-color-plus'},'＋'),h('span',{className:'note-custom-color-text'},'Custom'),customColor));
 palette.append(h('div',{className:'note-palette-label'},'Choose a colour'),colors);
 const emojiBtn=h('button',{className:'note-emoji-btn',title:'Choose emoji',onclick:()=>{let expanded=false,m;const grid=h('div',{className:'emoji-grid note-emoji-picker'});const render=()=>{grid.replaceChildren(...EMOJI.slice(0,expanded?EMOJI.length:24).map(e=>h('button',{className:'btn',onclick:()=>{emoji=e;draw();m.close()}},e)),h('button',{className:'btn emoji-more-btn',title:expanded?'Show fewer emojis':'More emojis',onclick:()=>{expanded=!expanded;render()}},expanded?'−':'＋'));};render();m=modal([h('div',{className:'mt'},'Choose an emoji'),grid],'note-emoji-picker');}});
 const colorBtn=h('button',{className:'note-color-btn',title:'Change note background',onclick:()=>palette.hidden=!palette.hidden},'Background colour');
 const d=modal([
  h('div',{className:'mt'},'New note'),
  h('div',{className:'note-toolbar'},emojiBtn,h('span',{},'Write a note')),
  prev,t,
  h('div',{className:'note-bottom'},h('span',{className:'mut sm'},'Visible for 24 hours'),colorBtn),
  palette,h('div',{className:'spotify-search-row'},songSearch,h('button',{className:'btn',onclick:()=>spotifySearchInto(songSearch.value,songResults,x=>{song.value=x.url;song.onchange();songResults.replaceChildren()})},'Search')),songResults,song,audioPreview,songPreview,h('div',{className:'mut sm'},'Direct audio links can play automatically when your browser allows it. Spotify may require playback permission from its player.'),err,
  h('button',{className:'btn pri full',onclick:async()=>{try{await api('notes',{body:(emoji+' '+t.value).trim(),bg,song:song.value});d.close();done()}catch(e){err.textContent=e.error||'Could not share'}}},'Share note (24 hours)'),
  h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')
 ],'note-create');
 song.onchange=()=>{const v=song.value.trim(),sp=spotifyEmbedUrl(v);if(/^https?:\/\/.+\.(mp3|m4a|ogg|wav)(?:[?#].*)?$/i.test(v)){audioPreview.src=v;audioPreview.hidden=false}else{audioPreview.pause();audioPreview.removeAttribute('src');audioPreview.hidden=true}songPreview.replaceChildren(sp?h('iframe',{src:sp,title:'Spotify note player',allow:'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',loading:'lazy'}):null)};song.oninput=song.onchange;song.onchange();
 draw();
}
const _chat=chat;chat=async function(){await _chat();const dml=document.querySelector('.dml');if(!dml)return;const row=h('div',{className:'notes-strip'});dml.insertBefore(row,dml.children[1]||null);
 const load=async()=>{let l=[];try{l=await api('notes')}catch{}const mine=l.find(n=>n.username==me);
  const mineCard=h('div',{className:'note-card mine-note',onclick:()=>mine?noteView(mine,load,true):window.noteDlg(null,load)},
   h('div',{style:'font-size:11px;padding:4px 8px;border-radius:12px;color:#fff;background:'+(mine?mine.bg:'var(--sec)')+' !important;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},mine?noteText(mine.body):'Add note'),mine?noteBadge(mine.body):null,av(me,'md'),h('div',{className:'mut sm'},mine?'Your note':'Add note'));
  const otherCards=l.filter(n=>n.username!=me).map(n=>{if(n.avatar)avatarCache[n.username]=n.avatar;return h('div',{className:'note-card',onclick:()=>noteView(n,load,false)},
   h('div',{title:n.song?'♪ '+n.song:'',style:'font-size:11px;padding:4px 8px;border-radius:12px;color:#fff;background:'+n.bg+' !important;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},noteText(n.body)),noteBadge(n.body),av(n.username,'md'),h('div',{className:'mut sm'},n.username))});
  row.replaceChildren(mineCard,...otherCards)};
 load()};

/* reels: comments, share, delete own *//* reels: comments, share, delete own */
async function reelComments(r){const list=h('div',{style:'max-height:40vh;overflow:auto'}),inp=h('input',{className:'inp',placeholder:'Add a comment\u2026',maxLength:500}),err=h('div',{className:'err'});
 const load=async()=>{const l=await api(`reels/${r.id}/comments`);list.replaceChildren(...(l.length?l.map(c=>h('div',{className:'c'},av(c.username),h('b',{},c.username),h('span',{},c.body),c.mine?h('button',{onclick:async()=>{await api('reel-comments/'+c.id,null,'DELETE');load()}},'Delete'):null)):[h('div',{className:'mut sm'},'No comments yet.')]))};
 const send=async()=>{if(!inp.value.trim())return;try{await api(`reels/${r.id}/comments`,{body:inp.value});inp.value='';load()}catch(e){err.textContent=e.error||'Could not comment'}};inp.onkeydown=e=>{if(e.key=='Enter')send()};
 const d=modal([h('div',{className:'reel-comments-head'},h('div',{className:'mt'},'Comments'),h('button',{className:'ib',title:'Close',onclick:()=>d.close()},ic('close'))),list,h('div',{className:'reel-comment-compose'},av(me),inp,h('button',{className:'btn pri',onclick:send},'Post')),err]);list.className='reel-comments-list';load()}
const reelLink=r=>r.platform=='bellygram'?location.origin+r.ref:orig(r);

/* profile menu / about / admin */
const lst=async(k,n,txt,d)=>{try{const r=await api(`lists/${k}/${encodeURIComponent(n)}`,{});d.querySelector('.ok').textContent=txt[r.on?0:1];if(k=='blocked'&&r.on){d.close();pu='';go('home')}}catch(e){d.querySelector('.ok').textContent=e.error||'Failed'}};
function profileReportDlg(name){const title=h('input',{className:'inp',placeholder:'Report title',maxLength:120}),body=h('textarea',{className:'inp',placeholder:'Describe why this profile should be reviewed.',maxLength:1500}),msg=h('div',{className:'err'});let d;const send=h('button',{className:'btn pri full',onclick:async()=>{send.disabled=true;try{await api('report-profile/'+encodeURIComponent(name),{title:title.value,body:body.value});msg.className='ok';msg.textContent='Report submitted. Bellygram will review it.';setTimeout(()=>d.close(),1200)}catch(e){msg.textContent=e.error||'Could not submit report';send.disabled=false}}},'Submit report');d=modal([h('div',{className:'mt'},'Report @'+name),h('p',{className:'mut sm'},'Reports are reviewed by the moderation team. Submitting a report does not automatically prove a violation.'),title,body,msg,send,h('button',{className:'btn full',onclick:()=>d.close()},'Cancel')])}
function profileMenu(name,x,mineP){const ok=h('div',{className:'ok'}),b=(t,fn)=>h('button',{className:'btn full',onclick:fn},t),link=location.origin+'/?u='+encodeURIComponent(name);let d;const items=[];
 if(mineP)items.push(b('Settings',()=>{d.close();spanel=null;go('settings')}));
 if(!mineP)items.push(b('Report',()=>{d.close();profileReportDlg(name)}),b('Block',()=>lst('blocked',name,['Blocked.','Unblocked.'],d)),b('Restrict',()=>lst('restricted',name,['Restricted.','Restriction removed.'],d)),b('Close friend',()=>lst('close',name,['Added to close friends.','Removed from close friends.'],d)),b('Mute',()=>lst('muted',name,['Muted.','Unmuted.'],d)));
 items.push(b('Share profile',async()=>{const result=await shareLink(link,name+' on Bellygram');ok.textContent=result==='copied'?'Link copied.':result==='shared'?'Share sheet opened.':result==='cancelled'?'Sharing cancelled.':'Could not share this link.'}),b('QR code',()=>{d.close();const m=modal([h('div',{className:'mt'},name),h('img',{src:'/api/qr?t='+encodeURIComponent(link),alt:'QR code',style:'width:240px;max-width:100%;margin:0 auto;border-radius:12px;background:#fff'}),h('div',{className:'mut sm',style:'text-align:center'},'Scan to open this profile.'),h('button',{className:'btn full',onclick:()=>m.close()},'Close')])}),
  b('About this account',()=>{d.close();const m=modal([h('div',{className:'mt'},'About this account'),h('div',{},h('b',{},'Date joined: '),fmtDate(x.created)),h('div',{},h('b',{},'Username changes: '),String(x.username_changes)),h('div',{},h('b',{},'Country: '),countryName(x.country)),h('button',{className:'btn full',onclick:()=>m.close()},'Close')])}));
 if(x.viewerAdmin&&!mineP)items.push(b('Admin tools',()=>{d.close();adminTools(name)}));d=modal([h('div',{className:'mt'},name),...items,ok,h('button',{className:'btn full',onclick:()=>d.close()},'Close')])}
function adminTools(name){const msg=h('div',{className:'ok'}),un=h('input',{className:'inp',placeholder:'New username'}),list=h('div');
 api('admin/users/'+encodeURIComponent(name)).then(r=>{const all=[...r.posts.map(p=>({...p,k:'admin/posts/'})),...r.reels.map(p=>({...p,k:'reels/'})),...r.stories.map(p=>({...p,k:'stories/',body:'[story]'}))];list.append(h('div',{style:'font-weight:600'},`Posts, reels and stories (${all.length}), including private ones`),...all.map(p=>{const w=h('div',{style:'margin:8px 0'},p.media?h(isVid(p.media)?'video':'img',{src:p.media,controls:true,style:'width:100%;max-height:200px;object-fit:contain'}):null,h('div',{className:'sm'},p.body||''),h('button',{className:'btn',onclick:async()=>{await api(p.k+p.id,null,'DELETE');w.remove()}},'Delete'));return w}))}).catch(()=>{});
 const d=modal([h('div',{className:'mt'},'Admin: '+name),un,h('button',{className:'btn pri full',onclick:async()=>{try{const r=await api(`admin/users/${encodeURIComponent(name)}/username`,{username:un.value});msg.textContent='Username is now '+r.username}catch(e){msg.textContent=e.error||'Failed'}}},'Change username'),
  h('button',{className:'btn full',onclick:async()=>{try{await api(`admin/users/${encodeURIComponent(name)}/deactivate`,{});msg.textContent='Account deactivated. They can reactivate by logging in.'}catch(e){msg.textContent=e.error||'Failed'}}},'Deactivate account'),
 h('button',{className:'btn full',onclick:async()=>{try{const x=await api('extra/'+encodeURIComponent(name));const r=await api(`admin/users/${encodeURIComponent(name)}/verify`,{verified:!x.manualVerified});msg.textContent=r.verified?'Blue tick granted.':'Blue tick removed.'}catch(e){msg.textContent=e.error||'Could not update verification'}}},'Give / take blue tick'),
  h('button',{className:'btn full',onclick:()=>confirmDlg('Delete account?','This permanently removes '+name+' and everything they posted.','Delete',async()=>{await api('admin/users/'+encodeURIComponent(name),null,'DELETE');d.close();pu='';go('home');document.getElementById('bg-startup')?.remove()})},'Delete account'),msg,list,h('button',{className:'btn full',onclick:()=>d.close()},'Close')],'wide')}
const _profile=profile;profile=async function(){const render=++profileRenderRequest;await _profile();if(render!==profileRenderRequest||view!=='me')return;const name=pu||me,pf=document.querySelector('.pf');if(!pf)return;let x;try{x=await api('extra/'+encodeURIComponent(name))}catch{return}
 if(x.color){pf.style.setProperty('--profile-accent',x.color);pf.classList.add('has-profile-accent')}if(x.avatar){avatarCache[name]=x.avatar;const avEl=pf.querySelector('.pfh>.av');if(avEl)avEl.replaceChildren(h('img',{src:x.avatar,alt:name+' profile photo'}))}const pfn=pf.querySelector('.pfn'),nm=pfn&&pfn.querySelector('span');if(x.verified&&nm)nm.after(vtick());
 const info=pf.querySelector('.pfi');if(info){if(x.tags&&x.tags.length)info.append(h('div',{style:'margin-top:6px;color:var(--link)'},x.tags.map(t=>'#'+t).join('  ')));
  if(name!=me&&x.mutual&&x.mutual.length)info.append(h('div',{className:'mut sm',style:'margin-top:6px'},'Followed by '+x.mutual.join(', ')));if(x.close)info.append(h('div',{className:'sm',style:'margin-top:6px;color:#1db954'},'\u2605 Close friend'))}
 const more=pf.querySelector('.profile-more-action');if(more)more.onclick=()=>profileMenu(name,x,name==me);
 if(name==me){const g=h('div',{className:'sm',style:'padding:0 16px 10px;display:flex;gap:8px'},h('button',{className:'btn',onclick:()=>createDlg('reel')},'Upload reel'));info&&0;pf.querySelector('.tabs')?.before(g)}};
/* Edit profile: structured frosted-glass editor */
const _edit=PANEL.edit;PANEL.edit=()=>{
 const base=_edit(),nodes=[...base.children],heading=nodes[0],identity=nodes[1],bioLabel=nodes[2],bio=nodes[3],bioHint=nodes[4],bioMsg=nodes[5],bioSave=nodes[6];
 base.className='profile-editor';heading.className='profile-editor-title';identity.className='profile-identity';
 const msg=h('div',{className:'ok profile-save-msg'}),un=h('input',{className:'inp',value:me,maxLength:20,autocapitalize:'none',spellcheck:false}),cs=countrySelect(),tg=h('input',{className:'inp',placeholder:'gamer, music, travel',maxLength:100}),col=h('input',{type:'color',value:'#64748b',className:'profile-color-input'}),note=h('div',{className:'mut sm profile-hint'});
 api('extra/'+me).then(x=>{cs.value=x.country||'';tg.value=(x.tags||[]).join(', ');if(x.color)col.value=x.color;note.textContent=`Usernames are unique. You have changed yours ${x.username_changes} time${x.username_changes==1?'':'s'}.`}).catch(()=>{});
 const save=async(data,success)=>{try{await api('me/profile',data);msg.textContent=success}catch(e){msg.textContent=e.error||'Could not save changes'}};
 const section=(title,description,content)=>h('section',{className:'profile-edit-card'},h('div',{className:'profile-card-heading'},h('b',{},title),description?h('div',{className:'mut sm'},description):null),content);
 const field=(label,control,hint)=>h('label',{className:'profile-field'},h('span',{},label),control,hint?h('small',{className:'mut'},hint):null);
 const photo=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true}),photoMsg=h('div',{className:'mut sm profile-photo-status'}),photoBtn=h('button',{className:'btn profile-secondary profile-action-btn',onclick:()=>photo.click()},'Choose new photo');
 photo.onchange=()=>{const file=photo.files&&photo.files[0];if(!file)return;if(file.size>8*1024*1024){photoMsg.textContent='Choose an image smaller than 8 MB.';photo.value='';return}
  photoMsg.textContent='Preparing image…';const url=URL.createObjectURL(file),img=new Image();
  const cleanup=()=>URL.revokeObjectURL(url);
  img.onload=()=>{try{let zoom=1,offsetX=0,offsetY=0,shape='circle',drag=null;const size=280;
   const canvas=h('canvas',{className:'profile-crop-canvas',width:size,height:size}),ctx=canvas.getContext('2d');
   const draw=()=>{ctx.clearRect(0,0,size,size);ctx.save();ctx.beginPath();if(shape==='circle'){ctx.arc(size/2,size/2,size/2-2,0,Math.PI*2)}else if(shape==='star'){for(let i=0;i<10;i++){const r=i%2?62:137,ang=-Math.PI/2+i*Math.PI/5,x=size/2+Math.cos(ang)*r,y=size/2+Math.sin(ang)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}else ctx.rect(2,2,size-4,size-4);ctx.clip();const scale=Math.max(size/img.naturalWidth,size/img.naturalHeight)*zoom,w=img.naturalWidth*scale,hg=img.naturalHeight*scale;ctx.drawImage(img,(size-w)/2+offsetX,(size-hg)/2+offsetY,w,hg);ctx.restore();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;ctx.stroke()};
   const shapeButtons=['circle','square','star'].map(v=>h('button',{className:'profile-shape-btn'+(v===shape?' active':''),onclick:()=>{shape=v;shapeButtons.forEach((b,i)=>b.classList.toggle('active',['circle','square','star'][i]===shape));draw()}},v==='circle'?'Circle':v==='square'?'Square':'Star'));
   const zoomInput=h('input',{type:'range',min:'1',max:'3',step:'.01',value:'1',className:'profile-zoom'});
   zoomInput.oninput=()=>{zoom=Number(zoomInput.value);draw()};
   canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox:offsetX,oy:offsetY};canvas.setPointerCapture(e.pointerId)};
   canvas.onpointermove=e=>{if(!drag)return;offsetX=drag.ox+e.clientX-drag.x;offsetY=drag.oy+e.clientY-drag.y;draw()};
   canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
   const d=modal([h('div',{className:'profile-crop-head'},h('div',{},h('b',{},'Adjust profile photo'),h('div',{className:'mut sm'},'Drag to reposition, then choose a shape.')),h('button',{className:'profile-crop-close',onclick:()=>d.close()},'×')),canvas,h('div',{className:'profile-crop-shapes'},...shapeButtons),h('label',{className:'profile-zoom-label'},'Zoom',zoomInput),h('div',{className:'profile-crop-actions'},h('button',{className:'btn profile-cancel-btn',onclick:()=>d.close()},'Cancel'),h('button',{className:'btn profile-primary profile-confirm-btn',onclick:()=>{const out=document.createElement('canvas');out.width=512;out.height=512;const outctx=out.getContext('2d');outctx.save();if(shape==='circle'){outctx.beginPath();outctx.arc(256,256,256,0,Math.PI*2);outctx.clip()}else if(shape==='star'){outctx.beginPath();for(let i=0;i<10;i++){const r=i%2?112:246,ang=-Math.PI/2+i*Math.PI/5,x=256+Math.cos(ang)*r,y=256+Math.sin(ang)*r;i?outctx.lineTo(x,y):outctx.moveTo(x,y)}outctx.closePath();outctx.clip()}const scale=Math.max(512/img.naturalWidth,512/img.naturalHeight)*zoom,w=img.naturalWidth*scale,hg=img.naturalHeight*scale;outctx.drawImage(img,(512-w)/2+offsetX*512/size,(512-hg)/2+offsetY*512/size,w,hg);outctx.restore();out.toBlob(async blob=>{if(!blob){photoMsg.textContent='Could not crop this image.';return}const fd=new FormData();fd.set('avatar',new File([blob],'profile-photo.png',{type:'image/png'}));photoMsg.textContent='Uploading…';d.close();try{const result=await api('me/avatar',fd);avatarCache[me]=result.avatar;photoMsg.textContent='Profile photo updated.';go('settings')}catch(e){photoMsg.textContent=e.error||'Could not upload photo'}finally{cleanup();photo.value=''}},'image/png')}},'Use photo'))],'profile-crop-modal');
   d.addEventListener('close',()=>{cleanup();photo.value=''}, {once:true});draw();photoMsg.textContent='';
  }catch(e){cleanup();photoMsg.textContent='Could not open the crop editor. Please try another image.';console.error('Profile photo crop error',e)}};
  img.onerror=()=>{cleanup();photoMsg.textContent='This image could not be opened. Try a JPG or PNG image.';photo.value=''};img.src=url;
 };
 const removePhoto=h('button',{className:'btn profile-quiet',onclick:async()=>{try{await api('me/avatar',null,'DELETE');delete avatarCache[me];photoMsg.textContent='Profile photo removed.';go('settings')}catch(e){photoMsg.textContent=e.error||'Could not remove photo'}}},'Remove photo');
 const identityCard=section('Profile photo','Choose a clear image people will recognise.',h('div',{className:'profile-photo-row'},av(me,'lg'),h('div',{className:'profile-photo-actions'},photoBtn,removePhoto,photo,photoMsg)));
 const bioCard=section('About you','A short introduction shown on your profile.',h('div',{className:'profile-bio-content'},bioLabel,bio,bioHint,bioMsg,bioSave));
 bioLabel.className='profile-field-label';bio.classList.add('profile-bio-input');bioSave.classList.add('profile-save');
 const usernameSave=h('button',{className:'btn profile-primary',onclick:async()=>{try{const r=await api('me/username',{username:un.value}),old=me;me=localStorage.me=r.username;store.accounts=store.accounts.map(a=>a.u==old?{...a,u:r.username}:a);msg.textContent='Username updated.';go('settings')}catch(e){msg.textContent=e.error||'Could not change username'}}},'Save username');
 const detailsCard=section('Profile details','Manage the information displayed to other people.',h('div',{className:'profile-fields'},field('Username',un,'Your username must be unique.'),usernameSave,note,field('Country',cs),h('button',{className:'btn profile-secondary',onclick:()=>save({country:cs.value},'Country saved.')},'Save country'),field('Interests and tags',tg,'Up to 5 tags, separated by commas.'),h('button',{className:'btn profile-secondary',onclick:()=>save({tags:tg.value},'Tags saved.')},'Save tags')));
 const appearanceCard=section('Profile appearance','Choose a subtle profile accent.',h('div',{className:'profile-color-row'},col,h('button',{className:'btn profile-secondary',onclick:()=>save({color:col.value},'Profile accent saved.')},'Save accent')));
 base.replaceChildren(heading,identityCard,bioCard,detailsCard,appearanceCard,msg);
 return base
};
PANEL.account=()=>h('div',{},h('h3',{},'Deactivating or deleting your profile'),h('div',{className:'sbox'},
 srow('Deactivate profile','Temporary. Your profile is hidden until you log in again.',h('button',{className:'btn',onclick:()=>confirmDlg('Deactivate profile?','You will be logged out. Log in again any time to reactivate.','Deactivate',async()=>{await api('me/deactivate',{});logout()})},'Deactivate')),
 srow('Delete profile','Permanent. Your posts, reels, stories, comments, likes and followers are removed.',h('button',{className:'btn',onclick:()=>confirmDlg('Delete profile?','This cannot be undone.','Delete forever',async()=>{await api('me/delete',{});logout()})},'Delete'))));
GROUPS[0][1].push(['account','Deactivate or delete']);

const _boot=boot;boot=async function(){await _boot();const u=new URLSearchParams(location.search).get('u');if(u&&tok){pu=u;history.replaceState(null,'','/');go('me')}};
boot();


/* Small optional-feeling haptic taps and shimmer placeholders while images load. */
(()=>{
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const haptic=e=>{
  if(reduced()||localStorage.bellyHaptics==='off'||!navigator.vibrate)return;
  const target=e.target?.closest?.('#app button:not(:disabled),#app a,#app [role="button"],#app .ni,#app .sl');
  if(!target||target.hasAttribute('data-no-haptic'))return;
  try{navigator.vibrate(9)}catch(_){}
 };
 document.addEventListener('pointerup',haptic,{passive:true});
 const prep=root=>{
  const imgs=[];
  if(root?.tagName==='IMG')imgs.push(root);
  root?.querySelectorAll?.('img').forEach(x=>imgs.push(x));
  imgs.forEach(img=>{
   if(img.dataset.bellySkeleton==='1')return;
   img.dataset.bellySkeleton='1';
   const ready=()=>{img.classList.remove('belly-media-loading');img.classList.add('belly-media-ready')};
   if(img.complete){ready();return}
   if(img.getAttribute('src'))img.classList.add('belly-media-loading');
   img.addEventListener('load',ready,{once:true});
   img.addEventListener('error',ready,{once:true});
  });
 };
 prep(document);
 new MutationObserver(records=>{
  for(const rec of records){
   if(rec.type==='childList')rec.addedNodes.forEach(n=>{if(n.nodeType===1)prep(n)});
   else if(rec.type==='attributes'&&rec.target.tagName==='IMG'){
    const img=rec.target;img.classList.remove('belly-media-ready');
    if(img.getAttribute('src')&&!img.complete)img.classList.add('belly-media-loading');
    else img.classList.remove('belly-media-loading');
   }
  }
 }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
})();
