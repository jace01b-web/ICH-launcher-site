/* ===================== PAGE METRICS =====================
   One place that answers "how tall is the document, and how wide is the
   viewport", and one place that writes the answer out as --docH for the
   background layers to be sized by.

   Why this exists at all. The background layers are position:absolute and as
   tall as the document, which is what makes them part of the page rather than
   an overlay pinned to the viewport. CSS cannot express "as tall as the
   document" — percentage heights resolve against the containing block, and
   body's height is content-driven, so height:100% on an absolutely positioned
   child of body gives you the viewport, not the page. So the number has to be
   measured and written back, once per real change.

   Two traps this is built around:

   · Measuring must not change what is measured. Anything inside a layer that
     is sized from --docH can, if it overflows downward, make the document
     taller, which makes --docH larger, which makes the layer taller again.
     The markup closes that loop (#wavefx clips, and carries the pointer
     light), and so does measuring scrollHeight with the layers already laid
     out — but the guard below is the belt and braces: a new height has to
     differ by more than a whisker before it is taken, so a one-pixel
     disagreement between layout passes cannot oscillate.

   · The address bar is not a resize. The viewport width comes from the
     documentElement's client box, which is the large viewport and does not
     change when Android Chrome slides its address bar in and out. Document
     height is read from scrollHeight, which likewise does not move with the
     bar. This is the same rule the 1.x engine followed and the reason the
     field no longer slides as you scroll on a phone.                      */
const PAGE={h:0,w:0,vh:0,ro:null,t:0};
const PAGE_MIN_DELTA=24;      /* ignore smaller changes: layout noise, not a resize */
const PAGE_MAX=24000;         /* a sanity ceiling; nothing here is ever this tall */
function pageMeasure(){
  const de=document.documentElement,b=document.body;
  const vw=Math.max(1,de.clientWidth||innerWidth||1);
  const vh=Math.max(1,de.clientHeight||innerHeight||1);
  /* THE MEASUREMENT MUST NOT INCLUDE THE THING IT IS SIZING.

     scrollHeight is the obvious way to ask how tall a page is and the wrong
     one here, because the background layers are absolutely positioned
     children of <body> and so count towards it. Size a layer from
     scrollHeight and it is measuring itself: any overflow at all, down to a
     pseudo-element with a negative inset, makes the page taller, which makes
     the layer taller, which makes the page taller. It does not oscillate, it
     ratchets — the background grows a few percent every time it is measured
     and trails a lengthening strip of dead scroll under the footer.

     So the content is measured directly instead. Every background layer
     carries data-bgl and is skipped; so is anything position:fixed, which by
     definition cannot lengthen the document. What is left is the real content
     — the shell, and anything else in normal flow — and the farthest bottom
     edge among them is where the page actually ends. */
  let h=0;
  if(b){
    const kids=b.children;
    for(let i=0;i<kids.length;i++){
      const el=kids[i];
      if(el.nodeType!==1||el.hasAttribute('data-bgl'))continue;
      if(el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='LINK')continue;
      let pos='';
      try{pos=getComputedStyle(el).position}catch(_){}
      if(pos==='fixed')continue;
      const r=el.getBoundingClientRect();
      if(!r.height)continue;
      const bot=r.bottom;
      if(bot>h)h=bot;
    }
    /* rects are viewport-relative; make them document-relative */
    h+=(window.scrollY||window.pageYOffset||0);
    /* and allow for padding on <body> below the last child */
    try{h+=parseFloat(getComputedStyle(b).paddingBottom)||0}catch(_){}
  }
  /* Fall back to scrollHeight only if the walk found nothing at all, which
     means the shell has not been rendered yet. */
  if(h<vh)h=Math.max(h,vh,de.clientHeight||0);
  if(!h)h=Math.max(de.scrollHeight||0,vh);
  if(h>PAGE_MAX)h=PAGE_MAX;
  return{w:vw,h:Math.round(h),vh:vh};
}
/* Returns true when the committed size actually moved. */
function pageSync(force){
  const m=pageMeasure();
  const moved=force||!PAGE.h
    ||m.w!==PAGE.w
    ||Math.abs(m.h-PAGE.h)>=PAGE_MIN_DELTA
    ||Math.abs(m.vh-PAGE.vh)>=PAGE_MIN_DELTA;
  if(!moved)return false;
  PAGE.w=m.w;PAGE.h=m.h;PAGE.vh=m.vh;
  /* One custom property drives every background layer in both designs. */
  try{ROOT.style.setProperty('--docH',m.h+'px')}catch(_){}
  return true;
}
/* Content changes height for all sorts of reasons that are not resizes: a
   section swap, a filter that hides half the library, an image arriving, the
   settings panes opening. A ResizeObserver on body catches the lot without
   anything having to remember to call us. It is coalesced through a timer so
   a burst of mutations costs one rebuild, not twenty. */
function pageWatch(){
  /* 140ms rather than a tighter debounce on purpose: a section change
     animates one view out while the next is already in flow, so the document
     is briefly as tall as both. Waiting for that to settle means one rebuild
     at the real height instead of two at the wrong one. */
  const run=()=>{clearTimeout(PAGE.t);PAGE.t=setTimeout(()=>{if(ROOT.classList.contains('covered')){DOTS.due=true;return}if(pageSync())dotSync(true)},140)};
  if(window.ResizeObserver&&document.body){
    try{
      PAGE.ro=new ResizeObserver(run);
      PAGE.ro.observe(document.body);
    }catch(_){}
  }
  /* The observer does not fire for a viewport change on its own when the
     content height happens to be unchanged, so the window events stay. */
  addEventListener('resize',run,{passive:true});
}

const DOTS={
  cv:$('#dots'),ctx:null,key:'',due:false,ok:true,t:0,
  n:0,x:null,y:null,a:null,r:null,          /* the field itself */
  w:0,h:0,vh:0,dpr:1
};
const AMAX=.62,NB=32;                       /* alpha ceiling and bucket count */
const DGROW=4;                              /* widest a dot can paint, in px */
const DBUK=[];for(let i=0;i<NB;i++)DBUK.push([]);

/* a cheap deterministic hash, so the same cell always gets the same opacity
   and the field never shimmers when it is rebuilt */
function dotHash(i,j){
  let n=(i*374761393+j*668265263)|0;
  n=Math.imul(n^(n>>>13),1274126177);
  return((n^(n>>>16))>>>0)/4294967296;
}
const dotStep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

/* ---------- the field ----------
   THE SHAPE OF THE FIELD, AND WHY IT CHANGED

   1.x built the field for one viewport and put a single ellipse in the middle
   of it: a dark well under the reading area, a bright band around it, fading
   again at the far edges. That is a good shape for a box exactly one screen
   tall, and the wrong shape for a page eight screens tall. Stretched over the
   document it becomes one enormous ellipse — dark somewhere near the top,
   bright somewhere near the bottom — and the character of it is gone.

   Tiling it per screenful is worse. Repeat anything at exactly the viewport
   height and the result is visibly a repeat: the eye finds the rhythm within
   a screen or two of scrolling, and a background that is plainly eight copies
   of itself is further from "one continuous environment" than a flat wash is.

   So the shape is now a corridor. The falloff is horizontal — dark down the
   centre column where the content sits, blooming out towards the left and
   right, feathering away at both edges — which is exactly the character of
   the original read across any single screen, and it is scroll-invariant by
   construction: there is nothing to repeat, nothing to seam, and no vertical
   position is privileged over any other.

   On its own a corridor would be a stripe, so three sines of incommensurate
   period breathe it in and out down the length of the page: the dark centre
   widens and narrows, the whole field lifts and dims a little. Their periods
   are tied to the viewport height so the breathing reads at the same scale on
   any screen, and because 1.37, 2.11 and 0.83 share no common multiple
   anywhere near a real page length, the pattern never comes back round. The
   sines are evaluated once per row, not once per dot.

   Short pages keep the original ellipse untouched. A page that is barely
   taller than the window has no corridor to be — it is the case 1.x was
   designed for — so it gets exactly what it always got, and the two blend
   through a band rather than switching over at a threshold.                */
const TAU=Math.PI*2;
/* Where the dark middle of the corridor should sit. The point of the dark
   well is that it falls behind what you are reading, and in Modern what you
   are reading is not centred in the window — there is a 248px sidebar down
   the left, so the content column's middle is well right of the canvas's.
   Measuring it keeps the well under the text in both designs and at every
   width, including while the mobile drawer is closed and .main is the whole
   screen. Falls back to the middle of the canvas if the shell is not up yet. */
function dotCentre(w){
  try{
    const el=document.querySelector('.shell .main')||document.querySelector('.shell');
    if(el){
      const r=el.getBoundingClientRect();
      if(r.width>80)return Math.min(w,Math.max(0,r.left+r.width/2));
    }
  }catch(_){}
  return w*.5;
}
function dotBuild(w,h,vh){
  const gap=w<480?11.5:w<760?13:w<1280?15:16;
  const cx=dotCentre(w);
  vh=Math.max(360,vh||h);
  /* How much of a long page this is: 0 for one screenful, 1 by two and a
     half, smoothly in between. Everything below is a blend between the 1.x
     ellipse and the corridor on this one number, so there is no threshold
     at which the background visibly changes its mind. */
  const long=dotStep(1.15,2.5,h/vh);
  /* The horizontal radius is worked out per side, because the centre of the
     corridor is the centre of the *content* and that is not the centre of the
     canvas: Modern's sidebar makes the left half narrower than the right.
     Normalising each side against its own half-width is what makes both edges
     of the screen feather identically even though they are different
     distances from the well. With the well in the middle, both reduce to the
     single radius 1.x used, so a Classic page is unchanged. */
  const halfL=Math.max(1,cx),halfR=Math.max(1,w-cx);
  /* Ellipse geometry (1.x), used at long = 0: .54 of the full width. */
  const cy=h*.4,ryE=Math.max(h*.6,290);
  const rxEL=Math.max(halfL*1.08,290),rxER=Math.max(halfR*1.08,290);
  /* Corridor geometry, used at long = 1. Tighter, so the far edges of the
     screen land out in the fade rather than on the bright band — the field
     has to feather off at the sides, or on a wide monitor it would end on a
     hard vertical line. */
  const rxCL=Math.max(halfL*.76,220),rxCR=Math.max(halfR*.76,220);
  const rxL=rxEL+(rxCL-rxEL)*long,rxR=rxER+(rxCR-rxER)*long;
  const P1=vh*1.37,P2=vh*2.11,P3=vh*.83;
  const cap=Math.ceil((w/gap+3)*(h/gap+3))+128;
  const X=new Float32Array(cap),Y=new Float32Array(cap),
        A=new Float32Array(cap),R=new Float32Array(cap);
  let n=0;
  for(let y=gap*.5,j=0;y<h+gap&&n<cap;y+=gap,j++){
    /* ---- once per row ---- */
    /* The breathing. Roughly -1..1, and zero-mean, so it brightens as often
       as it dims and the page has no overall drift. */
    const v=.52*Math.sin(TAU*y/P1)
           +.31*Math.sin(TAU*y/P2+1.7)
           +.17*Math.sin(TAU*y/P3+4.1);
    const wob=1+.17*v*long;        /* the corridor widens and narrows      */
    const lift=1+.13*v*long;       /* and the whole row lifts and dims     */
    /* The vertical term of the ellipse, faded out as the page gets longer
       until only the horizontal corridor is left. */
    const dyE=(y-cy)/ryE;
    const dy=dyE*(1-long);
    /* every other row is offset, which breaks the square-grid look */
    for(let x=(j&1?gap*.5:0),i=0;x<w+gap&&n<cap;x+=gap,i++){
      const dx=(x-cx)/(x<cx?rxL:rxR)*wob;
      const d=dy?Math.sqrt(dx*dx+dy*dy):(dx<0?-dx:dx);
      /* Dark behind the content, blooming outward, fading right down again at
         the far edges so the field never ends on a hard line. The curve is
         deliberately steep: a wide dark well under the reading area and a
         bright band around it reads far more like the reference than an even
         scatter would. */
      let a=dotStep(.12,.86,d)*(1-dotStep(1.04,1.95,d)*.82)*lift;
      if(a<=0)continue;
      const q=dotHash(i,j);
      a*=.17+.83*q;
      if(q<.07)a*=.2;                       /* occasional near-invisible dot */
      a*=.395;
      /* Anything under about 6/255 is below what a screen can show, and the
         clipped and unclipped draw paths round those last few levels
         differently — which would leave a faint ghost of the region the
         pointer last passed through. Dropping them keeps the two passes
         identical and saves painting a few hundred invisible dots. */
      if(a<.023)continue;
      X[n]=x;Y[n]=y;A[n]=a;R[n]=q>.955?1.6:.95;   /* a few larger dots give depth */
      n++;
    }
  }
  DOTS.x=X;DOTS.y=Y;DOTS.a=A;DOTS.r=R;DOTS.n=n;DOTS.w=w;DOTS.h=h;DOTS.vh=vh;
}

/* ---------- dirty regions ----------
   A region list is what the loop owns this frame: rectangles for the pointer
   halo, square rings for the ripples. zonePath and zoneHit agree exactly on
   what a ring covers, which is what keeps the canvas free of smears.        */
function zoneNew(){return{list:[],bb:[1e9,1e9,-1e9,-1e9]}}
function zoneBox(z,x0,y0,x1,y1){
  const b=z.bb;
  if(x0<b[0])b[0]=x0; if(y0<b[1])b[1]=y0;
  if(x1>b[2])b[2]=x1; if(y1>b[3])b[3]=y1;
}
/* Every bound is snapped outward to a whole pixel. The region is used as a
   clipping path, and a clip on a fractional edge is antialiased: clearing
   and repainting across one, frame after frame, would nibble a little more
   off the boundary pixels each time and leave a dull trail behind the
   pointer. On whole pixels there is no partial coverage to accumulate. */
function zoneRect(z,x0,y0,x1,y1){
  x0=Math.floor(x0);y0=Math.floor(y0);x1=Math.ceil(x1);y1=Math.ceil(y1);
  z.list.push([0,x0,y0,x1,y1]);zoneBox(z,x0,y0,x1,y1);
}
function zoneRing(z,cx,cy,ri,ro){
  cx=Math.round(cx);cy=Math.round(cy);
  ri=Math.floor(ri);ro=Math.ceil(ro);
  if(ri<0)ri=0;
  if(ro<=ri)return;
  z.list.push([1,cx,cy,ri,ro]);
  zoneBox(z,cx-ro,cy-ro,cx+ro,cy+ro);
}
function zoneJoin(a,b){
  if(!b||!b.list.length)return a;
  if(!a.list.length)return b;
  const z=zoneNew();
  z.list=a.list.concat(b.list);
  for(let i=0;i<4;i++)z.bb[i]=i<2?Math.min(a.bb[i],b.bb[i]):Math.max(a.bb[i],b.bb[i]);
  return z;
}
/* `grow` lets the membership test run a few pixels wider than the region
   that actually gets cleared. A dot whose centre sits just outside the
   region can still have painted pixels inside it, so it has to be redrawn
   too or the boundary eats slivers of it. Drawing is clipped to the real
   region (see zonePath), so the extra dots can't double up outside. */
function zoneHit(z,x,y,grow){
  const L=z.list,g=grow||0;
  for(let i=0;i<L.length;i++){
    const q=L[i];
    if(q[0]===0){if(x>=q[1]-g&&x<=q[3]+g&&y>=q[2]-g&&y<=q[4]+g)return true}
    else{
      const dx=x-q[1]<0?q[1]-x:x-q[1], dy=y-q[2]<0?q[2]-y:y-q[2];
      if(dx<=q[4]+g&&dy<=q[4]+g&&(dx>=q[3]-g||dy>=q[3]-g))return true;
    }
  }
  return false;
}
/* The region as one path, used both to clear and to clip. A ripple is four
   thin strips rather than a full disc, so even the widest wave only touches
   a band of the screen instead of all of it. */
function zonePath(z){
  const pth=new Path2D(),L=z.list;
  for(let i=0;i<L.length;i++){
    const q=L[i];
    if(q[0]===0){pth.rect(q[1],q[2],q[3]-q[1],q[4]-q[2]);continue}
    const cx=q[1],cy=q[2],ri=q[3],ro=q[4],t=ro-ri;
    pth.rect(cx-ro,cy-ro,ro*2,t);               /* above  */
    pth.rect(cx-ro,cy+ri,ro*2,t);               /* below  */
    pth.rect(cx-ro,cy-ri,t,ri*2);               /* left   */
    pth.rect(cx+ri,cy-ri,t,ri*2);               /* right  */
  }
  return pth;
}
/* Clear and repaint one region, with everything held inside it. */
function zoneRepaint(ctx,z,inf,rip,cfg){
  const bb=z.bb;
  ctx.save();
  ctx.clip(zonePath(z));
  ctx.clearRect(bb[0]-1,bb[1]-1,bb[2]-bb[0]+2,bb[3]-bb[1]+2);
  dotRender(z,inf);
  if(rip)for(let i=0;i<rip.length;i++)if(rip[i].p>=0)fxRing(ctx,rip[i],cfg);
  ctx.restore();
}

/* ---------- painting ----------
   zones === null repaints the whole field; inf === null paints it at rest. */
function dotRender(zones,inf){
  const ctx=DOTS.ctx;if(!ctx)return;
  const n=DOTS.n,X=DOTS.x,Y=DOTS.y,A=DOTS.a,R=DOTS.r;
  const bb=zones&&zones.bb;
  for(let b=0;b<NB;b++)DBUK[b].length=0;
  for(let i=0;i<n;i++){
    let x=X[i],y=Y[i],a=A[i],r=R[i];
    if(bb){
      if(x<bb[0]-DGROW||x>bb[2]+DGROW||y<bb[1]-DGROW||y>bb[3]+DGROW)continue;
      if(!zoneHit(zones,x,y,DGROW))continue;
    }
    if(inf){
      /* Four things can be acting on a dot at once: the pointer it is sitting
         under, any number of expanding waves, the kick from a click, and the
         trail a finger left behind. They add up rather than overriding one
         another, which is what makes a click read as energy spreading through
         the field instead of a circle drawn over it. */
      let bo=0,ox=0,oy=0;
      if(inf.amp>.012){
        const dx=x-inf.px,dy=y-inf.py,d2=dx*dx+dy*dy;
        if(d2<inf.r2){
          const f=1-d2/inf.r2,ff=f*f;
          bo+=ff*inf.amp;
          const d=Math.sqrt(d2);
          /* nudged away from the pointer: a gentle lens, never a scatter */
          if(d>.001){const s=ff*inf.push*inf.amp/d;ox+=dx*s;oy+=dy*s}
        }
      }
      /* ---- the waves ----
         THE WATER MODEL

         1.x pushed every dot in the band outward, by an amount that peaked at
         the wavefront and fell off either side of it. That is a bulge
         travelling outward, and a bulge is not what water does. It gave the
         ripple two tells: nothing ever moved inward, so the field inflated
         rather than oscillated; and because displacement and brightness were
         the same quantity, the crest could not be bright while the dots
         around it were dark.

         What a real surface does, when something touches it, is carry a wave
         *packet*: a short train of crests and troughs under a travelling
         envelope. A point on the surface rises, falls below where it started,
         rises less, and settles. So that is what this is — a sinusoid in the
         distance behind the front, multiplied by an envelope that travels
         with it:

             s  = (d - r) / lam          how far behind the front, in waves
             env= exp(-(s/width)^2)      a Gaussian packet, smooth to zero
             u  = sin(TAU * s + phi)     the oscillation itself

         `u` is signed, so dots move outward on a crest and inward in a
         trough, and they pass back through their rest position on the way —
         which is the whole difference between water and a shockwave. The
         envelope is what returns them: as it passes, u is multiplied by
         something going smoothly to zero, so every dot settles exactly where
         it started with no spring to simulate and no state to keep.

         Brightness is taken from |u| and weighted towards the crests, so the
         front reads as a bright moving line with a dark trough behind it —
         the two are now separate quantities and can disagree, which is what
         makes the band look like light bending through a surface.

         The amplitude falls as 1/sqrt(r): a circular wave spreading on a
         surface spreads its energy over a growing circumference, so this is
         the real law, and it is also why a ripple looks strong near the touch
         and faint by the time it is wide.

         There is a tangential term as well — `swirl` — which moves dots a
         little along the wavefront rather than across it. Real water has
         that from the orbital motion of the surface; here it is what stops
         the displacement looking perfectly radial, and it is what "the dots
         bend" actually comes from.                                        */
      const L=inf.rip;
      for(let q=0;q<L.length;q++){
        const rp=L[q];
        if(rp.p<0||rp.env<=.004)continue;
        const dx=x-rp.x,dy=y-rp.y,d2=dx*dx+dy*dy;
        /* cheap reject: outside the packet's reach entirely */
        if(d2>rp.out2||d2<rp.in2)continue;
        const d=Math.sqrt(d2);
        const s=(d-rp.r)/rp.lam;
        const e=s/rp.wide;
        if(e<-3.2||e>3.2)continue;
        const env=Math.exp(-e*e)*rp.env;
        if(env<=.002)continue;
        const u=Math.sin(TAU*s+rp.phi);
        /* light: crest-weighted, so troughs go dark instead of bright */
        const lum=u>0?u*u:u*u*.34;
        bo+=lum*env*rp.lumW;
        if(d>.001){
          const amp=env*rp.ampW*inf.push;
          const s1=u*amp/d;
          ox+=dx*s1;oy+=dy*s1;                 /* across the wavefront */
          if(rp.swirl){
            const s2=Math.cos(TAU*s+rp.phi)*amp*rp.swirl/d;
            ox+=-dy*s2;oy+=dx*s2;              /* along the wavefront  */
          }
        }
      }
      const B=inf.burst;
      for(let q=0;q<B.length;q++){
        const b=B[q];
        if(b.ka<=.006)continue;
        const dx=x-b.x,dy=y-b.y,d2=dx*dx+dy*dy,k2=b.maxK*b.maxK;
        if(d2>=k2)continue;
        const f=1-d2/k2,ff=f*f;
        bo+=ff*b.ka*b.kg;
        /* the scatter: dots right at the origin are shoved out hardest and
           drift back as the kick decays */
        const d=Math.sqrt(d2);
        if(d>.001){const s=ff*b.ka*b.kp/d;ox+=dx*s;oy+=dy*s}
      }
      const T=inf.trail;
      for(let q=0;q<T.length;q++){
        const t=T[q];
        if(t.a<=.004)continue;
        const dx=x-t.x,dy=y-t.y,d2=dx*dx+dy*dy,r2=t.r*t.r;
        if(d2>=r2)continue;
        const f=1-d2/r2;
        bo+=f*f*t.a;                         /* light only: a trail never shoves */
      }
      if(bo>0){
        if(bo>2.2)bo=2.2;
        /* Cap how far a dot may be shoved. Four sources can push the same dot
           at once and, left to add up, a dot could travel far enough to leave
           the region being repainted — which both looks chaotic and lets a
           sliver of it survive the next clear. The cap is set below the
           region's own padding, so a displaced dot is always still inside it. */
        const m2=ox*ox+oy*oy,mv=inf.maxMove;
        if(m2>mv*mv){const s=mv/Math.sqrt(m2);ox*=s;oy*=s}
        x+=ox;y+=oy;a+=bo*inf.gain;r+=bo*.5;
        if(a>AMAX)a=AMAX;
      }
    }
    let b=(a/AMAX*NB)|0;if(b<0)b=0;else if(b>=NB)b=NB-1;
    const arr=DBUK[b];arr.push(x,y,r);
  }
  ctx.fillStyle='#ffffff';
  for(let b=0;b<NB;b++){
    const arr=DBUK[b];if(!arr.length)continue;
    ctx.globalAlpha=((b+.5)/NB)*AMAX;
    ctx.beginPath();
    for(let k=0;k<arr.length;k+=3){
      ctx.moveTo(arr[k]+arr[k+2],arr[k+1]);
      ctx.arc(arr[k],arr[k+1],arr[k+2],0,6.2832);
    }
    ctx.fill();
  }
  ctx.globalAlpha=1;
}

/* ---------- the canvas box ----------
   THE ONE RULE: the canvas bitmap is sized from PAGE — the measured width of
   the large viewport and the measured height of the document — and never
   from innerWidth/innerHeight.

   Why the width matters more than it looks. innerHeight is the *small*
   viewport and drops by 60-120px the moment Android Chrome shows its address
   bar; documentElement.clientWidth/Height is the *large* viewport and does
   not move. 1.x sized the bitmap from innerHeight while the CSS box stayed at
   the large height, so the browser stretched the bitmap to fit and every dot
   slid down a little as the bar appeared and snapped back as it went. That
   was reported as "the background moves when you scroll"; it was never a
   scroll bug, it was an address-bar bug that only shows up while scrolling.
   Nothing here reads inner* for layout, so it cannot come back.

   THE COORDINATE SYSTEM IS THE DOCUMENT. The canvas is absolutely positioned
   at the top-left of <body> and is as tall as the page, so canvas coordinates
   are page coordinates: canvas y of 4000 is 4000px down the document, whatever
   is currently on screen. Every ripple, burst, trail and dirty region in this
   engine is stored that way, which is what makes a ripple belong to the spot
   on the page that was clicked rather than to a spot on the glass.

   A pointer event is the one thing that arrives in the other system —
   clientX/clientY are viewport-relative — so it is converted on the way in,
   once, by pageX()/pageY() below. Those two functions are the only place
   scroll offset is ever applied.

   RESOLUTION. A document-tall bitmap is a lot of pixels, so the device pixel
   ratio is traded off against area: full ratio up to a budget, then scaled
   back so the bitmap stays within it. The budget below is about 32MB of
   bitmap, and at real page sizes — the tallest screen in this launcher is
   roughly 390x8000 on a phone and 1920x4100 on a desktop — it works out at a
   ratio between 1 and 2 everywhere, so the dots stay crisp. Dot radius is
   compensated if it ever does fall under 1, so they can never thin out to
   nothing on some future page far longer than anything here.              */
const DOT_MAXPX=8e6;            /* device pixels we are willing to hold */
function dotBox(){
  if(!PAGE.h)pageSync(true);
  const cv=DOTS.cv;
  let w=PAGE.w,h=PAGE.h;
  /* The element's own width is preferred when it has been laid out: it
     accounts for a scrollbar, which documentElement.clientWidth also does,
     but this way the bitmap and the box can never disagree. */
  if(cv&&cv.clientWidth)w=cv.clientWidth;
  if(!w)w=innerWidth||1;
  if(!h)h=innerHeight||1;
  /* grow-only for a given width: a shorter page reuses the taller field and
     the clip hides the rest. A new width starts the count again. */
  const wq=Math.round(w/4);
  if(DOTS.wq!==wq){DOTS.wq=wq;DOTS.hMax=0}
  h=Math.max(h,DOTS.hMax||0);
  return{w:Math.max(1,Math.round(w)),h:Math.max(1,Math.round(h)),vh:Math.max(1,PAGE.vh||innerHeight||1)};
}
function dotDpr(w,h){
  const want=Math.min(devicePixelRatio||1,2);
  const area=Math.max(1,w*h);
  const fit=Math.sqrt(DOT_MAXPX/area);
  return Math.max(.75,Math.min(want,fit));
}

function dotPaint(){
  const cv=DOTS.cv;
  if(!cv||!DOTS.ok)return;
  try{
    const ctx=DOTS.ctx||(DOTS.ctx=cv.getContext('2d'));
    if(!ctx)throw new Error('no 2d context');
    const box=dotBox(),w=box.w,h=box.h;
    const dpr=dotDpr(w,h);
    DOTS.dpr=dpr;
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    cv.style.height=h+'px';DOTS.hMax=h;
    if(!cv.width||!cv.height)throw new Error('canvas too large');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    dotBuild(w,h,box.vh);
    /* Below one device pixel per CSS pixel a 0.95px dot would render as a
       barely-there smudge, so give the radius back what the ratio took. */
    if(dpr<1&&DOTS.r){const k=1/dpr,R=DOTS.r;for(let i=0;i<DOTS.n;i++)R[i]*=k}
    /* The first paint goes through exactly the same clipped path that every
       interactive repaint uses, over a region that happens to be the whole
       canvas. Chrome rasterises inside a clip a shade differently from
       outside one, and where the two passes disagree the difference is left
       behind as a faint patch wherever the pointer has been. One code path
       for both makes that impossible rather than merely unlikely. */
    const whole=zoneNew();zoneRect(whole,0,0,w,h);
    zoneRepaint(ctx,whole,null,null,null);
    DFX.prev=zoneNew();        /* the canvas is pristine again */
  }catch(e){
    DOTS.ok=false;DOTS.ctx=null;
    ROOT.classList.add('nodots');            /* the CSS halftone takes over */
  }
}

/* The key decides whether a rebuild is needed at all. Width rounds to 4px so
   a dragged window redraws and a one-pixel scrollbar flicker does not. Height
   rounds to 48px: the document's length wanders by a few pixels as fonts
   settle and sections render, and rebuilding tens of thousands of dots for
   that would be a waste — PAGE's own threshold already filters the noise, and
   this is the second line of defence. The viewport height is in the key
   because it sets the scale of the field's vertical breathing. */
function dotKey(){
  const b=dotBox();
  return Math.round(b.w/4)+'|'+Math.round(b.h/48)+'|'+Math.round(b.vh/48)+'|'+Math.min(devicePixelRatio||1,2);
}
function dotSync(force){
  if(!DOTS.cv||!DOTS.ok)return;
  /* 3.1: while something covers the launcher (the viewer, Quick Pause, the
     cloak screen) the page under it loses its scrollbar and gets a few
     pixels wider. Nobody can see the field then, and the width comes back
     the moment the cover goes, so the rebuild is deferred and — because the
     size key then matches again — usually never needed at all. */
  if(ROOT.classList.contains('covered')){DOTS.due=true;return}
  if(!isModern()||ROOT.classList.contains('os-mode')){DOTS.key='';fxReset();return}
  pageSync(force);
  const k=dotKey();
  if(!force&&k===DOTS.key)return;
  if(document.hidden){DOTS.due=true;return}
  DOTS.key=k;DOTS.due=false;
  /* A genuine resize rebuilds the field, but live waves are kept: they live
     in document coordinates, which a resize does not invalidate. Only the
     static field is thrown away. */
  fxKeepReset();
  dotPaint();
  dfxWake();
}
/* resize covers window drags, keyboard open/close and orientation settling.
   visualViewport.resize is the one Android Chrome fires for the address bar —
   it is listened to deliberately, because dotKey() will compare equal and
   return immediately, which is the proof that a bar slide is a no-op. */
addEventListener('resize',()=>{clearTimeout(DOTS.t);DOTS.t=setTimeout(dotSync,150)},{passive:true});
addEventListener('orientationchange',()=>{clearTimeout(DOTS.t);DOTS.t=setTimeout(()=>dotSync(true),260)},{passive:true});
if(window.visualViewport){
  visualViewport.addEventListener('resize',()=>{
    clearTimeout(DOTS.t);DOTS.t=setTimeout(dotSync,180);
  },{passive:true});
}

