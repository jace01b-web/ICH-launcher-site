/* ======== js_fx.js ======== */
/* ===================== PARTICLE ENGINE (canvas) ===================== */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX={cv:$('#fx'),ctx:null,W:0,H:0,dpr:1,P:[],S:[],R:[],cfg:null,raf:0,last:0,next:0,spr:{}};
FX.ctx=FX.cv.getContext('2d');
/* 2.0: the particle engine's own level is derived from the effects setting
   (off | subtle | full), so there is one control and one stored value. */
function fxLevel(){const e=effects();return e==='off'?'off':e==='subtle'?'light':'full'}
function sprite(em){
  if(FX.spr[em])return FX.spr[em];
  const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');
  x.font='54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(em,36,40);
  return FX.spr[em]=c;
}
function fxResize(){
  FX.dpr=1;
  FX.W=innerWidth;FX.H=innerHeight;
  FX.cv.width=FX.W*FX.dpr;FX.cv.height=FX.H*FX.dpr;
}
const rnd=(a,b)=>a+Math.random()*(b-a);
function fxCount(){
  const base=FX.cfg.n||20,area=Math.min(1,FX.W*FX.H/(1280*720)),lv=fxLevel()==='light'||(navigator.hardwareConcurrency||4)<=4?.5:1;
  return Math.max(6,Math.round(base*Math.max(.45,area)*lv));
}
function spawn(p,init){
  const c=FX.cfg,s=rnd(c.sz?c.sz[0]:14,c.sz?c.sz[1]:26);
  p.spr=sprite(c.e[(Math.random()*c.e.length)|0]);p.s=s;p.ph=rnd(0,6.28);p.rot=rnd(-.5,.5);p.vr=rnd(-.6,.6);p.al=rnd(.55,.95);
  const sp=c.sp||1;
  if(c.k==='fall'){p.x=rnd(0,FX.W);p.y=init?rnd(-20,FX.H):-40;p.vy=rnd(28,70)*sp;p.vx=rnd(-10,10)}
  else if(c.k==='rise'){p.x=rnd(0,FX.W);p.y=init?rnd(0,FX.H):FX.H+40;p.vy=-rnd(24,60)*sp;p.vx=rnd(-8,8)}
  else if(c.k==='drift'){p.x=init?rnd(-50,FX.W):-80;p.y=rnd(30,FX.H*.75);p.vx=rnd(14,40)*sp;p.vy=0;p.al=rnd(.3,.6)}
  else{p.x=rnd(0,FX.W);p.y=rnd(0,FX.H);p.vx=rnd(-6,6);p.vy=rnd(-6,6);p.tw=rnd(.6,1.6)}
}
function launchRocket(){
  const c=FX.cfg,x=rnd(FX.W*.12,FX.W*.88);
  FX.R.push({x,y:FX.H+10,ty:rnd(FX.H*.12,FX.H*.5),vy:-rnd(380,520),col:c.col[(Math.random()*c.col.length)|0]});
}
function explode(r){
  const n=Math.round((fxLevel()==='light'?34:60)*rnd(.8,1.2)),col=r.col,two=Math.random()<.3?FX.cfg.col[(Math.random()*FX.cfg.col.length)|0]:col;
  for(let i=0;i<n;i++){
    const a=Math.PI*2*i/n+rnd(-.05,.05),sp=rnd(60,210)*(Math.random()<.25?.5:1);
    FX.S.push({x:r.x,y:r.y,px:r.x,py:r.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,dec:rnd(.5,.85),col:i%3===0?two:col});
  }
}
function fxFrame(t){
  /* 2.0: leave the loop entirely rather than burning a callback every frame.
     fxWake() starts it again when the tab comes back. */
  if(!FX.cfg||document.hidden||ROOT.classList.contains('covered')||ROOT.classList.contains('sc-stop')){FX.raf=0;return}
  FX.raf=requestAnimationFrame(fxFrame);
  /* 3.1: Subtle draws the particles at half rate — the same motion, half
     the work — and nothing at all is drawn while something covers the
     launcher (the viewer, Quick Pause, the cloak screen). */
  if(!pace(FX,t))return;
  const dt=Math.min((t-FX.last)/1000||0,.05)*SCR.r;FX.last=t;
  const ctx=FX.ctx,W=FX.W,H=FX.H;
  ctx.setTransform(FX.dpr,0,0,FX.dpr,0,0);ctx.clearRect(0,0,W,H);
  const c=FX.cfg;
  if(c.k==='fire'){
    FX.shot-=dt;
    if(FX.shot<=0&&FX.R.length<3){launchRocket();FX.shot=rnd(.7,1.7)}
    ctx.globalCompositeOperation='lighter';
    for(let i=FX.R.length-1;i>=0;i--){
      const r=FX.R[i];r.y+=r.vy*dt;r.vy*=.992;
      ctx.fillStyle=r.col;ctx.globalAlpha=.9;ctx.fillRect(r.x-1.5,r.y,3,12);
      if(r.y<=r.ty||r.vy>-90){explode(r);FX.R.splice(i,1)}
    }
    ctx.lineWidth=2;ctx.lineCap='round';
    for(let i=FX.S.length-1;i>=0;i--){
      const s=FX.S[i];s.px=s.x;s.py=s.y;s.vy+=70*dt;s.vx*=.985;s.vy*=.985;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=s.dec*dt;
      if(s.life<=0){FX.S.splice(i,1);continue}
      ctx.globalAlpha=Math.max(0,s.life);ctx.strokeStyle=s.col;ctx.beginPath();ctx.moveTo(s.px,s.py);ctx.lineTo(s.x,s.y);ctx.stroke();
    }
    ctx.globalCompositeOperation='source-over';
  }
  for(let i=0;i<FX.P.length;i++){
    const p=FX.P[i];p.ph+=dt;
    if(c.k==='fall'){p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(p.ph*1.3)*22)*dt;if(p.y>H+40)spawn(p)}
    else if(c.k==='rise'){p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(p.ph*1.5)*16)*dt;if(p.y<-40)spawn(p)}
    else if(c.k==='drift'){p.x+=p.vx*dt;p.y+=Math.sin(p.ph*.6)*6*dt;if(p.x>W+80)spawn(p)}
    else if(c.k==='float'||c.k==='fire'){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<-30)p.x=W+30;if(p.x>W+30)p.x=-30;if(p.y<-30)p.y=H+30;if(p.y>H+30)p.y=-30}
    p.rot+=p.vr*dt*(c.k==='float'?.3:1);
    let al=p.al;if(c.k==='float'||c.k==='fire')al=.25+.6*Math.abs(Math.sin(p.ph*p.tw));
    ctx.globalAlpha=al;
    ctx.setTransform(FX.dpr,0,0,FX.dpr,0,0);ctx.translate(p.x,p.y);ctx.rotate(p.rot);
    ctx.drawImage(p.spr,-p.s/2,-p.s/2,p.s,p.s);
    ctx.setTransform(FX.dpr,0,0,FX.dpr,0,0);
  }
  ctx.globalAlpha=1;
}
function fxSet(cfg){
  FX.cfg=null;FX.P=[];FX.S=[];FX.R=[];FX.shot=.3;
  FX.ctx.setTransform(1,0,0,1,0,0);FX.ctx.clearRect(0,0,FX.cv.width,FX.cv.height);
  if(!cfg||fxLevel()==='off')return;
  FX.cfg=cfg;fxResize();
  const n=cfg.k==='fire'?Math.round(fxCount()*.6):fxCount();
  for(let i=0;i<n;i++){const p={};spawn(p,true);FX.P.push(p)}
  FX.last=performance.now();
  if(!FX.raf)FX.raf=requestAnimationFrame(fxFrame);
}
/* 2.0: resize is handled by the single rAF-throttled listener in the UI layer. */
function fxWake(){if(FX.cfg&&!FX.raf&&!document.hidden&&!ROOT.classList.contains('covered')&&!ROOT.classList.contains('sc-stop')){FX.last=performance.now();FX.raf=requestAnimationFrame(fxFrame)}}
document.addEventListener('visibilitychange',fxWake);

