/* ===================== WEBSITE CLOAKS =====================
   What a cloak is, precisely: the title and the icon your browser shows for a
   tab. With Cloak on, every tab the launcher opens for an app — the loading
   screen, the about:blank wrapper and a page written straight into a tab —
   carries the website you pick here, and so does this tab while an app is
   running inside it. K (in Cloak mode) opens that website itself, full-screen,
   inside the launcher.

   What it is not: it does not hide your history, your network traffic, the
   address bar, or anything any monitoring software records. It changes a
   title and an icon. Nothing here imitates a sign-in page or collects
   anything; K shows the real website, loaded from its real address.

   ICONS. Each preset has a drawn fallback (its initial on its own colour),
   which is what is shown first and what stays if nothing loads. The real
   favicon is tried in the background — the site's own where one is known,
   then Google's favicon service — and only used once it has actually loaded,
   so a blocked or failed request can never leave a broken image or a blank
   tab icon. What worked is remembered in this browser.

   EMBEDDING. Many sites tell browsers not to let them appear inside another
   page, and a page cannot detect that (see the note above vBlocked). So each
   preset carries what is known: f:1 embeds, f:-1 refuses (Google and
   Microsoft apps, the big school portals), f:0 unknown. A refuser goes
   straight to an honest panel with "Open in a new tab"; an unknown one is
   tried, and offers the same way out a few seconds in.                   */
const S2=d=>'https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(d);
const GS='https://ssl.gstatic.com/';
const CLOAKS=[
  /* school platforms */
  {id:'classroom',n:'Google Classroom',t:'Google Classroom',d:'classroom.google.com',u:'https://classroom.google.com/',c:'#1e8e3e',m:'C',g:'School',f:-1,ic:[GS+'classroom/favicon.png']},
  {id:'canvas',n:'Canvas',t:'Dashboard',d:'instructure.com',u:'https://canvas.instructure.com/',c:'#e13f2b',m:'C',g:'School',f:-1},
  {id:'schoology',n:'Schoology',t:'Home | Schoology',d:'schoology.com',u:'https://app.schoology.com/',c:'#1e70b8',m:'S',g:'School',f:-1},
  {id:'clever',n:'Clever',t:'Clever | Portal',d:'clever.com',u:'https://clever.com/',c:'#4274f6',m:'C',g:'School',f:-1},
  {id:'classlink',n:'ClassLink',t:'ClassLink LaunchPad',d:'classlink.com',u:'https://launchpad.classlink.com/',c:'#1d9bd6',m:'CL',g:'School',f:-1},
  {id:'powerschool',n:'PowerSchool',t:'PowerSchool',d:'powerschool.com',u:'https://www.powerschool.com/',c:'#00427c',m:'P',g:'School',f:-1},
  {id:'infinitecampus',n:'Infinite Campus',t:'Infinite Campus',d:'infinitecampus.com',u:'https://www.infinitecampus.com/',c:'#0d5b9e',m:'IC',g:'School',f:-1},
  {id:'seesaw',n:'Seesaw',t:'Seesaw',d:'seesaw.me',u:'https://app.seesaw.me/',c:'#7f3fbf',m:'S',g:'School',f:0},
  {id:'edpuzzle',n:'Edpuzzle',t:'Edpuzzle',d:'edpuzzle.com',u:'https://edpuzzle.com/',c:'#1c74d9',m:'E',g:'School',f:0},
  {id:'nearpod',n:'Nearpod',t:'Nearpod',d:'nearpod.com',u:'https://nearpod.com/',c:'#2c7ef4',m:'N',g:'School',f:0},
  {id:'peardeck',n:'Pear Deck',t:'Pear Deck',d:'peardeck.com',u:'https://www.peardeck.com/',c:'#22a565',m:'PD',g:'School',f:0},
  {id:'kahoot',n:'Kahoot!',t:'Kahoot!',d:'kahoot.it',u:'https://kahoot.it/',c:'#46178f',m:'K!',g:'School',f:0},
  {id:'quizizz',n:'Quizizz',t:'Quizizz',d:'quizizz.com',u:'https://quizizz.com/',c:'#8854c0',m:'Q',g:'School',f:0},
  {id:'formative',n:'Formative',t:'Formative',d:'goformative.com',u:'https://app.formative.com/',c:'#ef5a2a',m:'F',g:'School',f:0},
  {id:'padlet',n:'Padlet',t:'Padlet',d:'padlet.com',u:'https://padlet.com/',c:'#ea4335',m:'P',g:'School',f:0},
  {id:'turnitin',n:'Turnitin',t:'Turnitin',d:'turnitin.com',u:'https://www.turnitin.com/',c:'#d22630',m:'T',g:'School',f:-1},
  /* math and practice */
  {id:'deltamath',n:'DeltaMath',t:'DeltaMath',d:'deltamath.com',u:'https://www.deltamath.com/',c:'#2563eb',m:'Δ',g:'Math & practice',f:0},
  {id:'desmos',n:'Desmos',t:'Desmos | Graphing Calculator',d:'desmos.com',u:'https://www.desmos.com/calculator',c:'#2f7d32',m:'D',g:'Math & practice',f:1},
  {id:'ixl',n:'IXL',t:'IXL | Learning',d:'ixl.com',u:'https://www.ixl.com/',c:'#1a9b48',m:'IXL',g:'Math & practice',f:0},
  {id:'khan',n:'Khan Academy',t:'Khan Academy',d:'khanacademy.org',u:'https://www.khanacademy.org/',c:'#14bf96',m:'K',g:'Math & practice',f:0},
  {id:'quizlet',n:'Quizlet',t:'Quizlet',d:'quizlet.com',u:'https://quizlet.com/',c:'#4255ff',m:'Q',g:'Math & practice',f:0},
  {id:'zearn',n:'Zearn',t:'Zearn',d:'zearn.org',u:'https://www.zearn.org/',c:'#e85d2a',m:'Z',g:'Math & practice',f:0},
  {id:'iready',n:'i-Ready',t:'i-Ready',d:'i-ready.com',u:'https://login.i-ready.com/',c:'#e4572e',m:'i',g:'Math & practice',f:0},
  {id:'mathway',n:'Mathway',t:'Mathway | Algebra Problem Solver',d:'mathway.com',u:'https://www.mathway.com/',c:'#ee3d48',m:'M',g:'Math & practice',f:0},
  {id:'wolfram',n:'Wolfram|Alpha',t:'Wolfram|Alpha',d:'wolframalpha.com',u:'https://www.wolframalpha.com/',c:'#dd1100',m:'W',g:'Math & practice',f:0},
  {id:'geogebra',n:'GeoGebra',t:'GeoGebra',d:'geogebra.org',u:'https://www.geogebra.org/calculator',c:'#666699',m:'G',g:'Math & practice',f:0},
  /* reading and reference */
  {id:'wikipedia',n:'Wikipedia',t:'Wikipedia, the free encyclopedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Main_Page',c:'#55575a',m:'W',g:'Reading & reference',f:1},
  {id:'britannica',n:'Britannica',t:'Encyclopedia Britannica',d:'britannica.com',u:'https://www.britannica.com/',c:'#0c5ba5',m:'B',g:'Reading & reference',f:0},
  {id:'merriam',n:'Merriam-Webster',t:'Dictionary by Merriam-Webster',d:'merriam-webster.com',u:'https://www.merriam-webster.com/',c:'#305f7a',m:'MW',g:'Reading & reference',f:0},
  {id:'newsela',n:'Newsela',t:'Newsela',d:'newsela.com',u:'https://newsela.com/',c:'#2563eb',m:'N',g:'Reading & reference',f:0},
  {id:'commonlit',n:'CommonLit',t:'CommonLit',d:'commonlit.org',u:'https://www.commonlit.org/',c:'#2b6cb0',m:'CL',g:'Reading & reference',f:0},
  {id:'readworks',n:'ReadWorks',t:'ReadWorks',d:'readworks.org',u:'https://www.readworks.org/',c:'#f26522',m:'R',g:'Reading & reference',f:0},
  {id:'brainpop',n:'BrainPOP',t:'BrainPOP',d:'brainpop.com',u:'https://www.brainpop.com/',c:'#f7941d',m:'BP',g:'Reading & reference',f:0},
  {id:'duolingo',n:'Duolingo',t:'Duolingo',d:'duolingo.com',u:'https://www.duolingo.com/',c:'#58cc02',m:'D',g:'Reading & reference',f:0},
  /* coding and typing */
  {id:'codeorg',n:'Code.org',t:'Code.org',d:'code.org',u:'https://code.org/',c:'#00adbc',m:'</>',g:'Coding & typing',f:0},
  {id:'scratch',n:'Scratch',t:'Scratch - Imagine, Program, Share',d:'scratch.mit.edu',u:'https://scratch.mit.edu/',c:'#f9a51b',m:'S',g:'Coding & typing',f:0},
  {id:'typing',n:'Typing.com',t:'Typing.com',d:'typing.com',u:'https://www.typing.com/',c:'#13a89e',m:'T',g:'Coding & typing',f:0},
  {id:'typingclub',n:'TypingClub',t:'TypingClub',d:'typingclub.com',u:'https://www.typingclub.com/',c:'#29a8e0',m:'TC',g:'Coding & typing',f:0},
  /* Google */
  {id:'docs',n:'Google Docs',t:'Google Docs',d:'docs.google.com',u:'https://docs.google.com/document/',c:'#4285f4',m:'D',g:'Google',f:-1,ic:[GS+'docs/documents/images/kix-favicon7.ico']},
  {id:'drive',n:'Google Drive',t:'My Drive - Google Drive',d:'drive.google.com',u:'https://drive.google.com/',c:'#1fa463',m:'D',g:'Google',f:-1,ic:[GS+'images/branding/product/1x/drive_2020q4_32dp.png']},
  {id:'slides',n:'Google Slides',t:'Google Slides',d:'docs.google.com',u:'https://docs.google.com/presentation/',c:'#f4b400',m:'S',g:'Google',f:-1,ic:[GS+'docs/presentations/images/favicon5.ico']},
  {id:'sheets',n:'Google Sheets',t:'Google Sheets',d:'docs.google.com',u:'https://docs.google.com/spreadsheets/',c:'#0f9d58',m:'S',g:'Google',f:-1,ic:[GS+'docs/spreadsheets/favicon3.ico']},
  {id:'forms',n:'Google Forms',t:'Google Forms',d:'docs.google.com',u:'https://docs.google.com/forms/',c:'#7248b9',m:'F',g:'Google',f:-1,ic:[GS+'docs/forms/device_home/android_192.png']},
  {id:'gmail',n:'Gmail',t:'Inbox - Gmail',d:'mail.google.com',u:'https://mail.google.com/',c:'#ea4335',m:'M',g:'Google',f:-1,ic:[GS+'ui/v1/icons/mail/rfr/gmail.ico']},
  {id:'calendar',n:'Google Calendar',t:'Google Calendar',d:'calendar.google.com',u:'https://calendar.google.com/',c:'#4285f4',m:'31',g:'Google',f:-1},
  {id:'google',n:'Google',t:'Google',d:'google.com',u:'https://www.google.com/',c:'#4285f4',m:'G',g:'Google',f:-1},
  /* Microsoft */
  {id:'m365',n:'Microsoft 365',t:'Home | Microsoft 365',d:'office.com',u:'https://www.office.com/',c:'#d83b01',m:'M',g:'Microsoft',f:-1},
  {id:'outlook',n:'Outlook',t:'Mail - Outlook',d:'outlook.office.com',u:'https://outlook.office.com/mail/',c:'#0078d4',m:'O',g:'Microsoft',f:-1},
  {id:'word',n:'Word',t:'Microsoft Word',d:'word.office.com',u:'https://www.office.com/launch/word',c:'#185abd',m:'W',g:'Microsoft',f:-1},
  {id:'powerpoint',n:'PowerPoint',t:'Microsoft PowerPoint',d:'powerpoint.office.com',u:'https://www.office.com/launch/powerpoint',c:'#c43e1c',m:'P',g:'Microsoft',f:-1},
  {id:'teams',n:'Microsoft Teams',t:'Microsoft Teams',d:'teams.microsoft.com',u:'https://teams.microsoft.com/',c:'#4b53bc',m:'T',g:'Microsoft',f:-1},
  {id:'onedrive',n:'OneDrive',t:'My files - OneDrive',d:'onedrive.live.com',u:'https://onedrive.live.com/',c:'#0364b8',m:'O',g:'Microsoft',f:-1},
  {id:'canva',n:'Canva',t:'Home - Canva',d:'canva.com',u:'https://www.canva.com/',c:'#00c4cc',m:'C',g:'Microsoft',f:-1}
];
/* Canva sits with the big productivity suites for grouping; it is not Microsoft's */
CLOAKS[CLOAKS.length-1].g='Productivity';
const CLOAK_BY={};CLOAKS.forEach(c=>{CLOAK_BY[c.id]=c});
const CLOAK_GROUPS=['School','Math & practice','Reading & reference','Coding & typing','Google','Microsoft','Productivity'];
const cloakOn=()=>store.get('cloakMode','cloak')!=='normal';
function cloakSite(){const id=store.get('cloakSite','deltamath');return CLOAK_BY[id]||CLOAK_BY.deltamath}
/* the drawn fallback: the site's initial on its own colour */
const ckMonoCache={};
function cloakMono(c){
  if(ckMonoCache[c.id])return ckMonoCache[c.id];
  const m=String(c.m||c.n.slice(0,1)),len=Array.from(m).length;
  const fs=len>=3?22:len===2?28:38;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+c.c+'"/>'
   +'<text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-size="'+fs+'" font-weight="700" fill="#fff">'+esc(m)+'</text></svg>';
  return ckMonoCache[c.id]='data:image/svg+xml,'+encodeURIComponent(svg);
}
/* what has actually loaded, remembered between visits ("" = nothing did) */
const ckIcons=(()=>{const v=store.get('ckIcons',{});return(v&&typeof v==='object')?v:{}})();
const ckPend={};
function cloakIconSrc(c){const u=ckIcons[c.id];return u?u:cloakMono(c)}
function cloakIconResolve(c){
  if(ckIcons[c.id]!==undefined)return Promise.resolve(cloakIconSrc(c));
  if(ckPend[c.id])return ckPend[c.id];
  const list=(c.ic||[]).concat([S2(c.d)]);
  return ckPend[c.id]=new Promise(res=>{
    let i=0;
    const next=()=>{
      if(i>=list.length){ckIcons[c.id]='';store.set('ckIcons',ckIcons);res(cloakMono(c));return}
      const u=list[i++],im=new Image();let done=false;
      const to=setTimeout(()=>{if(!done){done=true;next()}},5000);
      im.onload=()=>{if(done)return;done=true;clearTimeout(to);
        if((im.naturalWidth||0)<8){next();return}
        ckIcons[c.id]=u;store.set('ckIcons',ckIcons);res(u)};
      im.onerror=()=>{if(done)return;done=true;clearTimeout(to);next()};
      im.referrerPolicy='no-referrer';im.src=u;
    };
    next();
  }).then(u=>{delete ckPend[c.id];if(c===cloakSite())identitySync();return u});
}
/* ---- the document's own identity ----
   This tab shows the launcher's identity (your tab name and icon) while you
   are using the launcher. It shows the cloak while the cloak screen is up,
   and — in Cloak mode — while an app is running inside this tab. Coming
   back to the launcher puts the launcher's identity back. */
function setDocIdentity(title,icon){
  try{if(document.title!==title)document.title=title}catch(_){}
  try{
    const cur=document.querySelector('link[rel~="icon"][data-id]');
    if(cur&&cur.getAttribute('href')===icon)return;
    document.querySelectorAll('link[rel~="icon"]').forEach(x=>x.remove());
    const l=document.createElement('link');l.rel='icon';l.href=icon;l.setAttribute('data-id','1');
    document.head.appendChild(l);
  }catch(_){}
}
function identitySync(){
  try{
    const appUp=(V.classList.contains('show')&&!V.classList.contains('closing'))||ROOT.classList.contains('app-open');
    if(CK.on||(cloakOn()&&appUp)){const s=CK.on&&CK.site?CK.site:cloakSite();setDocIdentity(s.t,cloakIconSrc(s));return}
  }catch(_){}
  setDocIdentity(tabTitle(),tabIcon());
}

/* ---- the cloak screen (K) ---- */
const CK={el:null,on:false,why:'',site:null,ret:null,t:0,hintT:0,tok:0};
function ckBuild(){
  if(CK.el)return CK.el;
  const el=document.createElement('div');
  el.id='cloakv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Website');el.hidden=true;
  el.innerHTML='<div class="ckbar">'
     +'<button class="ckb ckx" id="ckBack" type="button" aria-label="Back to the launcher" title="Back to the launcher (Esc)">'+svgi('x')+'</button>'
     +'<span class="ck-id"><img class="ck-ic" id="ckIc" alt="" width="18" height="18"><b id="ckName"></b><small id="ckHost"></small></span>'
     +'<span class="ck-sp"></span>'
     +'<button class="ckb" id="ckReload" type="button" aria-label="Reload" title="Reload">'+svgi('refresh')+'</button>'
     +'<button class="ckb" id="ckTab" type="button" aria-label="Open in a new tab" title="Open in a new tab">'+svgi('ext')+'</button>'
   +'</div>'
   +'<div class="ck-stage">'
     +'<div class="ck-load" id="ckLoad"><img class="ck-big" id="ckBig" alt="" width="56" height="56"><span class="spinr" id="ckSpin"></span>'
       +'<b id="ckMsg"></b><small id="ckSub"></small><div class="vl-act" id="ckAct"></div></div>'
     +'<iframe id="ckFrame" title="Website" allow="fullscreen; clipboard-read; clipboard-write; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
     +'<div class="vhint ck-hint" id="ckHint" hidden><span>Nothing showing?</span><button class="btn pri sm" id="ckHintTab" type="button">Open in new tab</button>'
       +'<button class="vhint-x" id="ckHintX" type="button" aria-label="Dismiss">'+svgi('x')+'</button></div>'
   +'</div>';
  document.body.appendChild(el);
  $('#ckBack',el).onclick=()=>cloakClose();
  $('#ckReload',el).onclick=()=>{if(CK.site)ckLoad(CK.site,true)};
  $('#ckTab',el).onclick=()=>{if(CK.site&&!openPlain(CK.site.u))popupBlocked(null)};
  $('#ckHintTab',el).onclick=()=>{if(CK.site&&!openPlain(CK.site.u))popupBlocked(null);ckHint(false)};
  $('#ckHintX',el).onclick=()=>ckHint(false);
  /* clicks inside the screen are the site's business, not the launcher's */
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  return CK.el=el;
}
function ckHint(on){
  const h=$('#ckHint');if(!h)return;
  clearTimeout(CK.hintT);
  if(on){h.hidden=false;h.classList.remove('out');CK.hintT=setTimeout(()=>ckHint(false),14000)}
  else if(!h.hidden){h.classList.add('out');CK.hintT=setTimeout(()=>{h.hidden=true;h.classList.remove('out')},260)}
}
function ckLoad(s,force){
  const el=ckBuild(),f=$('#ckFrame',el),tok=++CK.tok;
  ckHint(false);
  $('#ckName',el).textContent=s.n;
  $('#ckHost',el).textContent=s.d;
  const ic=cloakIconSrc(s);$('#ckIc',el).src=ic;$('#ckBig',el).src=ic;
  cloakIconResolve(s).then(u=>{if(CK.site===s){const a=$('#ckIc'),b=$('#ckBig');if(a)a.src=u;if(b)b.src=u}});
  const load=$('#ckLoad',el),act=$('#ckAct',el),spin=$('#ckSpin',el);
  el.classList.remove('loaded');
  act.innerHTML='';spin.style.display='';
  if(s.f<0){
    /* known to refuse: say so, and offer the thing that works */
    f.removeAttribute('src');f.dataset.u='';
    spin.style.display='none';
    setT('ckMsg',s.n+' can’t be shown inside the launcher');
    setT('ckSub','This website tells browsers it may not appear inside another page. That is the site’s own rule and nothing here overrides it — it opens normally in its own tab.');
    act.innerHTML='<button class="btn pri sm" id="ckOpen" type="button">'+svgi('ext')+'Open '+esc(s.n)+'</button><button class="btn ghost sm" id="ckBack2" type="button">Back</button>';
    $('#ckOpen').onclick=()=>{if(!openPlain(s.u))popupBlocked(null)};
    $('#ckBack2').onclick=()=>cloakClose();
    return;
  }
  setT('ckMsg','Opening '+s.n+'…');setT('ckSub','');
  if(!force&&f.dataset.u===s.u&&f.getAttribute('src')){el.classList.add('loaded');return}
  f.dataset.u=s.u;
  const done=()=>{if(tok!==CK.tok)return;el.classList.add('loaded');
    if(s.f===0){clearTimeout(CK.t);CK.t=setTimeout(()=>{if(tok===CK.tok&&CK.on)ckHint(true)},4200)}};
  f.onload=()=>{if(f.getAttribute('src'))setTimeout(done,60)};
  clearTimeout(CK.t);
  f.src=s.u;
  /* nothing at all came back: a real, observable failure */
  CK.t=setTimeout(()=>{if(tok===CK.tok&&!el.classList.contains('loaded')){el.classList.add('loaded');ckHint(true)}},9000);
}
function cloakOpen(why,site){
  const el=ckBuild();
  if(CK.on){try{$('#ckBack',el).focus({preventScroll:true})}catch(_){}return}
  const s=site||cloakSite();
  CK.on=true;CK.why=why||'key';CK.site=s;
  CK.ret={at:at,y:scY(),focus:document.activeElement};
  ddClose(true);searchClose();closePop();try{tcClose()}catch(_){}
  if(ROOT.classList.contains('drawer'))closeDrawer();
  clearTimeout(CK.out);
  el.hidden=false;el.classList.remove('out');
  if(why==='away'||effects()==='off')el.classList.add('in','now');
  else{el.classList.remove('now');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(CK.on)el.classList.add('in')}))}
  lockScroll();coverSync();identitySync();
  ckLoad(s);
  setTimeout(()=>{try{$('#ckBack',el).focus({preventScroll:true})}catch(_){}},40);
}
function cloakClose(){
  if(!CK.on)return;
  const el=CK.el,ret=CK.ret;
  CK.on=false;CK.why='';CK.tok++;
  clearTimeout(CK.t);ckHint(false);
  el.classList.remove('in','now');el.classList.add('out');
  lockScroll();coverSync();identitySync();
  /* back to exactly the section and the row you were on */
  if(ret){
    if(ret.at&&at!==ret.at)go(ret.at);
    if(Math.abs(scY()-ret.y)>1)scTo(ret.y);
    try{if(ret.focus&&ret.focus.isConnected&&ret.focus.focus)ret.focus.focus({preventScroll:true})}catch(_){}
  }
  CK.ret=null;
  const fin=()=>{if(CK.on)return;el.hidden=true;el.classList.remove('out')};
  clearTimeout(CK.out);
  if(effects()==='off')fin();else CK.out=setTimeout(fin,260);
}

