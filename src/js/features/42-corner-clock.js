/* ======== js_timechip.js ======== */
/* ===================== THE CLOCK =====================
   The big clock on Home, and behind it the date changer the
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
  heroPaint();
  if(!TCW||TCW.hidden)return;
  const n=now(),sec=store.get('secs',true);
  setT('timeNow',tcFmt(n,sec));
  const on=dateOvOn();
  const flag=$('#timeFlag');if(flag)flag.hidden=!on;
  TCW.classList.toggle('ov',on);
  if(TCB)TCB.title=dateOvOn()
    ?'Showing '+n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:'numeric'})+' — click to change'
    :'Clock and date';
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
  if(at==='home')fillHomeDynamic();
  tcPaint();if(!TCP.hidden){tcMonth(0);tcChips()}
}
/* ---- the menu: a month, the next holidays, two switches ---- */
const TCM={y:0,m:0,el:null};
const tcDay=()=>dateOvOn()?dateOv:iso(new Date());
/* dir: 1 or -1 slides to another month, 0 stays */
function tcMonth(dir){
  const box=$('#tpCal'),y=TCM.y,m=TCM.m;if(!box)return;
  const hol={};[y-1,y,y+1].forEach(q=>instances(q).forEach(h=>{hol[iso(new Date(+h.p))]=TH[h.k].n}));
  const first=D(y,m,1).getDay(),today=iso(new Date()),sel=tcDay();let h='',at0=-1;
  for(let i=0;i<42;i++){const d=D(y,m,i-first+1),k=iso(d);if(k===sel)at0=i;
    h+='<button type="button" data-d="'+k+'" class="'+(d.getMonth()===m?'':'o')+(k===today?' t':'')+(hol[k]?' h':'')+(k===sel?' s':'')+'"'+(hol[k]?' title="'+esc(hol[k])+'"':'')+'>'+d.getDate()+'</button>'}
  const lab=D(y,m,1).toLocaleDateString([],{month:'long',year:'numeric'}),old=TCM.el;
  setT('tpMonth',lab);
  const place=e=>{const i=$('.tp-sel',e);if(!i)return;const w=(box.clientWidth-32)/7;i.style.width=w-6+'px';i.style.height='38px';i.style.display=at0<0?'none':'';i.style.transform='translate3d('+(at0%7*w+3)+'px,'+((at0/7|0)*42+2)+'px,0)'};
  if(!dir&&old&&old.dataset.k===y+'-'+m){          /* same month: only the marker moves */
    old.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('s',i===at0));place(old);return;
  }
  slideEnd('month');
  const e=document.createElement('div');e.className='tp-m';e.dataset.k=y+'-'+m;e.innerHTML='<i class="tp-sel" style="transition:none"></i>'+h;
  box.appendChild(e);place(e);TCM.el=e;requestAnimationFrame(()=>{const i=$('.tp-sel',e);if(i)i.style.transition=''});
  if(old&&dir&&effects()!=='off')slide('month',old,e,'x',dir,box.clientWidth,()=>old.remove());else if(old)old.remove();
}
function tcTurn(d){const x=D(TCM.y,TCM.m+d,1);TCM.y=x.getFullYear();TCM.m=x.getMonth();tcMonth(d)}
/* pick a day; the month turns to it if it is in another one */
function tcPick(k){
  const today=iso(new Date()),d=new Date((k||today)+'T12:00:00'),y=d.getFullYear(),m=d.getMonth(),dir=Math.sign((y-TCM.y)*12+m-TCM.m);
  TCM.y=y;TCM.m=m;dateOv=k&&k!==today?k:'';if(dir)tcMonth(dir);
  tcApply(k&&k!==today?k:'');
}
function tcChips(){
  const box=$('#tpChips');if(!box)return;
  const n=new Date(),d0=D(n.getFullYear(),n.getMonth(),n.getDate());
  box.innerHTML=(dateOvOn()?'<button type="button" class="back" data-d="">Back to today</button>':'')+holidayOrder().map(k=>{const x=nearest(k,n);return x&&+x.p>=+d0?[k,x]:null}).filter(Boolean).slice(0,dateOvOn()?2:3).map(([k,x])=>{
    const days=Math.round((D(x.p.getFullYear(),x.p.getMonth(),x.p.getDate())-d0)/864e5);
    return '<button type="button" data-d="'+iso(new Date(+x.p))+'"><span aria-hidden="true">'+TH[k].e+'</span>'+esc(TH[k].n)+'<small>'+(days===0?'Today':days===1?'Tomorrow':days<60?'in '+days+' days':x.p.toLocaleDateString([],{month:'short',day:'numeric'}))+'</small></button>';
  }).join('');
}
function tcOpts(){
  [['#tp24',store.get('h24',true)],['#tpHol',autoHol()]].forEach(([q,on])=>{const b=$(q);if(b)b.setAttribute('aria-checked',on?'true':'false')});
}
/* beside the clock, or under it when there is no room */
function tcPlace(){
  const c=$('#heroClock');if(!c)return;const r=c.getBoundingClientRect(),z=uiScale(),side=r.right+24+340*z<innerWidth;
  TCP.style.left=(side?r.right/z+26:14)+'px';TCP.style.top=Math.max(84,side?r.top/z-34:r.bottom/z+12)+'px';
}
let tcAn=null;
function tcOpen(){
  if(!TCP||!TCW||TCW.hidden)return;
  if(tcAn){tcAn.onfinish=null;tcAn.cancel();tcAn=null}
  TCP.hidden=false;TCW.classList.add('open');tcPlace();
  const d=new Date(tcDay()+'T12:00:00');TCM.y=d.getFullYear();TCM.m=d.getMonth();
  if(TCM.el){TCM.el.remove();TCM.el=null}
  tcOpts();tcChips();tcMonth(0);tcPaint();
  if(effects()==='off')return;
  TCP.animate([{opacity:0,transform:'translate3d(-18px,0,0) scale(.86)'},{opacity:1,offset:.35},{opacity:1,transform:'none'}],{duration:560,easing:GLIDE});
  [...TCP.children].forEach((e,i)=>e.animate([{opacity:0,transform:'translate3d(0,22px,0)'},{opacity:1,transform:'none'}],{duration:560,delay:50+i*38,easing:GLIDE,fill:'backwards'}));
}
function tcClose(){
  if(!TCP||TCP.hidden||tcAn)return;
  if(TCW)TCW.classList.remove('open');
  if(effects()==='off'){TCP.hidden=true;return}
  tcAn=TCP.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(-10px,0,0) scale(.93)'}],{duration:170,easing:'ease-in',fill:'forwards'});
  tcAn.onfinish=()=>{TCP.hidden=true;tcAn.cancel();tcAn=null};
}
function tcToggle(){TCP&&(TCP.hidden||tcAn)?tcOpen():tcClose()}

/* the big clock on Home opens it */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#heroClock')){e.stopPropagation();tcToggle()}},true);
if(TCP){
  TCP.addEventListener('click',e=>{
    e.stopPropagation();
    const d=e.target.closest('[data-d]');if(d){tcPick(d.dataset.d);return}
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='tpPrev')tcTurn(-1);else if(b.id==='tpNext')tcTurn(1);
    else if(b.id==='tp24'){store.set('h24',!store.get('h24',true));tcOpts();tick();qpClock();tcPaint();syncClockPane()}
    else if(b.id==='tpHol'){store.set('autoHoliday',!autoHol());tcOpts();applyTheme({burst:true});if(at==='home')fillHomeDynamic()}
  });
  addEventListener('scroll',()=>{if(!TCP.hidden)tcClose()},{passive:true});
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
  if(e.key==='Escape'&&TCP&&!TCP.hidden)tcClose()
},true);


