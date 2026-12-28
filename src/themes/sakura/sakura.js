/* ===================== SAKURA =====================
   The theme normally shows the video named in scenes.js. This is the painted backup: it steps in by
   itself if the video can't be loaded.

   Dusk over a lake: a full moon, a snow-capped mountain, hills in mist with a pagoda, a red
   torii gate standing in the water, and an old cherry tree in full bloom reaching over it.
   Petals drift down on a wind that comes and goes, and the moon glitters on the lake. */
function skFlower(tone){
  const cv=scCv(64,64),c=cv.getContext('2d');c.translate(32,32);
  const g=c.createRadialGradient(0,0,2,0,0,30);g.addColorStop(0,tone[0]);g.addColorStop(.45,tone[1]);g.addColorStop(1,tone[2]);c.fillStyle=g;
  for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-17,-9,-14,-27,-4,-30);c.lineTo(0,-25.5);c.lineTo(4,-30);c.bezierCurveTo(14,-27,17,-9,0,0);c.fill()}
  c.strokeStyle=tone[3];c.lineWidth=1.2;c.fillStyle=tone[4];
  for(let i=0;i<9;i++){c.rotate(Math.PI*2/9);c.beginPath();c.moveTo(0,0);c.lineTo(0,-10);c.stroke();c.beginPath();c.arc(0,-11,1.6,0,7);c.fill()}
  return cv;
}
const SK_TONES=[['#5d1c4d','#8a3670','#a24a83','#6d2458','#b0608f'],['#a8386f','#d9669a','#ec8bb4','#b0426f','#ffd08a'],['#e0588e','#ffa0c4','#ffc4da','#c94b80','#ffe2a0'],['#ff86b0','#ffd3e4','#fff1f7','#e0709c','#ffe9b8']];
let skF=null;
const skMoon=W=>W*(W>900?.655:.5);
function skPagoda(c,x,y,s,lit){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#1d1030';
  let w=74,yy=0;
  for(let i=0;i<5;i++){
    const h=25-i*1.5,bw=w*.52;
    c.fillRect(-bw/2,yy-h,bw,h);
    if(lit){c.fillStyle='#ffc27a';for(let j=-1;j<=1;j++)c.fillRect(j*bw*.29-2.6,yy-h+9,5.2,8);c.fillStyle='#1d1030'}
    yy-=h;c.beginPath();c.moveTo(-w/2-7,yy+3);c.quadraticCurveTo(-w*.3,yy-1,-bw*.42,yy-12);c.lineTo(bw*.42,yy-12);c.quadraticCurveTo(w*.3,yy-1,w/2+7,yy+3);c.quadraticCurveTo(0,yy+7,-w/2-7,yy+3);c.fill();
    yy-=9;w*=.87;
  }
  c.fillRect(-1.3,yy-34,2.6,36);for(let i=0;i<4;i++)c.fillRect(-4+i*.5,yy-10-i*6,8-i,1.8);c.restore();
}
function skTorii(c,x,y,s,shade){
  c.save();c.translate(x,y);c.scale(s,s);
  const red=scLin(c,-120,0,120,0,shade?[[0,'#5b1838'],[1,'#7a2342']]:[[0,'#b92c3f'],[.4,'#e8503f'],[1,'#8c1f3c']]);
  c.fillStyle=red;
  [[-78,-70],[78,70]].forEach(([a,b])=>{c.beginPath();c.moveTo(a-9,0);c.lineTo(b-7,-205);c.lineTo(b+7,-205);c.lineTo(a+9,0);c.fill()});
  c.fillRect(-106,-164,212,13);c.fillRect(-7,-196,14,34);
  c.beginPath();c.moveTo(-128,-218);c.quadraticCurveTo(0,-198,128,-218);c.lineTo(124,-200);c.quadraticCurveTo(0,-184,-124,-200);c.fill();
  c.fillStyle='#1c0f26';c.beginPath();c.moveTo(-138,-232);c.quadraticCurveTo(0,-208,138,-232);c.lineTo(130,-216);c.quadraticCurveTo(0,-197,-130,-216);c.fill();
  c.fillRect(-88,-18,20,20);c.fillRect(68,-18,20,20);
  if(!shade){c.fillStyle='rgba(255,215,190,.35)';c.fillRect(-73,-198,3,178);c.fillRect(70,-198,3,178);c.fillRect(-106,-164,212,2)}
  c.restore();
}
function skLantern(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);scGlow(c,0,-60,130,'255,176,96',.5);
  c.fillStyle='#20142f';c.fillRect(-22,-8,44,10);c.fillRect(-8,-42,16,36);c.fillRect(-19,-48,38,8);
  c.fillRect(-15,-74,30,28);c.fillStyle='#ffd28c';c.fillRect(-10,-70,20,20);c.fillStyle='#20142f';c.fillRect(-1,-70,2,20);
  c.beginPath();c.moveTo(-32,-72);c.quadraticCurveTo(-14,-78,-7,-92);c.lineTo(7,-92);c.quadraticCurveTo(14,-78,32,-72);c.fill();c.beginPath();c.arc(0,-96,6,0,7);c.fill();c.restore();
}
function skRidge(c,R,W,y,amp,col,mist){
  const p=[R()*9,R()*9,R()*9];c.beginPath();c.moveTo(-5,1000);
  for(let x=-5;x<=W+10;x+=8){const u=x/300;c.lineTo(x,y-amp*(.55*Math.sin(u+p[0])+.3*Math.sin(u*2.3+p[1])+.12*Math.sin(u*6.1+p[2])+.05*Math.sin(u*17)))}
  c.lineTo(W+10,1000);c.closePath();c.fillStyle=scLin(c,0,y-amp,0,y+130,[[0,col],[1,mist]]);c.fill();
}
SCENES.sakura={
  still:1,
  paint(c,W,px){
    skF=skF||SK_TONES.map(skFlower);
    const R=scRand(77),rr=(a,b)=>a+R()*(b-a),HZ=664,fine=px>300,dens=px>=1000?1:px>=600?.8:px>=400?.6:.3;
    /* sky */
    c.fillStyle=scLin(c,0,0,0,HZ,[[0,'#0e0b2c'],[.3,'#2b1850'],[.56,'#6c2f70'],[.78,'#c25a86'],[.93,'#f79a98'],[1,'#ffc3a4']]);c.fillRect(0,0,W,1000);
    for(let i=0;i<150;i++){c.globalAlpha=rr(.15,.8);c.fillStyle='#fff';const s=rr(.6,1.9),y=rr(0,360);c.globalAlpha*=1-y/420;c.beginPath();c.arc(rr(0,W),y,s,0,7);c.fill()}c.globalAlpha=1;
    /* moon */
    const mx=skMoon(W),my=236,mr=84;
    scGlow(c,mx,my,430,'255,196,206',.42);scGlow(c,mx,my,180,'255,236,226',.5);
    const mg=c.createRadialGradient(mx-26,my-28,8,mx,my,mr);mg.addColorStop(0,'#fffdf6');mg.addColorStop(.7,'#ffeedd');mg.addColorStop(1,'#ffd3c4');c.fillStyle=mg;c.beginPath();c.arc(mx,my,mr,0,7);c.fill();
    c.save();c.beginPath();c.arc(mx,my,mr,0,7);c.clip();[[-30,-16,26],[14,-38,17],[24,20,30],[-22,38,19],[48,-14,12]].forEach(([x,y,r])=>scGlow(c,mx+x,my+y,r,'214,150,150',.38));c.restore();
    /* long thin clouds, lit from below */
    for(let i=0;i<34;i++){const y=rr(300,560),w=rr(120,360),x=rr(-60,W+60);scGlow(c,x,y,w,i%3?'255,150,170':'150,86,150',rr(.07,.2),rr(.035,.075))}
    /* the mountain */
    const px0=W*.5,pw=560,pt=372;
    const side=(x,s)=>{for(let i=1;i<=22;i++){const t=i/22;c.lineTo(x+s*(26+pw*Math.pow(t,1.28)),pt+(HZ-pt+20)*t+(fine?Math.sin(i*2.7)*2.5:0))}};
    c.beginPath();c.moveTo(px0-26,pt+4);c.quadraticCurveTo(px0-10,pt-3,px0,pt+4);c.quadraticCurveTo(px0+12,pt-4,px0+26,pt+3);side(px0,1);c.lineTo(px0-pw-26,HZ+20);
    for(let i=21;i>=1;i--){const t=i/22;c.lineTo(px0-26-pw*Math.pow(t,1.28),pt+(HZ-pt+20)*t)}c.closePath();
    c.fillStyle=scLin(c,0,pt,0,HZ,[[0,'#5b4a8e'],[.5,'#7d4c8b'],[1,'#d97a98']]);c.fill();
    c.save();c.clip();c.beginPath();c.moveTo(px0-160,pt-10);let zx=px0-150;const zz=[78,52,96,60,118,66,104,58,84,50,70];zz.forEach((h,i)=>{c.lineTo(zx,pt+h);zx+=30});c.lineTo(px0+170,pt-10);c.closePath();
    c.fillStyle=scLin(c,px0-100,0,px0+120,0,[[0,'#cdb7e6'],[.55,'#fff3f2'],[1,'#ffd9da']]);c.fill();c.restore();
    /* hills and mist, cherry groves on them, the pagoda */
    skRidge(c,R,W,598,34,'#8d4a86','#e88ba0');scGlow(c,W*.4,640,900,'255,184,184',.35,.07);
    skRidge(c,R,W,628,26,'#5e3074','#b9608c');
    for(let i=0;i<520*dens;i++){const f=skF[1+(R()*2|0)],s=rr(4,9);c.globalAlpha=.75;c.drawImage(f,rr(0,W),rr(622,650),s,s*.8)}c.globalAlpha=1;
    const gx=W>900?W*.285:W*.18;skPagoda(c,gx,634,1,true);scGlow(c,gx,600,120,'255,180,110',.22);
    skRidge(c,R,W,668,12,'#331b4e','#4a2560');
    for(let i=0;i<900*dens;i++){const f=skF[(R()*3)|0],s=rr(5,11),X=rr(0,W);c.drawImage(f,X,664-R()*(10+15*Math.abs(Math.sin(X/47)+.6*Math.sin(X/19))),s,s*.75)}
    /* the lake: the sky upside down, darkened, with ripples */
    const k=px/1000,src=c.canvas;c.save();c.beginPath();c.rect(0,HZ,W,1000-HZ);c.clip();
    c.fillStyle='#2a1544';c.fillRect(0,HZ,W,340);
    const cp=scCv(src.width,HZ*k);cp.getContext('2d').drawImage(src,0,0);
    c.save();c.translate(0,HZ*2);c.scale(1,-1);c.globalAlpha=.8;c.drawImage(cp,0,0,W,HZ);c.restore();
    c.fillStyle=scLin(c,0,HZ,0,1000,[[0,'rgba(52,22,72,.1)'],[.5,'rgba(34,16,62,.5)'],[1,'rgba(14,8,34,.86)']]);c.fillRect(0,HZ,W,340);
    for(let i=0;i<260;i++){const t=R(),y=HZ+4+t*t*330,w=rr(20,120)*(0.4+t*1.3);c.fillStyle=R()<.5?'rgba(255,196,206,'+rr(.03,.13)+')':'rgba(20,8,44,'+rr(.05,.2)+')';c.fillRect(rr(-40,W),y,w,1+t*2.2)}
    c.restore();
    scGlow(c,mx,HZ+90,150,'255,226,214',.3,1.1);
    /* the gate, standing in the water */
    const tx=W>900?W*.735:W*.55,ty=800,ts=W>900?1.12:.85;
    c.save();c.globalAlpha=.42;c.translate(0,ty*2+4);c.scale(1,-1);skTorii(c,tx,ty,ts,true);c.restore();
    for(let i=0;i<26;i++){c.fillStyle='rgba(58,26,82,.5)';[-78,78].forEach(o=>c.fillRect(tx+o*ts-rr(16,46),ty+8+i*8.5,rr(40,84),2.2))}
    skTorii(c,tx,ty,ts);
    c.strokeStyle='rgba(255,210,214,.5)';c.lineWidth=1.6;[-78,78].forEach(o=>{for(let r=1;r<4;r++){c.globalAlpha=.5/r;c.beginPath();c.ellipse(tx+o*ts,ty+2,18+r*13,3+r*2.4,0,0,7);c.stroke()}});c.globalAlpha=1;
    /* the near bank, bottom right, with a stone lantern */
    c.fillStyle='#150b26';c.beginPath();c.moveTo(W*.7,1005);c.bezierCurveTo(W*.8,930,W*.88,905,W+10,880);c.lineTo(W+10,1005);c.fill();
    c.beginPath();c.moveTo(-10,965);c.bezierCurveTo(W*.12,948,W*.24,975,W*.36,1005);c.lineTo(-10,1005);c.fill();
    if(W>900)skLantern(c,W*.885,925,.95);
    c.strokeStyle='#1b0f2f';c.lineWidth=2;for(let i=0;i<150*dens;i++){const x=rr(W*.74,W),b=1005-Math.pow((x-W*.7)/(W*.3),.75)*122,h=rr(12,34);c.beginPath();c.moveTo(x,b+8);c.quadraticCurveTo(x+rr(-4,4),b-h*.5,x+rr(-14,14),b-h);c.stroke()}
    /* the old cherry tree: trunk off the right edge, limbs over the water */
    const tips=[];c.lineCap='round';
    const limb=(x,y,a,len,w,d)=>{
      const n=7;for(let i=0;i<n;i++){
        const nx=x+Math.cos(a)*len/n,ny=y+Math.sin(a)*len/n,ww=w*(1-i/n*.42);
        c.strokeStyle='#1a0d26';c.lineWidth=ww;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();
        if(ww>5&&fine){c.strokeStyle='rgba(176,96,140,.4)';c.lineWidth=ww*.16;c.beginPath();c.moveTo(x-ww*.1,y-ww*.33);c.lineTo(nx-ww*.1,ny-ww*.33);c.stroke()}
        x=nx;y=ny;a+=rr(-.13,.13)+(d>1?.035*(Math.cos(a)<0?-1:1):0);
        if(d?(d>1||i>0):i>0)tips.push([x,y,d]);
        if(d<3&&i>0&&R()<(d?.62:.75))limb(x,y,a+(R()<.5?-1:1)*rr(.35,.85),len*rr(.36,.56),ww*.5,d+1);
      }
    };
    const u=W>900?1:.6;
    c.fillStyle='#1a0d26';c.beginPath();c.moveTo(W+10,1000);c.bezierCurveTo(W-34*u,800,W-26*u,520,W-58*u,330);c.bezierCurveTo(W-70*u,240,W-40*u,150,W+10,90);c.fill();
    limb(W-44*u,330,Math.PI*1.08,300*u,28*u,0);limb(W-30*u,190,Math.PI*1.02,440*u,32*u,0);limb(W-24*u,500,Math.PI*1.14,170*u,18*u,0);limb(W-5,95,Math.PI*.985,560*u,24*u,0);
    /* blossom, back to front: shadow, body, light */
    const cl=tips.filter(([,,d])=>R()<(d?.5:.95)).map(([x,y])=>({x:x+rr(-14,14)*u,y:y+rr(-10,16)*u,r:rr(20,46)*u}));
    cl.sort((p,q)=>q.y-p.y);                                  /* upper puffs overlap the ones below */
    cl.forEach(p=>{
      const dot=(n,tn,s0,s1,sp,dx,dy,al)=>{for(let i=0;i<n;i++){const q=Math.sqrt(R())*p.r*sp,b=R()*7,z=rr(s0,s1)*(.6+.4*u);
        c.save();c.globalAlpha=al;c.translate(p.x+dx*p.r+Math.cos(b)*q,p.y+dy*p.r+Math.sin(b)*q*.74);c.rotate(R()*7);c.scale(1,rr(.6,1));c.drawImage(skF[tn],-z/2,-z/2,z,z);c.restore()}};
      const m=p.r*dens;
      dot(m*.62,0,13,24,1.12,.1,.34,.95);dot(m*.6,1,11,20,1.02,.02,.08,1);dot(m*.36,2,10,18,.8,-.12,-.16,1);dot(m*.1,3,9,16,.62,-.24,-.34,1);
      dot(m*.07,1,7,12,1.75,0,.2,.95);
    });
    /* a few twigs show through */
    c.strokeStyle='rgba(38,16,48,.55)';for(let i=0;i<tips.length;i+=17){const [x,y]=tips[i];c.lineWidth=rr(1,2.4);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-14*u,y+rr(-6,10),x-rr(20,40)*u,y+rr(-12,20));c.stroke()}
    scGlow(c,W*.7,150,420*u,'255,190,200',.1);
    /* petals already on the water and the bank */
    for(let i=0;i<220*dens;i++){const t=R(),x=W*(1-Math.pow(R(),1.3)*.75),y=720+t*270;c.fillStyle=R()<.5?'#ffc2d8':'#e986ad';c.globalAlpha=rr(.35,.85);c.beginPath();c.ellipse(x,y,2+t*4,1+t*1.4,rr(-.4,.4),0,7);c.fill()}
    c.globalAlpha=1;
  },
  init(W,s,lv){
    const R=Math.random,sp=['#ffd9e7','#ffb3cf','#f58db6'].map(col=>{const v=scCv(40,40),c=v.getContext('2d');c.translate(20,20);
      c.fillStyle=scLin(c,0,-18,0,18,[[0,'#fff4f8'],[.5,col],[1,'#e8719f']]);c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-17,6,-13,-14,-4,-18);c.lineTo(0,-13);c.lineTo(4,-18);c.bezierCurveTo(13,-14,17,6,0,17);c.fill();return v});
    const n=Math.round(76*lv*Math.min(1,Math.max(.4,W/1500))),P=[];
    for(let i=0;i<n;i++){const z=Math.pow(R(),1.6);P.push({x:R()*(W+300),y:R()*1000,z,s:9+z*20,r:R()*7,vr:(R()-.5)*1.6,f:R()*7,vf:1.2+R()*2.4,v:38+z*62+R()*14,ph:R()*7,i:sp[(R()*3)|0]})}
    const G=[];for(let i=0;i<34*lv;i++){const t=R();G.push([(R()-.5)*(60+t*210),680+t*t*250,8+t*34,R()*7,1.4+R()*2.5])}
    const B=[];for(let i=0;i<14*lv;i++)B.push([W*(.62+R()*.38),640+R()*300,R()*7,.5+R()*.8]);
    return{P,G,B};
  },
  frame(c,S,dt,t,W){
    {
      const mx=skMoon(W);c.globalCompositeOperation='lighter';
      S.G.forEach(([x,y,w,p,v])=>{const a=Math.sin(t*v+p);if(a<=0)return;c.fillStyle='rgba(255,232,214,'+(a*.5).toFixed(3)+')';c.fillRect(mx+x-w/2+Math.sin(t+p)*4,y,w,1.8)});
      S.B.forEach(([x,y,p,v])=>{const a=.5+.5*Math.sin(t*v*2+p);scGlow(c,x+Math.sin(t*v+p)*26,y+Math.cos(t*v*.7+p)*16,11,'255,214,140',.75*a)});
      c.globalCompositeOperation='source-over';
    }
    const wind=26+26*Math.sin(t*.23)+22*Math.sin(t*.61+1)+(Math.sin(t*.17)>.82?70:0);
    for(const p of S.P){
      p.ph+=dt;p.f+=p.vf*dt;p.r+=p.vr*dt;p.y+=(p.v+Math.sin(p.ph*1.7)*14)*dt;p.x-=(wind*(.5+p.z)+Math.sin(p.ph*1.1)*26)*dt;
      if(p.y>1030||p.x<-40){if(Math.random()<.75){p.x=W*(.35+Math.random()*.8);p.y=-30-Math.random()*60}else{p.x=W+30;p.y=Math.random()*700}}
      c.save();c.globalAlpha=.62+.34*p.z;c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,.28+.72*Math.abs(Math.cos(p.f)));c.drawImage(p.i,-p.s/2,-p.s/2,p.s,p.s);c.restore();
    }
  }
};
