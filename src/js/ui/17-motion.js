/* ===================== MOTION =====================
   Everything that changes place in the launcher moves the same way: a spring that starts gently, gets there quickly
   and settles without a bounce. The curve is worked out once, below, and handed to CSS as --glide.

   slide() is how one view takes the place of another (pages, the lists in Games, Settings). The old and the new sit side by
   side like two frames of a film strip and the strip moves one frame, so nothing ever fades away and comes back.
   Only position changes, which the graphics chip does by itself. The new view is laid out and painted before the first
   frame moves, so there is no jerk at the start. */
const GLIDE=(()=>{
  const n=28,k=9.2,p=[];for(let i=0;i<=n;i++){const t=i/n;p.push((1-(1+k*t)*Math.exp(-k*t)).toFixed(4))}
  p[n]='1';const s='linear('+p.join(',')+')';
  try{return CSS.supports('transition-timing-function',s)?s:'cubic-bezier(.3,.7,.15,1)'}catch(_){return 'cubic-bezier(.3,.7,.15,1)'}
})();
document.documentElement.style.setProperty('--glide',GLIDE);
const SLIDE={};
/* group: only one slide runs per group, and a new one finishes the last at once, so fast clicking never piles up.
   axis 'x' or 'y', dir 1 (forward) or -1, dist in pixels. done() runs when the old one may go. */
function slide(group,old,neu,axis,dir,dist,done){
  slideEnd(group);
  const z=axis==='x',at=d=>z?'translate3d('+d+'px,0,0)':'translate3d(0,'+d+'px,0)';
  const S=SLIDE[group]={els:[old,neu].filter(Boolean),anims:[],done,over:false};
  if(old){old.style.willChange='transform';old.style.transform=at(0)}
  neu.style.willChange='transform';neu.style.transform=at(dir*dist);
  const go=()=>{
    if(S.over)return;
    const o={duration:620,easing:GLIDE,fill:'both'};
    if(old)S.anims.push(old.animate([{transform:at(0)},{transform:at(-dir*dist)}],o));
    const a=neu.animate([{transform:at(dir*dist)},{transform:at(0)}],o);S.anims.push(a);
    a.onfinish=()=>slideEnd(group,S);
    S.t=setTimeout(()=>slideEnd(group,S),900);
  };
  S.raf=requestAnimationFrame(()=>{S.raf=requestAnimationFrame(go)});
}
function slideEnd(group,only){
  const S=SLIDE[group];if(!S||(only&&only!==S)||S.over)return;
  S.over=true;delete SLIDE[group];cancelAnimationFrame(S.raf);clearTimeout(S.t);
  S.anims.forEach(a=>{a.onfinish=null;a.cancel()});
  S.els.forEach(e=>{e.style.transform='';e.style.willChange=''});
  if(S.done)S.done();
}
/* ---- one tab for another, without the page jumping ----
   Used by Games and Settings, where the row or list of tabs sticks to the top of the window. If you have not scrolled
   past it, the page does not move at all. If you have, the new tab opens at its own start, right under the tabs, or
   where you were the last time you had it open. The page has to be scrolled for that, so the old view is shifted by just as
   much: it stays put on screen, the tabs stay put, and only the views slide.
   o: box (holds the views), group, old, neu, from and to (names of the tabs), line (how far down the window the tabs
   reach), swap() puts the new view in, axis and dir as in slide(), done(). */
const TABY={};
function tabSwap(o){
  slideEnd(o.group);ssStop();
  const z=uiScale(),mem=TABY[o.group]||(TABY[o.group]={}),y0=scY(),top0=o.box.getBoundingClientRect().top,anchor=Math.max(0,Math.round(y0+top0-o.line));
  if(o.from!=null&&o.from!==o.to)mem[o.from]=y0;
  /* always long enough to be able to open at its start */
  o.box.style.minHeight=Math.ceil((innerHeight-o.line)/z)+'px';
  o.swap();
  if(o.old&&o.dir)uiSay('sub',o.dir);
  const old=o.old,anim=!!old&&!!o.dir&&effects()!=='off'&&!document.hidden;
  if(anim){old.style.overflow='clip';old.style.height=Math.max(1,(innerHeight-top0)/z)+'px'}       /* what is below the window plays no part */
  let y=y0;if(y0>=anchor-1)y=o.from===o.to?anchor:Math.max(anchor,mem[o.to]||0);
  y=Math.min(y,scMax());if(scY()!==y)scrollTo({top:y,behavior:'instant'});
  if(!anim){if(o.done)o.done();return}
  const top1=o.box.getBoundingClientRect().top;old.style.top=((y-y0)/z)+'px';
  let dist=o.dist;
  if(o.axis==='y'){
    const w0=Math.max(0,(o.line-top0)/z),n0=Math.max(0,(o.line-top1)/z),n1=(innerHeight-top1)/z,full=n1-n0;
    dist=Math.ceil(o.dir>0?Math.min(full,Math.max(240,old.firstChild?Math.min(o.oldH-w0+26,full):full)):full);
    old.style.clipPath='inset('+w0.toFixed(0)+'px -24px 0 -24px)';
    o.neu.style.clipPath='inset('+n0.toFixed(0)+'px -24px '+Math.max(-24,o.neu.offsetHeight-n1).toFixed(0)+'px -24px)';
  }
  slide(o.group,old,o.neu,o.axis,o.dir,dist,()=>{
    old.style.overflow=old.style.height=old.style.top=old.style.clipPath=o.neu.style.clipPath='';if(o.done)o.done();
  });
}
/* ---- cards rise into place as you scroll down to them ----
   Each one once, the first time it comes in from below. It is a short animation on its own, not one tied to the
   scroll, because that would have the browser work out every card again on every frame. */
const RISE=window.IntersectionObserver?new IntersectionObserver(es=>{
  if(effects()!=='full'||Object.keys(SLIDE).length)return;let i=0;
  for(const e of es){
    if(!e.isIntersecting||e.boundingClientRect.top<innerHeight*.6||scrollY<8)continue;
    RISE.unobserve(e.target);
    e.target.animate([{opacity:0,transform:'translate3d(0,54px,0) scale(.95)'},{opacity:1,transform:'none'}],{duration:640,delay:i++%4*45,easing:GLIDE,fill:'backwards'});
  }
}):null;
function riseWatch(root){if(RISE)$$('.card',root).forEach(c=>RISE.observe(c))}
