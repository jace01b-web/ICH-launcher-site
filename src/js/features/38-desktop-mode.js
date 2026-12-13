/* ======== js_os.js ======== */
/* ===================== OS (DESKTOP) MODE ===================== */
const OS_SKINS=[['win11','Windows 11'],['winxp','Windows XP'],['mac','macOS']];
const OS_WALLS=[['bloom','Bloom'],['midnight','Midnight'],['accent','Theme'],['hills','Hills']];
const OS_SHORT=[['home','🏠','Home'],['lib','🎮','Games'],['px','🌐','Proxies'],['favs','⭐','Favorites'],['set','⚙️','Settings']];
let osEl=null,osWin=null,osT=0;
const osOn=()=>store.get('os',false)===true;
function osGl(h){
  if(h&&h.main)return '<span class="gl"><img src="'+ICON+'" alt=""></span>';
  if(iconSrc(h))return '<span class="gl"><img src="'+iconSrc(h)+'" alt=""></span>';
  const c=h?(HUB_COLORS[(h.color||'').toLowerCase()]||HUB_COLORS.grey):null;
  return '<span class="gl"'+(c?' style="background:'+c.bg+';color:'+c.fg+'"':'')+'>'+esc(h?String(h.icon||h.name.slice(0,2)).slice(0,3):'?')+'</span>';
}
function osBuild(){
  if(osEl)return;
  osEl=document.createElement('div');osEl.className='os';osEl.id='os';
  osEl.innerHTML='<div class="os-wall"></div>'
   +'<div class="os-menubar"><b>Itsukis</b><span>File</span><span>Window</span><span>Help</span><div class="mr"><span>􀊫</span><span id="osMacClock"></span></div></div>'
   +'<div class="os-icons" id="osIcons"></div>'
   +'<div class="os-win" id="osWin"><div class="os-bar" id="osBar"><span class="wi"><img data-ic alt=""></span><b id="osTitle">Itsukis Hub</b>'
     +'<div class="os-ctl"><button data-w="min" type="button" title="Minimise">&#9472;</button><button data-w="max" type="button" title="Maximise">&#9723;</button><button data-w="close" type="button" title="Close">&#10005;</button></div></div>'
     +'<div class="os-body" id="osBody"></div></div>'
   +'<div class="os-start" id="osStart"><input class="osq" id="osQ" placeholder="Search apps, games and hubs…" autocomplete="off" spellcheck="false">'
     +'<h6>Pinned</h6><div class="os-grid" id="osPins"></div><h6>Recent</h6><div class="os-rec" id="osRec"></div>'
     +'<div class="os-pw"><div class="who"><i>🙂</i><span id="osUser">Guest</span></div><div class="pwb">'
       +'<button type="button" data-p="reload" title="Restart">⟳</button><button type="button" data-p="blank" title="Reopen in about:blank">🚀</button><button type="button" data-p="off" title="Shut down (closes the tab)">⏻</button></div></div></div>'
   +'<div class="os-tb" id="osTb"><div class="os-mid" id="osMid"></div><div class="os-tray"><span title="Network">📶</span><span title="Sound">🔊</span><span title="Battery">🔋</span>'
     +'<button class="os-clock" id="osClock" type="button"></button></div></div>';
  document.body.appendChild(osEl);
  osWin=$('#osWin',osEl);
  $$('img[data-ic]',osEl).forEach(i=>i.src=ICON);

  /* desktop icons */
  const icons=[{k:'main',n:"Itsuki's Chat Hub",h:MAIN_ITEM}].concat(OS_SHORT.map(([k,e,n])=>({k,n,e})))
    .concat([{k:'dl',n:'Download Launcher',e:'⬇️'},{k:'bin',n:'Recycle Bin',e:'🗑️'}]);
  $('#osIcons',osEl).innerHTML=icons.map(i=>'<button class="os-icn" type="button" data-os="'+i.k+'">'
    +(i.h?osGl(i.h):'<span class="gl">'+i.e+'</span>')+'<span>'+esc(i.n)+'</span></button>').join('');

  /* taskbar */
  $('#osMid',osEl).innerHTML='<button class="os-tbtn os-sb" id="osStartBtn" type="button" title="Start">'
    +'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M3 3h8.5v8.5H3zM12.5 3H21v8.5h-8.5zM3 12.5h8.5V21H3zM12.5 12.5H21V21h-8.5z"/></svg></button>'
    +'<button class="os-tbtn" data-os="win" id="osWinBtn" type="button" title="Itsukis Hub"><span class="gl"><img data-ic alt=""></span></button>'
    +OS_SHORT.map(([k,e,n])=>'<button class="os-tbtn" data-os="'+k+'" type="button" title="'+n+'">'+e+'</button>').join('')
    +'<button class="os-tbtn" data-os="main" type="button" title="Launch the Chat Hub">💬</button>';
  $$('img[data-ic]',osEl).forEach(i=>i.src=ICON);

  /* clicks */
  osEl.addEventListener('click',e=>{
    const w=e.target.closest('.os-ctl button');
    if(w){const a=w.dataset.w;if(a==='max')osWin.classList.toggle('max');else osWin.classList.add('hide');osSync();return}
    const p=e.target.closest('[data-p]');
    if(p){
      const a=p.dataset.p;osStart(false);
      if(a==='reload'){toast('Restarting…');setTimeout(()=>location.reload(),400)}
      else if(a==='blank'){if(blankGo(true))abDone();else abBlocked()}
      else{toast('Shutting down…');setTimeout(killTab,500)}
      return;
    }
    if(e.target.closest('#osStartBtn')){osStart();return}
    const k=e.target.closest('[data-os]');
    if(k){
      const a=k.dataset.os;osStart(false);
      if(a==='main'){osWin.classList.add('hide');osSync();mainFlow()}
      else if(a==='dl'){dlLauncher()}
      else if(a==='bin'){toast('Nothing in here 🗑️')}
      else if(a==='win'){osShow()}
      else{osShow();go(a)}
      return;
    }
    const h=e.target.closest('[data-k]');
    if(h&&byKey[h.dataset.k]){osStart(false);launch(byKey[h.dataset.k]);return}
    if(e.target.closest('#osClock')){toast(now().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:'numeric'}));return}
    if(e.target===osEl||e.target.classList.contains('os-wall'))osStart(false);
  });

  /* start menu search */
  const q=$('#osQ',osEl);
  q.oninput=()=>osPins(q.value);
  q.onkeydown=e=>{
    if(e.key==='Escape'){osStart(false);return}
    if(e.key==='Enter'){const l=searchMatch(q.value);if(l.length){osStart(false);launch(l[0])}}
  };

  /* drag the window by its title bar */
  const bar=$('#osBar',osEl);let dx=0,dy=0,drag=false;
  bar.addEventListener('pointerdown',e=>{
    if(e.target.closest('.os-ctl'))return;
    if(osWin.classList.contains('max'))return;
    drag=true;bar.classList.add('drag');bar.setPointerCapture(e.pointerId);
    const r=osWin.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;
  });
  bar.addEventListener('pointermove',e=>{
    if(!drag)return;
    const mx=Math.max(-40,Math.min(innerWidth-120,e.clientX-dx)),my=Math.max(0,Math.min(innerHeight-80,e.clientY-dy));
    osWin.style.left=mx+'px';osWin.style.top=my+'px';
  });
  const up=e=>{if(!drag)return;drag=false;bar.classList.remove('drag');try{bar.releasePointerCapture(e.pointerId)}catch(_){}};
  bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);
  bar.addEventListener('dblclick',e=>{if(!e.target.closest('.os-ctl'))osWin.classList.toggle('max')});
}
function osPins(q){
  const box=$('#osPins');if(!box)return;
  const list=(q&&q.trim())?searchMatch(q).slice(0,18):[MAIN_ITEM].concat(ALL.filter(h=>h.group==='Apps By Suki'&&!h.main).slice(0,11));
  box.innerHTML=list.length?list.map(h=>'<button class="os-app" type="button" data-k="'+esc(h.key)+'">'+osGl(h)+'<span>'+esc(h.name)+'</span></button>').join('')
    :'<div style="grid-column:1/-1;padding:16px;text-align:center;color:var(--muted);font-size:13px">Nothing found</div>';
}
function osRecent(){
  const box=$('#osRec');if(!box)return;
  const f=rec().map(k=>byKey[k]).filter(Boolean).slice(0,5);
  box.innerHTML=f.length?f.map(h=>'<button type="button" data-k="'+esc(h.key)+'">'+osGl(h)+'<span>'+esc(h.name)+'</span></button>').join('')
    :'<span style="padding:6px 9px;font-size:12.5px;color:var(--muted)">Things you open show up here.</span>';
}
function osStart(on){
  const m=$('#osStart');if(!m)return;
  const want=on===undefined?!m.classList.contains('on'):!!on;
  m.classList.toggle('on',want);
  if(want){osPins('');osRecent();const u=$('#osUser');if(u)u.textContent=store.get('nick','Guest')||'Guest';const q=$('#osQ');if(q){q.value='';setTimeout(()=>q.focus(),60)}}
}
function osShow(){if(osWin){osWin.classList.remove('hide');osSync()}}
function osSync(){const b=$('#osWinBtn');if(b)b.classList.toggle('on',!!osWin&&!osWin.classList.contains('hide'))}
function osClock(){
  const c=$('#osClock');if(!c)return;
  const n=now(),h24=store.get('h24',true);
  c.innerHTML=esc(n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hour12:!h24}))+'<small>'+esc(n.toLocaleDateString([],{month:'numeric',day:'numeric',year:'numeric'}))+'</small>';
  const m=$('#osMacClock');if(m)m.textContent=n.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})+'  '+n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hour12:!h24});
}
function applyOS(){
  const on=osOn();
  if(on){
    osBuild();
    osEl.dataset.skin=store.get('osSkin','win11');
    osEl.dataset.wall=store.get('osWall','bloom');
    const shell=$('.shell'),body=$('#osBody');
    if(shell&&body&&shell.parentNode!==body)body.appendChild(shell);
    ROOT.classList.add('os-mode');
    osShow();osClock();clearInterval(osT);osT=setInterval(osClock,15000);
  }else{
    ROOT.classList.remove('os-mode');clearInterval(osT);osT=0;
    const shell=$('.shell');
    if(shell&&osEl&&shell.parentNode!==document.body){const t=$('#totop');document.body.insertBefore(shell,t||null)}
    if(osEl){osStart(false)}
  }
  try{ind.done=false;ind();segs.forEach(s=>s.place())}catch(_){}
  dotSync(true);                     /* the desktop has its own wallpaper */
}

