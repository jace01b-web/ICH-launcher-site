/* ===================== HOME ===================== */
const GREET=h=>h<5?['Up late','🦉']:h<12?['Good morning','☀️']:h<18?['Good afternoon','🌤️']:['Good evening','🌙'];
function tilesHtml(){
  const t=(cls,h,b)=>'<div class="tile '+cls+'">'+(h?'<h4>'+h+'</h4>':'')+b+'</div>';
  return '<div class="tiles">'
  +t('w-cal','','<div id="calBox"></div>')
  +t('','Today','<div class="row2"><div class="ringw"><svg class="rg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" pathLength="100" style="stroke:rgba(255,255,255,.12)"/><circle id="rp" cx="40" cy="40" r="34" pathLength="100" stroke="var(--ac)" stroke-dasharray="100" stroke-dashoffset="100" stroke-linecap="round"/></svg><b id="dp"></b></div><div><span class="v">of the day is gone</span><span class="v" id="dl"></span></div></div>')
  +'<div class="tile hol" id="holTile" role="button" tabindex="0" title="Open theme settings"><h4>Next holiday</h4><div class="row2"><span class="em2" id="he"></span><div><b class="w-b" id="hn"></b><span class="v" id="hdays"></span></div></div></div>'
  +t('','Moon','<div class="row2"><span class="em2" id="me"></span><div><b class="w-b" id="mn"></b><span class="v" id="mi"></span></div></div>')
  +t('','Around the world',TZ.map((z,i)=>'<div class="wc"><span>'+z[0]+'</span><b id="wc'+i+'"></b></div>').join(''))
  +t('','Time left','<div class="wc"><span>This month</span><b id="mp"></b></div><div class="bar"><i id="mb"></i></div><div class="wc" style="margin-top:12px"><span>This year</span><b id="yp"></b></div><div class="bar"><i id="yb"></i></div>')
  +t('','Your stats','<div class="nums"><div><b id="st1"></b><span class="v">opened</span></div><div><b id="st2"></b><span class="v">favorites</span></div><div><b id="stLib">'+ALL.length+'</b><span class="v">in the library</span></div></div>')
  +'</div>';
}
/* this month, like the calendar on Halcyon's desktop. A dot is a holiday */
function calDraw(){
  const box=$('#calBox');if(!box)return;
  const n=now(),y=n.getFullYear(),m=n.getMonth(),key=y+'-'+m+'-'+n.getDate();if(box.dataset.k===key)return;box.dataset.k=key;
  const hol={};instances(y).forEach(h=>{if(h.p.getFullYear()===y&&h.p.getMonth()===m)hol[h.p.getDate()]=TH[h.k].n});
  const first=D(y,m,1).getDay(),days=D(y,m+1,0).getDate(),prev=D(y,m,0).getDate();let c='';
  for(let i=0;i<Math.ceil((first+days)/7)*7;i++){const d=i-first+1;
    c+=d<1?'<i class="o">'+(prev+d)+'</i>':d>days?'<i class="o">'+(d-days)+'</i>':'<i class="'+(d===n.getDate()?'t':'')+(hol[d]?' h':'')+'"'+(hol[d]?' title="'+esc(hol[d])+'"':'')+'>'+d+'</i>'}
  box.innerHTML='<div class="cal-h">'+n.toLocaleDateString([],{month:'long',year:'numeric'})+'</div><div class="cal">'+['S','M','T','W','T','F','S'].map(x=>'<s>'+x+'</s>').join('')+c+'</div>';
}
/* What the Chat Hub really has (checked against v1.30.0). Update this when the site changes. */
const SITE_FEATURES=[
  ['globe','Servers','Join the main server, find others in Discover, or make your own with channels, roles and invites.'],
  ['chat','DMs & friends','Add friends, message them one on one or start a group DM. People you don’t know land in Message Requests.'],
  ['mic','Voice & video','Voice channels and calls for up to 99 people, with cameras and screen sharing.'],
  ['camera','Photos, GIFs & files','Take a photo right in the chat, or send GIFs and files up to 20 MB (100 MB with Nitro).'],
  ['user','Your profile','Avatar decorations, frames, effects, nameplates and name styles, plus presets to switch between looks.'],
  ['ticket','Daily Spin & Orbs','Spin once a day for Orbs and spend them in the shop. Nitro gets a second spin.'],
  ['spark','Surge AI','A private AI chat built into the site, made to work on school Chromebooks.'],
  ['trophy','Friday game night','Vote on the game every Friday at 6 PM Central. It starts at 7:30.'],
  ['music','Music','Upload up to 15 of your own songs, or play one in Halcyon and it shows on your profile.']
];
/* The clock, made the way Halcyon's is: each digit by itself, so only the ones that change move */
function heroPaint(){
  const e=$('#heroT');if(!e)return;const n=now();
  const t=n.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:!store.get('h24',true)}).replace(/[^\d:]/g,''),was=e.dataset.t||'';
  if(t!==was){
    e.dataset.t=t;const same=was.length===t.length;
    if(!same||!e.firstChild)e.innerHTML=[...t].map(c=>c===':'?'<span class="nc-colon"><i></i><i></i></span>':'<span class="nc-d">'+c+'</span>').join('');
    else [...t].forEach((c,i)=>{if(c===was[i])return;const d=document.createElement('span');d.className='nc-d nc-in';d.textContent=c;e.replaceChild(d,e.children[i])});
  }
}
const FOOT='<footer class="foot">'
 +'<div class="foot-card"><span class="fc-i">'+ichMark({label:'Sukis Chat Hub'})+'</span><div><b>Sukis Cove</b><span>Version '+LVER+' · made by <strong>Jace</strong></span></div></div>'
 +'<div class="tqq"><span class="tqq-badge">TQQ</span><div class="tqq-txt"><small>Name inspiration</small><b>The Quintessential Quintuplets</b></div>'
 +'<div class="tqq-sis" aria-hidden="true"><i style="background:#ff9ec4"></i><i style="background:#b78cff"></i><i style="background:#5aa9ff"></i><i style="background:#5ee08a"></i><i style="background:#ff5d73"></i></div></div>'
 +'<div class="foot-keys"><kbd>1</kbd>–<kbd>5</kbd> sections · <kbd>/</kbd> search · <kbd>Esc</kbd> close</div></footer>';

/* The face of the hub: the drawn ICH mark. (The embedded photo,
   window.__ICON, is what the picture entries fall back to.) */
function brandArt(label){return ichMark({label:label||'Sukis Chat Hub'})}
function featCard(){
  const chips=[['globe','Servers'],['chat','DMs'],['mic','Voice & video'],['ticket','Daily Spin'],['spark','Surge AI']];
  return '<section class="feat"><i class="xm-cap" aria-hidden="true"></i>'
   +'<div class="fi">'+brandArt("Sukis Chat Hub")+'</div>'
   +'<div class="fb"><span class="tagline"><i></i>Main site</span><h3>Sukis Chat Hub</h3>'
     +'<p>Servers, DMs, voice and video calls, profiles you can deck out, and a free spin every day. Sign in with your account and jump straight into chat.</p>'
     +'<div class="chips">'+chips.map(([i,t])=>'<span>'+svgi(i)+esc(t)+'</span>').join('')+'</div></div>'
   +'<div class="fa">'
     +'<button class="btn pri wide launch" id="mainGo" type="button">'+svgi('rocket')+'<span>Launch Chat Hub</span></button>'
     +'<span class="fnote" id="mainNote"></span>'
     +'<button class="dlcard" id="homeDl" type="button" aria-label="Download the auto-updating launcher">'
       +'<span class="dli">'+svgi('dl','i-dl')+svgi('check','i-ok')+'</span>'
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
   when (the greeting), the main site, Halcyon, your own things (favorites and recent),
   Suki's games, then the at-a-glance tiles and the main-site tour. */
/* one of Suki's games, a different one every day. The X closes today's; Settings > Personalization turns it off for good */
const pickDay=()=>now().toDateString();
function pickCard(list){
  const l=list.filter(hasArt);if(!l.length||store.get('pickOn',true)===false||store.get('pickShut','')===pickDay())return '';
  const n=now(),day=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5),h=l[(day*7)%l.length];
  return '<div class="pick-w"><button class="pick" type="button" data-k="'+esc(h.key)+'"><span class="cv">'+art(h)+'</span><span><small>Today’s pick</small><b>'+esc(h.name)+'</b><span class="pk-go">'+svgi('play')+'Play</span></span></button><button class="pick-x" type="button" aria-label="Close today’s pick" title="Close">'+svgi('x')+'</button></div>';
}
function pickClose(){
  store.set('pickShut',pickDay());const w=$('.pick-w');if(!w)return;
  const gone=()=>w.remove();
  if(effects()==='off')gone();else w.animate([{opacity:1,scale:1},{opacity:0,scale:.95,translate:'0 8px'}],{duration:220,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'}).onfinish=gone;
  toast('Closed. New pick tomorrow');
}
function renderHome(){
  const sukis=ALL.filter(h=>h.group==='Apps By Suki');
  const hor=sukis.find(h=>h.arena),rest=sukis.filter(h=>!h.arena&&!h.main);
  const h=[];
  h.push('<div class="wrap">');
  h.push('<header class="hero4">'
    +'<div class="h4-clock"><p id="greetDate"></p><button class="h4-time" id="heroClock" type="button" title="Clock and date" aria-label="Clock. Show the launcher another day" aria-haspopup="dialog"><span id="heroT"></span></button><p class="h4-info" id="greetLine"></p></div>'
    +'<div class="h4-side">'+pickCard(rest)
    +'<div class="h4-row"><span class="h3-hol" id="greetHol" hidden></span><button class="xm-gift" id="xmGift" type="button" hidden><span aria-hidden="true">🎁</span>Open a gift</button><button class="xm-gift ny-boom" id="nyBoom" type="button" hidden><span aria-hidden="true">🎆</span>Light the fireworks</button></div></div></header>');
  h.push(featCard());
  if(hor)h.push(arena(hor));                 /* Halcyon, right under the Chat Hub */
  h.push(loadNote());
  h.push('<div class="quick">'
    +'<section class="qpanel"><div class="qh"><h3>Jump back in</h3></div><div class="jumps" id="homeRec"></div></section>'
    +'<section class="qpanel"><div class="qh"><h3>Favorites</h3><a data-go="favs">See all</a></div><div class="favrs" id="homeFav"></div></section>'
    +'</div>');
  h.push('<div class="sec-h"><h3>'+modeIc('games')+'Suki’s Games<i>'+rest.length+'</i></h3><a data-go="lib">All hubs &amp; games</a></div>');
  h.push('<div class="covers">'+rest.map(cover).join('')+'</div>');
  h.push('<div class="sec-h"><h3>'+modeIc('spark')+'At a glance</h3></div>');
  h.push(tilesHtml());
  h.push('<div class="sec-h"><h3>'+modeIc('layers')+'What’s on the main site</h3></div>');
  h.push('<section class="feats">'+SITE_FEATURES.map(([i,t,d])=>
    '<div class="opt"><span class="op-i">'+svgi(i)+'</span><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p></div>').join('')+'</section>');
  h.push(FOOT);
  h.push('</div>');
  $('#s-home').innerHTML=h.join('');
  fillHomeDynamic();
}
function fillHomeDynamic(){
  const n=now(),t=TH[curKey]||TH[THEME_DEF];
  const nick=store.get('nick','Guest');
  const g=GREET(n.getHours());
  const gl=$('#greetLine');
  if(gl){
    gl.innerHTML=esc(g[0])+(nick&&nick!=='Guest'?', <span class="gname">'+esc(nick)+'</span>':'');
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
  const nh=nextHoliday(n);
  if(nh&&$('#he')){const T=TH[nh.k];$('#he').textContent=T.e;$('#hn').textContent=T.n;
    $('#hdays').textContent=nh.days?(nh.days===1?'Tomorrow':'in '+nh.days+' days'):'Today'}
  const ht=$('#hth');if(ht){const r=curRes||resolveTheme();ht.textContent=t.e+' '+t.n+' theme'+(r.auto?' · auto':'')}
  const mn=$('#mainNote');
  if(mn){
    mn.innerHTML=svgi('tab')+'Opens in an about:blank tab';
  }
  const hf=$('#homeFav');
  if(hf){const f=fav().map(k=>byKey[k]).filter(Boolean).slice(0,8);
    hf.innerHTML=f.map(favRow).join('');hf.closest('.qpanel').hidden=!f.length}
  const hr=$('#homeRec');
  if(hr){const f=rec().map(k=>byKey[k]).filter(Boolean).slice(0,4);
    hr.innerHTML=f.map(jump).join('');hr.closest('.qpanel').hidden=!f.length}
  calDraw();tick();
}
window._onTheme=()=>{if(at==='home')fillHomeDynamic();if(at==='set')refreshThemeUI()};

