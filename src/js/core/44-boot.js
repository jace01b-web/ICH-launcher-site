/* ======== js_boot.js ======== */
/* ===================== BOOT ===================== */
(function boot(){
  /* ("Halloween off" from the very first launcher is honoured by migrateTheme) */
  applyDesign();
  applyEffects();
  renderNav();
  renderTopbar();
  const h=(location.hash||'').slice(1);
  go(ORD.includes(h)?h:(ORD.includes(store.get('startTab','home'))?store.get('startTab','home'):'home'));
  /* an invite link opens the Chat Hub right away, inside the launcher (no pop-up to be blocked) */
  if(PENDING_INVITE)setTimeout(()=>{try{pushRecent(MAIN_ITEM);launchMainFrame()}catch(_){}},400);
  badge();
  applyOS();
  /* Measure the document before the first background paint, then keep
     watching it. The boot screen is still up at this point, so the page is
     already laid out and scrollHeight is real rather than a guess. */
  pageSync(true);
  dotSync(true);
  pageWatch();
  tcSync();
  const k=$('#qpKey');if(k)k.textContent=keyLabel(pauseKey());
  const ql=$('#qpLogo');if(ql)ql.innerHTML=ichMark({label:'ICH'});
  const bi=$('#bootImg');if(bi&&!bi.firstChild)bi.innerHTML=ichMark({label:'ICH'});
  const bootEl=$('#boot');
  if(bootEl){
    const t0=performance.now(),bar=$('.bbar i',bootEl),msg=$('#bootMsg');
    if(msg)msg.textContent='Getting things ready…';
    requestAnimationFrame(()=>{bar.style.width='42%'});
    const fonts=(document.fonts&&document.fonts.ready)
      ?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,600))])
      :Promise.resolve();
    fonts.then(()=>{
      bar.style.width='100%';
      const wait=Math.max(0,320-(performance.now()-t0));
      setTimeout(()=>{
        try{ind.done=false;ind();segs.forEach(x=>x.place());setInd.done=false;setInd()}catch(e){console.error(e)}
        bootEl.classList.add('done');ROOT.classList.remove('booting');
        setTimeout(()=>bootEl.remove(),500);
        bootReady();
        hmGate(()=>{obAuto();wnAuto()});    /* 3.4: the holiday-music question comes before the tour */
      },wait);
    });
  }else{ROOT.classList.remove('booting');bootReady();hmGate(()=>{obAuto();wnAuto()})}
  /* Boot is over: release anything waiting on READY (an Auto launch), and
     fetch the cloak's real icon in the background so the next launched tab
     already has it. */
  function bootReady(){
    try{readyRes()}catch(_){}
    try{if(cloakOn())cloakIconResolve(cloakSite()).then(()=>navKeySync())}catch(_){}
  }
})();
})();
