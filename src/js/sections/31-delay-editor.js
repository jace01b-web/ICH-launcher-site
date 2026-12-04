/* ===================== LAUNCH DELAY EDITOR ===================== */
/* Same storage key and the same 0–60 second range as 1.x, with the recommended
   value still 6. It controls how long the new tab shows the launcher's own
   loading screen before the app itself loads. */
function delayPanel(){
  const v=Math.round(loadDelay()/1000);
  return '<div class="delay" id="delayBox">'
   +'<div class="dhead"><span class="dic">'+svgi('clock')+'</span>'
     +'<span class="dtx"><b>Launch delay</b><small>How long a new tab shows the loading screen before the app loads.</small></span>'
     +'<span class="dval"><span id="dlyVal">'+v+'</span><s>s</s></span></div>'
   +'<div class="drow">'
     +'<button class="stp" id="dlyMinus" type="button" aria-label="One second less">'+svgi('minus')+'</button>'
     +'<input type="range" id="dlyRange" min="0" max="60" step="1" value="'+v+'" aria-label="Launch delay in seconds">'
     +'<button class="stp" id="dlyPlus" type="button" aria-label="One second more">'+svgi('plus')+'</button>'
     +'<input type="number" id="dlyIn" min="0" max="60" step="1" inputmode="numeric" value="'+v+'" aria-label="Launch delay in seconds">'
   +'</div>'
   +'<div class="dfoot">'
     +'<button class="pill" id="dlyRec" type="button">Recommended: '+DELAY_REC+'s</button>'
     +'<button class="pill" id="dlyZero" type="button">No delay</button>'
     +'<button class="pill" id="dlyReset" type="button">'+svgi('refresh')+'Reset</button>'
   +'</div></div>';
}
function wireDelay(){
  const box=$('#delayBox');if(!box)return;
  const rng=$('#dlyRange'),num=$('#dlyIn'),val=$('#dlyVal'),rec=$('#dlyRec'),minus=$('#dlyMinus'),plus=$('#dlyPlus');
  const cur=()=>Math.round(loadDelay()/1000);
  const clamp=n=>Math.max(0,Math.min(60,Math.round(Number(n)||0)));
  const paint=n=>{
    if(rng.value!==String(n))rng.value=n;
    if(document.activeElement!==num&&num.value!==String(n))num.value=n;
    val.textContent=n;
    rng.style.setProperty('--p',(n/60*100)+'%');
    rec.classList.toggle('on',n===DELAY_REC);
    rec.innerHTML=n===DELAY_REC?svgi('check')+'Recommended':'Recommended: '+DELAY_REC+'s';
    minus.disabled=n<=0;plus.disabled=n>=60;
  };
  /* one writer, so no duplicated listeners and no invalid value ever stored */
  const set=n=>{n=clamp(n);store.set('delay',n);paint(n)};
  paint(cur());
  rng.oninput=()=>set(rng.value);
  num.oninput=()=>{if(num.value==='')return;set(num.value)};
  num.onchange=()=>set(num.value===''?DELAY_REC:num.value);
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
  minus.onclick=()=>set(cur()-1);
  plus.onclick=()=>set(cur()+1);
  rec.onclick=()=>{set(DELAY_REC);toast('Launch delay set to '+DELAY_REC+'s')};
  $('#dlyZero').onclick=()=>{set(0);toast('Launch delay off')};
  $('#dlyReset').onclick=()=>{set(DELAY_REC);toast('Launch delay reset to '+DELAY_REC+'s')};
}

