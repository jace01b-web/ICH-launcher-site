/* ===================== SMOOTH SCROLLING =====================
   A mouse wheel moves the page in jumps; this glides it there instead. A touchpad (every Chromebook has one) already
   scrolls smoothly in the browser itself, faster than any script could, so it is left alone: the listener that steps in
   is only added once a real mouse wheel has been seen, and it ignores small touchpad steps. */
const SS={raf:0,pos:0,to:0,v:0,last:0};
const ssOK=()=>store.get('smooth',true)!==false&&effects()!=='off';
function ssStop(){cancelAnimationFrame(SS.raf);SS.raf=0;SS.v=0}
/* a spring with no bounce: it picks up speed and settles, and another notch of the wheel only bends the path, so there
   is never a jerk */
function ssFrame(t){
  const dt=Math.min(.04,Math.max(.001,(t-SS.last)/1000)),w=17;SS.last=t;
  const x=SS.pos-SS.to,k=Math.exp(-w*dt),q=(SS.v+w*x)*dt;
  SS.pos=SS.to+(x+q)*k;SS.v=(SS.v-w*q)*k;
  if(Math.abs(SS.to-SS.pos)<.5&&Math.abs(SS.v)<12){SS.pos=SS.to;SS.v=0}
  scrollTo({top:SS.pos,behavior:'instant'});
  SS.raf=SS.pos===SS.to?0:requestAnimationFrame(ssFrame);
}
function ssTo(y){
  if(!ssOK()){ssStop();scrollTo({top:y,behavior:'instant'});return}
  SS.to=Math.max(0,Math.min(SS.raf?SS.max:(SS.max=scMax()),y));
  if(!SS.raf){SS.pos=scrollY;SS.v=0;SS.last=performance.now();SS.raf=requestAnimationFrame(ssFrame)}
}
const ssWheel=e=>e.deltaMode===1||(!e.deltaX&&Math.abs(e.deltaY)>=50&&Math.abs(e.wheelDeltaY||0)%120===0);
/* a list or dialog that scrolls by itself keeps its own scrolling */
function ssInner(el){
  for(;el&&el!==document.body&&el.nodeType===1;el=el.parentElement)
    if(el.scrollHeight>el.clientHeight+2&&/auto|scroll/.test(getComputedStyle(el).overflowY))return true;
  return false;
}
function ssOnWheel(e){
  if(e.defaultPrevented||e.ctrlKey||e.shiftKey||!ssOK())return;
  if(!ssWheel(e)){ssStop();return}
  if(!SS.raf&&(ROOT.classList.contains('covered')||ROOT.classList.contains('app-open')||ROOT.style.overflow==='hidden'||$$('.modal-bg.show').length||ssInner(e.target)))return;
  e.preventDefault();
  ssTo((SS.raf?SS.to:scrollY)+(e.deltaMode===1?e.deltaY*40:e.deltaY)*1.15);
}
addEventListener('wheel',function first(e){
  if(!ssWheel(e))return;
  removeEventListener('wheel',first);addEventListener('wheel',ssOnWheel,{passive:false});
},{passive:true});
/* grabbing the scrollbar, a key or a finger takes over at once */
['pointerdown','keydown','touchstart'].forEach(n=>addEventListener(n,ssStop,{passive:true,capture:true}));
