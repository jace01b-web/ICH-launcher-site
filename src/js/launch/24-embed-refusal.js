/* ======== WHEN A SITE REFUSES TO BE EMBEDDED ========
   A site that sends `X-Frame-Options: DENY` or `Content-Security-Policy:
   frame-ancestors 'none'` is stopped by the browser before any of our code
   runs, and the frame is left empty.

   THE PART WORTH KNOWING: THIS CANNOT BE DETECTED.

   Not "is hard to detect" — cannot, and deliberately so. Every signal a page
   can reach is identical for a site that loaded fine across origins and a
   site that was refused:

       load event             fires for both
       contentDocument        null for both
       contentWindow          a Window for both
       .location.href         throws SecurityError for both
       .length / .origin      0 / throws, for both
       resource timing entry  present for both, all fields zeroed

   That is the same-origin policy doing its job: an embedder is not allowed to
   learn anything about a frame it does not own, and "did it render" is
   something. Every "detect X-Frame-Options" trick that claims otherwise
   either predates Chrome firing load for refused frames, or quietly relies on
   same-origin frames, where the question does not arise.

   So this does not guess. Three honest mechanisms instead:

     1 · KNOWN REFUSERS, up front. A launcher has a fixed catalogue, and the
         big sites that refuse framing are a known, stable list. Those go
         straight to the panel below without a pointless wait, and a
         catalogue entry can also carry noembed:true to say so explicitly.
     2 · NOTHING AT ALL, detected properly. A site that never fires load is a
         real, observable failure — a dead host, DNS gone, a network that
         dropped — and that is what the timeout below catches.
     3 · THE ESCAPE HATCH, for everything else. If a site refuses and is not
         on the list, the user sees a blank frame and the launcher genuinely
         does not know. So vHint puts a small "Nothing showing? Open in new
         tab" pill at the foot of the viewer a few seconds in. One tap, and a
         tab has no embedding rules to break.

   Which is the whole of "do not pretend every website can be embedded": say
   what is known, offer the way out, and never show a confident error about
   something the browser refused to tell us. */
const NOEMBED=[
  'google.com','www.google.com','accounts.google.com','docs.google.com',
  'youtube.com','www.youtube.com','m.youtube.com',
  'roblox.com','www.roblox.com',
  'discord.com','discord.gg','netflix.com','www.netflix.com',
  'facebook.com','www.facebook.com','instagram.com','www.instagram.com',
  'x.com','twitter.com','www.twitter.com','reddit.com','www.reddit.com',
  'amazon.com','www.amazon.com','github.com','www.github.com',
  'login.microsoftonline.com','outlook.com','outlook.office.com',
  'classroom.google.com','drive.google.com','mail.google.com',
  'tiktok.com','www.tiktok.com','twitch.tv','www.twitch.tv',
  'spotify.com','open.spotify.com','linkedin.com','www.linkedin.com'
];
function willRefuse(h){
  if(!h||h.repo||needsText(h))return false;   /* srcdoc cannot be refused */
  if(h.noembed)return true;
  let host='';
  try{host=new URL(h.url,location.href).hostname.toLowerCase().replace(/\.$/,'')}catch(_){return false}
  return NOEMBED.some(d=>host===d||host.endsWith('.'+d));
}
/* `why` is 'refused' when we know the site refuses framing, and 'silent' when
   the frame simply never answered. The wording differs because what we know
   differs — the second case is not claimed to be a refusal. */
function vBlocked(h,why){
  clearTimeout(vSlowT);clearTimeout(vHintT);
  vHintHide(true);
  const refused=why==='refused';
  setT('vLoadTxt',refused?(h.name+' can’t open inside the launcher')
                         :(h.name+' isn’t responding'));
  setT('vLoadSub',refused
    ? 'This site tells browsers it may not be shown inside another page. That is the site’s own rule, and nothing here can override it — but it opens normally in its own tab.'
    : 'Nothing came back from the site. It may be down, blocked on this network, or just very slow. Opening it in its own tab usually says more.');
  const bar=$('#vLoadBar'),sp=$('#vLoadSpin'),slow=$('#vLoadSlow'),act=$('#vLoadAct');
  if(bar)bar.hidden=true;
  if(sp)sp.style.display='none';
  if(slow)slow.hidden=true;
  if(act){
    act.innerHTML='<button class="btn pri sm" id="vOpenTab" type="button">'+svgi('ext')+'Open in new tab</button>'
                 +(refused?'':'<button class="btn sec sm" id="vRetry2" type="button">Try again</button>')
                 +'<button class="btn ghost sm" id="vGiveUp2" type="button">Back</button>';
    const o=$('#vOpenTab');if(o)o.onclick=()=>{openTab(h)};
    const r=$('#vRetry2');if(r)r.onclick=()=>viewerOpen(h);
    const g=$('#vGiveUp2');if(g)g.onclick=viewerClose;
  }
}
/* ---- the escape hatch ----
   It has to be shown without knowing whether anything is wrong, so the thing
   that matters is that it stops appearing once it clearly isn't needed. An
   app that has been sat in for half a minute is an app that loaded, so it is
   remembered as good and never prompts again — and so is one whose prompt
   the user dismissed. In practice that means it shows once for an app you
   have never opened, and after that only for the ones that really are blank.
   The list is a plain array in the same store as every other preference, so
   it survives a reload like the rest of them. */
let vHintT=0,vHintFor=null,vGoodT=0;
const vGood=()=>{const a=store.get('vOk',[]);return Array.isArray(a)?a:[]};
function vMarkGood(h){
  const k=h&&(h.key||h.url);
  if(!k)return;
  const a=vGood();
  if(a.indexOf(k)>=0)return;
  a.push(k);
  /* keep it from growing without bound; the oldest are the least useful */
  store.set('vOk',a.slice(-120));
}
function vHintShow(h){
  const el=$('#vHint');
  if(!el||!V.classList.contains('show'))return;
  if(vHintFor===h)return;            /* already offered for this app */
  const k=h&&(h.key||h.url);
  if(k&&vGood().indexOf(k)>=0)return;        /* known to work: say nothing */
  vHintFor=h;
  el.hidden=false;el.classList.remove('out');
  /* It is an offer, not a warning, so it takes itself away. */
  clearTimeout(vHintT);
  vHintT=setTimeout(()=>vHintHide(),14000);
}
function vHintHide(instant){
  const el=$('#vHint');
  if(!el)return;
  clearTimeout(vHintT);
  if(instant){el.hidden=true;el.classList.remove('out');return}
  if(el.hidden)return;
  el.classList.add('out');
  vHintT=setTimeout(()=>{el.hidden=true;el.classList.remove('out')},260);
}
let vCloseT=0;
async function viewerOpen(h){
  vCur=h;vText=null;const tok=++vTok;
  clearTimeout(vCloseT);
  if(!V.classList.contains('show')||V.classList.contains('closing'))vScroll=vScroll!=null?vScroll:(window.scrollY||window.pageYOffset||0);
  vHintHide(true);vHintFor=null;
  vIdent(h);
  vLoadReset(h.name);
  V.classList.remove('loaded','bare','closing');V.classList.add('show');
  lockScroll();coverSync();identitySync();
  vMoreSync();
  requestAnimationFrame(vBarSync);
  const f=vFresh();let done=false;
  const reveal=()=>{
    if(done||tok!==vTok)return;
    done=true;clearTimeout(vSlowT);clearTimeout(vBlockT);
    V.classList.add('loaded');        /* a fade, so nothing jumps */
  };
  f.addEventListener('load',()=>{
    if(!f.getAttribute('src')&&!f.srcdoc)return;     /* the initial blank */
    setTimeout(()=>{
      if(done||tok!==vTok)return;
      reveal();
      /* The frame has answered, and that is all we are allowed to know — see
         the long note above vBlocked. If this is a plain URL, offer the way
         out a few seconds in, in case what arrived was nothing; and if the
         app is still open well after that, take it as proof it works and
         stop offering for good. */
      if(!needsText(h)){
        clearTimeout(vHintT);
        vHintT=setTimeout(()=>{if(tok===vTok)vHintShow(h)},4200);
        clearTimeout(vGoodT);
        vGoodT=setTimeout(()=>{if(tok===vTok&&V.classList.contains('show'))vMarkGood(h)},30000);
      }
    },60);
  });
  clearTimeout(vBlockT);
  /* A site we already know refuses framing does not get a loading screen and
     a wait — it goes straight to the panel and the button that works. */
  if(willRefuse(h)){vBlocked(h,'refused');return}
  if(needsText(h)){
    /* srcdoc cannot be refused by a header, so this is only the backstop */
    vBlockT=setTimeout(reveal,20000);
    try{
      const text=await appText(h,h.repo?((fr,l)=>{if(tok===vTok)vLoadProgress(fr,l||'Loading',h.name)}):null);
      if(tok!==vTok)return;
      vText=h.repo?null:text;
      setT('vLoadTxt','Starting '+h.name+'…');
      f.srcdoc=text;rlWatch(h,f,()=>tok===vTok);
    }
    catch(e){if(tok!==vTok)return;vLoadError(h)}
  }else{
    f.src=h.url;
    /* Nothing at all came back. That is a real failure and genuinely
       observable, unlike a refusal. A working site answers long before this,
       and reveal() cancels the timer when it does. */
    vBlockT=setTimeout(()=>{if(!done&&tok===vTok)vBlocked(h,'silent')},12000);
  }
}
function viewerClose(){
  if(!V.classList.contains('show')||V.classList.contains('closing'))return;
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
  clearTimeout(vSlowT);clearTimeout(vBlockT);clearTimeout(vGoodT);
  vHintHide(true);vHintFor=null;
  ddClose(true);
  vTok++;
  /* 3.1: the viewer fades and settles out instead of vanishing. Opening
     another app mid-exit simply cancels the exit (see viewerOpen). */
  const fin=()=>{
    clearTimeout(vCloseT);
    V.classList.remove('show','bare','closing');
    lockScroll();coverSync();identitySync();
    /* Back to exactly where the launcher was. The section was never torn
       down — the viewer is a layer over it — so all that has to be put back
       is the scroll position. */
    if(vScroll!=null){const y=vScroll;vScroll=null;if(Math.abs((window.scrollY||0)-y)>1)scrollTo({top:y,behavior:'instant'})}
    setTimeout(()=>{if(!V.classList.contains('show')){vFresh();vCur=null}},300);
  };
  if(effects()==='off'){fin();return}
  V.classList.add('closing');
  identitySync();
  vCloseT=setTimeout(fin,200);
}
$('#vClose').onclick=viewerClose;
$('#vReload').onclick=()=>{if(vCur)viewerOpen(vCur)};
$('#vTab').onclick=()=>{if(vCur)openTab(vCur)};
$('#vExit').onclick=()=>{V.classList.remove('bare');vBarSync()};
$('#vHintTab').onclick=()=>{if(vCur)openTab(vCur);vHintHide()};
/* Dismissing it is the user saying the page is fine, so take them at their
   word and do not ask about this app again. */
$('#vHintX').onclick=()=>{if(vCur)vMarkGood(vCur);vHintHide()};
/* Fullscreen goes on the viewer, not on the iframe. Putting the iframe
   fullscreen takes the toolbar with it, so there is no way back out but the
   browser's own Escape. With the whole viewer fullscreen the bar stays, Back
   still works, and the app still fills the screen. If the browser refuses
   outright, `bare` hides the bar instead \u2014 the same effect without the API,
   which is what a phone that has no Fullscreen API ends up with. */
$('#vFull').onclick=()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement){
      (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      return;
    }
  }catch(_){}
  const req=V.requestFullscreen||V.webkitRequestFullscreen;
  if(!req){V.classList.add('bare');vBarSync();return}
  try{
    const p=req.call(V);
    if(p&&p.catch)p.catch(()=>{V.classList.add('bare');vBarSync()});
  }catch(_){V.classList.add('bare');vBarSync()}
};
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(vBarSync));
addEventListener('resize',()=>{if(V.classList.contains('show'))vBarSync()},{passive:true});

/* ---- the More menu ----
   The actions that do not earn a button of their own, in the same custom
   dropdown the rest of the launcher uses, so it matches whichever design is
   on. Rebuilt per app because what belongs on it depends on the app: a game
   made of many files cannot be saved as a single page, so that row is simply
   not offered rather than being offered and then refused. */
let vMore=null;
function vMoreSync(){
  const host=$('#vMoreHost');
  if(!host)return;
  if(vMore)vMore.close();
  host.innerHTML='';vMore=null;
  const items=[];
  if(vCur&&!vCur.repo)items.push({value:'dl',label:'Download this app as one page'});
  items.push({value:'dll',label:'Download the launcher'});
  items.push({sep:true});
  items.push({value:'tab',label:'Open in a new tab'});
  items.push({value:'reload',label:'Reload'});
  items.push({value:'bare',label:'Hide the toolbar'});
  items.push({sep:true});
  items.push({value:'close',label:'Back to the launcher'});
  vMore=dd(host,{
    label:'More actions',
    value:'',
    items:items,
    onChange:k=>{
      if(k==='dl'&&vCur)dlApp(vCur.name,vCur.url,vText);
      else if(k==='dll')dlLauncher();
      else if(k==='tab'&&vCur)openTab(vCur);
      else if(k==='reload'&&vCur)viewerOpen(vCur);
      else if(k==='bare'){V.classList.add('bare');vBarSync();toast('Toolbar hidden \u2014 use \u201cShow bar\u201d to bring it back')}
      else if(k==='close')viewerClose();
      /* nothing stays "selected" in an action menu, so the trigger is reset */
      if(vMore)vMore.set('',true);
    }
  });
  /* the trigger is an icon button, so it gets the three dots and a tooltip
     rather than the label of whichever row was last used */
  const t=$('.dd-t',host);
  if(t){
    t.innerHTML='<svg class="dd-cv" viewBox="0 0 24 24" aria-hidden="true" style="transform:none">'
      +'<circle cx="12" cy="5.5" r="1.65" fill="currentColor" stroke="none"/>'
      +'<circle cx="12" cy="12" r="1.65" fill="currentColor" stroke="none"/>'
      +'<circle cx="12" cy="18.5" r="1.65" fill="currentColor" stroke="none"/></svg>';
    t.title='More actions';
  }
}

