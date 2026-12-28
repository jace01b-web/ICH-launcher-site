/* ===================== NEW YEAR =====================
   Midnight over a harbour city. Painted once: the towers, a clock tower that shows the real
   time, a bridge, the reflections and the crowd on the pier. Moving on top: a drone show that
   redraws itself in the sky (the year, a heart, a star, how long is left), searchlights, a
   turning ferris wheel, traffic, boats, camera flashes, and fireworks with smoke, second breaks
   and set-piece volleys. In the last minute of the year the drones count down the seconds and the
   golden ball comes down the clock tower; at midnight the finale plays by itself.            */
const NY_SEA=800;
const nyYear=(n=now())=>n.getMonth()>5?n.getFullYear()+1:n.getFullYear();
const NY={boom:0,left:null};
const nyWheel=W=>({x:W*.4,y:NY_SEA-150,r:128});
const nyClock=W=>({x:W*.63,y:NY_SEA-352,r:31});
/* the drone show: any text or shape as points, inside a 460 x 170 box */
function nyText(lines,size,step){
  const cv=scCv(460,170),c=cv.getContext('2d',{willReadFrequently:true});c.font='800 '+size+'px Inter,"Segoe UI",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
  lines.forEach((l,i)=>c.fillText(l,230,88+(i-(lines.length-1)/2)*size*1.04,450));
  const d=c.getImageData(0,0,460,170).data,o=[];for(let y=3;y<170;y+=step)for(let x=3;x<460;x+=step)if(d[((y|0)*460+(x|0))*4+3]>130)o.push([x-230,y-85]);return o;
}
function nyHeart(){const o=[];[1,.8,.58,.34].forEach(k=>{const n=Math.round(96*k);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([16*Math.pow(Math.sin(a),3)*5.6*k,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*5.6*k-4])}});return o}
function nyStar(){const o=[];[1,.76,.5,.24].forEach(k=>{for(let i=0;i<10;i++){const q=j=>{const a=j*Math.PI/5-Math.PI/2,r=(j%2?38:92)*k;return[Math.cos(a)*r,Math.sin(a)*r+6]},A=q(i),E=q(i+1),n=Math.max(1,Math.round(10*k));for(let j=0;j<n;j++)o.push([A[0]+(E[0]-A[0])*j/n,A[1]+(E[1]-A[1])*j/n])}});return o}
const nyDots=()=>nyText([String(nyYear())],150,8);
const nyLeft=()=>{const n=now();return n.getMonth()===11?(D(n.getFullYear()+1,0,1)-n)/1000:Infinity};
/* what the drones draw now: [key, points, colour] */
function nyShow(t){
  const L=nyLeft(),y=String(nyYear());
  if(L<=60&&L>0){const n=String(Math.ceil(L));return['c'+n,()=>nyText([n],170,8),L<=10?1:0]}
  const d=L/86400|0,h=L/3600|0,A=[['y'+y,()=>nyDots(),0,13]];
  if(L===Infinity)A.push(['hny',()=>nyText(['HAPPY','NEW YEAR'],78,6),2,8]);
  else A.push(L<3600?['m'+(L/60|0),()=>nyText([(L/60|0)+' MIN'],112,7),2,8]:h<24?['h'+h,()=>nyText([h+(h===1?' HOUR':' HOURS')],96,7),2,8]:['d'+d,()=>nyText([d+(d===1?' DAY':' DAYS')],104,7),2,8]);
  A.push(['heart',nyHeart,1,6],['star',nyStar,0,6]);
  let u=t%A.reduce((q,x)=>q+x[3],0);for(const x of A){if(u<x[3])return x;u-=x[3]}return A[0];
}
const NY_DC=[['255,190,80','#fff3cf'],['255,92,142','#ffe1ea'],['110,196,255','#e6f6ff']];
const nyAt=W=>W>1300?{x:W*.805,y:196,s:1}:null;
SCENES.newyear={
  still:52,
  paint(c,W,px){
    const R=scRand(2027),rr=(a,b)=>a+R()*(b-a),pick=a=>a[(R()*a.length)|0],sea=NY_SEA,fine=px>300,win=[];if(fine)NY.win=win;
    c.fillStyle=scLin(c,0,0,0,sea,[[0,'#040619'],[.35,'#0c1140'],[.66,'#2b1c66'],[.86,'#6b3179'],[1,'#d9805f']]);c.fillRect(0,0,W,1000);
    for(let i=0;i<230;i++){const y=rr(0,520);c.globalAlpha=rr(.2,.95)*(1-y/600);c.fillStyle=pick(['#fff','#fff','#ffe7b8','#bcd3ff']);c.beginPath();c.arc(rr(0,W),y,rr(.6,2),0,7);c.fill()}c.globalAlpha=1;
    for(let i=0;i<22;i++)scGlow(c,rr(0,W),rr(380,700),rr(200,460),pick(['120,70,190','255,130,120','70,70,180']),rr(.05,.13),rr(.12,.26));
    scGlow(c,W*.62,sea,W*.6,'255,170,96',.5,.36);
    /* a faint milky way */
    for(let i=0;i<46;i++){const u=i/46;scGlow(c,W*(.08+u*.95),430-u*400+rr(-40,40),rr(70,170),i%2?'150,130,255':'255,170,220',rr(.03,.075),.6)}
    /* three rows of towers, back to front */
    const row=(hmin,hmax,wmin,wmax,top,bot,lit,wc,gap)=>{
      let x=-20;while(x<W+20){
        const w=rr(wmin,wmax),mid=1-Math.abs((x+w/2)/W-.68)*1.05,h=rr(hmin,hmax)*Math.max(.36,mid),y=sea-h;
        c.fillStyle=scLin(c,0,y,0,sea,[[0,top],[1,bot]]);
        const st=R();c.fillRect(x,y,w,h+2);c.save();c.globalAlpha=.5;c.fillStyle=scLin(c,x,0,x+w,0,[[0,'rgba(255,170,150,.26)'],[.2,'rgba(255,170,150,0)'],[1,'rgba(0,0,20,.42)']]);c.fillRect(x,y,w,h+2);c.restore();
        if(st<.2){c.beginPath();c.moveTo(x,y);c.lineTo(x+w/2,y-w*.6);c.lineTo(x+w,y);c.fill()}
        else if(st<.45){c.fillRect(x+w*.18,y-16,w*.64,17);c.fillRect(x+w*.34,y-30,w*.32,16)}
        else if(st<.6){c.beginPath();c.moveTo(x,y+1);c.lineTo(x+w,y-w*.45);c.lineTo(x+w,y+1);c.fill()}
        if(st>.7||st<.1){const ax=x+w/2,ay=y-(st<.1?w*.6:0);c.fillRect(ax-1,ay-46,2,48);if(hmin>150){scGlow(c,ax,ay-46,11,'255,70,80',.95);c.fillStyle='#ff9a9a';c.beginPath();c.arc(ax,ay-46,1.8,0,7);c.fill()}}
        if(fine||lit>.3){const gx=wc,gy=wc*1.45,warm=R()<.72;for(let wy=y+9;wy<sea-8;wy+=gy){const full=R()<.1;for(let wx=x+6;wx<x+w-6;wx+=gx)if(full||R()<lit){c.globalAlpha=rr(.4,1);c.fillStyle=warm?pick(['#ffd58a','#ffbe6b','#fff0c9']):pick(['#a9d4ff','#dcecff','#ffd58a']);c.fillRect(wx,wy,gx*.52,gy*.5);if(fine&&R()<.05)win.push([wx,wy,gx*.52,gy*.5])}}c.globalAlpha=1}
        if(R()<.16){const col=pick(['255,110,180','90,220,255','255,200,90']);c.fillStyle='rgba('+col+',.95)';c.fillRect(x+w-4,y+8,2.4,h*.6);scGlow(c,x+w-3,y+h*.32,h*.34,col,.24)}
        x+=w+rr(gap[0],gap[1]);
      }};
    row(210,430,46,92,'#3b2a78','#8a4680',.16,8,[-6,12]);scGlow(c,W*.6,sea-60,W*.55,'255,150,120',.24,.2);
    row(150,350,54,104,'#1a1648','#4a2a66',.34,9,[-2,18]);
    /* the clock tower */
    const k=nyClock(W);c.fillStyle=scLin(c,k.x-44,0,k.x+44,0,[[0,'#2c1f55'],[.5,'#5a3b74'],[1,'#1c1440']]);c.fillRect(k.x-40,k.y-46,80,sea-k.y+48);c.fillRect(k.x-47,k.y+42,94,9);c.fillRect(k.x-47,k.y-52,94,9);
    c.beginPath();c.moveTo(k.x-42,k.y-51);c.lineTo(k.x,k.y-150);c.lineTo(k.x+42,k.y-51);c.fill();c.fillRect(k.x-1.8,k.y-262,3.6,116);
    c.fillStyle='#ffcf7d';for(let i=0;i<8;i++)for(const o of [-22,-4,14]){c.globalAlpha=.85;c.fillRect(k.x+o,k.y+68+i*34,8,17)}c.globalAlpha=1;
    scGlow(c,k.x,k.y,92,'255,226,160',.7);c.fillStyle='#fff4d2';c.beginPath();c.arc(k.x,k.y,k.r,0,7);c.fill();c.strokeStyle='#6a4526';c.lineWidth=3;c.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.lineWidth=i%3?1.4:2.8;c.beginPath();c.moveTo(k.x+Math.cos(a)*(k.r-7),k.y+Math.sin(a)*(k.r-7));c.lineTo(k.x+Math.cos(a)*(k.r-3),k.y+Math.sin(a)*(k.r-3));c.stroke()}
    /* the front row, the wheel's frame, the bridge */
    row(40,130,60,130,'#0c0a2a','#191238',.3,9,[-2,26]);
    const f=nyWheel(W);c.strokeStyle='#241a52';c.lineWidth=7;c.beginPath();c.moveTo(f.x-58,sea);c.lineTo(f.x,f.y);c.lineTo(f.x+58,sea);c.stroke();c.strokeStyle='rgba(190,160,255,.55)';c.lineWidth=2.6;[1,.86].forEach(q=>{c.beginPath();c.arc(f.x,f.y,f.r*q,0,7);c.stroke()});scGlow(c,f.x,f.y,200,'190,120,255',.32);
    const b0=-30,b1=W*.27,by=sea-46;c.fillStyle='#0f0b30';c.fillRect(b0,by,b1-b0,9);const T=[b0+(b1-b0)*.3,b0+(b1-b0)*.8];T.forEach(x=>{c.fillRect(x-6,by-122,12,170);scGlow(c,x,by-124,20,'255,80,90',.9)});
    c.strokeStyle='#6a58b8';c.lineWidth=2.2;const cab=(x0,y0,x1,y1,s)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+s,x1,y1);c.stroke();for(let i=0;i<=18;i++){const t=i/18,x=(1-t)*(1-t)*x0+2*t*(1-t)*(x0+x1)/2+t*t*x1,y=(1-t)*(1-t)*y0+2*t*(1-t)*(Math.max(y0,y1)+s)+t*t*y1;c.fillStyle='#ffe0a0';c.beginPath();c.arc(x,y,1.9,0,7);c.fill();c.globalAlpha=.3;c.fillRect(x-.5,y,1,by-y);c.globalAlpha=1}};
    cab(T[0],by-118,T[1],by-118,96);cab(b0,by-4,T[0],by-118,-20);cab(T[1],by-118,b1,by-4,-20);
    for(let x=0;x<b1;x+=22)scGlow(c,x,by+1,10,'255,214,140',.9);
    /* the year, for the little picture on the theme card (the drones draw it on the real one) */
    if(!fine)nyDots().forEach(([x,y])=>{c.fillStyle='#ffd98a';c.fillRect(1400+x*1.5,230+y*1.5,9,9)});
    /* water: the city upside down, streaked and rippled */
    const s=px/1000,src=c.canvas,cp=scCv(src.width,sea*s);cp.getContext('2d').drawImage(src,0,0);
    c.fillStyle='#0a0a2c';c.fillRect(0,sea,W,210);c.save();c.beginPath();c.rect(0,sea,W,210);c.clip();
    c.save();c.translate(0,sea+sea*.62);c.scale(1,-.62);c.globalAlpha=.62;c.drawImage(cp,0,0,W,sea);c.restore();
    for(let i=0;i<110;i++){const x=rr(0,W),h=rr(60,190),col=pick(['255,196,110','255,196,110','255,120,160','120,190,255','200,140,255']);c.fillStyle=scLin(c,0,sea,0,sea+h,[[0,'rgba('+col+','+rr(.16,.5)+')'],[1,'rgba('+col+',0)']]);c.fillRect(x,sea,rr(1.5,6),h)}
    for(let i=0;i<300;i++){const t=R();c.fillStyle=R()<.35?'rgba(255,214,170,'+rr(.04,.16)+')':'rgba(5,5,26,'+rr(.12,.42)+')';c.fillRect(rr(-40,W),sea+2+t*198,rr(18,110),1+t*2.4)}
    c.fillStyle=scLin(c,0,sea,0,1000,[[0,'rgba(6,6,28,0)'],[1,'rgba(4,4,20,.72)']]);c.fillRect(0,sea,W,210);c.restore();
    c.fillStyle='rgba(255,206,140,.75)';c.fillRect(0,sea-1.5,W,2);
    /* the pier in front, and everyone watching from it */
    c.fillStyle='#05041a';c.fillRect(0,975,W,30);const ph=[];
    for(let row=0;row<2;row++)for(let x=-10;x<W+20;x+=rr(24,42)){
      const q=rr(.85,1.2)*(row?1.18:.9),y=row?1002:984,arms=R();c.fillStyle=row?'#040315':'#0b0828';c.strokeStyle=c.fillStyle;c.lineCap='round';
      c.beginPath();c.arc(x,y-40*q,8.4*q,0,7);c.fill();c.beginPath();c.moveTo(x-15*q,y+10);c.quadraticCurveTo(x-16*q,y-29*q,x,y-31*q);c.quadraticCurveTo(x+16*q,y-29*q,x+15*q,y+10);c.fill();
      if(arms<.34){c.lineWidth=5.4*q;c.beginPath();c.moveTo(x+11*q,y-23*q);c.lineTo(x+19*q,y-40*q);c.lineTo(x+13*q,y-62*q);c.stroke();if(arms<.2){c.beginPath();c.moveTo(x-11*q,y-23*q);c.lineTo(x-20*q,y-40*q);c.lineTo(x-14*q,y-61*q);c.stroke()}
        else if(fine){c.fillStyle='#cfe6ff';c.fillRect(x+9*q,y-70*q,8*q,11*q);scGlow(c,x+13*q,y-65*q,24,'150,200,255',.5);ph.push([x+13*q,y-65*q])}}
    }
    if(fine)NY.ph=ph;
  },
  init(W,s,lv){
    const cv=scCv(W*s,NY_SEA*s),x=cv.getContext('2d');x.setTransform(s,0,0,s,0,0);
    const C=[],n=Math.round(38*lv);for(let i=0;i<n;i++)C.push({x:Math.random()*W,y:Math.random()*1000,v:26+Math.random()*44,f:Math.random()*7,vf:2+Math.random()*4,r:Math.random()*7,s:4+Math.random()*6,c:['#ffd166','#ffe9ad','#ff8fb8','#9ad8ff','#c9a6ff'][i%5],p:Math.random()*7});
    const dr=nyDots(),N=Math.max(dr.length,330),st={cv,x,C,A:[],R:[],F:[],Q:[],K:[],next:0,vol:5,max:Math.round(2100*lv)+140,lv,
      Z:Array.from({length:N},(_,i)=>{const d=dr[i%dr.length];return{x:d[0],y:d[1],tx:d[0],ty:d[1],k:1.6+Math.random()*2.2,c:0,on:i<dr.length?1:0,w:i<dr.length?1:0,p:Math.random()*7}}),show:'y'+nyYear(),
      g:NY_DC.map(([col,core])=>{const v=scCv(40,40),q=v.getContext('2d');q.scale(1,1);scGlow(q,20,20,20,col,.85);q.fillStyle=core;q.beginPath();q.arc(20,20,4.6,0,7);q.fill();return v}),
      boats:Array.from({length:4},(_,i)=>({x:Math.random()*W,y:NY_SEA+[22,48,86,126][i],s:[.5,.72,1,1.35][i],v:(i%2?1:-1)*(7+i*3)})),
      cars:Array.from({length:Math.round(16*lv)},(_,i)=>({x:Math.random(),v:(i%2?1:-1)*(.035+Math.random()*.03)}))};
    /* open on a full sky rather than an empty one */
    [[.66,300,0],[.9,360,3],[.5,190,1]].forEach(([a,y,k])=>nyBurst(st,a*W,y,k,1.2));return st;
  },
  frame(c,S,dt,t,W){
    const g=S.x,B=NY.boom>performance.now();
    /* launches */
    const up=(x,ty,k,z)=>S.R.push({x,y:NY_SEA-10,vx:(Math.random()-.5)*46,vy:-Math.sqrt(2*230*(NY_SEA-ty)),k,ty,z:z||1});
    S.next-=dt;if(S.next<=0&&S.R.length<(B?12:4)){
      up(W*(.24+Math.random()*.72),100+Math.random()*330,(Math.random()*8)|0,Math.random()<.22?1.5:1);
      S.next=B?.09+Math.random()*.14:.5+Math.random()*.9}
    /* every so often a set piece: five together in a fan, all the same kind */
    S.vol-=dt;if(S.vol<=0){const k=[3,0,4,6,2,1][(Math.random()*6)|0],o=W*(.5+Math.random()*.2),g=W>900?W*.1:W*.18;for(let i=-2;i<=2;i++)up(o+i*g,150+Math.abs(i)*52,k,i?1:1.45);S.vol=B?1.5:11+Math.random()*6}
    for(let i=S.Q.length-1;i>=0;i--){const q=S.Q[i];if((q.t-=dt)<=0){nyBurst(S,q.x,q.y,q.k,q.z);S.Q.splice(i,1)}}
    /* old light fades, new light is drawn over it: that is the trail */
    g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fillStyle='rgba(0,0,0,'+Math.min(.9,dt*5.2).toFixed(3)+')';g.fillRect(0,0,W,NY_SEA);
    if(!S.A.length&&!S.R.length)g.clearRect(0,0,W,NY_SEA);
    g.globalCompositeOperation='lighter';g.lineCap='round';
    for(let i=S.R.length-1;i>=0;i--){const r=S.R[i],ox=r.x,oy=r.y;r.vy+=230*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;g.globalAlpha=.9;g.strokeStyle='#ffdf9e';g.lineWidth=2.6;g.beginPath();g.moveTo(ox,oy);g.lineTo(r.x,r.y);g.stroke();
      if(r.vy>-70||r.y<r.ty){nyBurst(S,r.x,r.y,r.k,r.z);if(r.z>1.3)for(let j=0;j<6;j++){const a=j*Math.PI/3;S.Q.push({t:.55+j*.05,x:r.x+Math.cos(a)*150,y:r.y+Math.sin(a)*120,k:2,z:.42})}S.R.splice(i,1)}}
    for(let i=S.A.length-1;i>=0;i--){
      const p=S.A[i],ox=p.x,oy=p.y,d=Math.pow(p.dr,dt*30);p.vx*=d;p.vy=p.vy*d+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt/p.T;
      if(p.l<=0){if(p.cr&&S.A.length<S.max&&Math.random()<.5)S.A.push({x:p.x,y:p.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,g:30,dr:.9,l:1,T:.35,c:'#fff',c2:'#ffe9b0',w:1.6,tw:1});S.A[i]=S.A[S.A.length-1];S.A.pop();continue}
      if(p.tw&&p.l<.6&&Math.random()<.45)continue;
      g.globalAlpha=Math.min(1,p.l*1.7);g.strokeStyle=p.l>.88?'#fff':p.l>.45?p.c:p.c2;g.lineWidth=p.w*(.45+.55*p.l);g.beginPath();g.moveTo(ox,oy);g.lineTo(p.x+.1,p.y+.1);g.stroke();
    }
    /* onto the screen: the glow of each burst, the bursts, and the bursts in the water */
    for(let i=S.K.length-1;i>=0;i--){const k=S.K[i];k.l-=dt*.3;if(k.l<=0){S.K.splice(i,1);continue}k.x-=9*dt;scGlow(c,k.x,k.y,k.r*(1.5-k.l*.6),k.c,.17*k.l*Math.min(1,(1-k.l)*6))}
    c.globalCompositeOperation='lighter';
    [[.3,.21,0],[.52,.17,2],[.86,.24,4]].forEach(([x,v,p],i)=>{const a=-Math.PI/2+Math.sin(t*v+p)*.55,X=W*x,Y=NY_SEA-90,L=860,w=.032;c.fillStyle=scLin(c,X,Y,X+Math.cos(a)*L,Y+Math.sin(a)*L,[[0,i%2?'rgba(255,190,230,.2)':'rgba(170,200,255,.2)'],[1,'rgba(170,200,255,0)']]);c.beginPath();c.moveTo(X-3,Y);c.lineTo(X+Math.cos(a-w)*L,Y+Math.sin(a-w)*L);c.lineTo(X+Math.cos(a+w)*L,Y+Math.sin(a+w)*L);c.lineTo(X+3,Y);c.fill()});
    for(let i=S.F.length-1;i>=0;i--){const f=S.F[i];f.l-=dt*1.5;if(f.l<=0){S.F.splice(i,1);continue}const q=f.l*f.l;scGlow(c,f.x,f.y,340*f.z,f.c,.34*q);scGlow(c,f.x,f.y,54*f.z,'255,255,255',.8*q*q);scGlow(c,f.x,NY_SEA,420*f.z,f.c,.3*q,.42)}
    c.globalAlpha=1;c.drawImage(S.cv,0,0,W,NY_SEA);
    {
      c.save();c.beginPath();c.rect(0,NY_SEA,W,200);c.clip();c.translate(0,NY_SEA*1.62);c.scale(1,-.62);c.globalAlpha=.42;c.drawImage(S.cv,0,0,W,NY_SEA);c.restore();
      /* the wheel turns, the clock keeps time, the year twinkles */
      const f=nyWheel(W),cols=['#ff7eb6','#ffd166','#8fd3ff','#c9a6ff'];c.globalAlpha=.55;c.strokeStyle='#8f7be0';c.lineWidth=1.3;c.beginPath();
      for(let i=0;i<16;i++){const a=t*.16+i*Math.PI/8;c.moveTo(f.x,f.y);c.lineTo(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r)}c.stroke();c.globalAlpha=1;
      for(let i=0;i<16;i++){const a=t*.16+i*Math.PI/8;c.fillStyle=cols[i%4];c.beginPath();c.arc(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,4.6,0,7);c.fill();for(let q=1;q<5;q++){c.globalAlpha=.4+.6*((q+((t*2)|0)+i)%4===0);c.beginPath();c.arc(f.x+Math.cos(a)*f.r*q/5,f.y+Math.sin(a)*f.r*q/5,1.9,0,7);c.fill()}c.globalAlpha=1}
      const wn=NY.win||[];for(let i=0;i<wn.length;i+=2){const q=wn[i];if(((t*.35+i*.37)%5)<.9){c.fillStyle='rgba(255,226,160,.75)';c.fillRect(q[0],q[1],q[2],q[3])}}
      S.cars.forEach(q=>{q.x=(q.x+q.v*dt+1)%1;scGlow(c,q.x*W*.27,NY_SEA-49,9,q.v>0?'255,70,70':'255,244,214',1)});
      /* the drone show */
      const at=nyAt(W);if(at){
        const w=nyShow(t);
        if(w[0]!==S.show){S.show=w[0];const P=w[1](),fast=w[0][0]==='c',n=S.Z.length,sh=P.map((_,i)=>i).sort(()=>Math.random()-.5);
          S.Z.forEach((z,i)=>{const q=P[sh[i%sh.length]];z.tx=q[0];z.ty=q[1];z.w=i<P.length?1:0;z.nc=w[2];z.d=fast?0:Math.random()*.9;z.f=fast?4:1})}
        const wob=Math.sin(t*.7)*3;S.Z.forEach(z=>{if(z.d>0)z.d-=dt;else{const e=1-Math.exp(-dt*z.k*(z.f||1));z.x+=(z.tx-z.x)*e;z.y+=(z.ty-z.y)*e;z.on+=(z.w-z.on)*e;if(z.nc!=null&&Math.abs(z.tx-z.x)<40)z.c=z.nc}
          if(z.on<.03)return;c.globalAlpha=z.on*(.8+.2*Math.sin(t*3+z.p));c.drawImage(S.g[z.c],at.x+z.x-9,at.y+z.y-9+wob,18,18)});c.globalAlpha=1}
      /* the ball on the clock tower: it comes down in the last minute */
      {const k=nyClock(W),L=nyLeft(),dn=L===Infinity?1:L<60?1-L/60:0,y=k.y-250+dn*88;scGlow(c,k.x,y,60+(dn===1?40:0),'255,206,110',.7+.12*Math.sin(t*4));c.fillStyle='#ffe9b4';c.beginPath();c.arc(k.x,y,13,0,7);c.fill();
        for(let i=0;i<9;i++){const a=t*.9+i*.7,q=Math.sin(i*2.4)*9;c.fillStyle=['#fff','#ff9fc4','#9adcff'][i%3];const X=Math.cos(a)*Math.sqrt(150-q*q);if(Math.sin(a)>0)c.fillRect(k.x+X-1.4,y+q-1.4,2.8,2.8)}}
      (NY.ph||[]).forEach(([x,y],i)=>{if((t*1.1+i*1.73)%7<.09)scGlow(c,x,y,74,'225,240,255',.95)});
      c.globalCompositeOperation='source-over';const k=nyClock(W),n=now(),m=n.getMinutes()+n.getSeconds()/60;c.strokeStyle='#3a2314';c.lineCap='round';
      [[(n.getHours()%12+m/60)/12,15,4],[m/60,23,2.6]].forEach(([q,l,w])=>{const a=q*Math.PI*2-Math.PI/2;c.lineWidth=w;c.beginPath();c.moveTo(k.x,k.y);c.lineTo(k.x+Math.cos(a)*l,k.y+Math.sin(a)*l);c.stroke()});
    }
    c.globalCompositeOperation='source-over';
    S.boats.forEach((b,i)=>{b.x+=b.v*dt;if(b.x<-120)b.x=W+110;if(b.x>W+120)b.x=-110;const q=b.s,f=b.v<0?-1:1;c.save();c.translate(b.x,b.y+Math.sin(t*1.1+i)*1.4);c.scale(q*f,q);
      c.fillStyle='rgba(255,206,130,.17)';for(let j=0;j<5;j++)c.fillRect(-40+j*5,8+j*6,80-j*10,2.4);
      c.fillStyle='#0a0824';c.beginPath();c.moveTo(-52,-7);c.lineTo(62,-10);c.lineTo(44,7);c.lineTo(-44,7);c.fill();c.fillStyle='#231b52';c.fillRect(-34,-20,58,13);c.fillRect(-22,-31,32,11);c.fillStyle='#ffdc94';for(let j=0;j<6;j++)c.fillRect(-30+j*9,-16,5,5);for(let j=0;j<3;j++)c.fillRect(-18+j*9,-28,5,5);
      c.strokeStyle='#4a3d86';c.lineWidth=1;c.beginPath();c.moveTo(-50,-8);c.lineTo(-6,-58);c.lineTo(58,-11);c.stroke();for(let j=1;j<9;j++){const u=j/9,X=u<.5?-50+88*u:-6+128*(u-.5),Y=u<.5?-8-100*u:-58+94*(u-.5);c.fillStyle=['#ffd166','#ff8fb8','#8fd3ff'][(j+(t*2|0))%3];c.beginPath();c.arc(X,Y,2,0,7);c.fill()}c.restore()});
    for(const p of S.C){p.p+=dt;p.f+=p.vf*dt;p.r+=dt;if(p.up){p.vy+=520*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vy>60)p.up=0}else p.y+=p.v*dt;p.x+=Math.sin(p.p)*18*dt;if(p.y>1015){if(p.x2){p.dead=1;continue}p.y=-15;p.x=Math.random()*W}
      c.save();c.globalAlpha=.8;c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,Math.cos(p.f));c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s*.32,p.s,p.s*.64);c.restore()}
    if(S.C.length>60)S.C=S.C.filter(p=>!p.dead);
    if(NY.pop){NY.pop=false;for(let i=0;i<170*S.lv;i++){const l=i%2;S.C.push({x:l?W*.19:W,y:960,vx:(l?1:-1)*(120+Math.random()*620),vy:-(420+Math.random()*640),up:1,x2:1,v:60+Math.random()*60,f:Math.random()*7,vf:4+Math.random()*7,r:Math.random()*7,s:6+Math.random()*8,c:['#ffd166','#fff0c0','#ff8fb8','#9ad8ff','#c9a6ff'][i%5],p:Math.random()*7})}}
  }
};
/* kinds: 0 two-colour peony, 1 ring in a ring, 2 crackle, 3 golden willow, 4 palm, 5 colour-changing ball, 6 heart, 7 star.
   z is the size; big ones break a second time. */
function nyBurst(S,x,y,k,z){
  z=z||1;
  const cols=[['#ff5d8f','255,93,143'],['#ffd166','255,209,102'],['#5cc8ff','92,200,255'],['#b18cff','177,140,255'],['#5ff0b0','95,240,176'],['#ff8a5c','255,138,92']];
  const a=cols[(Math.random()*6)|0],b=cols[(Math.random()*6)|0],sz=(1.05+Math.random()*.5)*z,room=S.max-S.A.length;if(room<20)return;
  let n=Math.round([150,110,130,110,63,160,84,90][k]*Math.min(1.5,.35+z*.65)*Math.max(.45,Math.min(1,S.lv)));n=Math.min(n,room);const G='#ffcf70',tilt=Math.random()*3,sq=.35+Math.random()*.5;
  for(let i=0;i<n;i++){
    let an=Math.random()*Math.PI*2,sp=250*Math.sqrt(1-Math.pow(Math.random(),2))*(.55+.45*Math.random()),c=a[0],c2=b[0],T=1.8,g=56,dr=.935,w=3.1,tw=0,cr=0,vx,vy;
    if(k===0&&i%3===0){sp*=.45;c=b[0];c2='#fff'}
    if(k===2){cr=1;c=G;c2='#fff3cf';T=1.2}
    if(k===3){c=c2=G;T=3;dr=.945;g=70;w=2.1;tw=1;sp*=.9}
    if(k===4){an=((i%9)/9)*Math.PI*2+Math.random()*.1;sp=270*(.35+.65*((i/9|0)/(n/9)));c=G;c2=a[0];T=2;g=100;w=3.4}
    vx=Math.cos(an)*sp;vy=Math.sin(an)*sp;
    if(k===1){const o=i%2;an=i/n*Math.PI*2;sp=o?235:125;c=c2=o?a[0]:b[0];const X=Math.cos(an)*sp,Y=Math.sin(an)*sp*(o?sq:1);vx=X*Math.cos(tilt)-Y*Math.sin(tilt);vy=X*Math.sin(tilt)+Y*Math.cos(tilt)}
    if(k===6){an=i/n*Math.PI*2;c=c2='#ff5d8f';vx=16*Math.pow(Math.sin(an),3)*13;vy=-(13*Math.cos(an)-5*Math.cos(2*an)-2*Math.cos(3*an)-Math.cos(4*an))*13}
    if(k===7){const e=i/n*10,j=e|0,u=e-j,q=m=>{const a=m*Math.PI/5-Math.PI/2,r=m%2?95:235;return[Math.cos(a)*r,Math.sin(a)*r]},A=q(j),E=q(j+1);c=G;c2=a[0];vx=A[0]+(E[0]-A[0])*u;vy=A[1]+(E[1]-A[1])*u}
    S.A.push({x,y,vx:vx*sz,vy:vy*sz,g,dr,l:1,T:T*(.75+Math.random()*.4),c,c2,w,tw,cr});
  }
  const col=k===6?'255,93,143':k>1&&k<5||k===7?'255,207,112':a[1];S.F.push({x,y,c:col,l:1,z});if(S.K.length<12&&z>.6)S.K.push({x,y:y+16,r:170*z,l:1,c:'150,130,190'});
}
function nyCountdown(){
  const n=now(),y=nyYear(n);if(n.getFullYear()===y)return 'Happy New Year '+y+'! 🥳';
  let s=Math.max(0,Math.ceil((D(y,0,1)-n)/1000));const d=s/86400|0;s%=86400;
  return y+' in '+(d?d+'d ':'')+pad(s/3600|0)+'h '+pad((s%3600)/60|0)+'m '+pad(s%60)+'s';
}
/* once a second, from tick() */
function nyTick(){
  if(curKey!=='newyear'){NY.left=null;return}
  setT('greetHol',nyCountdown());
  const y=now().getFullYear();
  const was=NY.left;NY.left=y;                 /* first: fillHomeDynamic() below calls tick() again */
  if(was!==null&&y===was+1&&!dateOvOn()){nyBoom(60);NY.pop=true;toast('Happy New Year '+y+'! 🎆');if(at==='home')fillHomeDynamic()}
}
function nyBoom(sec){NY.boom=performance.now()+sec*1000;if(SC.S&&SC.k==='newyear')SC.S.next=0}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nyBoom')){if(scMoves()){nyBoom(7);NY.pop=true}else toast('Fireworks need motion: turn on Effects and pick a Background quality other than Still.')}});
