/* ===================== CHRISTMAS =====================
   A whole Christmas night behind the launcher:
     sky ............ stars, glints, a moon, a soft aurora and the odd shooting star
     village ........ one big SVG along the bottom: mountains, pine forest, a church, a clock
                      tower, snowy houses with lit windows and wreaths, street lamps with
                      string lights, the town tree, snowmen and a snowbank
     the tree ....... a decorated tree with presents in the top-right corner (steps aside on scroll)
     hanging ........ a pine garland of lights with bows, and baubles, candy canes, stars,
                      gingerbread men and snowflakes on ribbons
     Santa .......... the sleigh and team across the sky
   and in FRONT of the glass (xmFront below): falling snow, icicles, frost and snow puffs.
   Anything behind the frosted glass is drawn once; the only things that move back there are
   small and up in the open sky, and the lights blink in steps rather than fading, so the glass
   is re-blurred a couple of times a second at most instead of sixty. */

/* a tiny seeded random, so the village is the same every visit */
function xmRand(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

function xmVillage(){
  const R=xmRand(1225),W=1600,H=360,G=300;           /* G = the street line */
  const pick=a=>a[(R()*a.length)|0],rr=(a,b)=>a+R()*(b-a);
  let far='',mid='',front='',lamps='',string='';
  /* mountains */
  far+='<path d="M0 210 L120 150 L210 190 L330 118 L440 184 L560 140 L690 196 L800 126 L930 186 L1050 132 L1170 192 L1300 120 L1420 180 L1520 146 L1600 172 V'+H+' H0Z" fill="#141d33"/>';
  far+='<path d="M330 118 L300 136 L318 132 L334 142 L350 130 L362 136Z M800 126 L774 142 L792 140 L806 150 L822 138 L834 142Z M1300 120 L1272 138 L1290 134 L1306 146 L1322 132 L1334 138Z M560 140 L540 152 L556 150 L570 158 L584 150Z M1050 132 L1030 146 L1046 144 L1060 152 L1074 142Z" fill="#dfe9ff" opacity=".55"/>';
  /* pine forest silhouette */
  let trees='';for(let x=-10;x<W+20;x+=rr(14,26)){const h=rr(34,70),y=G-38+rr(-10,8);trees+='M'+x.toFixed(0)+' '+(y-h).toFixed(0)+' L'+(x+h*.32).toFixed(0)+' '+y.toFixed(0)+' L'+(x-h*.32).toFixed(0)+' '+y.toFixed(0)+'Z '}
  far+='<path d="'+trees+'" fill="#0d2a24"/><path d="'+trees+'" fill="none" stroke="#e8f1ff" stroke-width="1.4" stroke-dasharray="3 9" opacity=".35"/>';
  far+='<rect x="0" y="'+(G-40)+'" width="'+W+'" height="'+(H-G+40)+'" fill="#0c2220"/>';

  const walls=['#5a3326','#4a2a3a','#2f3d55','#5d3a22','#3a4a32','#55302f','#3b3150'],roofs=['#7a1f2a','#2c3a5a','#5a2a1c','#3d2a4e','#244a3a'];
  const win=(x,y,w,h,wreath)=>'<rect x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" fill="url(#xvWg)"/>'
    +'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1.5" fill="#ffd27a"/><path d="M'+(x+w/2)+' '+y+'V'+(y+h)+'M'+x+' '+(y+h/2)+'H'+(x+w)+'" stroke="rgba(60,30,10,.55)" stroke-width="1.3"/>'
    +(wreath?'<circle cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" r="'+(w*.32)+'" fill="none" stroke="#1f7a3f" stroke-width="2.4"/><circle cx="'+(x+w/2)+'" cy="'+(y+h/2+w*.32)+'" r="1.6" fill="#e63946"/>':'');
  const snowRoof=(pts)=>'<path d="'+pts+'" fill="none" stroke="#f3f8ff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
  function house(x,w,h){
    const wall=pick(walls),roof=pick(roofs),top=G-h,rh=w*.48,cx=x+w/2;
    let s='<rect x="'+x+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="'+wall+'"/>';
    if(R()<.7){const chx=x+w*(R()<.5?.2:.68);s+='<rect x="'+chx+'" y="'+(top-rh*.85)+'" width="9" height="'+(rh*.7)+'" fill="#2a1a14"/><rect x="'+(chx-2)+'" y="'+(top-rh*.88)+'" width="13" height="4" rx="2" fill="#f3f8ff"/>'
      +'<path d="M'+(chx+4)+' '+(top-rh*.95)+'q-8 -10 2 -18 q10 -8 2 -18" fill="none" stroke="rgba(220,230,255,.18)" stroke-width="5" stroke-linecap="round"/>'}
    s+='<path d="M'+(x-6)+' '+(top+2)+'L'+cx+' '+(top-rh)+'L'+(x+w+6)+' '+(top+2)+'Z" fill="'+roof+'"/>'+snowRoof('M'+(x-7)+' '+(top+2)+'L'+cx+' '+(top-rh-1)+'L'+(x+w+7)+' '+(top+2));
    const cols=w>90?3:2,ww=Math.min(14,w/(cols*2.2)),rows=h>70?2:1;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(R()<.15)continue;const wx=x+(c+.5)*w/cols-ww/2,wy=top+12+r*26;s+=win(wx,wy,ww,ww*1.1,false)}
    if(R()<.75){const dx=cx-7;s+='<rect x="'+dx+'" y="'+(G-22)+'" width="14" height="22" rx="1.5" fill="#2a170f"/><circle cx="'+cx+'" cy="'+(G-16)+'" r="5" fill="none" stroke="#1f7a3f" stroke-width="2.6"/><circle cx="'+cx+'" cy="'+(G-11)+'" r="1.8" fill="#e63946"/>'}
    /* a string of lights under the eaves */
    if(R()<.55){for(let i=1;i<8;i++){const px=x+i*w/8;s+='<circle cx="'+px.toFixed(1)+'" cy="'+(top+4+Math.sin(i*1.4)*1.5).toFixed(1)+'" r="1.9" fill="'+['#ff4d5a','#ffd166','#3ddc84','#4cc9f0'][i%4]+'"/>'}}
    return s;
  }
  function church(x){
    const w=130,h=120,top=G-h,cx=x+w/2;
    return '<rect x="'+x+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="#3b3346"/>'
     +'<path d="M'+(x-8)+' '+(top+2)+'L'+cx+' '+(top-52)+'L'+(x+w+8)+' '+(top+2)+'Z" fill="#2b2238"/>'+snowRoof('M'+(x-9)+' '+(top+2)+'L'+cx+' '+(top-53)+'L'+(x+w+9)+' '+(top+2))
     +'<rect x="'+(cx-20)+'" y="'+(top-150)+'" width="40" height="100" fill="#3b3346"/><path d="M'+(cx-26)+' '+(top-148)+'L'+cx+' '+(top-210)+'L'+(cx+26)+' '+(top-148)+'Z" fill="#2b2238"/>'+snowRoof('M'+(cx-27)+' '+(top-148)+'L'+cx+' '+(top-211)+'L'+(cx+27)+' '+(top-148))
     +'<path d="M'+cx+' '+(top-230)+'V'+(top-208)+'M'+(cx-7)+' '+(top-222)+'H'+(cx+7)+'" stroke="#ffd166" stroke-width="3"/><circle cx="'+cx+'" cy="'+(top-226)+'" r="16" fill="url(#xvWg)"/>'
     +'<circle cx="'+cx+'" cy="'+(top-110)+'" r="22" fill="url(#xvWg)"/><circle cx="'+cx+'" cy="'+(top-110)+'" r="11" fill="#ffcf6b"/><path d="M'+(cx-11)+' '+(top-110)+'H'+(cx+11)+'M'+cx+' '+(top-121)+'V'+(top-99)+'" stroke="#8a4b1a" stroke-width="1.5"/>'
     +win(x+16,top+24,16,30,false)+win(x+w-32,top+24,16,30,false)
     +'<path d="M'+(cx-14)+' '+G+'V'+(G-30)+'a14 14 0 0 1 28 0V'+G+'Z" fill="#ffcf6b" opacity=".9"/><path d="M'+cx+' '+G+'V'+(G-44)+'" stroke="#8a4b1a" stroke-width="1.6"/>';
  }
  function tower(x){
    const w=54,h=170,top=G-h,cx=x+w/2;
    return '<rect x="'+x+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="#3a3040"/>'
     +'<path d="M'+(x-6)+' '+top+'L'+cx+' '+(top-48)+'L'+(x+w+6)+' '+top+'Z" fill="#6b1f2a"/>'+snowRoof('M'+(x-7)+' '+top+'L'+cx+' '+(top-49)+'L'+(x+w+7)+' '+top)
     +'<circle cx="'+cx+'" cy="'+(top+28)+'" r="26" fill="url(#xvWg)"/><circle cx="'+cx+'" cy="'+(top+28)+'" r="15" fill="#fff4d6"/><circle cx="'+cx+'" cy="'+(top+28)+'" r="15" fill="none" stroke="#5a3a1a" stroke-width="2"/>'
     +'<path d="M'+cx+' '+(top+28)+'V'+(top+18)+'M'+cx+' '+(top+28)+'L'+(cx+8)+' '+(top+31)+'" stroke="#3a2412" stroke-width="2.2" stroke-linecap="round"/>'
     +win(x+19,top+70,16,22,false)+win(x+19,top+110,16,22,false);
  }
  function bigTree(cx){
    const base=G+6;let s='<ellipse cx="'+cx+'" cy="'+(base-60)+'" rx="120" ry="110" fill="url(#xvTg)"/>';
    s+='<rect x="'+(cx-7)+'" y="'+(base-26)+'" width="14" height="26" fill="#4a2a18"/>';
    [[0,150,108],[40,124,88],[78,98,68],[112,72,48]].forEach(([dy,hw,hh])=>{const y=base-24-dy;s+='<path d="M'+(cx-hw/2)+' '+y+'Q'+cx+' '+(y+10)+' '+(cx+hw/2)+' '+y+'L'+cx+' '+(y-hh)+'Z" fill="#14532d"/><path d="M'+(cx-hw/2)+' '+y+'Q'+cx+' '+(y+10)+' '+(cx+hw/2)+' '+y+'" stroke="#f3f8ff" stroke-width="3" fill="none" opacity=".7"/>'});
    for(let i=0;i<34;i++){const t=R(),yy=base-30-t*150,half=(1-t)*68;const xx=cx+(R()*2-1)*half;s+='<circle cx="'+xx.toFixed(1)+'" cy="'+yy.toFixed(1)+'" r="'+(R()<.3?3:2.2)+'" fill="'+pick(['#ff4d5a','#ffd166','#4cc9f0','#ff9ad5','#fff3c4'])+'"/>'}
    s+='<path d="M'+cx+' '+(base-200)+'l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd166"/><circle cx="'+cx+'" cy="'+(base-192)+'" r="26" fill="url(#xvWg)"/>';
    return s;
  }
  /* lay out the street: houses, then the landmarks dropped into gaps */
  const spots=[];let x=-20;
  while(x<W){const w=rr(70,124),h=rr(58,96);spots.push([x,w,h]);x+=w+rr(26,60)}
  const skip=(a,b)=>spots.filter(([sx,sw])=>sx+sw<a||sx>b);
  let streets=skip(560,760);streets=streets.filter(([sx,sw])=>sx+sw<860||sx>1020);streets=streets.filter(([sx,sw])=>sx+sw<1200||sx>1290);
  streets.forEach(([sx,sw,sh])=>{mid+=house(sx,sw,sh)});
  mid+=church(600)+tower(1214)+bigTree(940);
  /* street lamps with warm pools, and lights strung between them */
  const lx=[60,300,520,800,1090,1380,1560];
  lx.forEach(l=>{lamps+='<ellipse cx="'+l+'" cy="'+(G+16)+'" rx="46" ry="10" fill="#ffd27a" opacity=".16"/><rect x="'+(l-2)+'" y="'+(G-64)+'" width="4" height="64" fill="#1c1c22"/><rect x="'+(l-6)+'" y="'+(G-74)+'" width="12" height="12" rx="2" fill="#ffd27a"/><circle cx="'+l+'" cy="'+(G-68)+'" r="22" fill="url(#xvWg)"/><path d="M'+(l-8)+' '+(G-75)+'H'+(l+8)+'" stroke="#f3f8ff" stroke-width="3" stroke-linecap="round"/>'});
  for(let i=0;i<lx.length-1;i++){const a=lx[i],b=lx[i+1],sag=26;let d='M'+a+' '+(G-70)+' Q'+((a+b)/2)+' '+(G-70+sag*2)+' '+b+' '+(G-70);string+='<path d="'+d+'" stroke="#11161c" stroke-width="1.2" fill="none"/>';
    for(let k=1;k<10;k++){const t=k/10,px=a+(b-a)*t,py=G-70+4*sag*t*(1-t);string+='<circle cx="'+px.toFixed(1)+'" cy="'+(py+2).toFixed(1)+'" r="2.6" fill="'+['#ff4d5a','#ffd166','#3ddc84','#4cc9f0','#ff9ad5'][(i+k)%5]+'"/>'}}
  /* the snowbank in front, a few pines and snowmen on it */
  front+='<path d="M0 '+(G+4)+' Q120 '+(G-6)+' 240 '+(G+6)+' T480 '+(G+2)+' T760 '+(G+8)+' T1040 '+(G+2)+' T1320 '+(G+8)+' T1600 '+(G+2)+' V'+H+' H0Z" fill="#e6effb"/>';
  front+='<path d="M0 '+(G+30)+' Q200 '+(G+18)+' 420 '+(G+34)+' T860 '+(G+28)+' T1300 '+(G+36)+' T1600 '+(G+26)+' V'+H+' H0Z" fill="#c9d9ef" opacity=".7"/>';
  const pine=(x,h)=>{const y=G+18;return '<path d="M'+x+' '+(y-h)+'L'+(x+h*.3)+' '+(y-h*.45)+'L'+(x+h*.18)+' '+(y-h*.45)+'L'+(x+h*.38)+' '+y+'L'+(x-h*.38)+' '+y+'L'+(x-h*.18)+' '+(y-h*.45)+'L'+(x-h*.3)+' '+(y-h*.45)+'Z" fill="#0f3d28"/><path d="M'+(x-h*.3)+' '+(y-h*.45)+'L'+x+' '+(y-h)+'L'+(x+h*.3)+' '+(y-h*.45)+'" stroke="#f3f8ff" stroke-width="2.4" fill="none" opacity=".8"/>'};
  [[24,86],[196,64],[470,72],[1150,66],[1470,90],[1580,70]].forEach(([px,ph])=>{front+=pine(px,ph)});
  const man=(x,s)=>{const y=G+20;return '<g transform="translate('+x+' '+y+') scale('+s+')"><circle cx="0" cy="-16" r="16" fill="#f7fbff"/><circle cx="0" cy="-42" r="12" fill="#f7fbff"/><circle cx="0" cy="-62" r="9" fill="#f7fbff"/>'
    +'<path d="M-8 -52 Q0 -47 8 -52 L10 -48 Q0 -43 -10 -48Z" fill="#e63946"/><path d="M6 -50 l4 12" stroke="#e63946" stroke-width="4" stroke-linecap="round"/>'
    +'<rect x="-9" y="-80" width="18" height="12" rx="2" fill="#1d1d24"/><rect x="-13" y="-70" width="26" height="4" rx="2" fill="#1d1d24"/>'
    +'<circle cx="-3" cy="-64" r="1.5" fill="#111"/><circle cx="3" cy="-64" r="1.5" fill="#111"/><path d="M0 -61 l9 2 -9 1z" fill="#ff8a3d"/>'
    +'<circle cx="0" cy="-40" r="1.6" fill="#111"/><circle cx="0" cy="-34" r="1.6" fill="#111"/><path d="M-11 -44 l-16 -10 M11 -44 l16 -12" stroke="#5a3a22" stroke-width="2.4" stroke-linecap="round"/></g>'};
  front+=man(370,1)+man(1380,.82);
  return '<svg class="xm-vil" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>'
    +'<radialGradient id="xvWg"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="xvTg"><stop offset="0" stop-color="#ffd27a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>'
    +'</defs><g class="xv-far">'+far+'</g><g>'+mid+lamps+string+'</g><g>'+front+'</g></svg>';
}

/* the centrepiece: a decorated tree and its presents, top right */
function xmStill(){
  const R=xmRand(2512);
  const lg=['','',''];
  const rows=[[24,4],[36,6],[50,8],[64,9],[77,10]];
  rows.forEach(([y,n],ri)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,half=(y-14)*.55,x=50+(t*2-1)*half+Math.sin(i*2.1+ri)*1.2;
    lg[(i+ri)%3]+='<i class="xl" style="left:'+x.toFixed(1)+'%;top:'+(y+Math.cos(i*1.7)*1.5).toFixed(1)+'%;--lc:'+['#ff4d5a','#ffd166','#3ddc84','#4cc9f0','#ff9ad5','#fff3c4'][(i*2+ri)%6]+'"></i>'}});
  const orn=[[44,30,'#e63946'],[57,42,'#ffd166'],[40,56,'#4cc9f0'],[62,60,'#e63946'],[50,70,'#c084fc'],[35,74,'#ffd166'],[66,78,'#3ddc84'],[52,47,'#ff9ad5']];
  const svg='<svg class="xm-tr" viewBox="0 0 300 330" aria-hidden="true"><defs>'
   +'<linearGradient id="xtG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fae5f"/><stop offset="1" stop-color="#0c4626"/></linearGradient>'
   +'<linearGradient id="xtG2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b3f22"/><stop offset=".5" stop-color="#1d7a43"/><stop offset="1" stop-color="#0b3f22"/></linearGradient>'
   +'<radialGradient id="xtB" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></radialGradient>'
   +'<linearGradient id="xtS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f2b233"/></linearGradient></defs>'
   +'<rect x="138" y="262" width="24" height="30" fill="#5a3220"/>'
   +[[262,230,70],[210,186,62],[160,146,56],[114,108,52],[72,70,44]].map(([y,w,h])=>'<path d="M'+(150-w/2)+' '+y+'Q'+(150-w/4)+' '+(y+12)+' 150 '+(y+6)+'Q'+(150+w/4)+' '+(y+12)+' '+(150+w/2)+' '+y+'L150 '+(y-h-14)+'Z" fill="url(#xtG)"/><path d="M'+(150-w/2)+' '+y+'Q'+(150-w/4)+' '+(y+12)+' 150 '+(y+6)+'Q'+(150+w/4)+' '+(y+12)+' '+(150+w/2)+' '+y+'" fill="none" stroke="#f3f8ff" stroke-width="4" stroke-linecap="round" opacity=".85"/>').join('')
   /* gold bead garland swags */
   +[[92,60],[136,92],[182,126],[228,160]].map(([y,w],i)=>'<path d="M'+(150-w/2)+' '+(y-8+i*2)+'Q150 '+(y+16)+' '+(150+w/2)+' '+(y-14)+'" fill="none" stroke="#ffd166" stroke-width="2.4" stroke-dasharray="1 5" stroke-linecap="round"/>').join('')
   +orn.map(([x,y,c])=>'<circle cx="'+(x*3)+'" cy="'+(y*3.3)+'" r="8" fill="'+c+'"/><circle cx="'+(x*3)+'" cy="'+(y*3.3)+'" r="8" fill="url(#xtB)"/><rect x="'+(x*3-2.5)+'" y="'+(y*3.3-11)+'" width="5" height="4" rx="1" fill="#e6c36a"/>').join('')
   /* candy canes hung on the branches */
   +[[100,200],[200,170],[120,120]].map(([x,y])=>'<path d="M'+x+' '+(y+16)+'V'+(y+3)+'a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M'+x+' '+(y+16)+'V'+(y+3)+'a5 5 0 0 1 10 0" fill="none" stroke="#e63946" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="2.5 2.5"/>').join('')
   /* star */
   +'<path d="M150 18l8.4 17.1 18.9 2.7-13.7 13.3 3.2 18.8L150 61l-16.9 8.9 3.2-18.8-13.7-13.3 18.9-2.7z" fill="url(#xtS)" stroke="#fff6cf" stroke-width="1.5"/>'
   /* presents */
   +'<g><rect x="54" y="266" width="62" height="46" rx="4" fill="#e63946"/><rect x="80" y="266" width="10" height="46" fill="#ffd166"/><rect x="54" y="282" width="62" height="9" fill="#ffd166"/><path d="M85 266c-14-16-28-6-16 0M85 266c14-16 28-6 16 0" fill="none" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/></g>'
   +'<g><rect x="178" y="276" width="52" height="36" rx="4" fill="#2b7fd4"/><rect x="199" y="276" width="9" height="36" fill="#f3f8ff"/><rect x="178" y="288" width="52" height="8" fill="#f3f8ff"/><path d="M203 276c-11-13-23-5-13 0M203 276c11-13 23-5 13 0" fill="none" stroke="#f3f8ff" stroke-width="3.4" stroke-linecap="round"/></g>'
   +'<g><rect x="122" y="288" width="48" height="26" rx="4" fill="#1f9d55"/><rect x="142" y="288" width="8" height="26" fill="#ff9ad5"/><path d="M146 288c-9-11-19-4-11 0M146 288c9-11 19-4 11 0" fill="none" stroke="#ff9ad5" stroke-width="3" stroke-linecap="round"/></g>'
   +'<g><rect x="236" y="292" width="34" height="22" rx="3" fill="#ffd166"/><rect x="250" y="292" width="6" height="22" fill="#e63946"/></g>'
   +'</svg>';
  return '<div class="xm-still"><i class="xm-pool"></i><i class="xm-rays"></i>'+svg+'<div class="xm-lts">'+lg.map((h,i)=>'<div class="xlg l'+i+'">'+h+'</div>').join('')+'</div></div>';
}

/* things hanging on ribbons from the garland */
function xmHang(){
  const cane='<svg viewBox="0 0 24 52"><path d="M7 50V14a7 7 0 0 1 14 0v4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M7 50V14a7 7 0 0 1 14 0v4" fill="none" stroke="#e63946" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 4"/></svg>';
  const star='<svg viewBox="0 0 40 40"><path d="M20 2l5.4 11 12.1 1.8-8.8 8.5 2.1 12L20 29.6l-10.8 5.7 2.1-12-8.8-8.5 12.1-1.8z" fill="#ffd166" stroke="#fff3c4" stroke-width="1.2"/></svg>';
  const ging='<svg viewBox="0 0 40 46"><path d="M20 2a7 7 0 0 1 7 7 7 7 0 0 1-2 5h8a4 4 0 0 1 0 8h-6l3 18a4 4 0 0 1-7.5 2L20 33l-2.5 9a4 4 0 0 1-7.5-2l3-18H7a4 4 0 0 1 0-8h8a7 7 0 0 1-2-5 7 7 0 0 1 7-7z" fill="#b8692e"/><path d="M9 18h5M26 18h5M16 37l-1 4M24 37l1 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="17.5" cy="8" r="1.2" fill="#fff"/><circle cx="22.5" cy="8" r="1.2" fill="#fff"/><path d="M17 11q3 2 6 0" stroke="#fff" stroke-width="1.2" fill="none"/><circle cx="20" cy="20" r="1.5" fill="#e63946"/><circle cx="20" cy="25" r="1.5" fill="#3ddc84"/></svg>';
  const flake='<svg viewBox="0 0 40 40"><g stroke="#e8f4ff" stroke-width="2.4" stroke-linecap="round"><path d="M20 3v34M5.3 11.5l29.4 17M5.3 28.5l29.4-17"/><path d="M20 9l-4-3M20 9l4-3M20 31l-4 3M20 31l4 3M9 14l-5 0M31 26l5 0M9 26l-1 4M31 14l1-4"/></g></svg>';
  const ball=c=>'<b style="--oc:'+c+'"></b>';
  /* between the greeting (left) and the tree (right); the shortest strings sit nearest the text */
  const items=[[48,26,ball('#ff4d5a'),26],[53,40,star,28],[58,70,cane,22],[63,98,ging,30],[67.5,54,ball('#4cc9f0'),28],[72,82,flake,30],[76.5,44,ball('#ffd166'),26]];
  return items.map(([x,l,el,s],i)=>'<span class="xm-o'+(el.startsWith('<b')?'':' sv')+'" style="left:'+x+'%;--l:'+l+'px;--s:'+s+'px;animation-delay:-'+(i*.7).toFixed(1)+'s;animation-duration:'+(4.4+(i%4)*.6).toFixed(1)+'s"><u></u>'+el+'</span>').join('');
}

/* the mountains behind the village, with Santa's workshop on a snowy hill in front of them.
   Ridges are made with midpoint displacement (a seeded random walk that halves each step), which is what
   gives real mountain silhouettes their jagged-but-natural look; snow is drawn only above a wavy snowline. */
function xmMountains(){
  const W=1600,H=420;
  function ridge(seed,base,amp,rough,peaks){
    const R=xmRand(seed),N=128,y=new Array(N+1);
    for(let i=0;i<=N;i++){const x=i/N;let v=0;peaks.forEach(([px,ph,pw])=>{v=Math.max(v,ph*Math.exp(-Math.pow((x-px)/pw,2)))});y[i]=base-v*amp}
    let step=N,sc=amp*rough;
    while(step>1){const h=step/2;for(let i=h;i<N;i+=step){y[i]=(y[i-h]+y[i+h])/2+(R()*2-1)*sc+(y[i]-(y[i-h]+y[i+h])/2)*.6}step=h;sc*=.55}
    return y.map((v,i)=>[i/N*W,v]);
  }
  const path=pts=>'M0 '+H+' L'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L')+' L'+W+' '+H+'Z';
  const line=(seed,alt,amp)=>{const R=xmRand(seed);let d='M0 0 H'+W+' V'+alt;for(let x=W;x>=0;x-=40){d+=' L'+x+' '+(alt+(R()*2-1)*amp+Math.sin(x/90)*amp*.6).toFixed(1)}return d+'Z'};
  const far=ridge(11,250,170,.18,[[.08,.55,.08],[.24,.95,.09],[.42,.7,.08],[.62,1,.1],[.8,.75,.08],[.95,.6,.07]]);
  const near=ridge(29,318,120,.2,[[.0,.5,.1],[.17,.8,.08],[.34,.55,.09],[.5,.35,.12],[.78,.9,.09],[1,.6,.1]]);
  const farD=path(far),nearD=path(near);
  /* a broad snowy hill for the workshop, in front of the low saddle in the middle */
  const hill='M640 '+H+' C760 330 860 262 960 258 L1040 258 C1140 262 1240 330 1360 '+H+'Z';
  const pine=(x,y,h)=>'<path d="M'+x+' '+(y-h)+'L'+(x+h*.32)+' '+(y-h*.42)+'L'+(x+h*.2)+' '+(y-h*.42)+'L'+(x+h*.4)+' '+y+'L'+(x-h*.4)+' '+y+'L'+(x-h*.2)+' '+(y-h*.42)+'L'+(x-h*.32)+' '+(y-h*.42)+'Z" fill="#14402c"/><path d="M'+(x-h*.32)+' '+(y-h*.42)+'L'+x+' '+(y-h)+'L'+(x+h*.32)+' '+(y-h*.42)+'" stroke="#f3f8ff" stroke-width="2.2" fill="none" opacity=".85"/>';
  const R=xmRand(91);
  let lights='';for(let i=0;i<40;i++){const k=(R()*128)|0,[x,ry]=near[k];if(x>620&&x<1380)continue;const y=ry+30+R()*(H-ry-40);if(y>H-12)continue;lights+='<circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="'+(R()<.25?2:1.3)+'" fill="#ffcf6b" opacity="'+(.5+R()*.4).toFixed(2)+'"/>'}
  let pines='';[[700,392,34],[740,372,28],[790,350,40],[1210,350,40],[1262,372,30],[1300,392,36],[880,300,22],[1122,300,22]].forEach(([x,y,h])=>{pines+=pine(x,y,h)});
  /* the workshop: its doorstep sits on the hill's flat top (y 258) */
  const shop='<g transform="translate(938 184)">'
    +'<ellipse cx="62" cy="80" rx="150" ry="34" fill="url(#xmWk)"/>'
    +'<rect x="14" y="30" width="96" height="46" fill="#5a2a22"/><path d="M14 44H110M14 58H110" stroke="#4a2019" stroke-width="1.4"/>'
    +'<path d="M6 32L62 0L118 32Z" fill="#7a1f2a"/><path d="M4 33L62 -2L120 33" stroke="#f3f8ff" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
    +'<rect x="86" y="4" width="10" height="20" fill="#3a1d16"/><rect x="84" y="2" width="14" height="5" rx="2" fill="#f3f8ff"/>'
    +'<rect x="22" y="44" width="16" height="14" rx="2" fill="#ffd27a"/><rect x="86" y="44" width="16" height="14" rx="2" fill="#ffd27a"/>'
    +'<path d="M50 76V54a12 12 0 0 1 24 0V76Z" fill="#ffcf6b"/><path d="M62 76V42" stroke="#8a4b1a" stroke-width="1.4"/>'
    +'<circle cx="62" cy="20" r="6" fill="none" stroke="#1f7a3f" stroke-width="3"/><circle cx="62" cy="26" r="1.6" fill="#e63946"/>'
    +'<path d="M8 76Q62 70 116 76L116 80H8Z" fill="#f3f8ff"/>'
    +'<rect x="130" y="22" width="5" height="54" fill="#fff"/><path d="M130 26l5-4M130 36l5-4M130 46l5-4M130 56l5-4M130 66l5-4" stroke="#e63946" stroke-width="3"/><circle cx="132.5" cy="20" r="4" fill="#ffd166"/>'
    +'<rect x="116" y="36" width="36" height="11" rx="2" fill="#6b3a1f"/><text x="134" y="44.5" font-size="7" font-family="system-ui,sans-serif" font-weight="700" fill="#ffe9b0" text-anchor="middle">NORTH POLE</text>'
    +'</g>';
  /* a lantern-lit path down the hill */
  const path2='<path d="M1000 262 C996 300 1010 330 990 380 L1010 '+H+'" fill="none" stroke="#cfdcf2" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
    +[[1000,290],[999,326],[994,360]].map(([x,y])=>'<circle cx="'+(x-12)+'" cy="'+y+'" r="10" fill="url(#xmWk)"/><circle cx="'+(x-12)+'" cy="'+y+'" r="2.2" fill="#ffd27a"/>').join('');
  return '<svg class="xm-mtn" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>'
    +'<linearGradient id="xmMf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4f86"/><stop offset="1" stop-color="#1a2547"/></linearGradient>'
    +'<linearGradient id="xmMn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#233263"/><stop offset="1" stop-color="#0f1730"/></linearGradient>'
    +'<linearGradient id="xmLit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb8ff" stop-opacity=".16"/><stop offset=".5" stop-color="#9fb8ff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>'
    +'<linearGradient id="xmSn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9ff"/><stop offset="1" stop-color="#b9c9e8"/></linearGradient>'
    +'<linearGradient id="xmHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfdcf2"/><stop offset="1" stop-color="#5f7299"/></linearGradient>'
    +'<linearGradient id="xmMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1428" stop-opacity="0"/><stop offset="1" stop-color="#0c1428" stop-opacity=".85"/></linearGradient>'
    +'<radialGradient id="xmWk"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".4"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>'
    +'<clipPath id="xmCf"><path d="'+farD+'"/></clipPath><clipPath id="xmCn"><path d="'+nearD+'"/></clipPath></defs>'
    /* far range: hazy, snowy high up */
    +'<path d="'+farD+'" fill="url(#xmMf)" opacity=".85"/>'
    +'<g clip-path="url(#xmCf)"><path d="'+line(5,150,14)+'" fill="url(#xmSn)" opacity=".7"/><rect width="'+W+'" height="'+H+'" fill="url(#xmLit)"/></g>'
    +'<rect y="210" width="'+W+'" height="120" fill="url(#xmMist)" opacity=".55"/>'
    /* near range: darker, a little snow on the tops */
    +'<path d="'+nearD+'" fill="url(#xmMn)"/>'
    +'<g clip-path="url(#xmCn)"><path d="'+line(8,232,10)+'" fill="url(#xmSn)" opacity=".8"/><rect width="'+W+'" height="'+H+'" fill="url(#xmLit)"/></g>'
    +lights
    /* the hill, its pines, the path, the workshop */
    +'<path d="'+hill+'" fill="url(#xmHill)"/><path d="M640 '+H+' C760 330 860 262 960 258 L1040 258 C1140 262 1240 330 1360 '+H+'" fill="none" stroke="#eef4ff" stroke-width="2" opacity=".35"/>'
    +path2+pines+shop
    +'<rect y="'+(H-70)+'" width="'+W+'" height="70" fill="url(#xmMist)"/>'
    +'</svg>';
}

function xmBuild(){
  /* the garland across the top: pine swags, big bulbs, red bows where the swags meet */
  const W=900,H=44,N=9,w=W/N,sag=30;
  let d='M0,0';for(let i=0;i<N;i++)d+=' Q'+(i*w+w/2)+','+(2*sag)+' '+((i+1)*w)+',0';
  const cols=['#ff4d5a','#ffd166','#3ddc84','#4cc9f0','#ff9ad5'];
  const bg=['','',''];let k=0;
  for(let i=0;i<N;i++)for(let j=1;j<=3;j++){const t=j/4,x=(i*w+t*w)/W*100,y=4*sag*t*(1-t);
    bg[k%3]+='<i class="xm-b" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(1)+'px;--lc:'+cols[k%cols.length]+'"></i>';k++}
  let bows='';for(let i=0;i<=N;i++)bows+='<i class="xm-bow" style="left:'+(i/N*100).toFixed(2)+'%"></i>';
  const garland='<div class="xm-gar"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'" fill="none" stroke="#0f5a2e" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="#2f9e57" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'+bg.map((h,i)=>'<div class="xm-bg g'+i+'">'+h+'</div>').join('')+bows+'</div>';
  const sleighSvg=`<svg class="xm-svg" viewBox="0 0 400 112" aria-hidden="true"><defs>
<linearGradient id="xs-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5b6a"/><stop offset="1" stop-color="#b3202f"/></linearGradient>
<radialGradient id="xs-nose"><stop offset="0" stop-color="#ff4558" stop-opacity=".95"/><stop offset=".3" stop-color="#ff2b3d" stop-opacity=".5"/><stop offset="1" stop-color="#ff2b3d" stop-opacity="0"/></radialGradient>
<g id="xs-deer">
<path d="M16 36L3 56" stroke="#8a5428" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<path d="M46 38L62 54" stroke="#8a5428" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<ellipse cx="3" cy="29" rx="5.5" ry="3.4" fill="#fff4dc" transform="rotate(-25 3 29)"/>
<ellipse cx="29" cy="32" rx="23" ry="11.5" fill="#c47c3e"/>
<ellipse cx="30" cy="38" rx="16" ry="5" fill="#e8b782" opacity=".55"/>
<path d="M22 38L10 58" stroke="#a9692f" stroke-width="4.4" stroke-linecap="round" fill="none"/>
<path d="M40 40L51 59" stroke="#a9692f" stroke-width="4.4" stroke-linecap="round" fill="none"/>
<path d="M44 26L55 13L63 19L53 38Z" fill="#c47c3e"/>
<ellipse cx="63" cy="15" rx="9.5" ry="6" fill="#c47c3e" transform="rotate(22 63 15)"/>
<ellipse cx="70" cy="19" rx="4.4" ry="3.2" fill="#e5ab72" transform="rotate(22 70 19)"/>
<circle cx="65" cy="12.5" r="1.3" fill="#2b1a0f"/>
<path d="M57 9L54 2L61 7Z" fill="#a9692f"/>
<path d="M60 8L58 -4M58.5 -1L52 -5M59 3L54 1M64 8L69 -3M67.5 0L73 -3.5" stroke="#f3dca8" stroke-width="2" stroke-linecap="round" fill="none"/>
<path d="M44 25Q51 36 43 40" stroke="#ffd166" stroke-width="2.4" fill="none"/>
<circle cx="47.5" cy="34" r="2" fill="#ffd166"/>
</g></defs>
<path d="M108 66L194 68L276 58L358 48" stroke="#ffd166" stroke-width="1.3" fill="none" opacity=".8"/>
<g transform="translate(150 38)"><g class="xm-dr d1"><use href="#xs-deer"/></g></g>
<g transform="translate(232 28)"><g class="xm-dr d2"><use href="#xs-deer"/></g></g>
<g transform="translate(314 18)"><g class="xm-dr d3"><use href="#xs-deer"/>
<g class="xm-nl"><circle cx="70.5" cy="19" r="34" fill="url(#xs-nose)"/><circle cx="70.5" cy="19" r="3.6" fill="#ff2b3d"/><circle cx="69.6" cy="18" r="1.1" fill="#ffd0d4"/></g></g></g>
<g class="xm-slg">
<ellipse cx="22" cy="56" rx="15" ry="13" fill="#8a5a2b"/><path d="M14 46Q22 40 30 46" stroke="#ffd166" stroke-width="2.4" fill="none"/>
<rect x="26" y="38" width="12" height="11" rx="2" fill="#4cc9f0"/><path d="M32 38V49M26 43.5H38" stroke="#fff" stroke-width="1.6"/>
<path d="M44 66Q44 42 62 40Q80 42 80 66Z" fill="#e63946"/>
<rect x="44" y="58" width="36" height="5" fill="#2a1a10"/><rect x="58" y="57" width="8" height="7" rx="1" fill="#ffd166"/>
<g class="xm-arm"><path d="M74 50Q88 46 92 34" stroke="#e63946" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="92.5" cy="32.5" r="4.2" fill="#fff"/></g>
<circle cx="63" cy="30" r="8.5" fill="#f6c9a0"/>
<path d="M54.5 31Q56 47 63 48Q70 47 71.5 31Q63 37 54.5 31Z" fill="#fff"/>
<path d="M57 32Q63 36 69 32Q66 39 63 37Q60 39 57 32Z" fill="#fff"/>
<circle cx="66.5" cy="28.5" r="1.1" fill="#2b1a0f"/><circle cx="68.6" cy="31" r="1.6" fill="#f09a7a"/>
<path d="M53.5 25Q55 6 66 4Q76 6 73 25Z" fill="#e63946"/><rect x="52" y="22.5" width="23" height="6" rx="3" fill="#fff"/><circle cx="66" cy="3.5" r="4.2" fill="#fff"/>
<path d="M6 102H92C108 102 114 90 107 80" stroke="#f1d98f" stroke-width="4.5" stroke-linecap="round" fill="none"/>
<path d="M26 102V92M78 102V92" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/>
<path d="M8 64H98Q104 62 108 54Q109 74 100 88Q95 95 84 95H22Q10 95 8 78Z" fill="url(#xs-red)"/>
<path d="M10 72H100" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
</g></svg>`;
  const sparks=[[3,3,1.5,-.2,-8],[9,4,1.9,-.9,10],[14,3,1.3,-1.1,-6],[6,5,1.7,-.5,12],[12,3,1.4,-.7,-12],[1,4,2,-1.5,6],[17,3,1.6,-1.3,-4]].map(([y,s,d,l,dy])=>'<i class="xm-spk" style="--y:'+y+'px;--s:'+s+'px;--d:'+d+'s;--dl:'+l+'s;--dy:'+dy+'px"></i>').join('');
  const sleigh='<div class="xm-lane"><div class="xm-fly"><div class="xm-arc"><div class="xm-bob"><div class="xm-row"><i class="xm-halo"></i><span class="xm-trail"><i class="xm-tb"></i>'+sparks+'</span>'+sleighSvg+'</div></div><span class="xm-gf g1">🎁</span><span class="xm-gf g2">🎁</span><span class="xm-gf g3">⭐</span></div></div></div>';
  const gls=['',''];[[8,14],[19,30],[33,9],[47,24],[61,12],[72,34],[86,18],[94,8],[27,40],[55,38]].forEach(([x,y],i)=>{gls[i%2]+='<i class="xm-gl" style="left:'+x+'%;top:'+y+'%"></i>'});
  const glints=gls.map((h,i)=>'<div class="xm-glg g'+i+'">'+h+'</div>').join('');
  /* soft out-of-focus lights drifting in the middle of the sky (still) */
  const bok=[[14,34,110,'255,77,90'],[31,52,70,'61,220,132'],[46,30,140,'255,209,102'],[58,56,90,'76,201,240'],[71,40,120,'255,77,90'],[86,58,80,'61,220,132'],[22,62,60,'255,209,102'],[93,30,100,'255,154,213'],[38,44,50,'255,255,255'],[64,24,60,'255,255,255']]
    .map(([x,y,r,c])=>'<i class="xm-bk" style="left:'+x+'%;top:'+y+'%;width:'+r+'px;height:'+r+'px;--c:'+c+'"></i>').join('');
  return '<div class="xm-deco"><i class="xm-sky"></i><i class="xm-stars"></i><i class="xm-stars b"></i><i class="xm-stars c"></i>'+glints+'<i class="xm-aur"></i><i class="xm-aur2"></i><i class="xm-aur2 b"></i><i class="xm-north"></i>'+bok+'<i class="xm-moon"></i><i class="xm-shoot"></i><i class="xm-shoot s2"></i>'
    +'<div class="xm-mbox">'+xmMountains()+'</div>'
    +'<div class="xm-vbox">'+xmVillage()+'</div>'
    +'<div class="xm-c">'+garland+xmHang()+sleigh+xmStill()+'</div><i class="xm-vig"></i></div>';
}

/* the greeting pill counts down to Christmas */
function xmCountdown(){
  const d=now(),y=d.getFullYear(),m=d.getMonth(),day=d.getDate();
  if(m===11&&day===24)return 'It’s Christmas Eve! 🎅';
  if(m===11&&day===25)return 'Merry Christmas! 🎄';
  if(m===11&&day>25)return 'Merry Christmas & a happy new year! ✨';
  const xmas=new Date(m===11&&day>25?y+1:y,11,25),t0=new Date(y,m,day);
  const n=Math.round((xmas-t0)/864e5);
  return n===1?'1 day until Christmas! 🎁':n+' days until Christmas 🎄';
}

/* "Open a gift": a Christmas joke and a burst of snow */
const XM_JOKES=[
 'What do snowmen eat for breakfast? Frosted Flakes. ❄️',
 'Why was the Christmas tree bad at knitting? It kept dropping its needles. 🎄',
 'What do you call an elf who sings? A wrapper. 🎤',
 'Why did Santa’s helper see the doctor? Low elf-esteem. 🧝',
 'What’s every elf’s favourite music? Wrap. 🎁',
 'How does a snowman get around? By icicle. 🚲',
 'What do reindeer hang on their trees? Hornaments. 🦌',
 'Why is it cold at Christmas? Because it’s in Decemberrrr. 🥶',
 'What did the gingerbread man put on his bed? A cookie sheet. 🍪',
 'What do you get if you cross a snowman and a vampire? Frostbite. 🧛',
 'Who delivers presents to baby sharks? Santa Jaws. 🦈',
 'What’s Santa’s favourite snack? Crisp Pringles. 🎅',
 'Why did the turkey join the band? It had the drumsticks. 🥁',
 'What do you call Santa when he takes a break? Santa Pause. ⏸️',
 'How do sheep say Merry Christmas? Fleece Navidad. 🐑',
 'What’s a cat’s favourite carol? Deck the halls with boughs of holly, fa la la la la, la la la meow. 🐱',
 'What do angry mice send at Christmas? Cross-mouse cards. 🐭',
 'Why don’t you ever see Santa in hospital? He has private elf care. 🏥',
 'What’s green, covered in tinsel and goes ribbit? A mistle-toad. 🐸',
 'What did Adam say the day before Christmas? It’s Christmas, Eve! 🍎'
];
let xmJoke=-1;
function xmGift(btn){
  let i;do{i=(Math.random()*XM_JOKES.length)|0}while(i===xmJoke&&XM_JOKES.length>1);xmJoke=i;
  toast(XM_JOKES[i]);
  btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop');
  const f=document.getElementById('xmfx');if(!f||effects()==='off')return;
  const r=btn.getBoundingClientRect(),b=document.createElement('div');b.className='xf-burst big';b.style.left=(r.left+r.width/2)+'px';b.style.top=(r.top+r.height/2)+'px';
  const cols=['#ff4d5a','#ffd166','#3ddc84','#4cc9f0','#fff'];let h='';
  for(let k=0;k<22;k++){const a=Math.random()*6.283,rad=60+Math.random()*90;h+='<i class="cf" style="--x:'+(Math.cos(a)*rad).toFixed(0)+'px;--y:'+(Math.sin(a)*rad*.8-30).toFixed(0)+'px;--s:'+(5+Math.random()*5).toFixed(1)+'px;--c:'+cols[k%cols.length]+';--r:'+((Math.random()-.5)*540).toFixed(0)+'deg"></i>'}
  b.innerHTML=h;f.appendChild(b);setTimeout(()=>b.remove(),1300);
}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#xmGift');if(g)xmGift(g)});

/* ===================== CHRISTMAS: THE FRONT LAYER =====================
   The scenery behind the launcher sits under frosted glass, and the browser has to
   re-blur that glass every time anything behind it moves. So the moving snow lives
   in FRONT of the interface instead: dozens of tiny flakes, each one moved by the
   compositor alone (transform only), which costs the page almost nothing and
   leaves the glass alone. pointer-events:none, so nothing here can get in the way.

   Quality looks after itself: the first few seconds are timed, and a computer that
   can't keep up steps down (full → lite → min) and is remembered for next time. */
const XMQ_KEY='xmasQuality';
let xmFrontOn=false,xmProbeT=0,xmBurstAt=0;
function xmFront(on){
  let f=document.getElementById('xmfx');
  xmFrontOn=!!on;
  if(!on){if(f)f.remove();clearTimeout(xmProbeT);ROOT.classList.remove('xmq-lite','xmq-min');return}
  if(!f){
    const R=(a,b)=>a+Math.random()*(b-a);
    let h='';
    for(let i=0;i<72;i++){
      /* three depths: far (tiny, bright, slow), middle, near (big, soft, faint, faster) */
      const d=i%6===0?2:i%3===0?1:0,size=d===2?R(10,15):d===1?R(4.6,6.8):R(2.8,4),dur=d===2?R(7,10):d===1?R(10,14):R(14,20);
      const op=d===2?R(.62,.8):d===1?R(.75,.95):R(.7,.95),sw=d===2?R(26,46):R(10,28),sd=R(2.6,5.2);
      const glyph=i%10===5;   /* now and then a real ❄ that turns as it falls */
      h+='<span class="xf'+(glyph?' g':'')+'" style="left:'+R(-2,100).toFixed(2)+'%;--d:'+dur.toFixed(2)+'s;--dl:-'+R(0,dur).toFixed(2)+'s">'
        +'<i style="--s:'+(glyph?R(11,16):size).toFixed(1)+'px;--o:'+op.toFixed(2)+';--sw:'+sw.toFixed(0)+'px;--sd:'+sd.toFixed(2)+'s;--sdl:-'+R(0,sd).toFixed(2)+'s">'+(glyph?'❄':'')+'</i></span>';
    }
    f=document.createElement('div');f.id='xmfx';f.setAttribute('aria-hidden','true');
    f.innerHTML='<div class="xf-wrap">'+h+'</div><i class="xf-frost"></i><i class="xf-ice"></i>';
    document.body.appendChild(f);
  }
  xmQuality();
}
function xmQSet(q){ROOT.classList.toggle('xmq-lite',q==='lite');ROOT.classList.toggle('xmq-min',q==='min')}
function xmQuality(){
  let q=store.get(XMQ_KEY,null);
  if(!['full','lite','min'].includes(q)){
    const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
    q=weak?'lite':'full';
  }
  xmQSet(q);
  clearTimeout(xmProbeT);xmProbeT=setTimeout(()=>xmProbe(q,0),2200);
}
/* time ~3 seconds of frames; step down if it's struggling, up if a stepped-down computer is clearly fine */
function xmProbe(q,round){
  if(!xmFrontOn||effects()==='off')return;
  if(document.hidden||ROOT.classList.contains('covered')||ROOT.classList.contains('app-open')){xmProbeT=setTimeout(()=>xmProbe(q,round),3000);return}
  const fr=[];let last=0,end=performance.now()+3000;
  const tick=t=>{if(last)fr.push(t-last);last=t;if(t<end&&!document.hidden)requestAnimationFrame(tick);else done()};
  const done=()=>{
    if(fr.length<20||document.hidden)return;
    fr.sort((a,b)=>a-b);
    const med=fr[fr.length>>1],p90=fr[Math.floor(fr.length*.9)];
    let next=q;
    if(med>30||p90>60)next=q==='full'?'lite':'min';
    else if(med>20||p90>40)next=q==='full'?'lite':q;
    else if(med<17.5&&p90<24&&round===0)next=q==='min'?'lite':q==='lite'?'full':q;
    if(next!==q){
      xmQSet(next);store.set(XMQ_KEY,next);
      if((next==='lite'&&q==='full')||(next==='min'))xmProbeT=setTimeout(()=>xmProbe(next,round+1),1500);
    }else store.set(XMQ_KEY,q);
  };
  requestAnimationFrame(tick);
}
/* a puff of snow where you click */
document.addEventListener('pointerdown',e=>{
  if(!xmFrontOn||effects()==='off'||ROOT.classList.contains('xmq-min'))return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const now_=performance.now();if(now_-xmBurstAt<220)return;xmBurstAt=now_;
  const f=document.getElementById('xmfx');if(!f)return;
  const b=document.createElement('div');b.className='xf-burst';b.style.left=e.clientX+'px';b.style.top=e.clientY+'px';
  let h='';const n=ROOT.classList.contains('xmq-lite')?8:12;
  for(let i=0;i<n;i++){const a=(i/n)*6.283+Math.random()*.5,r=34+Math.random()*40;
    h+='<i style="--x:'+(Math.cos(a)*r).toFixed(0)+'px;--y:'+(Math.sin(a)*r*.7-10).toFixed(0)+'px;--s:'+(4+Math.random()*4).toFixed(1)+'px"></i>'}
  b.innerHTML=h;f.appendChild(b);setTimeout(()=>b.remove(),950);
},{passive:true,capture:true});
