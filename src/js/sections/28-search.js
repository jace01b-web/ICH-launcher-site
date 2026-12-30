/* ===================== SEARCH =====================
   One box for everything: apps, pages, themes, and every setting. Empty, it offers what you used last. */
let sSel=-1,sRows=[],sDeb=0;
/* pages, themes, settings and things to do. Built when first needed: the lists it reads exist by then */
let sCmds=null;
function searchCmds(){
  if(sCmds)return sCmds;
  const set=(name,cat,desc,kw,row)=>({name,desc,kw,ic:(SETCATS.find(c=>c[0]===cat)||[])[1]||'cog',type:'Setting',run:()=>{go('set');showCat(cat);if(row)setFlash(row)}});
  sCmds=[
    ...TABS.map(([k,ic,,n])=>({name:n,desc:'Go to '+n,ic,type:'Page',run:()=>go(k,{top:true})})),
    ...[...EVERYDAY,...holidayOrder()].map(k=>({name:TH[k].n+' theme',desc:k==='ocean'?'Waves at sunset':EVERYDAY.includes(k)?'Everyday theme':'Holiday theme',kw:'background wallpaper color '+(k==='rain'?'dark night ':'')+(k==='ocean'?'waves sea':''),ic:'palette',type:'Theme',run:()=>pickTheme(k)})),
    {name:'Quick hide',desc:'Cover the launcher right now',kw:'panic boss wikipedia cloak pause',ic:'hide',type:'Action',run:()=>quickHide('button')},
    {name:'Open in a new tab',desc:'A second launcher',kw:'separate',ic:'tab',type:'Action',run:openTabDialog},
    {name:'Download launcher',desc:'A file that always opens the newest version',ic:'dl',type:'Action',run:dlLauncher},
    {name:'Watch the intro',desc:'The Sukis Cove video',kw:'movie video film trailer cinematic replay',ic:'play',type:'Action',run:introReplay},
    {name:'Ocean sound',desc:'Waves and gulls in the background',kw:'sea noise ambient audio music relax',ic:'waves',type:'Action',run:()=>seaSet(!seaOn())},
    {name:'What’s new',desc:'What changed in '+LVER,kw:'update changelog version',ic:'spark',type:'Action',run:wnOpen},
    ...SETCATS.map(([k,ic,l])=>set(l,k,'Settings page','options preferences')),
    set('Accent','appearance','The color of buttons and highlights','colour','Accent'),set('Interface size','appearance','Make everything smaller or bigger','zoom scale chromebook','Interface size'),
    set('Font','appearance','The typeface','text','Font'),set('Holiday themes','themes','Turn them on automatically','auto','Automatically apply holiday themes'),
    set('Background quality','themes','1080p to still','video lag laggy slow performance','Quality'),set('Frame rate','effects','30, 60, 120 or unlimited','fps lag smooth hz slow','Frame rate'),
    set('Click effect','effects','A ring and sparks when you click','tap cursor mouse','Click effect'),set('Smooth scrolling','effects','Glide when you use a mouse wheel','','Smooth scrolling'),set('Effects','effects','Off, subtle or full','animations motion lag laggy slow performance','Effects'),
    set('Opening animation','effects','Splash, big wave, eruption and more','intro start startup load splash wave','When the launcher opens'),
    set('Interface sounds','effects','Swishes between tabs and quiet button sounds','ui click swish audio volume mute noise sound effects sfx','Interface sounds'),
    set('Opening sound','effects','Off, quiet, normal or loud','volume mute audio noise splash startup intro','Opening sound'),
    set('Launch delay','behavior','Wait before an app opens','seconds'),
    set('Website cloak','privacy','What your tab looks like','wikipedia algebra tab title icon disguise','Mode'),set('Hide shortcut','privacy','The key that hides the launcher','key k panic','Shortcut'),
    set('24-hour clock','clock','13:00 or 1:00 PM','time am pm','24-hour clock'),set('Nickname','personal','The name in your greeting','name','Nickname'),set('Clear cache','advanced','Download games again','storage reset','Clear the game cache')
  ];
  sCmds.forEach((c,i)=>{c.key='cmd'+i});
  return sCmds;
}
/* go to a setting and point at it */
function setFlash(title){
  const r=$$('.setpane.on .setrow').find(x=>{const b=$('.lbl b',x);return b&&b.textContent===title});if(!r)return;
  setTimeout(()=>{ssTo(scrollY+r.getBoundingClientRect().top-innerHeight*.32);r.classList.add('flash');setTimeout(()=>r.classList.remove('flash'),1500)},380);
}
function searchClose(){
  const box=$('#sres');if(box)box.hidden=true;
  const q=$('#q');if(q){q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
}
function searchPanel(v){
  const box=$('#sres'),bar=$('#sbarTop'),q=$('#q');if(!box||!q)return;
  const t=String(v).trim(),out=[];sRows=[];
  if(bar)bar.classList.toggle('filled',!!t);
  const head=h=>out.push('<div class="sres-h">'+h+'</div>');
  const row=h=>{
    const i=sRows.push(h)-1;
    out.push('<button class="row" id="sr'+i+'" role="option" type="button" data-i="'+i+'">'+(h.run?'<span class="sr-i">'+svgi(h.ic)+'</span>':art(h))
      +'<span class="nm2"><b>'+hlName(h.name,t)+'</b><small>'+esc(h.desc||'')+'</small></span><span class="ty">'+(h.type||TYPE[h.sec]||'App')+'</span><span class="sr-go">'+svgi('enter')+'</span></button>');
  };
  if(!t){
    const r=rec().map(k=>byKey[k]).filter(Boolean).slice(0,4),c=searchCmds();
    if(r.length){head('Recent');r.forEach(row)}
    head('Try');(r.length?[]:[MAIN_ITEM,ALL.find(h=>h.halcyon)]).filter(Boolean).forEach(row);
    ['Ocean theme','Frame rate','Website cloak'].forEach(n=>{const x=c.find(k=>k.name===n);if(x)row(x)});
  }else{
    const a=sRank(ALL,t),c=sRank(searchCmds(),t),first=!a.length||(c.length&&c[0][0]>a[0][0]+4);
    const apps=()=>{if(!a.length)return;head('Apps');a.slice(0,first?4:6).forEach(x=>row(x[2]));if(a.length>(first?4:6))out.push('<button class="sr-all" type="button" data-all="1">See all '+a.length+' in Games</button>')};
    const cmds=()=>{if(!c.length)return;head('Themes and settings');c.slice(0,first?6:3).forEach(x=>row(x[2]))};
    if(first){cmds();apps()}else{apps();cmds()}
    if(!sRows.length)out.push('<div class="none"><b>Nothing matches “'+esc(t)+'”</b><small>Check the spelling, or try one word.</small></div>');
  }
  const was=box.hidden;box.innerHTML=out.join('');box.hidden=false;box.scrollTop=0;
  if(was){box.classList.remove('in');void box.offsetWidth;box.classList.add('in')}
  q.setAttribute('aria-expanded','true');
  sSel=-1;if(t&&sRows.length)searchMark(0);else q.removeAttribute('aria-activedescendant');
}
function searchMark(i){
  const box=$('#sres'),rows=$$('.row',box);if(!rows.length)return;
  sSel=(i+rows.length)%rows.length;
  rows.forEach((r,k)=>{r.classList.toggle('sel',k===sSel);r.setAttribute('aria-selected',k===sSel)});
  const rw=rows[sSel],t=rw.offsetTop,b=t+rw.offsetHeight;
  if(sSel===0)box.scrollTop=0;else if(t<box.scrollTop+6)box.scrollTop=t-6;else if(b>box.scrollTop+box.clientHeight-6)box.scrollTop=b-box.clientHeight+6;
  $('#q').setAttribute('aria-activedescendant',rw.id);
}
function searchTake(i){
  const h=sRows[i];if(!h)return;
  const q=$('#q');q.value='';$('#sbarTop').classList.remove('filled');searchClose();q.blur();
  if(h.run)h.run();else launch(h);
}
function searchKeys(e){
  const box=$('#sres');if(!box)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.target.value){e.target.value='';searchPanel('')}else{searchClose();e.target.blur()}return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(box.hidden)searchPanel(e.target.value);else searchMark(sSel+(e.key==='ArrowDown'?1:sSel<0?0:-1))}
  else if(e.key==='Enter'){e.preventDefault();clearTimeout(sDeb);if(e.target.value.trim()&&sNorm(e.target.value)!==searchKeys.v){searchPanel(e.target.value)}if(sSel>=0)searchTake(sSel)}
  else if(e.key==='Tab')searchClose();
}
function wireSearch(q){
  if(!q)return;
  q.oninput=()=>{clearTimeout(sDeb);const v=q.value;$('#sbarTop').classList.toggle('filled',!!v.trim());sDeb=setTimeout(()=>{searchKeys.v=sNorm(v);searchPanel(v)},40)};
  q.onfocus=()=>{searchKeys.v=sNorm(q.value);searchPanel(q.value)};
  q.onkeydown=searchKeys;
  const c=$('#qClear');if(c)c.onclick=()=>{q.value='';searchPanel('');q.focus()};
}
/* the list hangs below the bar, outside #stage, so it handles its own clicks. Preventing mousedown keeps the cursor in the box */
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#sres'))e.preventDefault()});
document.addEventListener('click',e=>{
  const box=$('#sres');if(!box||!e.target.closest)return;
  if(e.target.closest('#sres')){
    const r=e.target.closest('.row');if(r){searchTake(+r.dataset.i);return}
    if(e.target.closest('[data-all]')){libQ=$('#q').value.trim();libQ=libQ.toLowerCase();libSec='all';$('#q').value='';$('#sbarTop').classList.remove('filled');searchClose();$('#q').blur();if(at==='lib'){libFresh();ssTo(0)}else go('lib',{top:true})}
    return;
  }
  if(!box.hidden&&!e.target.closest('#sbarTop'))searchClose();
});
document.addEventListener('pointermove',e=>{const r=e.target.closest&&e.target.closest('#sres .row');if(r&&+r.dataset.i!==sSel)searchMark(+r.dataset.i)},{passive:true});
