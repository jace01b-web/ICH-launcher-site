/* ===================== INTERACTION =====================
   One loop, one canvas, four kinds of effect layered on the same dot field:

     the pointer   a trailing halo that brightens and bows the dots under it
     waves         expanding rings, each with its own size, speed and weight
     the burst     a central flash, a soft light bloom and an outward kick
     the trail     faint puffs of light a finger leaves as it moves

   A click spawns three waves and one burst at once. They run on different
   clocks — the tight inner pulse is out and gone before the main ring is
   halfway, and the third ring only starts once the first has faded — so the
   effect unfolds rather than arriving all at once. Everything is additive:
   the dots are the effect, not a shape drawn on top of them.

   Nothing here allocates per click beyond small plain objects, there is no
   DOM involved, and the whole thing stops dead the moment the last wave
   fades and the pointer settles.                                          */
const DFX={
  glow:$('#dotglow'),qp:$('#qpause'),
  raf:0,last:0,prev:zoneNew(),rip:[],burst:[],trail:[],
  px:0,py:0,tx:0,ty:0,amp:0,tamp:0,have:false,
  /* vx/vy are the pointer in viewport coordinates — the system the event
     arrives in. tx/ty are the same point in document coordinates, which is
     the system the canvas works in. Keeping both means a scroll moves the
     light to the right place without a pointer event having to happen. */
  vx:0,vy:0,
  down:false,touch:false,dx0:0,dy0:0,moved:0,tlx:0,tly:0
};
const RIP_MAX=15,BURST_MAX=3,TRAIL_MAX=8;

/* ---------- the one place scroll offset is applied ----------
   Everything the engine stores is in document coordinates. Pointer events are
   the only input in viewport coordinates, so they are converted here, on the
   way in, and nowhere else. scrollX/scrollY are fractional on a zoomed or
   high-ratio display, which is fine: the canvas is in CSS pixels too. */
const pageX=cx=>cx+(window.scrollX||window.pageXOffset||0);
const pageY=cy=>cy+(window.scrollY||window.pageYOffset||0);

/* ---------- the wavefront pool ----------
   Six elements, created once on first use and then reused for ever. A click
   borrows one or two of them, drives them from dfxFrame for about a second,
   and hands them back. Nothing is appended or removed on a tap, so there is
   no layout, no style recalculation and nothing for the garbage collector.

   Each element is sized to the wave's full diameter at spawn and then
   scaled from almost nothing up to 1. Scaling down from the natural size
   rather than up from a small one is deliberate: the compositor rasterises
   the gradient once at the element's own size, so growing into it keeps the
   luminous boundary crisp instead of smearing it as it expands.

   The only per-frame writes are transform and opacity, both compositor
   properties, so the sweep never touches the main thread after spawn.    */
const FRONT={box:$('#wavefx'),pool:[]};
const FRONT_MAX=6;
function frontInit(){
  if(!FRONT.box||FRONT.pool.length)return;
  for(let i=0;i<FRONT_MAX;i++){
    const el=document.createElement('i');
    el.className='wf';
    FRONT.box.appendChild(el);
    FRONT.pool.push({el:el,live:false,t0:0,dur:1,ease:3,alpha:1,dia:0,x:0,y:0});
  }
}
function frontAll(fn){for(let i=0;i<FRONT.pool.length;i++)fn(FRONT.pool[i])}
function frontPark(f){
  f.live=false;
  f.el.style.opacity='0';
  f.el.style.transform='translate3d(-9999px,-9999px,0) scale(.02)';
}
/* A free layer if there is one, otherwise the oldest still running. Taking
   the oldest is what lets someone tap twenty times in a second without any
  of the waves they can still see being cut short. */
function frontTake(){
  let best=null;
  for(let i=0;i<FRONT.pool.length;i++){
    const f=FRONT.pool[i];
    if(!f.live)return f;
    if(!best||f.t0<best.t0)best=f;
  }
  return best;
}
/* `layer` picks which cross-section the element paints: 0 is the leading
   front, 1 the dimmer trailing one, 2 the broad deep swell. */
function frontSpawn(x,y,dia,dur,delay,ease,alpha,layer){
  frontInit();
  const f=frontTake();
  if(!f)return;
  f.live=true;f.t0=performance.now()+delay;f.dur=dur;f.ease=ease;f.alpha=alpha;
  f.x=x;f.y=y;
  const s=Math.round(dia);
  if(f.dia!==s){
    f.dia=s;
    f.el.style.width=s+'px';f.el.style.height=s+'px';
    f.el.style.margin=(-s/2)+'px 0 0 '+(-s/2)+'px';
  }
  f.el.classList.toggle('w2',layer===1);
  f.el.classList.toggle('w3',layer===2);
  f.el.style.opacity='0';
  f.el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale(.02)';
}
/* Returns true while any layer is still running, so the loop knows to keep
   going even when every dot has settled. */
function frontStep(now){
  let live=false;
  for(let i=0;i<FRONT.pool.length;i++){
    const f=FRONT.pool[i];
    if(!f.live)continue;
    const p=(now-f.t0)/f.dur;
    if(p<0){live=true;continue}                  /* still inside its delay */
    if(p>=1){frontPark(f);continue}
    const sc=Math.max(.02,1-Math.pow(1-p,f.ease));
    /* up fast, then a long fade — the boundary is brightest early, while it
       is small and moving quickly, and thins out as it crosses the screen */
    const a=f.alpha*Math.min(1,p/.07)*Math.pow(1-p,1.55);
    f.el.style.transform='translate3d('+f.x.toFixed(1)+'px,'+f.y.toFixed(1)+'px,0) scale('+sc.toFixed(4)+')';
    f.el.style.opacity=a.toFixed(3);
    live=true;
  }
  return live;
}

/* Off is off. Subtle is a smaller light, a gentler push and two short waves.
   Full is the lot: three wave packets, three wavefront layers, the bloom, the
   scatter and finger trails.

   Full is the 2.0 default (see the migration in js_ui_a1), so it has been
   given room to actually be the maximum setting rather than a slightly busier
   Subtle: a wider and brighter pointer light, a noticeably stronger push so
   the dots visibly ride the wave, and the third wavefront layer. */
function fxCfg(){
  const lv=effects();
  if(lv==='off')return null;
  if(lv==='full')return{r:280,push:4.4,gain:.52,glow:1.15,scale:1.1,rmax:1,ring:1.08,
                        full:true,trail:true,trailR:70,
                        front:.55,frontA:1,front2:true,front3:true};
  return             {r:168,push:1.4,gain:.28,glow:.62,scale:.74,rmax:.58,ring:.7,
                        full:false,trail:false,trailR:46,
                        front:.38,frontA:.5,front2:false,front3:false};
}
/* Every radius in the click effect, on both surfaces, scaled by one number.
   0.85 trims the reach by 15%: it was spreading further across the page than
   it needed to. This is the single knob for how far a click travels. */
const RIP_SCALE=.85;
function fxLive(){
  return DOTS.ok&&DOTS.n>0&&isModern()
      && !ROOT.classList.contains('os-mode')
      && !ROOT.classList.contains('app-open')
      && !ROOT.classList.contains('covered')
      && !(DFX.qp&&DFX.qp.classList.contains('on'));
}
function dfxWake(){
  if(DFX.raf||document.hidden||!fxLive()||!fxCfg())return;
  DFX.last=0;DFX.raf=requestAnimationFrame(dfxFrame);
}
/* Hand the canvas back exactly as the static pass left it. */
function fxReset(skipRestore){
  if(DFX.raf){cancelAnimationFrame(DFX.raf);DFX.raf=0}
  if(!skipRestore&&DOTS.ctx&&DFX.prev.list.length){
    try{zoneRepaint(DOTS.ctx,DFX.prev,null,null,null)}catch(_){}
  }
  DFX.prev=zoneNew();DFX.rip.length=0;DFX.burst.length=0;DFX.trail.length=0;
  DFX.amp=0;DFX.tamp=0;DFX.down=false;DFX.touch=false;
  if(DFX.glow){DFX.glow.style.opacity='0'}
  frontAll(f=>frontPark(f));
}
/* A reset for a real size change. The field is about to be rebuilt and
   repainted whole, so the old dirty region is meaningless — but the waves
   are not: they live in document coordinates, which a resize does not
   invalidate. Dropping them here is what used to make a wave vanish the
   instant a phone's address bar crossed a rounding boundary. */
function fxKeepReset(){
  if(DFX.raf){cancelAnimationFrame(DFX.raf);DFX.raf=0}
  DFX.prev=zoneNew();
}

/* ---------- drawing ---------- */
/* The wavefront drawn on the canvas: the crest line, and the first trough
   behind it. Two concentric strokes, one bright and one dark, is what the
   displacement is already doing to the dots — drawing the same thing in
   light as well is what ties the two together, so the bright line sits on
   the crest the dots are riding instead of floating over them.

   Three strokes per line: two thin halos to seat it against the background
   and one crisp pixel for the edge itself. Strokes rather than a shadow
   because a shadow costs a blur pass per frame and these do not. */
/* 3.1: the light takes the theme's colour. RTINT is the accent mixed half way
   to white (set by rippleTint whenever the theme or accent changes), so a
   ripple on a warm theme glows warm and on a cool one glows cool, and it
   still reads as light rather than paint. */
let RTINT='255,255,255',RTINT_S='#ffffff',RTINT_A='rgba(255,255,255,';
function rippleTint(hex){
  let r=230,g=230,b=240;
  const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||'').trim());
  if(m){const n=parseInt(m[1],16);r=n>>16&255;g=n>>8&255;b=n&255}
  /* half way to white keeps it luminous on every theme */
  r=Math.round(r+(255-r)*.55);g=Math.round(g+(255-g)*.55);b=Math.round(b+(255-b)*.55);
  RTINT=r+','+g+','+b;RTINT_S='rgb('+RTINT+')';RTINT_A='rgba('+RTINT+',';
  try{ROOT.style.setProperty('--rip',RTINT)}catch(_){}
}
function fxRing(ctx,rp,cfg){
  const f=rp.env*cfg.ring*rp.ringW;
  if(f<=.005||rp.r<=1)return;
  const arc=(r,a,w)=>{
    if(r<=.5||a<=.002)return;
    ctx.globalAlpha=a;ctx.lineWidth=w;
    ctx.beginPath();ctx.arc(rp.x,rp.y,r,0,6.2832);ctx.stroke();
  };
  ctx.strokeStyle=RTINT_S;
  /* The halos first and kept thin on purpose. They used to be wide enough to
     read as a glow, which buried the edge inside them; now they only seat
     the lines against the background instead of competing with them. */
  arc(rp.r,.020*f,rp.lw*12);
  arc(rp.r,.062*f,rp.lw*5);
  /* The crest: brighter, and still one pixel wide. A hair inside it, a
     second, whiter line — the slight colour split light gets passing through
     the curved face of a wave, which is what makes the edge read as a lens
     rather than as a drawn circle. */
  arc(rp.r,.60*f,rp.lw);
  ctx.strokeStyle='#ffffff';
  arc(rp.r-rp.lw*1.15,.24*f,rp.lw*.75);
  ctx.strokeStyle=RTINT_S;
  /* The first trough, one full wavelength behind the crest — the same place
     the displacement is pulling dots inward. Two lines a wavelength apart is
     what makes the band read as a surface the light is bending through; a
     single circle just looks drawn on. The gap widens as the wave disperses
     because the wavelength does. */
  arc(rp.r-rp.lam*.52,.26*f,rp.lw*.85);
  /* and the second crest, fainter again */
  arc(rp.r-rp.lam*1.04,.11*f,rp.lw*.7);
  ctx.globalAlpha=1;
}
/* The origin: a wide soft bloom with a small bright flash inside it. */
function fxBurstDraw(ctx,b,cfg){
  const w=cfg.ring;
  if(b.ga>.004&&b.gr>2){
    const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.gr);
    g.addColorStop(0,RTINT_A+(b.ga*.24*w).toFixed(4)+')');
    g.addColorStop(.4,RTINT_A+(b.ga*.075*w).toFixed(4)+')');
    g.addColorStop(1,RTINT_A+'0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.gr,0,6.2832);ctx.fill();
  }
  if(b.fa>.004&&b.fr>1){
    const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.fr);
    g.addColorStop(0,'rgba(255,255,255,'+Math.min(.9,b.fa*.66*w).toFixed(4)+')');
    g.addColorStop(.32,'rgba(255,255,255,'+(b.fa*.26*w).toFixed(4)+')');
    g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.fr,0,6.2832);ctx.fill();
  }
}
function fxTrailDraw(ctx,t,cfg){
  if(t.a<=.004||t.r<2)return;
  const g=ctx.createRadialGradient(t.x,t.y,0,t.x,t.y,t.r);
  g.addColorStop(0,RTINT_A+(t.a*.16*cfg.ring).toFixed(4)+')');
  g.addColorStop(1,RTINT_A+'0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,6.2832);ctx.fill();
}

/* ---------- the frame ---------- */
function dfxFrame(now){
  DFX.raf=0;
  const ctx=DOTS.ctx,cfg=fxCfg();
  if(!ctx||!cfg||!fxLive()){fxReset();return}
  const dt=Math.min(64,DFX.last?now-DFX.last:16);DFX.last=now;

  /* The pointer is tracked in viewport coordinates, because that is what the
     event gives us, and converted here. Doing it every frame rather than only
     on pointermove is what makes the light stay under the cursor while the
     page scrolls beneath it: no pointer event fires during a scroll, but the
     document coordinate of the same screen position changes. */
  DFX.tx=pageX(DFX.vx);DFX.ty=pageY(DFX.vy);
  /* ease towards where the pointer actually is, so the light trails it */
  const kp=1-Math.exp(-dt/68),ka=1-Math.exp(-dt/140);
  DFX.px+=(DFX.tx-DFX.px)*kp;DFX.py+=(DFX.ty-DFX.py)*kp;
  DFX.amp+=(DFX.tamp-DFX.amp)*ka;

  /* ---- age the waves ----
     Each on its own clock and its own easing. Four quantities describe a
     packet at any instant, and they are recomputed here once per wave per
     frame rather than once per dot:

       r     where the front is now. The easing decelerates, which is what
             makes a ripple look like it is losing energy to the surface
             rather than being fired outward at a constant speed.
       lam   the wavelength. It grows as the wave travels: a dispersing
             wave train spreads out, the crests draw apart, and the whole
             packet gets visibly softer as it widens.
       wide  the packet's length in wavelengths. It grows a little too, so
             a young ripple is a tight pulse and an old one is a long swell.
       env   the amplitude envelope. Temporal decay multiplied by 1/sqrt(r)
             for the geometric spreading of a circular wave, normalised so
             a wave starts at full strength rather than at infinity.

     in2/out2 are the squared radii the packet can reach at all, cached so the
     per-dot loop can reject most of the field with one comparison and no
     square root. */
  for(let i=DFX.rip.length-1;i>=0;i--){
    const rp=DFX.rip[i],p=(now-rp.t0)/rp.dur;
    if(p>=1){DFX.rip.splice(i,1);continue}
    if(p<0){rp.p=-1;continue}
    rp.p=p;
    rp.r=rp.max*(1-Math.pow(1-p,rp.ease));
    rp.lam=rp.lam0*(1+1.25*p);               /* the crests draw apart      */
    rp.wide=rp.wide0*(1+.55*p);
    const spread=Math.sqrt(rp.r0/(rp.r0+rp.r));   /* 1/sqrt(r), normalised */
    rp.env=Math.pow(1-p,1.65)*spread;
    /* How far behind and ahead of the front the packet reaches, plus room
       for the displacement itself. 3.2 envelope widths is where the Gaussian
       has fallen to e^-10 and is no longer worth a multiply. */
    const reach=rp.lam*rp.wide*3.2+rp.lw*9+6;
    const lo=Math.max(0,rp.r-reach),hi=rp.r+reach;
    rp.in2=lo*lo;rp.out2=hi*hi;
    rp.reach=reach;
  }
  /* age the bursts: flash, bloom and kick each fade on their own curve */
  for(let i=DFX.burst.length-1;i>=0;i--){
    const b=DFX.burst[i],e=now-b.t0;
    const pf=e/b.fd,pg=e/b.gd,pk=e/b.kd;
    if(pf>=1&&pg>=1&&pk>=1){DFX.burst.splice(i,1);continue}
    b.fa=pf>=1?0:Math.pow(1-pf,2.3);
    b.fr=b.maxF*(.38+.62*(1-Math.pow(1-Math.min(1,pf),2)));
    b.ga=pg>=1?0:Math.pow(1-pg,1.9);
    b.gr=b.maxG*(1-Math.pow(1-Math.min(1,pg),2.6));
    b.ka=pk>=1?0:Math.pow(1-pk,2);
  }
  for(let i=DFX.trail.length-1;i>=0;i--){
    const t=DFX.trail[i],p=(now-t.t0)/t.dur;
    if(p>=1){DFX.trail.splice(i,1);continue}
    t.r=t.max*(.5+.5*p);
    t.a=Math.pow(1-p,2);
  }

  /* the region this frame owns */
  const pad=cfg.push*2.4+5,cur=zoneNew();
  if(DFX.amp>.012)zoneRect(cur,DFX.px-cfg.r-pad,DFX.py-cfg.r-pad,DFX.px+cfg.r+pad,DFX.py+cfg.r+pad);
  for(let i=0;i<DFX.rip.length;i++){
    const rp=DFX.rip[i];if(rp.p<0||rp.env<=.004)continue;
    /* The ring has to cover the whole packet, not just the crest, or the
       trough behind the front would be clipped mid-oscillation and leave a
       hard edge trailing the wave. rp.reach is exactly that span. */
    zoneRing(cur,rp.x,rp.y,rp.r-rp.reach-pad,rp.r+rp.reach+pad);
  }
  for(let i=0;i<DFX.burst.length;i++){
    const b=DFX.burst[i];
    const R=Math.max(b.fa>.004?b.fr:0,b.ga>.004?b.gr:0,b.ka>.006?b.maxK:0)+pad+b.kp*2;
    if(R>1)zoneRect(cur,b.x-R,b.y-R,b.x+R,b.y+R);
  }
  for(let i=0;i<DFX.trail.length;i++){
    const t=DFX.trail[i];if(t.a<=.004)continue;
    zoneRect(cur,t.x-t.r-2,t.y-t.r-2,t.x+t.r+2,t.y+t.r+2);
  }

  /* this frame's region plus last frame's, so whatever the pointer or a wave
     has just left behind is put back the way the static pass drew it */
  const all=zoneJoin(cur,DFX.prev);
  if(all.list.length){
    zoneRepaint(ctx,all,{px:DFX.px,py:DFX.py,r2:cfg.r*cfg.r,amp:DFX.amp,
                         push:cfg.push,gain:cfg.gain,maxMove:cfg.push*2.4,
                         rip:DFX.rip,burst:DFX.burst,trail:DFX.trail},DFX.rip,cfg);
  }
  DFX.prev=cur;

  if(DFX.glow){
    const s=cfg.scale*(.74+.26*DFX.amp);
    DFX.glow.style.transform='translate3d('+DFX.px.toFixed(1)+'px,'+DFX.py.toFixed(1)+'px,0) scale('+s.toFixed(3)+')';
    DFX.glow.style.opacity=(DFX.amp*cfg.glow).toFixed(3);
  }

  /* the sweep rides the same frame — two style writes per live layer */
  const front=frontStep(now);

  /* keep going only while something is still moving */
  if(front||DFX.rip.length||DFX.burst.length||DFX.trail.length
     ||Math.abs(DFX.tx-DFX.px)>.4||Math.abs(DFX.ty-DFX.py)>.4
     ||Math.abs(DFX.tamp-DFX.amp)>.004)
    DFX.raf=requestAnimationFrame(dfxFrame);
}

/* ---------- spawning ---------- */
/* A click is three waves and a burst. Quick repeat clicks simply add more —
   nothing is cancelled — and the oldest are dropped once the caps are hit. */
function fxClick(x,y,touch){
  const cfg=fxCfg();
  if(!cfg||!fxLive())return;
  /* Two radii, because two surfaces are doing two jobs.

     `base` is the canvas side: the waves that actually move dots about. It
     stays bounded on purpose — the dirty-region repaint is only cheap while
     the band it has to clear is a band and not the whole screen, and the
     dot interaction reads best near the origin anyway.

     `dia` is the wavefront on its own compositor layer. At roughly half a
     viewport diagonal it reads as a circular transition opening around the
     click rather than a sweep across the whole screen — present, but not
     the loudest thing in the room.

     ---- TO RESIZE THE WHOLE EFFECT, CHANGE THESE TWO NUMBERS ----
     `.17` below is the dot-ripple radius as a fraction of the viewport
     diagonal, capped at 300px. `cfg.front` in fxCfg is the wavefront's
     diameter in the same units. Both are fractions of the diagonal, so they
     hold their proportions on any screen; raise them together for a bigger
     effect, lower them for a quieter one. Nothing else needs touching.

     RIP_SCALE is the 2.0 trim: every radius in the effect, on both surfaces,
     multiplied by one number. 0.85 is a 15% cut to the radius — the effect
     was reaching further across the page than it needed to. Change this one
     constant to tune how far a click spreads; nothing else is involved.

     A note on the diagonal. It is taken from the *viewport*, not from the
     canvas, which is now as tall as the whole document — scaling the ripple
     to an 8000px page would make one click swallow the screen. DOTS.vh is
     the viewport height the field was built for.                        */
  const diag=Math.hypot(DOTS.w||PAGE.w,DOTS.vh||PAGE.vh||innerHeight);
  const base=Math.min(300,diag*.17)*cfg.rmax*RIP_SCALE;
  const dia=diag*cfg.front*RIP_SCALE;
  const t=performance.now(),k=touch?1.2:1;     /* a fingertip gets a stronger pulse */
  if(DFX.rip.length>RIP_MAX-4)DFX.rip.splice(0,DFX.rip.length-(RIP_MAX-4));
  if(DFX.burst.length>=BURST_MAX)DFX.burst.splice(0,DFX.burst.length-BURST_MAX+1);
  /* One wave packet. lam0 is its wavelength at birth and wide0 its length in
     wavelengths; phi offsets the oscillation so two packets launched together
     are not in step, which is what keeps them from summing into one fat ring.
     r0 normalises the 1/sqrt(r) spreading so the amplitude starts at 1
     instead of at infinity. */
  const wave=(max,dur,delay,ease,ringW,amp,lw,lam,wide,phi,swirl,lumW)=>DFX.rip.push({
    x:x,y:y,t0:t+delay,dur:dur,max:max,ease:ease,ringW:ringW,lw:lw,
    lam0:lam,wide0:wide,phi:phi,swirl:swirl,
    ampW:amp*k*2.3,lumW:lumW*k,
    r0:Math.max(14,max*.17),
    p:delay?-1:0,r:0,lam:lam,wide:wide,env:1,in2:0,out2:1e12,reach:lam*wide*3.2+lw*9+6});
  /* The three packets are deliberately different instruments, not three
     copies at different sizes: a tight fast pulse right at the touch, the
     main train behind it, and on Full a long slow swell that arrives late and
     carries the "secondary wave movement". Their wavelengths are unrelated,
     so where they overlap they interfere the way real wave trains do. */
  wave(base*.42, 560, 0,  2.3,1.00,1.15,1.1, 15,0.52,0,       .34,1.45); /* tight inner pulse */
  wave(base,     980, 45, 2.9,0.86,1.00,1.3, 26,0.74,1.9,     .22,1.00); /* the main train    */
  if(cfg.full)
    wave(base*.74,1240,210,3.5,0.46,0.62,1.0, 40,1.05,3.6,    .46,0.56); /* the deep swell    */
  DFX.burst.push({
    x:x,y:y,t0:t,
    fd:230, gd:cfg.full?640:460, kd:cfg.full?560:380,
    maxF:(touch?27:22)*cfg.rmax*RIP_SCALE,
    maxG:base*(cfg.full?.52:.40),
    maxK:base*(cfg.full?.42:.30),
    kp:cfg.push*(cfg.full?2.4:1.3)*k,                    /* the outward scatter */
    kg:cfg.full?1.5*k:.9*k,
    fa:0,ga:0,ka:0,fr:0,gr:0});
  /* the sweep: the leading front, then on Full a slower dimmer one behind it
     and a third, broader one deeper still, which is what gives the pass its
     depth. Each is a little smaller and a little later than the last, so the
     three read as one wavefront with thickness rather than as three rings. */
  frontSpawn(x,y,dia,     860,  0,2.55,cfg.frontA*(touch?1.08:1),0);
  if(cfg.front2){
    frontSpawn(x,y,dia*.74,1080,120,3.15,cfg.frontA*.82,1);
    if(cfg.front3)frontSpawn(x,y,dia*.52,1320,260,3.8,cfg.frontA*.62,2);
  }
  dfxWake();
}
function fxTrailAdd(x,y,cfg){
  if(!cfg.trail)return;
  if(DFX.trail.length>=TRAIL_MAX)DFX.trail.splice(0,DFX.trail.length-TRAIL_MAX+1);
  DFX.trail.push({x:x,y:y,t0:performance.now(),dur:470,max:cfg.trailR,r:cfg.trailR*.5,a:1});
}

/* ---------- pointer ----------
   One pointermove, one pointerdown, one pointerup, one pointercancel for the
   whole launcher. All passive, all on the window, so scrolling, swiping,
   dragging a slider and typing in a field are none of this code's business.
   pointerType is what separates a mouse from a finger; a tap therefore never
   produces both a pointer effect and a mouse one.

   COORDINATES. Events arrive in viewport space and the engine works in
   document space, so clientX/clientY are stashed as vx/vy and converted by
   pageX/pageY — at the moment of a click, for the ripple that is about to be
   pinned to the page there; and once per frame for the pointer light, which
   has to keep up with the cursor even while the document slides under it. */
function fxTrack(e){
  DFX.vx=e.clientX;DFX.vy=e.clientY;
  DFX.tx=pageX(e.clientX);DFX.ty=pageY(e.clientY);
  if(!DFX.have){DFX.px=DFX.tx;DFX.py=DFX.ty;DFX.have=true;DFX.tlx=DFX.tx;DFX.tly=DFX.ty}
}
addEventListener('pointermove',e=>{
  const cfg=fxCfg();
  if(!cfg||!fxLive())return;
  if(e.pointerType==='touch'&&!DFX.down)return;    /* no finger down, no light */
  if(DFX.down){
    const dx=e.clientX-DFX.dx0,dy=e.clientY-DFX.dy0;
    const d=Math.sqrt(dx*dx+dy*dy);if(d>DFX.moved)DFX.moved=d;
  }
  fxTrack(e);DFX.tamp=1;
  /* drop a puff of light every so often along the path */
  if(cfg.trail){
    const px=DFX.tx,py=DFX.ty;
    const tx=px-DFX.tlx,ty=py-DFX.tly;
    if(tx*tx+ty*ty>720){DFX.tlx=px;DFX.tly=py;fxTrailAdd(px,py,cfg)}
  }
  dfxWake();
},{passive:true});

/* 3.1: where a press is not a tap on the surface, nothing ripples. Fields,
   sliders and dropdown rows are for typing and dragging; a scrollbar is for
   scrolling; a right or middle click is not a press at all. Checked once on
   the way down and remembered, so the touch ripple on lift obeys it too. */
function noRipple(e){
  if(e.button>0)return true;
  const t=e.target;
  if(!t||t.nodeType!==1)return false;
  const de=document.documentElement;
  if((t===de||t===document.body)&&(e.clientX>=de.clientWidth||e.clientY>=de.clientHeight))return true;
  if(t.closest&&t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],.dd-pop,#cloakv,.os-bar'))return true;
  /* the scrollbar of a scrolling panel: the press lands outside its client box */
  if(t.clientWidth&&(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1)){
    const r=t.getBoundingClientRect(),x=e.clientX-r.left-(t.clientLeft||0),y=e.clientY-r.top-(t.clientTop||0);
    if(x>t.clientWidth||y>t.clientHeight)return true;
  }
  return false;
}
addEventListener('pointerdown',e=>{
  DFX.down=true;DFX.touch=e.pointerType==='touch';
  DFX.dx0=e.clientX;DFX.dy0=e.clientY;DFX.moved=0;
  const cfg=fxCfg();
  DFX.nr=noRipple(e);
  if(!cfg||DFX.nr)return;
  fxPress(e.target,e.clientX,e.clientY);
  if(!fxLive())return;
  if(DFX.touch){
    /* put the light straight under the finger rather than sliding it there */
    fxTrack(e);DFX.px=DFX.tx;DFX.py=DFX.ty;DFX.tamp=1;dfxWake();
  }else{
    fxTrack(e);DFX.tamp=1;fxClick(DFX.tx,DFX.ty,false);
  }
  DFX.tlx=DFX.tx;DFX.tly=DFX.ty;
},{passive:true});

addEventListener('pointerup',e=>{
  if(!DFX.down)return;
  const wasTouch=DFX.touch,moved=DFX.moved;
  DFX.down=false;DFX.touch=false;
  if(!fxCfg()||!fxLive())return;
  /* on a touch screen the ripple waits for the finger to lift, and only if it
     stayed put — otherwise every scroll would set one off */
  if(wasTouch){
    if(moved<12&&!DFX.nr)fxClick(pageX(e.clientX),pageY(e.clientY),true);
    DFX.tamp=0;                                   /* and the light fades away */
  }
  dfxWake();
},{passive:true});

addEventListener('pointercancel',()=>{
  DFX.down=false;DFX.touch=false;DFX.tamp=0;dfxWake();
},{passive:true});

/* ---- scrolling ----
   Scrolling moves the document under a stationary cursor, so the point of the
   page the light sits on changes without any pointer event firing. The light
   therefore has to be recomputed — but deliberately NOT while the scroll is
   still happening.

   Waking the loop per scroll event looks like the obvious thing and is the
   expensive thing: following the cursor means repainting the dots under the
   halo, twice over — where it was and where it now is — on every frame of
   the scroll, which is the one moment the main thread is least able to
   afford it. Measured, it was the single biggest cost in a scroll.

   So nothing happens during the scroll at all. The halo stays where it is on
   the page and the compositor carries it along with everything else, for
   free. When the scrolling stops, one wake lets the easing in dfxFrame draw
   it back to the cursor over its usual ~70ms, which reads as the light
   catching up rather than as a jump. The waves need no help either way: they
   are pinned to the page by design.

   The upshot is that scrolling this launcher costs the main thread nothing —
   no measuring, no painting, no layout. That is the whole reason the
   background is a document-tall layer instead of a viewport-sized one. */
let scT=0;
addEventListener('scroll',()=>{
  if(!DFX.have||DFX.amp<=.01)return;
  clearTimeout(scT);
  scT=setTimeout(dfxWake,110);
},{passive:true});

const fxLeave=()=>{DFX.tamp=0;DFX.down=false;DFX.touch=false;dfxWake()};
document.addEventListener('pointerleave',fxLeave,{passive:true});
addEventListener('blur',fxLeave);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(DFX.raf){cancelAnimationFrame(DFX.raf);DFX.raf=0}
    DFX.rip.length=0;DFX.burst.length=0;DFX.trail.length=0;DFX.tamp=0;
    frontAll(f=>frontPark(f));          /* nothing left mid-sweep on return */
  }else{
    if(DOTS.due)dotSync(true);
    dfxWake();
  }
});

/* The press ring and the little light burst inside whatever was pressed. One
   delegated listener and one class — no per-element handlers, and nothing to
   clean up but the class, which comes off when the animation ends. */
const PRESSABLE='.btn,.abtn,.vb,.a-play,.pill,.stp,.menub,.keycap,.nbtn,.heart,.ext,'
              +'.card,.a-card,.hal-card,.feat,.opt,.dlcard,.mode-card,.tt,.tile.hol,.m-x,'
              +'.tclose,.totop,.tabs button,.setnav button,.pxside button,.segc button';
let pressEl=null,pressT=0;
function fxPress(t,cx,cy){
  if(!isModern()||!t||!t.closest)return;
  const el=t.closest(PRESSABLE);
  if(!el||el.closest('#os .os-tb,#os .os-start'))return;
  if(pressEl&&pressEl!==el)pressEl.classList.remove('pressed');
  clearTimeout(pressT);
  /* the burst inside the control starts from where it was actually pressed */
  if(cx!=null){
    const r=el.getBoundingClientRect();
    if(r.width){
      el.style.setProperty('--cx',(cx-r.left).toFixed(1)+'px');
      el.style.setProperty('--cy',(cy-r.top).toFixed(1)+'px');
      el.style.setProperty('--mx',(cx-r.left).toFixed(1)+'px');
      el.style.setProperty('--my',(cy-r.top).toFixed(1)+'px');
    }
  }
  /* restart the animation from zero. 3.1: on the next frame rather than by
     forcing a synchronous layout in the middle of the press */
  if(el.classList.contains('pressed')){
    el.classList.remove('pressed');
    requestAnimationFrame(()=>{if(pressEl===el)el.classList.add('pressed')});
  }else el.classList.add('pressed');
  pressEl=el;
  /* animationend normally takes the class off. This is the backstop for the
     cases where it never arrives — the element was hidden mid-press, or the
     section it lives in was swapped out before the ring finished. */
  pressT=setTimeout(()=>{if(pressEl){pressEl.classList.remove('pressed');pressEl=null}},640);
}
document.addEventListener('animationend',e=>{
  if(e.animationName!=='pressRing'||!e.target.classList)return;
  e.target.classList.remove('pressed');
  if(pressEl===e.target){pressEl=null;clearTimeout(pressT)}
},true);

