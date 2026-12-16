/* ===================== THE CHAT HUB ITSELF ===================== */
let launching=false;
function setStatus(kind,msg){
  const box=$('#modeBox'),st=$('#modeStatus');if(!box||!st)return;
  if(!kind){box.classList.remove('busy');st.classList.remove('err');return}
  box.classList.add('busy');st.classList.toggle('err',kind==='err');
  $('#modeStatusTxt').textContent=msg;$('#modeRetry').hidden=kind!=='err';
}
function openModeModal(){if(ROOT.classList.contains('app-open'))return;setStatus(null);modalShow($('#modeBg'))}
function closeModeModal(){const bg=$('#modeBg');if(bg){modalHide(bg);setStatus(null)}}
/* full-screen frame inside this tab */
async function launchMainFrame(){
  if(launching)return;
  launching=true;openModeModal();
  setStatus('load','Loading '+MAIN_APP.name+'…');
  let text;
  try{text=await fetchApp()}
  catch(e){launching=false;setStatus('err','Couldn’t load '+MAIN_APP.name+'.');return}
  const f=document.createElement('iframe');f.id='appFrame';f.title=MAIN_APP.name;
  f.setAttribute('allow','fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; geolocation; encrypted-media; picture-in-picture');
  f.setAttribute('allowfullscreen','');
  let done=false,t;
  const reveal=()=>{
    if(done)return;done=true;clearTimeout(t);
    closeModeModal();
    requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.add('show')));
    ROOT.classList.add('app-open');launching=false;
    identitySync();coverSync();
  };
  handOffInvite(f,window);ichUpdates(f,window,t=>{text=t});
  f.onload=reveal;t=setTimeout(reveal,12000);f.srcdoc=text;document.body.appendChild(f);
  const bar=document.createElement('div');bar.className='appbar';bar.id='appBar';
  bar.innerHTML='<button type="button" data-a="app">'+svgi('dl')+'<span>App</span></button>'
   +'<button type="button" data-a="l">'+svgi('dl')+'<span>Launcher</span></button>'
   +'<button type="button" class="x" data-a="x">'+svgi('x')+'<span>Close</span></button>';
  bar.onclick=e=>{
    const a=e.target.closest('button');if(!a)return;
    if(a.dataset.a==='app')downloadText(slug(MAIN_APP.name)+'.html',text);
    else if(a.dataset.a==='l')dlLauncher();
    else{f.remove();bar.remove();ROOT.classList.remove('app-open');launching=false;setStatus(null);identitySync();coverSync()}
  };
  document.body.appendChild(bar);
}
async function openMainInTab(waitReady){
  if(launching)return;
  launching=true;
  const win=openBlank();
  if(!win){launching=false;popupBlocked(MAIN_ITEM);return}
  try{win.document.open();win.document.write(SPLASH(MAIN_APP.name));win.document.close()}catch(_){}
  stampIdentity(win);
  cloakAfterLaunch();
  toast('Opened in a new tab. Loading '+MAIN_APP.name+'…','load');
  armTrouble(MAIN_ITEM);
  if(waitReady&&!READY_DONE)await READY;
  const content=fetchApp();content.catch(()=>{});
  await new Promise(r=>setTimeout(r,loadDelay()));
  try{
    const text=await content;
    if(!win.closed){
      const f=win.document.createElement('iframe');f.id='app';f.title=cloakOn()?cloakSite().t:MAIN_APP.name;
      f.setAttribute('allow','fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; geolocation; encrypted-media; picture-in-picture');
      f.setAttribute('allowfullscreen','');
      let shown=false;const show=()=>{if(shown)return;shown=true;f.classList.add('in')};
      f.addEventListener('load',show);setTimeout(show,2500);
      handOffInvite(f,win);ichUpdates(f,win);
      f.srcdoc=text;win.document.body.appendChild(f);void f.offsetWidth;
      stampIdentity(win,false);
    }
  }catch(e){toast('Failed to load '+MAIN_APP.name,'err')}
  launching=false;
}
function mainFlow(){
  pushRecent(MAIN_ITEM);
  const m=openMode();
  /* Auto in a launcher that is already running in about:blank: this page is
     the destination, so the hub opens full-screen here rather than in another
     blank tab. Every other case already lands in an about:blank wrapper. */
  if(m==='viewer'||(m==='auto'&&autoBlankOn()&&inBlank()))launchMainFrame();
  else openMainInTab(m==='auto');
}
/* ICH invite links: https://<launcher>/#invite=CODE. The launcher opens the Chat Hub straight away
   and, once the hub says it is ready ({type:'ich:ready'}), hands it the code ({type:'ich:open'}).
   The hub shows its own "Join server?" preview - nothing is joined without the person pressing
   Accept. The hub only listens when the launcher's address is in its CFG.LAUNCHER_ORIGINS. */
const PENDING_INVITE=(function(){try{const m=/(?:^#|&)invite=([A-Za-z0-9]{4,32})(?:&|$)/.exec(location.hash||'');return m?m[1]:''}catch(_){return ''}})();
let inviteHandedOff=false;
function handOffInvite(f,host){
  if(!PENDING_INVITE||inviteHandedOff)return;
  const on=e=>{
    if(inviteHandedOff||!f.contentWindow||e.source!==f.contentWindow||!e.data||e.data.type!=='ich:ready')return;
    inviteHandedOff=true;host.removeEventListener('message',on);
    try{f.contentWindow.postMessage({type:'ich:open',invite:PENDING_INVITE},'*')}catch(_){}
    try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  };
  try{host.addEventListener('message',on)}catch(_){}
}

