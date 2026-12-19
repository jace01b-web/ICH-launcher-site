/* ======== js_perf_guard.js ======== */
/* ===================== PERFORMANCE GUARD (3.4.1) =====================
   Frosted glass is by far the most expensive thing the launcher draws: every
   glass panel blurs whatever is behind it, and on a school Chromebook with a
   holiday scene behind it that can halve the frame rate.

   So, once per browser, a few seconds after the launcher has settled, it times
   three seconds of frames. If the computer is clearly struggling AND the person
   has never chosen a Glass setting themselves, Glass is switched to Light (the
   same option in Settings › Appearance) and a toast says so. Anyone who picked
   a Glass setting keeps it, and it is never measured again after the first
   decision. (The Christmas snow has its own, separate probe.)            */
const PG_KEY='perf.checked';
function pgBusy(){
  return document.hidden||hmCovered()||ROOT.classList.contains('ob-open')||ROOT.classList.contains('booting')
    ||$$('.modal-bg.show').length>0||launching;
}
function pgRun(tries){
  if(store.get(PG_KEY,false)===true)return;
  if(store.get('look.blur',null)!==null){store.set(PG_KEY,true);return}     /* chosen by hand: leave it */
  if(pgBusy()){if((tries||0)<40)setTimeout(()=>pgRun((tries||0)+1),5000);return}
  const fr=[];let last=0;const end=performance.now()+3000;
  const step=t=>{
    if(last)fr.push(t-last);last=t;
    if(t<end&&!document.hidden)requestAnimationFrame(step);
    else{
      if(fr.length<15||document.hidden||pgBusy()){setTimeout(()=>pgRun((tries||0)+1),5000);return}
      fr.sort((a,b)=>a-b);
      const med=fr[fr.length>>1],p90=fr[Math.floor(fr.length*.9)];
      store.set(PG_KEY,true);
      if(med>24||p90>48){
        lookSet('blur','low');
        try{showCat&&at==='set'&&setCat==='appearance'&&showCat('appearance',{keep:true})}catch(_){}
        toast('Switched Glass to Light so the launcher runs smoothly on this computer. Change it in Settings › Appearance.');
      }
    }
  };
  requestAnimationFrame(step);
}
READY.then(()=>setTimeout(pgRun,6000));
