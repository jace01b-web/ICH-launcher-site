/* ===================== HOME ===================== */
const GREET=h=>h<5?['Still up','🦉']:h<12?['Good morning','☀️']:h<18?['Good afternoon','🌤️']:['Good evening','🌙'];
function tilesHtml(){
  return '<div class="tiles">'
  +'<div class="tile s2" style="--i:1"><h4>'+svgi('clock')+'Right now</h4><div class="big" id="hc"></div><span class="v" id="hd"></span><span class="v" id="hth"></span></div>'
  +'<div class="tile" style="--i:2"><h4>'+svgi('chart')+'Today</h4><div class="row2"><div class="ringw"><svg class="rg" viewBox="0 0 80 80"><defs><linearGradient id="rgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ac,#6366f1)"/><stop offset="1" style="stop-color:var(--ac2,#8b5cf6)"/></linearGradient></defs><circle cx="40" cy="40" r="34" pathLength="100" style="stroke:var(--s3,rgba(255,255,255,.1))"/><circle id="rp" cx="40" cy="40" r="34" pathLength="100" stroke="url(#rgg)" stroke-dasharray="100" stroke-dashoffset="100" stroke-linecap="round"/></svg><b id="dp"></b></div><div><span class="v" style="margin:0">of the day is gone</span><span class="v" id="dl"></span></div></div></div>'
  +'<div class="tile hol" id="holTile" style="--i:3" role="button" tabindex="0" title="Open theme settings"><h4>'+svgi('spark')+'Next holiday</h4><div class="row2"><span class="em2" id="he"></span><div><b id="hn" style="font-size:16px"></b><span class="v" id="hdays"></span></div></div></div>'
  +'<div class="tile s2" style="--i:4"><h4>'+svgi('calendar')+'This week <span id="wn"></span></h4><div class="wk" id="wk">'+'MTWTFSS'.split('').map(x=>'<i>'+x+'</i>').join('')+'</div><span class="v" id="we"></span></div>'
  +'<div class="tile" style="--i:5"><h4>'+svgi('calendar')+'This month</h4><div class="big" id="mp"></div><div class="bar"><i id="mb"></i></div><span class="v" id="ml"></span></div>'
  +'<div class="tile" style="--i:6"><h4>'+svgi('calendar')+'This year</h4><div class="big" id="yp"></div><div class="bar"><i id="yb"></i></div><span class="v" id="yl"></span></div>'
  +'<div class="tile" style="--i:7"><h4>'+svgi('moon')+'Moon</h4><div class="row2"><span class="em2" id="me"></span><div><b id="mn" style="font-size:14.5px"></b><span class="v" id="mi"></span></div></div><div class="wc" style="margin-top:11px"><span>Next full moon</span><b id="mf"></b></div><div class="wc"><span>Next new moon</span><b id="mnn"></b></div></div>'
  +'<div class="tile s2" style="--i:8"><h4>'+svgi('globe')+'Around the world</h4>'+TZ.map((z,i)=>'<div class="wc"><span>'+z[0]+'</span><b id="wc'+i+'"></b></div>').join('')+'</div>'
  +'<div class="tile" style="--i:9"><h4>'+svgi('clock')+'Your clock</h4><b id="pd" style="font-size:17px"></b><span class="v" id="tz"></span><span class="v" id="off"></span><div class="wc" style="margin-top:8px"><span>Local date</span><b id="iso"></b></div><div class="wc"><span>Unix time</span><b id="ux"></b></div></div>'
  +'<div class="tile s2" style="--i:10"><h4>'+svgi('spark')+'Daily nudge</h4><p class="quote" id="qt"></p></div>'
  +'<div class="tile s2" style="--i:11"><h4>'+svgi('chart')+'Your stats</h4><div class="nums"><div><b id="st1" style="font-size:24px"></b><span class="v">things opened</span></div><div><b id="st2" style="font-size:24px"></b><span class="v">favorites</span></div></div><span class="v" id="st3"></span></div>'
  +'</div>';
}
const SITE_FEATURES=[
  ['globe','Itsukis Chat','Global chat, private rooms and announcements. Up to 10 images per message and @pings.'],
  ['chat','Itsuki DMs','Private chats with a friend request system.'],
  ['music','Music player','Search songs and play them while you chat, with a seekable progress bar.'],
  ['ticket','VIP Lounge & Daily Spin','A VIP room, Legend and Star roles, and a daily spin for rewards.'],
  ['gift','Seasonal passes','Level up for titles, badges and glowing name effects everyone can see.'],
  ['cog','Settings','Style your bubbles, set a personal background, tune blur and add pronouns.']
];
const FOOT='<footer class="foot">'
 +'<div class="foot-card"><span class="fc-i">'+ichMark({label:'ICH'})+'</span><div><b>Itsukis Chat Hub Launcher</b><span>Version '+LVER+' · made by <strong>Jace</strong></span></div></div>'
 +'<div class="tqq"><span class="tqq-badge">TQQ</span><div class="tqq-txt"><small>Name inspiration</small><b>The Quintessential Quintuplets</b></div>'
 +'<div class="tqq-sis" aria-hidden="true"><i style="background:#ff9ec4"></i><i style="background:#b78cff"></i><i style="background:#5aa9ff"></i><i style="background:#5ee08a"></i><i style="background:#ff5d73"></i></div></div>'
 +'<div class="foot-keys"><kbd>1</kbd>–<kbd>5</kbd> sections · <kbd>/</kbd> search · <kbd>Esc</kbd> close</div></footer>';

/* The face of the hub: the drawn ICH mark. (The embedded photo,
   window.__ICON, is still used by the desktop mode's icons.) */
function brandArt(label){return ichMark({label:label||'ICH'})}
function featCard(){
  const chips=[['chat','Global chat'],['bell','DMs'],['music','Music'],['ticket','VIP & daily spin'],['gift','Seasonal passes']];
  return '<section class="feat"><i class="xm-cap" aria-hidden="true"></i>'
   +'<div class="fi">'+brandArt("Itsuki's Chat Hub")+'</div>'
   +'<div class="fb"><span class="tagline"><i></i>Main site</span><h3>Itsuki’s Chat Hub</h3>'
     +'<p>The global chat hub: rooms, DMs, music, the VIP lounge and seasonal passes. Sign in with your account and jump straight into chat.</p>'
     +'<div class="chips">'+chips.map(([i,t])=>'<span>'+svgi(i)+esc(t)+'</span>').join('')+'</div></div>'
   +'<div class="fa">'
     +'<button class="btn pri wide launch" id="mainGo" type="button">'+svgi('rocket')+'<span>Launch Chat Hub</span></button>'
     +'<span class="fnote" id="mainNote"></span>'
     +'<button class="dlcard" id="homeDl" type="button" aria-label="Download the auto-updating launcher">'
       +'<span class="dli"><svg class="i-dl" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.dl+'"/></svg>'
       +'<svg class="i-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.check+'"/></svg></span>'
       +'<span class="dlt"><b>Download Launcher</b><small>Auto-updating · always the latest</small></span>'
       +'<span class="dlgo">'+svgi('chevr')+'</span></button>'
   +'</div></section>';
}
/* A quiet line on the dashboard about the wait, so nobody has to find out the
   hard way that a blank tab for a few seconds is normal. It quotes the launch
   delay that is actually configured rather than a fixed number, and it is not
   shown at all when that delay is zero, because then there is nothing to
   explain. */
function loadNote(){
  const s=Math.round(loadDelay()/1000);
  if(!s)return '';
  return '<section class="loadnote">'
   +'<span class="ln-i">'+svgi('clock')+'</span>'
   +'<div class="ln-t"><b>Loading takes a moment</b>'
   +'<p>Apps typically take around <strong>'+s+' second'+(s===1?'':'s')+'</strong> to start. '
   +'Launch one, then leave it alone while it gets ready — a blank screen for a few seconds is normal, not a crash.</p></div>'
   +'<button class="ln-go" type="button" data-go="set" data-cat="behavior">Change'+svgi('chevr')+'</button>'
   +'</section>';
}
/* The dashboard reads top to bottom in order of what you came for: who and
   when (the greeting), the main site, your own things (favorites and recent),
   Suki's games, then the at-a-glance tiles and the main-site tour. */
function renderHome(){
  const sukis=ALL.filter(h=>h.group==='Apps By Suki');
  const hor=sukis.find(h=>h.arena),rest=sukis.filter(h=>!h.arena&&!h.main);
  const h=[];
  h.push('<div class="wrap">');
  h.push('<header class="ph hero3">'
    +'<div class="h3-top"><span class="h3-date" id="greetDate"></span><span class="h3-hol" id="greetHol" hidden></span><button class="xm-gift" id="xmGift" type="button" hidden><span aria-hidden="true">🎁</span>Open a gift</button><button class="xm-gift ny-boom" id="nyBoom" type="button" hidden><span aria-hidden="true">🎆</span>Light the fireworks</button></div>'
    +'<h2 id="greetLine">Home</h2><p id="greetSub"></p>'
    +'<div class="h3-stats" id="homeStats"></div></header>');
  h.push(featCard());
  h.push(loadNote());
  h.push('<div class="quick">'
    +'<section class="qpanel"><div class="qh"><h3>'+svgi('heart')+'Favorites</h3><a data-go="favs">See all '+svgi('chevr')+'</a></div><div class="miniList" id="homeFav"></div></section>'
    +'<section class="qpanel"><div class="qh"><h3>'+svgi('clock')+'Jump back in</h3></div><div class="miniList" id="homeRec"></div></section>'
    +'</div>');
  h.push('<div class="sec-h"><h3>'+modeIc('games')+'Suki’s Games<i>'+sukis.length+'</i></h3><a data-go="lib">All hubs &amp; games '+svgi('chevr')+'</a></div>');
  h.push('<div class="grid">'+(hor?arena(hor):'')+rest.map((x,i)=>card(x,i)).join('')+'</div>');
  h.push('<div class="sec-h"><h3>'+modeIc('spark')+'At a glance</h3></div>');
  h.push(tilesHtml());
  h.push('<div class="sec-h"><h3>'+modeIc('layers')+'What’s on the main site</h3></div>');
  h.push('<section class="feats">'+SITE_FEATURES.map(([i,t,d])=>
    '<div class="opt"><div class="ic">'+svgi(i)+'</div><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p></div>').join('')+'</section>');
  h.push(FOOT);
  h.push('</div>');
  $('#s-home').innerHTML=h.join('');
  fillHomeDynamic();
}
function fillHomeDynamic(){
  const n=now(),t=TH[curKey]||TH.default;
  const nick=store.get('nick','Guest');
  const g=GREET(n.getHours());
  const gl=$('#greetLine');
  if(gl){
    gl.innerHTML=esc(g[0])+(nick?', <span class="gname">'+esc(nick)+'</span>':'');
    const gs=$('#greetSub');
    if(gs)gs.textContent=ALL.length+' games, apps, hubs and proxies — all unlocked, no sign-in needed.';
  }
  const gd=$('#greetDate');if(gd)gd.textContent=n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
  /* the holiday greeting, while a holiday theme is on */
  const gh=$('#greetHol');
  if(gh){
    const on=seasonal(curKey)&&!!t.m;
    gh.hidden=!on;
    if(on){const r=curRes||resolveTheme();gh.textContent=curKey==='newyear'?nyCountdown():(t.special==='xmas'?xmCountdown():t.m)+(r.auto&&t.special!=='xmas'?' · applied automatically':'')}
  }
  const xg=$('#xmGift');if(xg)xg.hidden=!(seasonal(curKey)&&t.special==='xmas'&&themeFxOn());
  const nb=$('#nyBoom');if(nb)nb.hidden=!(curKey==='newyear'&&themeFxOn());
  const hs=$('#homeStats');
  if(hs){
    const r=curRes||resolveTheme();
    hs.innerHTML='<span>'+svgi('layers')+'<b>'+ALL.length+'</b> in the library</span>'
      +'<span>'+svgi('heart')+'<b>'+fav().length+'</b> favorite'+(fav().length===1?'':'s')+'</span>'
      +'<span>'+svgi('rocket')+'<b>'+store.get('opens',0)+'</b> opened</span>'
      +'<button type="button" class="h3-theme" data-go="set" data-cat="themes">'+t.e+' '+esc(t.n)+(r.auto?' · auto':'')+'</button>';
  }
  const nh=nextHoliday(n);
  if(nh&&$('#he')){const T=TH[nh.k];$('#he').textContent=T.e;$('#hn').textContent=T.n;
    $('#hdays').textContent=nh.days?(nh.days===1?'Tomorrow':'in '+nh.days+' days'):'Today'}
  const ht=$('#hth');if(ht){const r=curRes||resolveTheme();ht.textContent=t.e+' '+t.n+' theme'+(r.auto?' · auto':'')}
  const mn=$('#mainNote');
  if(mn){
    const m=openMode(),inside=m==='viewer'||(m==='auto'&&autoBlankOn()&&inBlank());
    mn.innerHTML=svgi(inside?'monitor':'tab')+(inside?'Opens inside the launcher':(m==='auto'&&autoBlankOn())?'Opens in an about:blank tab':'Opens in a new tab');
  }
  const hf=$('#homeFav');
  if(hf){const f=fav().map(k=>byKey[k]).filter(Boolean).slice(0,5);
    hf.innerHTML=f.length?f.map(mini).join(''):'<div class="qempty">'+svgi('heart')+'<span>Tap the heart on any game, hub or proxy to pin it here.</span></div>'}
  const hr=$('#homeRec');
  if(hr){const f=rec().map(k=>byKey[k]).filter(Boolean).slice(0,5);
    hr.innerHTML=f.length?f.map(mini).join(''):'<div class="qempty">'+svgi('clock')+'<span>Things you open show up here, newest first.</span></div>'}
  tick();
}
window._onTheme=()=>{if(at==='home')fillHomeDynamic();if(at==='set')refreshThemeUI()};

