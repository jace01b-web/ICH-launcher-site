/* ======== js_timechip.js ======== */
/* ===================== THE CLOCK IN THE CORNER =====================
   A small readout at the bottom-left, and behind it the date changer the
   launcher has always had as ?date=YYYY-MM-DD. Setting a date here writes
   the same `dateOv` that now() reads, so the seasonal themes, the dashboard
   tiles, Quick Pause and the desktop taskbar all move together — there is no
   second clock and no second time system.

   The 24-hour and seconds switches write the very same storage keys the
   Clock settings page uses (h24, secs), so the two stay in step whichever
   one you change.                                                        */
const TCW=$('#timeWrap'),TCB=$('#timeChip'),TCP=$('#timePop');

function tcFmt(n,withSec){
  return n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',
    second:withSec?'2-digit':undefined,hour12:!store.get('h24',true)});
}
function tcPaint(){
  if(!TCW||TCW.hidden)return;
  const n=now(),sec=store.get('secs',true);
  setT('timeNow',tcFmt(n,sec));
  const on=dateOvOn();
  const flag=$('#timeFlag');if(flag)flag.hidden=!on;
  TCW.classList.toggle('ov',on);
  if(TCB)TCB.title=dateOvOn()
    ?'Showing '+n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:'numeric'})+' — click to change'
    :'Clock and date';
  if(!TCP.hidden){
    setT('tpTime',tcFmt(n,sec));
    setT('tpDate',n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:'numeric'})
      +(dateOvOn()?' · showing another day':''));
  }
}
/* Modern only: Classic has its own header and its own clock tile. */
function tcSync(){
  if(!TCW)return;
  TCW.hidden=false;
  tcPaint();
}

const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
/* Everything that reads the clock, refreshed in one go. */
function tcApply(v){
  dateOv=v||'';
  store.set('dateOv',dateOv);
  curKey=null;                       /* let the auto theme re-decide for the new date */
  applyTheme({instant:true});
  {const sg=$('#sg');if(sg)sg.innerHTML=''}   /* another date reorders the calendar: rebuild it */
  refreshThemeUI&&refreshThemeUI();
  tick();qpClock();
  if(typeof osClock==='function')osClock();
  if(at==='home')fillHomeDynamic();
  tcPaint();tcChips();
  const inp=$('#tpDay');if(inp)inp.value=dateOvOn()?dateOv:iso(new Date());
}
/* The next few holidays, so the themes can be looked at without waiting for
   the calendar to come round to them. */
function tcChips(){
  const box=$('#tpChips');if(!box)return;
  const today=iso(new Date());
  const items=holidayOrder().slice(0,5).map(k=>{
    const nx=nearest(k,new Date());if(!nx)return null;
    const d=iso(new Date(+nx.p)),t=TH[k];
    return '<button type="button" data-d="'+d+'" class="'+(dateOv===d?'on':'')+'">'
      +(t&&t.e?'<span aria-hidden="true">'+t.e+'</span>':'')+esc((t&&t.n)||k)+'</button>';
  }).filter(Boolean);
  box.innerHTML='<button type="button" data-d="" class="'+(dateOvOn()?'':'on')
    +'"><span aria-hidden="true">📅</span>Today</button>'+items.join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const d=b.dataset.d;
    tcApply(d&&d!==today?d:'');
    toast(d&&d!==today?'Showing '+new Date(d+'T12:00:00').toLocaleDateString([],{month:'long',day:'numeric'}):'Back to today');
  });
}
function tcOpts(){
  const a=$('#tp24'),b=$('#tpSec');
  if(a)a.setAttribute('aria-checked',store.get('h24',true)?'true':'false');
  if(b)b.setAttribute('aria-checked',store.get('secs',true)?'true':'false');
}
function tcOpen(){
  if(!TCP||!TCW||TCW.hidden)return;
  TCP.hidden=false;TCW.classList.add('open');
  if(TCB)TCB.setAttribute('aria-expanded','true');
  const inp=$('#tpDay');if(inp)inp.value=dateOvOn()?dateOv:iso(new Date());
  tcOpts();tcChips();tcPaint();
}
function tcClose(){
  if(!TCP)return;
  TCP.hidden=true;
  if(TCW)TCW.classList.remove('open');
  if(TCB)TCB.setAttribute('aria-expanded','false');
}
function tcToggle(){TCP&&TCP.hidden?tcOpen():tcClose()}

if(TCB)TCB.onclick=e=>{e.stopPropagation();tcToggle()};
if(TCP){
  TCP.addEventListener('click',e=>e.stopPropagation());
  const day=$('#tpDay');
  if(day)day.onchange=()=>{
    const v=day.value;
    tcApply(/^\d{4}-\d{2}-\d{2}$/.test(v)&&v!==iso(new Date())?v:'');
  };
  const td=$('#tpToday');if(td)td.onclick=()=>tcApply('');
  const a=$('#tp24');if(a)a.onclick=()=>{
    store.set('h24',!store.get('h24',true));tcOpts();tick();qpClock();
    if(typeof osClock==='function')osClock();
    tcPaint();syncClockPane();
  };
  const b=$('#tpSec');if(b)b.onclick=()=>{
    store.set('secs',!store.get('secs',true));tcOpts();tick();tcPaint();syncClockPane();
  };
}
/* If the Clock settings page happens to be open, move its switches too. */
function syncClockPane(){
  [['t24','h24'],['tsec','secs']].forEach(([id,key])=>{
    const b=$('#'+id);if(!b)return;
    const on=!!store.get(key,true);
    b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
  });
}
document.addEventListener('click',()=>{if(TCP&&!TCP.hidden)tcClose()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&TCP&&!TCP.hidden){tcClose();if(TCB)TCB.focus()}
},true);


