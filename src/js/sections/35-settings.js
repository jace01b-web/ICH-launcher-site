/* ===================== LOOK SETTINGS ===================== */
const LOOKS={ui:'glass',rad:'normal',blur:'high',den:'comfy',font:'default',bg:'normal',layout:'cards'};
/* ===================== INTERFACE SIZE =====================
   A Chromebook has far fewer pixels than a monitor, so the same page looks zoomed in on it. Auto shrinks
   everything to the proportions it has on a big screen, by the size of the window. Phones stay as they are. */
const UISIZES=[['auto','Auto'],['small','Small'],['normal','Normal'],['large','Large']];
let UIZ=1;
const uiScale=()=>UIZ;
function uiFit(){
  const p=store.get('uiSize','auto'),w=innerWidth,h=innerHeight;
  let z=1;
  if(p==='small')z=.8;else if(p==='large')z=1.12;
  else if(p==='auto'&&w>=1000)z=Math.min(1,Math.max(.78,Math.min(w/1600,h/830)));
  z=Math.round(z*100)/100;
  if(z===UIZ&&ROOT.style.getPropertyValue('--ui'))return;
  UIZ=z;ROOT.style.setProperty('--ui',z);
  try{segs.forEach(s=>s.place());ind.done=ind.mdone=false;ind();setInd.done=false;setInd();ddPlace()}catch(_){}
}
addEventListener('resize',uiFit,{passive:true});
function applyLook(){
  uiFit();
  Object.keys(LOOKS).forEach(k=>{ROOT.dataset[k]=store.get('look.'+k,LOOKS[k])});
  ROOT.dataset.blur='off';            /* nothing in the launcher is blurred: it is the slowest thing a browser can draw */
  ROOT.classList.toggle('no-signs',store.get('signs',true)===false);
}
const lookGet=k=>store.get('look.'+k,LOOKS[k]);
const lookSet=(k,v)=>{store.set('look.'+k,v);applyLook()};

/* ===================== SETTINGS ===================== */
const SETCATS=[
  ['appearance','palette','Appearance'],
  ['themes','spark','Themes'],
  ['effects','zap','Effects'],
  ['behavior','rocket','Launcher Behavior'],
  ['privacy','shield','Privacy & Quick Pause'],
  ['clock','clock','Clock & Time'],
  ['personal','user','Personalization'],
  ['advanced','wrench','Advanced'],
  ['about','info','About']
];
let setCat=store.get('setCat','appearance');
const row=(title,desc,ctl,extra)=>'<div class="setrow'+(extra||'')+'"><span class="lbl"><b>'+title+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</span><span class="ctl">'+ctl+'</span></div>';
const tgl=(id,title,desc,on)=>row(title,desc,'<button class="tg'+(on?' on':'')+'" id="'+id+'" type="button" role="switch" aria-checked="'+!!on+'" aria-label="'+title+'"><i></i></button>');
const segRow=(title,desc,id,opts,label)=>row(title,desc,'<div class="segc" id="'+id+'" role="group" aria-label="'+(label||title)+'">'+opts.map(([k,l])=>'<button type="button" data-k="'+k+'">'+l+'</button>').join('')+'</div>');
const grp=(title,desc,body)=>'<div class="grpset"><h4>'+title+'</h4>'+(desc?'<p>'+desc+'</p>':'')+body+'</div>';
const note=(body)=>'<div class="note">'+svgi('info')+'<span>'+body+'</span></div>';

function renderSet(){
  $('#s-set').innerHTML='<div class="wrap"><div class="ph"><h2>Settings</h2><p>Everything here is saved in this browser and takes effect right away.</p></div>'
   +'<div class="setwrap"><nav class="setnav" id="setNav" aria-label="Settings categories"><i class="sni" id="sni" aria-hidden="true"></i>'
   +SETCATS.map(([k,ic,l])=>'<button type="button" data-c="'+k+'">'+svgi(ic)+'<b>'+l+'</b></button>').join('')
   +'</nav><div id="setPanes">'
   +SETCATS.map(([k])=>'<section class="setpane" id="sp-'+k+'"></section>').join('')
   +'</div></div></div>';
  $('#setNav').onclick=e=>{const b=e.target.closest('button[data-c]');if(b&&b.dataset.c!==setCatShown)showCat(b.dataset.c)};
  setInd.done=false;setCatShown='';
  showCat(SETCATS.some(c=>c[0]===setCat)?setCat:'appearance',{keep:true});
}
/* ---------- switching settings categories: see tabSwap() in ui/17-motion.js ---------- */
let setCatShown='';
function showCat(c,opts){
  opts=opts||{};
  if(!PANES[c])c='appearance';
  const i0=SETCATS.findIndex(x=>x[0]===setCatShown),i1=SETCATS.findIndex(x=>x[0]===c);
  setCat=c;store.set('setCat',c);setCatShown=c;
  $$('#setNav button').forEach(b=>{const on=b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'true':'false')});
  const pane=$('#sp-'+c);if(!pane)return;
  const panes=$('#setPanes');
  setInd();
  slideEnd('set');
  const old=$$('.setpane.on').find(p=>p!==pane);
  /* the page you were on moves up or down out of the way, the way the list goes, and is only emptied once it is gone */
  if(old&&at==='set'&&!opts.keep){
    ddClose(true);
    const nav=$('#setNav'),z=uiScale(),t=parseFloat(getComputedStyle(nav).top)||0,phone=innerWidth<=900,oldH=old.offsetHeight;
    tabSwap({box:panes,group:'set',old,neu:pane,from:SETCATS[i0]&&SETCATS[i0][0],to:c,line:(t+(phone?nav.offsetHeight+12:0))*z,axis:'y',dir:i1<i0?-1:1,oldH,
      swap:()=>{old.classList.remove('on');old.classList.add('out');paneFill(c,pane)},
      done:()=>{old.classList.remove('out');old.innerHTML='';segs.forEach(s=>s.place())}});
    return;
  }
  ddClose(true);
  $$('.setpane').forEach(p=>{if(p!==pane){p.classList.remove('on','out');p.innerHTML=''}});
  paneFill(c,pane);
}
function paneFill(c,pane){
  pane.innerHTML='<div class="pane-h"><h3>'+SETCATS.find(x=>x[0]===c)[2]+'</h3></div>'+(PANES[c]||(()=>''))();
  pane.classList.add('on');
  (WIRE[c]||function(){})();
  segs.forEach(s=>s.place());
}
/* the settings list's own sliding highlight, positioned like the sidebar's */
function setInd(){
  const nav=$('#setNav'),i=$('#sni');if(!nav||!i)return;
  const b=$('button.on',nav);
  if(!b||!b.offsetWidth){i.style.opacity='0';return}
  if(!setInd.done)i.style.transition='none';
  i.style.width=b.offsetWidth+'px';i.style.height=b.offsetHeight+'px';
  i.style.transform='translate3d('+b.offsetLeft+'px,'+b.offsetTop+'px,0)';
  i.style.opacity='1';
  if(!setInd.done){void i.offsetWidth;i.style.transition='';setInd.done=true}
  /* on a phone the list scrolls sideways: keep the chosen one in view without
     moving the page (scrollIntoView would also scroll the window) */
  if(nav.scrollWidth>nav.clientWidth+2){
    const l=b.offsetLeft,rr=l+b.offsetWidth;
    if(l<nav.scrollLeft+8)nav.scrollTo({left:Math.max(0,l-8),behavior:effects()==='off'?'instant':'smooth'});
    else if(rr>nav.scrollLeft+nav.clientWidth-8)nav.scrollTo({left:rr-nav.clientWidth+8,behavior:effects()==='off'?'instant':'smooth'});
  }
}
/* --- toggle helper: one place, so no listener is ever bound twice --- */
function bindToggle(id,key,after){
  const b=$('#'+id);if(!b)return;
  b.onclick=()=>{
    const on=!b.classList.contains('on');
    b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
    store.set(key,on);if(after)after(on);
  };
}
const PANES={},WIRE={};

/* ---- 1. Appearance ---- */
PANES.appearance=()=>
  grp('Look','Every choice is saved in this browser.',
    row('Accent','The colour of buttons, highlights, the active tab and the ambient light. Match theme follows your theme, including holidays.',
      '<span id="setAccentHost"></span>')
   +segRow('Interface size','Auto fits the launcher to your screen, so it isn’t zoomed in on a Chromebook.','uiTabs',UISIZES)
   +segRow('Density','How much fits on screen.','denTabs',[['compact','Compact'],['comfy','Comfy'],['roomy','Roomy']])
   +segRow('Card layout','Cards is the default. List is one per row, Tiles packs more in.','layTabs',[['cards','Cards'],['list','List'],['tiles','Tiles']])
   +segRow('Font','The typeface used across the launcher.','fontTabs',[['default','Default'],['rounded','Rounded'],['mono','Mono'],['serif','Serif'],['hand','Hand']]));
/* The colour each accent actually paints with, so the dropdown can show it
   rather than only name it. "theme" follows the seasonal palette, so its
   swatch is read live from the variable the theme engine writes. */
const ACCENT_SW={modern:'#e6e6e6',blue:'#3b82f6',violet:'#8b5cf6',teal:'#14b8a6',rose:'#f43f5e'};
function accentSwatch(k){
  if(k!=='theme')return ACCENT_SW[k]||'#6366f1';
  try{
    const v=getComputedStyle(ROOT).getPropertyValue('--a').trim();
    if(v)return v;
  }catch(_){}
  return 'linear-gradient(135deg,#6366f1,#f43f5e)';
}
WIRE.appearance=()=>{
  dd($('#setAccentHost'),{
    label:'Accent',
    value:accentPref(),
    items:ACCENTS.map(([k,l])=>({value:k,label:l,swatch:accentSwatch(k)})),
    onChange:v=>{themeSwap(()=>{store.set('accent',v);applyTheme({instant:true})});toast('Accent updated')}
  });
  seg($('#uiTabs'),k=>{store.set('uiSize',k);uiFit();toast('Interface size: '+UISIZES.find(u=>u[0]===k)[1])},store.get('uiSize','auto'));
  [['layTabs','layout'],['denTabs','den'],['fontTabs','font']]
    .forEach(([id,key])=>{if($('#'+id))seg($('#'+id),v=>lookSet(key,v),lookGet(key))});
};
/* Called at boot and after a reset: puts every visual setting in place. */
function applyDesign(){
  ROOT.dataset.design='modern';
  curKey=null;                       /* force the decorations and particles to rebuild */
  applyTheme({instant:true});
  applyLook();
  tcSync();
}

/* ---- 2. Themes ---- */
PANES.themes=()=>grp('Holiday themes','',
   tgl('tah','Automatically apply holiday themes','Off by default. When on, the launcher changes its colors, background, decorations, and effects to match the current holiday. Your normal theme returns automatically afterward.',autoHol())
  +'<div id="holStatus"></div>')
 +grp('Background quality','For Sakura, Rain, Ocean, Valentine’s and New Year, which have a full animated background.',
   segRow('Quality','Lower is easier on a slow computer. 720p and 480p take a few seconds to make the first time. Auto turns itself down if things get choppy. Still is a plain picture with nothing moving.','bgqTabs',BGQ)) +grp('Your theme','Your normal theme. It stays saved while a holiday theme is showing, and comes back on its own afterwards. Holiday themes can be picked here any time too.',
   row('In use now','','<b id="setThemeNow" class="thnow"></b>')+'<div id="sg"></div>')

 +hmSetGrp()
 +note('Seasonal decorations and particles follow <b>Settings → Effects</b>. To preview any date, click the big clock on Home.');
WIRE.themes=()=>{
  const sg=$('#sg');if(sg)sg.onclick=themeClick;
  bindToggle('tah','autoHoliday',on=>{
    let r;themeSwap(()=>{r=applyTheme({burst:true});refreshThemeUI()});r=resolveTheme();
    toast(on?(r.auto?TH[r.k].n+' theme applied automatically':'Holiday themes on — they’ll switch on by themselves'):'Holiday themes off — your theme stays on');
  });
  hmSetWire();
  seg($('#bgqTabs'),k=>{store.set('bgq',k);if(k==='auto'){store.set('bgq.auto',0);store.set('bgq.video',0)}sceneRefresh();toast('Background quality: '+BGQ.find(q=>q[0]===k)[1])},bgQual());
  refreshThemeUI();
};

/* ---- 3. Effects ---- */
PANES.effects=()=>grp('Opening animation','',
  row('When the launcher opens','Plays each time after the intro. Pick one to see it.','<span id="opHost"></span><button class="btn sec sm" id="opPlay" type="button">'+svgi('play')+'Play</button>')
 +segRow('Opening sound','Water sounds made for each animation.','opvTabs',OPSV.map(v=>[v[0],v[1]])))
+grp('Sound','',
  segRow('Interface sounds','A soft swish between tabs, and quiet sounds for buttons, switches and opening apps.','uisTabs',UISV.map(v=>[v[0],v[1]]))
 +tgl('tsea','Ocean sound','Waves and a few gulls in the background. The wave button at the top does the same. It goes quiet while an app or music is playing.',seaOn())
 +segRow('Ocean volume','','seaTabs',SEAV.map(v=>[v[0],v[1]]))
 +tgl('tvo','Voice in the tutorial','Reads each step out loud.',obVoOn()))
+grp('Motion and effects','How much the launcher moves. Turn it down here and the choice sticks.',
  segRow('Effects','Off removes decorative animation entirely. Subtle keeps short transitions. Full adds the moving backgrounds’ extras and livelier transitions.','fxTabs',[['off','Off'],['subtle','Subtle'],['full','Full']])
 +(reduce?note('Your system is set to <b>reduce motion</b>, so the launcher defaults to Off. Choosing Subtle or Full here overrides that for this browser.'):'')
 +segRow('Frame rate','For the backgrounds and effects the launcher draws. Unlimited follows your screen, so a 144 Hz monitor gets 144. The video backgrounds keep the speed they were filmed at.','fpsTabs',FPSOPT)
 +tgl('tck','Click effect','A small ring and a few sparks wherever you click or tap.',store.get('clickFx',true)!==false)
 +tgl('tss','Smooth scrolling','The page glides when you use a mouse wheel. Touchpads are already smooth and stay as they are.',store.get('smooth',true)!==false)
 +segRow('Background while scrolling','Slow down runs it slower and slower as you scroll away from the top, until it stops.','bgsTabs',[['slow','Slow down'],['keep','Keep playing']])
 +tgl('tfx','Seasonal decorations and particles','Hanging lights, lanterns, bats, snow, fireworks and the rest, on holiday themes, plus the animated backgrounds. Particles run at Subtle and Full and stop at Off.',themeFxOn())
 +note('Animations pause while this tab is in the background. Animated backgrounds have their own quality setting in <b>Settings → Themes</b>.'));
WIRE.effects=()=>{
  dd($('#opHost'),{label:'Opening animation',value:openPref(),items:OPENS.map(([k,l])=>({value:k,label:l})),onChange:k=>{store.set('openAnim',k);if(k!=='off')setTimeout(openPreview,260)}});
  $('#opPlay').onclick=openPreview;
  seg($('#opvTabs'),k=>{store.set('open.vol',k);opStop();if(k!=='off'&&openPref()!=='off')openPreview()},store.get('open.vol','mid'));
  seg($('#uisTabs'),k=>{store.set('ui.snd',k);if(k!=='off'){uiWake();uiSay('tab',1)}},store.get('ui.snd','mid'));
  $('#tsea').onclick=()=>seaSet(!seaOn());
  seg($('#seaTabs'),k=>store.set('sea.vol',k),store.get('sea.vol','mid'));
  bindToggle('tvo','ob.voice');
  seg($('#fxTabs'),k=>{store.set('effects',k);applyEffects();sceneRefresh();toast('Effects: '+k)},effects());
  seg($('#fpsTabs'),k=>{store.set('fps',+k);store.set('fps.low',false);toast('Frame rate: '+FPSOPT.find(x=>x[0]===k)[1])},String(fpsCap()));
  bindToggle('tck','clickFx',on=>toast(on?'Click effect on':'Click effect off'));
  bindToggle('tss','smooth',on=>{ssStop();toast(on?'Smooth scrolling on':'Smooth scrolling off')});
  seg($('#bgsTabs'),k=>{store.set('bgScroll',k);scRoll()},store.get('bgScroll','slow')==='keep'?'keep':'slow');
  bindToggle('tfx','themeFx',on=>{decoPaint(true);applyEffects();toast(on?'Seasonal decorations on':'Seasonal decorations off')});
};

/* ---- 4. Launcher Behavior ---- */
PANES.behavior=()=>grp('How apps open','Where a game, app or hub goes when you tap it.',
  tgl('tbc','Move to about:blank on first click','On: the first click anywhere in the launcher, even on an app, reopens it in an about:blank tab and closes this one. Nothing happens when the launcher is already running in about:blank.',blankClickOn())
 +row('Apps open in about:blank','Every app gets its own about:blank tab, so the tab keeps your cloak or your own name and icon. A few big sites don’t allow that and open as themselves.','<b>Always</b>')
 +row('Open the launcher in a separate tab','Opens a second tab running the newest launcher. This tab stays open.',
   '<button class="btn sec sm" id="setTab" type="button">'+svgi('tab')+'Open</button>')
 +tgl('ttr','Didn’t-load helper','When you come back after opening something, offer to try it again.',store.get('trouble',true)))
 +grp('Launch delay','Off by default, so apps open right away. Add a few seconds if you want a pause first.',delayPanel())
 +grp('Downloads','',
   row('Download launcher','A small auto-updating loader. It always pulls the newest launcher, and falls back to a built-in copy offline.',
     '<button class="btn pri sm" id="setDl" type="button">'+svgi('dl')+'Download</button>'));
WIRE.behavior=()=>{
  bindToggle('tbc','blankOnClick',on=>toast(on?'The first click will move the launcher to about:blank':'The launcher stays in this tab'));
  $('#setTab').onclick=()=>openTabDialog();
  bindToggle('ttr','trouble');
  $('#setDl').onclick=dlLauncher;
  wireDelay();
};

/* ---- 5. Privacy & Quick Pause ---- */
function ckTile(c,on){
  return '<button class="ck-t'+(on?' on':'')+'" type="button" data-ck="'+c.id+'" aria-pressed="'+on+'" title="'+esc(c.t)+'">'
    +'<img class="ck-ti" data-ckid="'+c.id+'" src="'+esc(cloakIconSrc(c))+'" alt="" width="28" height="28" loading="lazy">'
    +'<span class="ck-tn">'+esc(c.n)+'</span>'
    +(c.f>0?'<i class="ck-f ok" title="Opens inside the launcher">'+svgi('check')+'</i>':c.f<0?'<i class="ck-f no" title="Opens in its own tab — this site can’t be shown inside another page">'+svgi('ext')+'</i>':'')
    +'</button>';
}
function ckGrid(q){
  q=String(q||'').trim().toLowerCase();
  const cur=cloakSite().id,own=ckCustom();
  const list=(own?[own]:[]).concat(CLOAKS).filter(c=>!q||c.n.toLowerCase().includes(q)||c.t.toLowerCase().includes(q)||c.d.includes(q)||c.g.toLowerCase().includes(q));
  if(!list.length)return '<div class="ck-none">Nothing matches “'+esc(q)+'”.</div>';
  return CLOAK_GROUPS.map(g=>{
    const it=list.filter(c=>c.g===g);if(!it.length)return '';
    return '<div class="ck-gh">'+esc(g)+'<i>'+it.length+'</i></div><div class="ck-grid">'+it.map(c=>ckTile(c,c.id===cur)).join('')+'</div>';
  }).join('');
}
/* Credits for every website the cloaks use. Built from CLOAKS itself, so it
   always matches the list; CREDITS-CLOAKS.md in the repo is the same list. */
function ckCredits(){
  const body=CLOAK_GROUPS.filter(g=>g!=='Your own').map(g=>{
    const it=CLOAKS.filter(c=>c.g===g);if(!it.length)return '';
    return '<div class="ck-cr-g"><b>'+esc(g)+'</b><ul>'+it.map(c=>'<li><a href="'+esc(c.u)+'" target="_blank" rel="noopener noreferrer">'+esc(c.n)+'</a><small>'+esc(c.d)+'</small></li>').join('')+'</ul></div>';
  }).join('');
  return '<div class="setrow col ck-cr"><details><summary><b>Credits</b><small>The '+CLOAKS.length+' websites the cloaks use, and who they belong to</small></summary>'
    +'<p>Every website name, logo and icon below belongs to its owner. Sukis Chat Hub isn’t affiliated with, sponsored by or endorsed by any of them; they’re listed here only so you can pick what your tab looks like. '
    +'Icons are loaded from each website, Google’s favicon service (google.com/s2/favicons) and DuckDuckGo’s icon service (icons.duckduckgo.com). A site you add yourself under “Your own website” belongs to its owner too.</p>'
    +'<div class="ck-cr-list">'+body+'</div></details></div>';
}
function ckTabChip(t,ic){
  return '<span class="ck-tab"><img src="'+esc(ic)+'" alt="" width="16" height="16"><b>'+esc(t)+'</b><i>'+svgi('x')+'</i></span>';
}
function ckPreview(){
  const s=cloakSite(),on=cloakOn();
  const app=ckTabChip(on?s.t:tabTitle(),on?cloakTabIcon(s):tabIcon());
  const me=ckTabChip(launcherTitle(),cloakSelfOn()?cloakSelfIcon(s):tabIcon());
  return '<span class="ck-prevs"><span class="ck-pv"><small>Launcher</small>'+me+'</span><span class="ck-pv"><small>Apps</small>'+app+'</span></span>';
}
PANES.privacy=()=>{const own=store.get('ckCustom',null)||{};return grp('Website cloak','Choose what your browser tabs are called and which icon they show. In Cloak mode the website you pick here names this launcher tab and every tab the launcher opens for an app — the loading screen, the about:blank page and the app itself — and the '+esc(keyLabel(pauseKey()))+' key opens that website full-screen inside the launcher.',
   segRow('Mode','Cloak is on by default. Normal turns the cloak off everywhere: tabs use the launcher’s own name and icon (or yours, below), and the shortcut is Quick Pause again.','ckMode',[['normal','Normal'],['cloak','Cloak']])
  +tgl('ckSelf','Cloak this launcher tab too','On by default. Off keeps the launcher’s own name and icon while you browse it, and cloaks only the apps you launch.',store.get('cloakSelf',true)!==false)
  +tgl('ckAfter','Show the cloak site after launching','On by default. When an app opens in a new tab, this tab shows the website you picked, full-screen, until you come back to it.',store.get('ckAfter',true)!==false)
  +row('Your tabs look like','A live preview.','<span id="ckPrev">'+ckPreview()+'</span>')
  +'<div class="setrow col ck-own'+(cloakOn()?'':' dim')+'" id="ckOwn"><span class="lbl"><b>Your own website</b><small>Use any site as the cloak, like your school’s homepage. Type the title the tab should show and the site’s address; its icon is fetched automatically.</small></span>'
    +'<div class="ck-ownf"><input class="field" id="ckOwnT" maxlength="80" placeholder="Tab title, e.g. Lincoln High School" value="'+esc(own.t||'')+'" aria-label="Tab title">'
    +'<input class="field" id="ckOwnU" maxlength="300" placeholder="Website, e.g. lincolnhs.org" value="'+esc(own.u||'')+'" aria-label="Website address" inputmode="url" autocomplete="off" spellcheck="false">'
    +'<button class="btn pri sm" id="ckOwnGo" type="button">Use it</button>'
    +(own.u?'<button class="btn ghost sm" id="ckOwnX" type="button">Remove</button>':'')+'</div></div>'
  +'<div class="setrow col ck-pick'+(cloakOn()?'':' dim')+'" id="ckPick"><span class="lbl"><b>Website</b><small>Search or pick. <i class="ck-key ok">'+svgi('check')+'</i> always shows over the launcher (the Wikipedia articles are the safest pick). <i class="ck-key no">'+svgi('ext')+'</i> the site blocks being shown inside other pages, so Quick hide shows the browser’s own “refused to connect” page instead; those are fine for the tab name and icon. The rest usually work.</small></span>'
    +'<div class="sbar ck-sb">'+svgi('search','si')+'<input class="search" id="ckQ" placeholder="Search '+CLOAKS.length+' websites…" autocomplete="off" spellcheck="false" aria-label="Search websites"></div>'
    +'<div class="ck-list" id="ckList">'+ckGrid('')+'</div></div>'
  +row('Try it','Shows the selected website over the launcher, the same as Quick hide and the shortcut — just the website, nothing else on screen. Press Esc or the shortcut key again to come back exactly where you were. While it’s up you can scroll the site and click its links, but not type into it, so Esc always works.',
    '<button class="btn sec sm" id="ckTry" type="button"><img class="ck-bi" id="ckTryIc" alt="" width="16" height="16" src="'+esc(cloakIconSrc(cloakSite()))+'"><span id="ckTryTx">Open '+esc(cloakSite().n)+'</span></button>')
  +ckCredits()
  +note('<b>What this does:</b> it changes the title and the icon your browser shows for a tab, and opens the real website when you press the shortcut. It does not hide your browsing history, the address bar, your network traffic or anything monitoring software on the device records, and it never shows a sign-in page.'))
 +grp('Quick Pause and the shortcut','Quick Pause covers the launcher with a neutral, launcher-branded screen until you bring it back. Your place, your favorites and anything you have open are all still there when you resume.',
  row('Shortcut','<span id="pkDesc"></span> Esc always brings you back. Click to change, then press the key you want.',
    '<button class="keycap" id="pkBtn" type="button">'+svgi('key')+'<span id="pkLbl">'+keyLabel(pauseKey())+'</span></button>')
 +tgl('thd','Cover when I switch away','<span id="thdDesc"></span>',autoPause())
 +row('Quick Pause','In Cloak mode the top-bar and sidebar quick-hide buttons show your cloak site instead; in Normal mode they pause. This button always pauses.',
   '<button class="btn sec sm" id="pkTry" type="button">'+svgi('pause')+'Pause now</button>')
 +note('<b>What Quick Pause does:</b> it changes what is drawn on your screen, and nothing else. It does not hide anything from your browser history, your network, or any monitoring software installed on the device.'))
 +grp('Launcher tab name and icon','What this launcher tab is called and the icon it shows when it isn’t cloaked — in Normal mode, or with “Cloak this launcher tab” off. In Normal mode launched tabs use these too.',
   row('Tab title','Your own label for the tab, for example "Launcher". Up to 60 characters.',
     '<input class="field w" id="tabNm" maxlength="60" placeholder="'+esc(APP_TITLE)+'" value="'+esc(tabName())+'">')
  +segRow('Tab icon','The launcher’s own mark, an emoji, or your initials on the same dark disc.','tabIc',
      [['mark','Chat Hub mark'],['emoji','Emoji'],['mono','Letters']])
  +row('Your icon','One emoji, or one or two letters. Drawn here rather than fetched, so it can never fail to load.',
     '<span class="icrow"><input class="field" id="tabIcV" maxlength="8" placeholder="✨" value="'+esc(iconChar())+'" aria-label="Icon character">'
    +'<img class="icprev" id="tabIcP" alt="" width="22" height="22"></span>'))};
function ckPaneSync(){
  const on=cloakOn(),s=cloakSite(),k=keyLabel(pauseKey());
  const pv=$('#ckPrev');if(pv)pv.innerHTML=ckPreview();
  const pk=$('#ckPick');if(pk)pk.classList.toggle('dim',!on);
  const ow=$('#ckOwn');if(ow)ow.classList.toggle('dim',!on);
  ['#ckSelf','#ckAfter'].forEach(id=>{const t=$(id);if(t){const r=t.closest('.setrow');if(r)r.classList.toggle('dim',!on)}});
  const d=$('#pkDesc');if(d)d.textContent=on?('In Cloak mode, '+k+' shows '+s.n+' over the launcher, and '+k+' again brings it back.'):('In Normal mode, '+k+' pauses and resumes the launcher.');
  const td=$('#thdDesc');if(td)td.textContent=on?('When this tab loses focus, '+s.n+' covers the launcher; it goes away again when you come back.'):'Pauses automatically when this tab loses focus, and resumes when you come back.';
  const ti=$('#ckTryIc');if(ti)ti.src=cloakIconSrc(s);
  const tt=$('#ckTryTx');if(tt)tt.textContent='Open '+s.n;
  $$('#ckList .ck-t').forEach(b=>{const o=b.dataset.ck===s.id;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});
  navKeySync();
}
WIRE.privacy=()=>{
  seg($('#ckMode'),k=>{store.set('cloakMode',k);ckPaneSync();identitySync();toast(k==='cloak'?'Cloak on — '+cloakSite().n:'Normal mode — the shortcut is Quick Pause again')},cloakOn()?'cloak':'normal');
  const list=$('#ckList'),q=$('#ckQ');
  /* the real favicons arrive in the background; the drawn ones stand in
     until each has actually loaded, so nothing is ever a broken image */
  const upgrade=()=>{$$('img[data-ckid]',list).forEach(im=>{const c=ckById(im.dataset.ckid);if(!c)return;cloakIconResolve(c).then(u=>{if(im.isConnected&&im.getAttribute('src')!==u)im.src=u})})};
  bindToggle('ckSelf','cloakSelf',on=>{ckPaneSync();identitySync();toast(on?'This tab is cloaked too':'Only launched apps are cloaked')});
  bindToggle('ckAfter','ckAfter',on=>toast(on?'Launching an app shows '+cloakSite().n+' here':'The launcher stays put when you launch an app'));
  /* your own website */
  const oT=$('#ckOwnT'),oU=$('#ckOwnU'),oGo=$('#ckOwnGo');
  const ownUse=()=>{
    const u=oU.value.trim(),d=ckHost(u);
    if(!d){toast('Type a website address, like myschool.org','err');try{oU.focus()}catch(_){}return}
    store.set('ckCustom',{t:oT.value.trim(),u:u});
    store.set('cloakSite','custom');
    if(!cloakOn()){store.set('cloakMode','cloak');const sg=segs.find(x=>x.el===$('#ckMode'));if(sg)sg.set('cloak',true)}
    const c=ckCustom();
    if(list){list.innerHTML=ckGrid(q?q.value:'');upgrade()}
    if(!$('#ckOwnX')){oGo.insertAdjacentHTML('afterend','<button class="btn ghost sm" id="ckOwnX" type="button">Remove</button>');$('#ckOwnX').onclick=ownDel}
    ckPaneSync();identitySync();
    cloakIconResolve(c).then(()=>{ckPaneSync();identitySync()});
    toast('Cloak: '+c.n);
  };
  const ownDel=()=>{
    store.set('ckCustom',null);
    if(store.get('cloakSite',CK_DEFAULT)==='custom')store.set('cloakSite',CK_DEFAULT);
    oT.value='';oU.value='';
    const x=$('#ckOwnX');if(x)x.remove();
    if(list){list.innerHTML=ckGrid(q?q.value:'');upgrade()}
    ckPaneSync();identitySync();
    toast('Removed your own website — back to '+cloakSite().n);
  };
  if(oGo){
    oGo.onclick=ownUse;
    [oT,oU].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ownUse()}}));
    const x=$('#ckOwnX');if(x)x.onclick=ownDel;
  }
  if(list){
    list.addEventListener('error',e=>{const im=e.target;if(im&&im.dataset&&im.dataset.ckid){const c=ckById(im.dataset.ckid);if(c){ckIcons[ckKey(c)]='';const m=cloakMono(c);if(im.getAttribute('src')!==m)im.src=m}}},true);
    list.onclick=e=>{
      const b=e.target.closest('[data-ck]');if(!b)return;
      const c=ckById(b.dataset.ck);if(!c)return;
      if(store.get('cloakSite',CK_DEFAULT)===c.id&&cloakOn()){identitySync();return}
      store.set('cloakSite',c.id);
      if(!cloakOn()){store.set('cloakMode','cloak');const sg=segs.find(x=>x.el===$('#ckMode'));if(sg)sg.set('cloak',true)}
      ckPaneSync();identitySync();
      cloakIconResolve(c).then(()=>ckPaneSync());
      toast('Cloak: '+c.n);
    };
    upgrade();
  }
  if(q){let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{list.innerHTML=ckGrid(q.value);upgrade()},90)}}
  $('#ckTry').onclick=()=>cloakOpen('button');
  const b=$('#pkBtn'),lbl=$('#pkLbl');
  b.onclick=()=>{
    lbl.textContent='Press a key…';b.classList.add('live');qpRebind=true;
    const h=ev=>{
      if(/^(Shift|Control|Alt|Meta|CapsLock|Tab)$/.test(ev.key))return;
      ev.preventDefault();ev.stopImmediatePropagation();
      document.removeEventListener('keydown',h,true);
      setTimeout(()=>{qpRebind=false},0);
      if(ev.key!=='Escape'){store.set('pkey',ev.key.toLowerCase());toast('Shortcut set to '+keyLabel(ev.key.toLowerCase()))}
      lbl.textContent=keyLabel(pauseKey());b.classList.remove('live');
      ckPaneSync();
    };
    document.addEventListener('keydown',h,true);
  };
  bindToggle('thd','hide',on=>{if(!on){qpOff();if(CK.why==='away')cloakClose()}});
  $('#pkTry').onclick=()=>qpOn('button');
  const nm=$('#tabNm');
  nm.oninput=()=>{store.set('tabName',nm.value.trim());identitySync();ckPaneSync()};
  /* the icon picker: the character field only appears for the two choices
     that need one, and the preview beside it is the real favicon data URI,
     so what is on screen is exactly what the tab will show */
  const iv=$('#tabIcV'),ip=$('#tabIcP'),irow=iv&&iv.closest('.setrow');
  const icSync=()=>{
    const k=iconKind();
    if(irow)irow.hidden=(k==='mark');
    if(iv)iv.placeholder=(k==='mono'?'IL':'✨');
    if(ip)ip.src=tabIcon();
  };
  const icWrite=(k,v)=>{
    if(k==='mark')store.set('tabIcon',null);
    else store.set('tabIcon',{t:k,v:iconClamp(k,v)});
    identitySync();icSync();ckPaneSync();
  };
  seg($('#tabIc'),k=>icWrite(k,iv?iv.value:iconChar()),iconKind());
  if(iv)iv.oninput=()=>{const k=iconKind();if(k!=='mark')icWrite(k,iv.value)};
  icSync();ckPaneSync();
};

/* ---- 6. Clock & Time ---- */
PANES.clock=()=>grp('Clock','Used by the dashboard and Quick Pause.',
  tgl('t24','24-hour clock','Show 13:00 instead of 1:00 PM.',store.get('h24',true))
 +tgl('tsec','Show seconds','Tick the clock every second.',store.get('secs',true))
 +row('Your time zone','Read from this browser.','<b>'+esc(Intl.DateTimeFormat().resolvedOptions().timeZone||'Unknown')+'</b>'));
WIRE.clock=()=>{
  /* the chip in the corner reads the same two keys, so it is refreshed here
     as well — change it in either place and both agree */
  bindToggle('t24','h24',()=>{tick();qpClock();tcPaint()});
  bindToggle('tsec','secs',()=>{tick();tcPaint()});
};

/* ---- 8. Personalization ---- */
PANES.personal=()=>grp('You','Small touches.',
  row('Nickname','Used in your greeting on Home.',
    '<input class="field w" id="nick" maxlength="24" placeholder="What should we call you?" value="'+esc(store.get('nick','Guest'))+'">')
 +row('Start on','Which section the launcher opens on.','<span id="startTabHost"></span>')
 +tgl('tpick','Today’s pick','A different game next to the clock on Home every day.',store.get('pickOn',true)!==false))
 +grp('Getting started','',
  row('Watch the intro again','The Sukis Cove video from your first visit.',
    '<button class="btn sec sm" id="inReplay" type="button">'+svgi('play')+'Play intro</button>')
 +row('Replay the tutorial','The short guided tour from your first visit: where everything is and how it works.',
    '<button class="btn sec sm" id="obReplay" type="button">'+svgi('play')+'Replay tutorial</button>'));
WIRE.personal=()=>{
  $('#inReplay').onclick=introReplay;
  bindToggle('tpick','pickOn',on=>{if(on)store.set('pickShut','');renderHome();toast(on?'Today’s pick is back on Home':'Today’s pick is off')});
  $('#obReplay').onclick=()=>obStart(true);
  const n=$('#nick');
  n.oninput=()=>{store.set('nick',n.value.trim());tick();if(at==='home')fillHomeDynamic()};
  dd($('#startTabHost'),{
    label:'Start on',
    value:store.get('startTab','home'),
    items:TABS.map(([k,,,nm])=>({value:k,label:nm})),
    onChange:v=>store.set('startTab',v)
  });
};

/* ---- 9. Advanced ---- */
function storeBytes(){
  let n=0,c=0;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ichl.')===0){c++;n+=k.length+(localStorage.getItem(k)||'').length}}}catch(_){}
  return[c,n];
}
PANES.advanced=()=>{
  const[c,n]=storeBytes();
  return grp('Stored data','Everything the launcher keeps, in this browser only. Nothing is sent anywhere.',
    '<div class="kvs">'
     +'<div class="kv"><small>Settings stored</small><b>'+c+' keys · '+(n/1024).toFixed(1)+' KB</b></div>'
     +'<div class="kv"><small>Favorites</small><b>'+fav().length+'</b></div>'
     +'<div class="kv"><small>Recently opened</small><b>'+rec().length+'</b></div>'
     +'<div class="kv"><small>Things opened</small><b>'+store.get('opens',0)+'</b></div>'
    +'</div>'
   +row('Clear favorites and recents','Leaves every other setting alone.','<button class="btn sec sm" id="reset" type="button">Clear</button>')
   +row('Clear the game cache','Multi-file games keep their downloaded files in the browser cache so they start instantly. Clearing it means the next launch downloads them again.',
     '<button class="btn sec sm" id="clrCache" type="button">'+svgi('trash')+'Clear cache</button>')
   +row('Reset all settings','Puts every setting back to its default. Favorites, recents, the tutorial being done and your holiday-music answer are kept.',
     '<button class="btn sec sm danger" id="resetAll" type="button">'+svgi('alert')+'Reset settings</button>'))
   +grp('Diagnostics','Useful if something is not behaving.',
     '<div class="kvs">'
      +'<div class="kv"><small>Interface</small><b>Dock '+LVER+'</b></div>'
      +'<div class="kv"><small>Cloak</small><b>'+(cloakOn()?esc(cloakSite().n):'Normal')+'</b></div>'
      +'<div class="kv"><small>Running in about:blank</small><b>'+(inBlank()?'Yes':'No')+'</b></div>'
      +'<div class="kv"><small>Theme</small><b>'+esc((TH[curKey]||TH[THEME_DEF]).n)+((curRes&&curRes.auto)?' (auto)':'')+'</b></div>'
      +'<div class="kv"><small>Holiday themes</small><b>'+(autoHol()?'Automatic':'Off')+'</b></div>'
      +'<div class="kv"><small>Effects</small><b>'+effects()+'</b></div>'
      +'<div class="kv"><small>Reduced motion</small><b>'+(reduce?'Yes':'No')+'</b></div>'
      +'<div class="kv"><small>Launch delay</small><b>'+Math.round(loadDelay()/1000)+'s</b></div>'
      +'<div class="kv"><small>Catalogue</small><b>'+ALL.length+' items</b></div>'
      +'<div class="kv"><small>Themes</small><b>'+Object.keys(TH).length+'</b></div>'
      +'<div class="kv"><small>Storage</small><b>'+(storeOK()?'Available':'Blocked — session only')+'</b></div>'
      +'<div class="kv"><small>Tutorial</small><b>'+(obDone()?'Done':'Not yet')+'</b></div>'
     +'</div>');
};
WIRE.advanced=()=>{
  $('#reset').onclick=()=>{store.set('fav',[]);store.set('rec',[]);badge();toast('Favorites and recents cleared');showCat('advanced')};
  $('#clrCache').onclick=async()=>{
    let n=0;
    try{if(window.caches){const ks=await caches.keys();for(const k of ks)if(k.indexOf('rl-')===0){await caches.delete(k);n++}}}catch(_){}
    try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&(k.indexOf('rl_tree_')===0||k.indexOf('rl_ver_')===0))localStorage.removeItem(k)}}catch(_){}
    try{RLMEM.clear()}catch(_){}
    toast(n?'Cleared '+n+' cached game'+(n>1?'s':''):'Cache was already empty');
  };
  $('#resetAll').onclick=()=>{
    const b=$('#resetAll');
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.innerHTML=svgi('alert')+'Tap again to confirm';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.innerHTML=svgi('alert')+'Reset settings'}},4000);return}
    const keepF=fav(),keepR=rec(),keepO=store.get('opens',0),keepOb=obDone(),keepM=hmPref();
    try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.indexOf('ichl.')===0&&k.indexOf('ichl.onboarding.')!==0)localStorage.removeItem(k)}}catch(_){}
    /* the in-memory copy has to forget the old values too, or a blocked-storage
       session would keep reading them back */
    Object.keys(mem).forEach(k=>{if(k.indexOf('onboarding.')!==0)delete mem[k]});
    store.set('fav',keepF);store.set('rec',keepR);store.set('opens',keepO);store.set('mig2',true);store.set('mig3fx',true);store.set('mig4theme',true);store.set('mig5',true);store.set('mig6',true);store.set('mig7',true);store.set('mig8',true);
    if(keepOb)obMark();
    if(keepM!==null)store.set('music.on',keepM);   /* the music answer is kept, like the tutorial */
    try{hmSetVol(hmVolPref(),true);hmSync()}catch(_){}
    applyDesign();applyEffects();applyLook();
    renderNav();renderTopbar();at='';go('set');
    toast('Settings reset to defaults');
  };
};

/* ---- 10. About ---- */
PANES.about=()=>grp('Sukis Cove',' ',
  '<div class="kvs">'
   +'<div class="kv"><small>Version</small><b>'+LVER+'</b></div>'
   +'<div class="kv"><small>Design</small><b>Dock '+LVER+'</b></div>'
   +'<div class="kv"><small>Catalogue</small><b>'+ALL.length+' games, apps, hubs and proxies</b></div>'
   +'<div class="kv"><small>Made by</small><b>Jace</b></div>'
  +'</div>'
 +row('What’s new','What changed in the latest update ('+LVER+').','<button class="btn sec sm" id="abNew" type="button">'+svgi('spark')+'Open</button>')
 +row('Replay the tutorial','The guided tour from your first visit.','<button class="btn sec sm" id="abTour" type="button">'+svgi('play')+'Replay</button>')
 +row('Download launcher','The auto-updating loader.','<button class="btn sec sm" id="abDl" type="button">'+svgi('dl')+'Download</button>'))
 +grp('What changed in 3.7','',
   '<ul class="chg">'
   +'<li>New name: Sukis Chat Hub.</li>'
   +'<li>A new look inspired by Halcyon, with a dock, a big clock and clean black panels, and much less lag.</li>'
   +'<li>Rain (it replaces Midnight), Ocean and Valentine’s have animated video backgrounds.</li>'
   +'<li>Holiday dates never overlap any more. Lunar New Year, Eid, Cinco de Mayo, Sunset, Neon City and Aurora are gone.</li>'
   +'<li>Desktop mode is gone, and Halcyon sits right under the Chat Hub on Home.</li>'
   +'<li>Fixed the cloak site sometimes not covering the launcher when you switch away.</li>'
   +'</ul>')
 +grp('What changed in 3.6','',
   '<ul class="chg">'
   +'<li>Apps open right away: the launch delay is now 0 seconds for everyone.</li>'
   +'<li>Sakura is rebuilt with an animated background, and it’s the default theme. The old Default is now called Midnight.</li>'
   +'<li>New Year is rebuilt: a city at midnight, real fireworks, a live countdown and a button to set them off.</li>'
   +'<li>Background quality in Settings › Themes: 1080p, 720p, 480p or a still picture.</li>'
   +'</ul>')
 +grp('What changed in 3.5','',
   '<ul class="chg">'
   +'<li>Halcyon, a whole desktop in your browser made by Suki, is built in and featured on Home. It takes the place of Surge.</li>'
   +'<li>Halcyon opens on its newest version every time, and offers an update if one comes out while it’s open.</li>'
   +'</ul>')
 +grp('What changed in 3.2','',
   '<ul class="chg">'
   +'<li>Surge, an AI chatbot made by Suki, is built in and featured on Home. It runs from GitHub with jsDelivr and built-in backups.</li>'
   +'<li>A new AI feature card with a live chat preview, so it’s clear Surge is an AI.</li>'
   +'<li>1v1.ARENA is now a regular card in Suki’s Games.</li>'
   +'<li>A brand-new Christmas theme: a snowy village, a big decorated tree under the moon, Santa’s sleigh, falling snow, candy-cane buttons, a countdown to Christmas and an “Open a gift” button with Christmas jokes.</li>'
   +'<li>Much less lag: nothing moves behind the frosted glass any more, and Christmas lowers its own quality on computers that can’t keep up.</li>'
   +'<li>Removed the Hanukkah theme. Christmas still turns on automatically in December.</li>'
   +'<li>An update log that shows once per browser when the launcher updates.</li>'
   +'</ul>')
 +grp('What changed in 3.1','',
   '<ul class="chg">'
   +'<li>Website cloaks: pick from '+CLOAKS.length+' sites; launched tabs carry its title and icon, and the shortcut opens it full-screen.</li>'
   +'<li>Auto open mode, with “Open Auto in about:blank” — apps start only once the launcher has finished loading.</li>'
   +'<li>Settings no longer jump to the top when you switch categories, and every section remembers where you were.</li>'
   +'<li>Refined liquid glass with pointer-lit highlights, smoother transitions everywhere, and a theme-tinted ripple.</li>'
   +'<li>Less work in the background: overlays pause the scenery, and the background is no longer rebuilt on every page change.</li>'
   +'</ul>')
 +grp('What changed in 3.0','',
   '<ul class="chg">'
   +'<li>A completely redesigned interface: layered glass, ambient light that follows your theme, new cards, dashboard, search and settings.</li>'
   +'<li>Holiday themes now work in the main design — colours, background, decorations and particles — and are opt-in with “Automatically apply holiday themes”.</li>'
   +'<li>Your normal theme is kept while a holiday is showing and returns by itself afterwards.</li>'
   +'<li>A first-visit tour, with a Replay button in Personalization.</li>'
   +'<li>A tab bar on phones and tablets, and clearer new-tab buttons on cards.</li>'
   +'<li>The old Classic design has been retired; existing settings, favorites and recents carried over.</li>'
   +'</ul>'
 +note('Every proxy, hub and game here belongs to its original creators. Full credit to them.'));
WIRE.about=()=>{
  $('#abTour').onclick=()=>obStart(true);
  $('#abNew').onclick=()=>wnOpen();
  $('#abDl').onclick=dlLauncher;
};

