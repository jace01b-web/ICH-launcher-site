/* ===================== HANUKKAH =====================
   A winter night over an old stone city. Menorahs glow in the windows, a
   silver wire of lights hangs across the top with Stars of David and little
   dreidels swinging from it, stars twinkle and the odd shooting star crosses
   the sky. The centrepiece is a big gold menorah that lights the right number
   of candles for the night: one on the first night, all eight on the last,
   each one catching from the shamash in turn when the theme appears. Outside
   Hanukkah (picked by hand, or previewed) every candle is lit.

   Everything is SVG and CSS. The only script work is building the markup once
   per theme change; the city is drawn from a fixed seed so it looks the same
   on every load. Styles: themes/hanukkah/hanukkah.css. Colours, greeting and
   particles: the hanukkah entry in js/themes/12-theme-list.js. */

/* Which night of Hanukkah it is: 1–8, or 0 outside the holiday. Night 1 is the
   evening before 25 Kislev, which is also where the holiday window starts, so
   the count runs from the window's first day. The day after the eighth night
   is still Hanukkah (the eighth day), so it keeps all eight. */
function hkNight(when){
  const d=dayOf(when||now());
  for(const y of [d.getFullYear(),d.getFullYear()-1]){
    let r=null;try{r=HOL.hanukkah(y)}catch(_){}
    if(!r)continue;
    const n=Math.round((d-dayOf(r.s))/864e5)+1;
    if(n>=1&&n<=9)return Math.min(n,8);
  }
  return 0;
}
function hkGreeting(){
  const n=hkNight();
  return 'Happy Hanukkah! 🕎'+(n?' · '+(n===8?'Eighth night':'Night '+n+' of 8'):'');
}
/* a small seeded random, so the skyline is the same every time */
function hkRand(seed){
  return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
const hkF=n=>Math.round(n*10)/10;

/* ---- the city ----
   Built back to front, the way the Christmas hills and pines are layered:
     hills  ·  a hazy far city  ·  drifting fog  ·  the middle city (domes,
     towers, arched windows, menorahs in some of them)  ·  cypress and olive
     trees  ·  the old city wall in front, with a lit gate, lanterns and a
     public menorah on top that shows tonight's candles.
   Bodies go into one path per layer and lit windows into four groups that
   flicker out of step, so it stays a modest number of elements however wide
   the screen is. A fixed seed means it looks the same on every load. */
function hkCity(night){
  const R=hkRand(5787),W=1600,H=300,F=hkF;
  const lit=night||8;
  /* ---- hills on the horizon ---- */
  let hills='M0 '+H+'V196';
  for(let x=0;x<=W;x+=100){const y=170+Math.sin(x/170)*14+Math.sin(x/61)*6+R()*6;hills+='Q'+F(x+50)+' '+F(y-10)+' '+F(x+100)+' '+F(y)}
  hills+='V'+H+'Z';
  /* ---- the far city: simple shapes, a scatter of tiny windows ---- */
  let far='',farWin='';
  for(let x=-30;x<W+30;){
    const w=46+R()*90,h=96+R()*70,t=R(),top=H-h;
    far+='M'+F(x)+' '+H+'V'+F(top)+'H'+F(x+w)+'V'+H+'Z';
    if(t<.2){const r=Math.min(w*.3,24),cx=x+w*(.3+R()*.4);far+='M'+F(cx-r)+' '+F(top)+'A'+F(r)+' '+F(r*1.1)+' 0 0 1 '+F(cx+r)+' '+F(top)+'Z'}
    else if(t<.36){const tw=14+R()*10,tx=x+R()*(w-tw),th=26+R()*36;far+='M'+F(tx)+' '+F(top)+'V'+F(top-th)+'H'+F(tx+tw)+'V'+F(top)+'Z'}
    for(let i=0;i<w/14;i++)if(R()<.32)farWin+='M'+F(x+4+R()*(w-8))+' '+F(top+8+R()*(h-30))+'h1.8v2.6h-1.8Z';
    x+=w-3;
  }
  /* ---- the middle city ---- */
  let mid='',frost='',dark='',glow='',doors='',domes='',rails='',trees='',menW='';
  const wins=['','','',''];
  /* strings of lights between neighbouring roofs, in three groups that twinkle out of step */
  let wires='',roofMen='';const bulbs=['','',''];
  const win=(x,y)=>'M'+F(x)+' '+F(y+11)+'v-7.5a3.5 3.5 0 0 1 7 0v7.5Z';
  for(let x=-24;x<W+24;){
    const k=R();let w,h;
    if(k<.13){w=30+R()*14;h=150+R()*50}           // tower
    else if(k<.33){w=72+R()*50;h=78+R()*40}       // domed house
    else {w=56+R()*80;h=60+R()*72}                // flat-roofed house
    const top=H-h;
    /* festoon lights draped across the top of a house front */
    if(k>=.13&&w>50&&R()<.6){
      const x1=x+3,x2=x+w-3,y1=top+3,sag=8+R()*8,cx=(x1+x2)/2;
      wires+='M'+F(x1)+' '+F(y1)+'Q'+F(cx)+' '+F(y1+2*sag)+' '+F(x2)+' '+F(y1);
      for(let t=.08;t<.95;t+=7/(x2-x1)){const bx=(1-t)*(1-t)*x1+2*(1-t)*t*cx+t*t*x2,by=y1+4*sag*t*(1-t)*.5*2*.5*2;bulbs[(R()*3)|0]+='<circle cx="'+F(bx)+'" cy="'+F(by+1.4)+'" r="1.4"/>'}
    }
    mid+='M'+F(x)+' '+H+'V'+F(top)+'H'+F(x+w)+'V'+H+'Z';
    frost+='M'+F(x)+' '+F(top+.6)+'H'+F(x+w);
    if(k<.13){
      for(let cx=x;cx<x+w-4;cx+=9)mid+='M'+F(cx)+' '+F(top)+'v-7h5.5v7Z';
      frost+='M'+F(x)+' '+F(top+.6)+'H'+F(x+w);
      /* arrow slits, a few lit */
      for(let y=top+18;y<H-60;y+=26){const sx=x+w/2-1.5;if(R()<.28){wins[(R()*4)|0]+='M'+F(sx)+' '+F(y)+'h3v10h-3Z';glow+='<circle cx="'+F(sx+1.5)+'" cy="'+F(y+5)+'" r="8"/>'}else dark+='M'+F(sx)+' '+F(y)+'h3v10h-3Z'}
    }else if(k<.33){
      const r=Math.min(w*.3,28),cx=x+w/2,dy=top-5;
      mid+='M'+F(cx-r-4)+' '+F(top)+'h'+F(2*r+8)+'v-5h-'+F(2*r+8)+'Z';
      domes+='<path d="M'+F(cx-r)+' '+F(dy)+'A'+F(r)+' '+F(r*1.1)+' 0 0 1 '+F(cx+r)+' '+F(dy)+'Z"/>'
        +'<path class="hk-rib" d="M'+F(cx)+' '+F(dy-r*1.1)+'V'+F(dy)+'M'+F(cx-r*.55)+' '+F(dy-r*.9)+'Q'+F(cx-r*.42)+' '+F(dy-r*.3)+' '+F(cx-r*.5)+' '+F(dy)+'M'+F(cx+r*.55)+' '+F(dy-r*.9)+'Q'+F(cx+r*.42)+' '+F(dy-r*.3)+' '+F(cx+r*.5)+' '+F(dy)+'"/>'
        +'<path d="M'+F(cx-1.2)+' '+F(dy-r*1.1)+'v-10h2.4v10Z" fill="#caa04a"/><circle cx="'+F(cx)+'" cy="'+F(dy-r*1.1-11)+'" r="2.2" fill="#e8c46a"/>';
    }else{
      mid+='M'+F(x-2)+' '+F(top)+'h'+F(w+4)+'v-4h-'+F(w+4)+'Z';
      frost+='M'+F(x-2)+' '+F(top-3.4)+'H'+F(x+w+2);
      if(R()<.22&&w>70){const cx=x+w*(.2+R()*.6),by=top-4;let m='<path d="M'+F(cx)+' '+F(by)+'v-9M'+F(cx-3)+' '+F(by)+'h6" stroke="#c99a3e" stroke-width="1.2"/>';[3,6,9,12].forEach(r=>{m+='<path d="M'+F(cx-r)+' '+F(by-9)+'a'+r+' '+r+' 0 0 0 '+(2*r)+' 0" stroke="#c99a3e" stroke-width=".8" fill="none"/>'});let f='';[-12,-9,-6,-3,3,6,9,12].forEach((d,i)=>{if(i>=8-lit)f+='<circle cx="'+F(cx+d)+'" cy="'+F(by-11)+'" r="1.1"/>'});f+='<circle cx="'+F(cx)+'" cy="'+F(by-14)+'" r="1.2"/>';roofMen+='<g class="hk-rm" style="--d:-'+(R()*3).toFixed(2)+'s"><circle cx="'+F(cx)+'" cy="'+F(by-11)+'" r="18" fill="url(#hkWGlow)"/>'+m+'<g fill="#fff0b0">'+f+'</g></g>'}
      if(R()<.5){const rw=14+R()*16,rx=x+6+R()*(w-rw-12);mid+='M'+F(rx)+' '+F(top-4)+'v-15h'+F(rw)+'v15Z';frost+='M'+F(rx)+' '+F(top-18.4)+'h'+F(rw)}
    }
    /* windows on a loose grid: lit, dark, or a menorah in the window */
    if(k>=.13){
      const cols=Math.max(1,Math.floor((w-12)/18)),gx=(w-cols*18)/2+5.5;
      for(let wy=top+14;wy<H-34;wy+=23){
        for(let c=0;c<cols;c++){
          const wx=x+gx+c*18,r=R();
          if(r<.045&&c<cols-1&&wy<H-50){
            /* a wide window with a little menorah in it: eight flames and the higher shamash */
            const mx=wx,my=wy;
            let fl='',sticks='';
            for(let i=0;i<9;i++){const fx=mx+2.2+i*2.1,top2=i===4?my+5:my+6.6;sticks+='M'+F(fx)+' '+F(my+11)+'V'+F(top2+1);fl+='<circle cx="'+F(fx)+'" cy="'+F(top2)+'" r=".95"/>'}
            glow+='<circle cx="'+F(mx+10.5)+'" cy="'+F(my+8)+'" r="16"/>';
            menW+='<g class="hk-mw" style="--d:-'+(R()*4).toFixed(2)+'s"><path d="M'+F(mx)+' '+F(my+15)+'v-9a5 5 0 0 1 5 -5h11a5 5 0 0 1 5 5v9Z" fill="url(#hkWin2)"/>'
              +'<path d="'+sticks+'M'+F(mx+2)+' '+F(my+11.2)+'h17M'+F(mx+10.5)+' '+F(my+11.2)+'v2.6" stroke="#d9a441" stroke-width=".8"/><g fill="#fff2b8">'+fl+'</g>'
              +'<path d="M'+F(mx-1.5)+' '+F(my+15.5)+'h24" stroke="rgba(190,210,255,.35)" stroke-width="1"/></g>';
            c++;
          }else if(r<.46){
            wins[(R()*4)|0]+=win(wx,wy);
            glow+='<circle cx="'+F(wx+3.5)+'" cy="'+F(wy+6)+'" r="13"/>';
            if(R()<.25)rails+='M'+F(wx-3)+' '+F(wy+13)+'h13M'+F(wx-3)+' '+F(wy+13)+'v3M'+F(wx+1.3)+' '+F(wy+13)+'v3M'+F(wx+5.6)+' '+F(wy+13)+'v3M'+F(wx+10)+' '+F(wy+13)+'v3';
          }else dark+=win(wx,wy);
        }
      }
      /* an arched door, sometimes with the lamp on */
      if(w>64&&R()<.55){const dx=x+w*(.25+R()*.5)-7,dy=H-24;const d='M'+F(dx)+' '+H+'V'+F(dy+7)+'a7 7 0 0 1 14 0V'+H+'Z';if(R()<.45){doors+=d;glow+='<circle cx="'+F(dx+7)+'" cy="'+F(dy+10)+'" r="16"/>'}else dark+=d}
    }
    /* trees in the gaps: tall cypresses and round olive trees */
    const tr=R();
    if(tr<.2){const tx=x+w+3,th=48+R()*46;trees+='<path d="M'+F(tx)+' '+H+'C'+F(tx-8)+' '+F(H-th*.45)+' '+F(tx-4.5)+' '+F(H-th*.82)+' '+F(tx)+' '+F(H-th)+'C'+F(tx+4.5)+' '+F(H-th*.82)+' '+F(tx+8)+' '+F(H-th*.45)+' '+F(tx)+' '+H+'Z"/>'}
    else if(tr<.3){const tx=x+w+6,s=10+R()*6;trees+='<path d="M'+F(tx-1.5)+' '+H+'v-'+F(s*1.4)+'h3v'+F(s*1.4)+'Z"/><circle cx="'+F(tx-s*.6)+'" cy="'+F(H-s*1.6)+'" r="'+F(s*.8)+'"/><circle cx="'+F(tx+s*.55)+'" cy="'+F(H-s*1.7)+'" r="'+F(s*.85)+'"/><circle cx="'+F(tx)+'" cy="'+F(H-s*2.3)+'" r="'+F(s*.9)+'"/>'}
    x+=w-2;
  }
  /* ---- the old wall in front ---- */
  const wt=H-58,gx=Math.round(W*.6);
  let wall='M0 '+H+'V'+wt;
  for(let x=0;x<W;x+=20){
    if(x>gx-74&&x<gx+74)continue;
    wall+='H'+(x+8)+'v-9h12v9';
  }
  wall+='H'+W+'V'+H+'Z';
  /* the gate: two towers and a tall arch */
  let gate='';
  [gx-62,gx+34].forEach(tx=>{
    gate+='M'+tx+' '+H+'V'+(wt-30)+'h28V'+H+'Z';
    for(let cx=tx;cx<tx+26;cx+=10)gate+='M'+cx+' '+(wt-30)+'v-8h6v8Z';
  });
  gate+='M'+(gx-34)+' '+H+'V'+(wt-6)+'h68V'+H+'Z';
  const arch='M'+(gx-20)+' '+H+'V'+(H-34)+'a20 22 0 0 1 40 0V'+H+'Z';
  /* lanterns along the wall, each with its own pool of light */
  let lan='',pools='';
  for(let lx=70;lx<W;lx+=172){
    if(Math.abs(lx-gx)<110)continue;
    const ly=wt+16;
    lan+='<g class="hk-lan" style="--d:-'+(R()*3).toFixed(2)+'s"><circle cx="'+lx+'" cy="'+(ly+5)+'" r="30" fill="url(#hkLGlow)"/>'
      +'<path d="M'+(lx-9)+' '+(ly-6)+'h9v4" stroke="#1d2a4f" stroke-width="2" fill="none"/>'
      +'<path d="M'+(lx-3.5)+' '+(ly)+'h7l-1 10h-5Z" fill="#ffd27a"/><path d="M'+(lx-4.5)+' '+ly+'h9M'+(lx-3)+' '+(ly+10)+'h6M'+lx+' '+(ly-2)+'v2" stroke="#7a5320" stroke-width="1.4"/></g>';
    pools+='<ellipse cx="'+lx+'" cy="'+(H-3)+'" rx="60" ry="6"/>';
  }
  /* the public menorah over the gate: tonight's candles */
  const my=wt-6,mbase=my,mc=gx;let pm='<g class="hk-pmen">';
  pm+='<path d="M'+mc+' '+mbase+'v-26" stroke="url(#hkGoldS)" stroke-width="2.4"/>';
  [6,12,18,24].forEach(r=>{pm+='<path d="M'+(mc-r)+' '+(mbase-26)+'a'+r+' '+r+' 0 0 0 '+(2*r)+' 0" stroke="url(#hkGoldS)" stroke-width="1.6" fill="none"/>'});
  pm+='<path d="M'+(mc-8)+' '+mbase+'h16" stroke="#d9a441" stroke-width="2.4" stroke-linecap="round"/>';
  const px=[-24,-18,-12,-6,6,12,18,24];
  let fl='';
  px.forEach((dx,i)=>{const on=i>=8-lit,cx2=mc+dx,cy2=mbase-31;pm+='<path d="M'+cx2+' '+(mbase-26)+'v-4" stroke="#e8edf8" stroke-width="1.6"/>';if(on)fl+='<g class="hk-pf" style="--i:'+i+'"><circle cx="'+cx2+'" cy="'+(cy2-1)+'" r="7" fill="url(#hkLGlow)"/><path d="M'+cx2+' '+(cy2+1)+'c-1.6 -1 -1.8 -3 0 -5.5c1.8 2.5 1.6 4.5 0 5.5Z" fill="#ffe08a"/></g>'});
  pm+='<path d="M'+mc+' '+(mbase-26)+'v-9" stroke="#e8edf8" stroke-width="1.8"/>';
  fl+='<g class="hk-pf" style="--i:9"><circle cx="'+mc+'" cy="'+(mbase-39)+'" r="8" fill="url(#hkLGlow)"/><path d="M'+mc+' '+(mbase-35)+'c-1.8 -1 -2 -3.4 0 -6.2c2 2.8 1.8 5.2 0 6.2Z" fill="#fff0b0"/></g>';
  pm+=fl+'</g>';
  const fog='<rect class="hk-fog" x="-200" y="186" width="'+(W+400)+'" height="70" fill="url(#hkFog)"/>';
  return '<svg class="hk-city" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>'
    +'<linearGradient id="hkHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4796" stop-opacity=".55"/><stop offset="1" stop-color="#15275a" stop-opacity=".2"/></linearGradient>'
    +'<linearGradient id="hkFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4488"/><stop offset="1" stop-color="#16285a"/></linearGradient>'
    +'<linearGradient id="hkMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#182a5c"/><stop offset=".6" stop-color="#0d1a40"/><stop offset="1" stop-color="#081230"/></linearGradient>'
    +'<linearGradient id="hkDome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c4a9a"/><stop offset=".4" stop-color="#1b3070"/><stop offset="1" stop-color="#0b1638"/></linearGradient>'
    +'<linearGradient id="hkWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14224c"/><stop offset="1" stop-color="#050b1e"/></linearGradient>'
    +'<linearGradient id="hkWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".55" stop-color="#ffc768"/><stop offset="1" stop-color="#ff9a3c"/></linearGradient>'
    +'<linearGradient id="hkWin2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a52"/><stop offset="1" stop-color="#8a5a2a"/></linearGradient>'
    +'<radialGradient id="hkWGlow"><stop offset="0" stop-color="#ffbf5e" stop-opacity=".6"/><stop offset=".45" stop-color="#ffa646" stop-opacity=".18"/><stop offset="1" stop-color="#ffa646" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="hkLGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".22"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="hkGateG" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".5" stop-color="#e08a32"/><stop offset="1" stop-color="#5a2c10"/></radialGradient>'
    +'<radialGradient id="hkPool"><stop offset="0" stop-color="#ffbf5e" stop-opacity=".35"/><stop offset="1" stop-color="#ffbf5e" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="hkFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa2ff" stop-opacity="0"/><stop offset=".5" stop-color="#9cb8ff" stop-opacity=".16"/><stop offset="1" stop-color="#7aa2ff" stop-opacity="0"/></linearGradient>'
    +'<pattern id="hkStone" width="36" height="13" patternUnits="userSpaceOnUse"><path d="M0 .5H36M0 7H36M9 .5V7M27 7V13" stroke="rgba(150,180,240,.11)" stroke-width="1" fill="none"/></pattern>'
    +'</defs>'
    +'<path d="'+hills+'" fill="url(#hkHill)"/>'
    +'<path class="hk-far" d="'+far+'" fill="url(#hkFar)"/><path class="hk-far" d="'+farWin+'" fill="#ffd98c" opacity=".5"/>'
    +fog
    +'<path d="'+mid+'" fill="url(#hkMid)"/>'
    +'<g fill="url(#hkDome)" stroke="rgba(160,190,255,.18)" stroke-width=".8">'+domes+'</g>'
    +'<path d="'+frost+'" stroke="rgba(200,220,255,.32)" stroke-width="1.2" fill="none"/>'
    +'<path d="'+dark+'" fill="#060c24" stroke="rgba(140,170,230,.12)" stroke-width=".6"/>'
    +'<g class="hk-glows" fill="url(#hkWGlow)">'+glow+'</g>'
    +wins.map((d,i)=>'<path class="hk-wg w'+i+'" d="'+d+'" fill="url(#hkWin)"/>').join('')
    +'<path d="'+doors+'" fill="url(#hkWin)" opacity=".9"/>'
    +'<path d="'+rails+'" stroke="#0a1430" stroke-width="1.2"/>'
    +menW+roofMen
    +'<path d="'+wires+'" stroke="rgba(200,215,240,.45)" stroke-width=".8" fill="none"/>'
    +bulbs.map((b,i)=>'<g class="hk-sb b'+i+'" fill="'+['#9cc8ff','#fff6dc','#ffd27a'][i]+'">'+b+'</g>').join('')
    +'<g fill="#030714" stroke="rgba(120,160,240,.16)" stroke-width=".8">'+trees+'</g>'
    +'<path d="'+wall+'" fill="url(#hkWall)"/><path d="'+wall+'" fill="url(#hkStone)"/>'
    +'<path d="'+gate+'" fill="url(#hkWall)" stroke="rgba(200,220,255,.22)" stroke-width="1"/><path d="'+gate+'" fill="url(#hkStone)"/>'
    +'<ellipse cx="'+gx+'" cy="'+(H-6)+'" rx="70" ry="14" fill="url(#hkPool)"/>'
    +'<path d="'+arch+'" fill="url(#hkGateG)"/><path d="'+arch+'" fill="none" stroke="rgba(255,220,150,.4)" stroke-width="1.5"/>'
    +'<path d="M0 '+(wt+.8)+'H'+W+'" stroke="rgba(200,220,255,.22)" stroke-width="1.2" stroke-dasharray="8 12"/>'
    +'<g fill="url(#hkPool)">'+pools+'</g>'+lan+pm
    +'</svg>';
}

/* ---- the menorah ----
   Eight candles and the shamash, raised in the middle. Candles are placed
   right to left and lit left to right, newest first, so on night n the n
   right-most candles are lit and the left-most of those catches first. */
function hkMenorah(night){
  const lit=night||8,cx=150,cupY=118,shY=82;
  const xs=[30,62,94,126,174,206,238,270];
  const flame=(x,y,i,cls)=>'<g class="hk-fl'+(cls||'')+'" style="--i:'+i+'" transform="translate('+x+' '+y+') scale(1.5)">'
    +'<circle class="hk-fg" cy="-8" r="24" fill="url(#hkGlow)"/>'
    +'<g class="hk-fx"><g class="hk-fk"><path d="M0 1C-6 -2 -7 -10 0 -23C7 -10 6 -2 0 1Z" fill="url(#hkFlame)"/>'
    +'<path d="M0 0C-2.6 -2 -3 -6 0 -12C3 -6 2.6 -2 0 0Z" fill="#fffbe8"/>'
    +'<ellipse cy="-1" rx="2.4" ry="1.6" fill="#7fb8ff" opacity=".75"/></g></g></g>';
  let arms='',cups='',candles='',flames='';
  [32,64,96,124].forEach(dx=>{
    arms+='<path d="M'+(cx-dx)+' '+cupY+'A'+dx+' '+dx+' 0 0 0 '+(cx+dx)+' '+cupY+'" stroke="url(#hkGoldS)" stroke-width="6.5" fill="none" stroke-linecap="round"/>'
        +'<path d="M'+(cx-dx)+' '+cupY+'A'+dx+' '+dx+' 0 0 0 '+(cx+dx)+' '+cupY+'" stroke="rgba(255,250,220,.55)" stroke-width="1.4" fill="none" transform="translate(-1.2 -1.6)"/>';
  });
  let order=0;
  xs.forEach((x,i)=>{
    const on=i>=8-lit,h=34,top=cupY-h;
    cups+='<path d="M'+(x-10)+' '+cupY+'h20l-3 8h-14Z" fill="url(#hkGold)"/>';
    candles+='<rect x="'+(x-4.5)+'" y="'+top+'" width="9" height="'+h+'" rx="1.6" fill="url(#'+(i%2?'hkCw':'hkCb')+')"/>'
      +'<path d="M'+(x-4.5)+' '+(top+3)+'q2 3 4 0t5 1" stroke="rgba(255,255,255,.75)" stroke-width="1.6" fill="none"/>'
      +'<path d="M'+x+' '+top+'v-4" stroke="#2b2116" stroke-width="1.2" stroke-linecap="round"/>';
    if(on)flames+=flame(x,top-3.5,++order);
  });
  /* the shamash */
  const shTop=shY-40;
  cups+='<path d="M'+(cx-11)+' '+shY+'h22l-3 9h-16Z" fill="url(#hkGold)"/>';
  candles+='<rect x="'+(cx-5)+'" y="'+shTop+'" width="10" height="40" rx="1.8" fill="url(#hkCs)"/>'
    +'<path d="M'+(cx-5)+' '+(shTop+3)+'q2.5 3 5 0t5 1" stroke="rgba(77,163,255,.8)" stroke-width="1.6" fill="none"/>'
    +'<path d="M'+cx+' '+shTop+'v-4" stroke="#2b2116" stroke-width="1.2" stroke-linecap="round"/>';
  flames=flame(cx,shTop-3.5,0,' sh')+flames;
  return '<div class="hk-men" style="--lit:'+lit+'"><i class="hk-mglow"></i>'
    +'<svg viewBox="0 0 300 280" aria-hidden="true"><defs>'
    +'<linearGradient id="hkCb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a63c9"/><stop offset=".4" stop-color="#7cbcff"/><stop offset="1" stop-color="#1f4fa8"/></linearGradient>'
    +'<linearGradient id="hkCw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c8e2"/><stop offset=".4" stop-color="#ffffff"/><stop offset="1" stop-color="#9fb2d4"/></linearGradient>'
    +'<linearGradient id="hkCs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7c08a"/><stop offset=".4" stop-color="#fff7de"/><stop offset="1" stop-color="#c7aa6a"/></linearGradient>'
    +'<radialGradient id="hkFlame" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#ffe08a"/><stop offset=".7" stop-color="#ffab3d"/><stop offset="1" stop-color="#ff7417"/></radialGradient>'
    +'<radialGradient id="hkGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".18"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>'
    +'</defs>'
    +arms
    +'<rect x="'+(cx-5.5)+'" y="'+shY+'" width="11" height="166" fill="url(#hkGoldH)"/>'
    +'<ellipse cx="'+cx+'" cy="170" rx="10" ry="4.5" fill="url(#hkGold)"/><ellipse cx="'+cx+'" cy="206" rx="12" ry="5" fill="url(#hkGold)"/>'
    +'<path d="M'+(cx-14)+' 246L'+(cx-36)+' 262H'+(cx+36)+'L'+(cx+14)+' 246Z" fill="url(#hkGold)"/>'
    +'<ellipse cx="'+cx+'" cy="263" rx="58" ry="8" fill="url(#hkGoldH)"/><ellipse cx="'+cx+'" cy="261" rx="54" ry="5" fill="rgba(255,240,190,.35)"/>'
    +'<path d="M'+(cx-58)+' 160l2-4 2 4-2 4zM'+(cx+58)+' 160l2-4 2 4-2 4z" fill="#fff4cc" opacity=".8"/>'
    +cups+candles+flames
    +'</svg></div>';
}

/* a dreidel, spinning: the four letters run past behind the body's outline */
function hkDreidel(cls,rest){
  const L=['נ','ג','ה','ש'],fills=['#3f86f0','#2a5fc4','#4d9bff','#234fa8'];
  let faces='';
  for(let i=0;i<5;i++)faces+='<rect x="'+(10+i*40)+'" y="16" width="40" height="70" fill="'+fills[i%4]+'"/><text x="'+(30+i*40)+'" y="45" text-anchor="middle" font-size="21" font-weight="700" fill="#ffe08a" font-family="Arial,\'Noto Sans Hebrew\',sans-serif">'+L[i%4]+'</text>';
  const id='hkdc'+cls;
  /* the fallen one is the same drawing tipped over onto its point and handle,
     showing gimel: the whole pot */
  const body='<rect x="26" y="0" width="8" height="20" rx="3" fill="url(#hkGoldH)"/>'
    +'<g clip-path="url(#'+id+')"><g class="hk-fc"'+(rest?' transform="translate(-40 0)"':'')+'>'+faces+'</g><path d="M10 18H50V52L30 86L10 52Z" fill="url(#'+id+'s)"/></g>'
    +'<path d="M10 18H50V52L30 86L10 52Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>';
  return '<div class="hk-dr '+cls+'"><i class="hk-drsh"></i><div class="hk-drw"><svg viewBox="'+(rest?'-62 40 100 50':'0 0 60 90')+'" aria-hidden="true"><defs>'
    +'<clipPath id="'+id+'"><path d="M10 18H50V52L30 86L10 52Z"/></clipPath>'
    +'<linearGradient id="'+id+'s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".38" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>'
    +(rest?'<g transform="rotate(-73.6 30 86)">'+body+'</g>':body)
    +'</svg></div></div>';
}
/* chocolate gelt: gold coins with a Star of David pressed in */
function hkGelt(){
  const star='<path d="M0 -6.5L5.6 3.25H-5.6ZM0 6.5L5.6 -3.25H-5.6Z" fill="none" stroke="#8a5d17" stroke-width="1.1" stroke-linejoin="round"/>';
  const coin=(x,y,r,tilt,i)=>'<g transform="translate('+x+' '+y+') scale(1 '+tilt+')">'
    +'<circle r="'+(r+1.4)+'" cy="2.2" fill="#6e4710"/><circle r="'+r+'" fill="url(#hkCoin)"/><circle r="'+(r-2.2)+'" fill="none" stroke="rgba(138,93,23,.6)" stroke-width="1"/>'
    +'<g transform="scale('+(r/11)+')">'+star+'</g></g>'
    +'<path class="hk-gl" style="--d:-'+(i*1.3).toFixed(1)+'s" d="M'+(x+r*.4)+' '+(y-r*tilt*.6-6)+'l1 4 4 1-4 1-1 4-1-4-4-1 4-1z" fill="#fff"/>';
  return '<svg class="hk-gelt" viewBox="0 0 150 60" aria-hidden="true">'
    +coin(20,48,12,.42,0)+coin(22,43,12,.42,0)+coin(19,38,12,.42,1)+coin(52,50,13,.4,2)+coin(84,44,11,1,3)+coin(116,50,12,.45,4)+coin(132,40,9,.9,5)
    +'</svg>';
}
/* a Star of David ornament for the wire */
const hkStar=(g)=>'<svg viewBox="-12 -12 24 24"><path d="M0 -10.5L9.1 5.25H-9.1ZM0 10.5L-9.1 -5.25H9.1Z" fill="url(#'+g+')" stroke="rgba(255,255,255,.85)" stroke-width=".9" stroke-linejoin="round"/><path d="M0 -10.5L9.1 5.25H-9.1ZM0 10.5L9.1 -5.25H-9.1Z" fill="none" stroke="rgba(20,40,90,.35)" stroke-width=".4" stroke-linejoin="round" transform="scale(.6)"/></svg>';

function hkBuild(){
  const night=hkNight();
  /* the wire across the top: silver swags with small lights */
  const W=900,H=40,N=8,w=W/N,sag=26;
  let d='M0,0';for(let i=0;i<N;i++)d+=' Q'+(i*w+w/2)+','+(2*sag)+' '+((i+1)*w)+',0';
  const cols=['#7fbcff','#ffffff','#ffd27a','#4d8dff','#cfe4ff'];
  let bulbs='',k=0;
  for(let i=0;i<N;i++)for(let j=1;j<=4;j++){const t=j/5,x=(i*w+t*w)/W*100,y=4*sag*t*(1-t);
    bulbs+='<i class="hk-b" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(1)+'px;--lc:'+cols[k%cols.length]+';--ld:-'+(k*.37).toFixed(2)+'s"></i>';k++}
  const wire='<div class="hk-wire"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'" fill="none" stroke="rgba(10,20,50,.6)" stroke-width="3.5" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="#c9d6ee" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1" stroke-dasharray="1 9" vector-effect="non-scaling-stroke"/></svg>'+bulbs+'</div>';
  /* what hangs from it */
  const grads='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    +'<linearGradient id="hkSb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".5" stop-color="#4d9bff"/><stop offset="1" stop-color="#1d4fb8"/></linearGradient>'
    +'<linearGradient id="hkSs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cdd9ec"/><stop offset="1" stop-color="#8396b8"/></linearGradient>'
    +'<linearGradient id="hkSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c0"/><stop offset=".5" stop-color="#e3b04b"/><stop offset="1" stop-color="#9a6b1c"/></linearGradient>'
    /* shared gold, used by the menorah, the dreidels and the gelt. Kept here,
       in an svg that is never display:none, so a hidden piece (phones hide a
       few) can't take the gradients other pieces need down with it. */
    +'<linearGradient id="hkGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b5"/><stop offset=".45" stop-color="#e3b04b"/><stop offset="1" stop-color="#8a5d17"/></linearGradient>'
    +'<linearGradient id="hkGoldS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#93641b"/></linearGradient>'
    +'<linearGradient id="hkGoldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5d17"/><stop offset=".45" stop-color="#ffe9a6"/><stop offset=".6" stop-color="#e3b04b"/><stop offset="1" stop-color="#7a5013"/></linearGradient>'
    +'<radialGradient id="hkCoin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c2"/><stop offset=".5" stop-color="#e6b54f"/><stop offset="1" stop-color="#a87422"/></radialGradient>'
    +'</defs></svg>';
  /* [left %, string length, size or 'dr' for a dreidel, gradient]. They stop
     short of the right-hand side, which belongs to the menorah. */
  const hang=[[5,44,28,'hkSb'],[14,92,20,'hkSs'],[23,58,'dr'],[33,104,32,'hkSg'],[43,64,22,'hkSb'],[52,40,'dr'],[60,96,26,'hkSs']]
    .map(([x,l,s,g],i)=>'<span class="hk-o'+(s==='dr'?' dr':'')+'" style="left:'+x+'%;--l:'+l+'px;'+(s==='dr'?'':'--s:'+s+'px;')+'animation-delay:-'+(i*.9).toFixed(1)+'s"><u></u>'
      +(s==='dr'?'<b class="hk-od">'+hkDreidelMini()+'</b>':'<b>'+hkStar(g)+'</b>')+'</span>').join('');
  /* sky */
  const glints=[[14,9,16],[31,17,11],[47,6,14],[63,14,10],[78,8,18],[91,19,12],[24,27,9],[70,26,10]]
    .map(([x,y,s],i)=>'<i class="hk-gs" style="left:'+x+'%;top:'+y+'%;--s:'+s+'px;--d:-'+(i*1.7).toFixed(1)+'s"></i>').join('');
  const shoots=[0,1,2].map(i=>'<i class="hk-ss s'+i+'"></i>').join('');
  const motes='<i class="hk-mt m1"></i><i class="hk-mt m2"></i>';
  return '<div class="hk-deco" style="--night:'+(night||8)+'">'
    +'<i class="hk-sky"></i><i class="hk-stars"></i><i class="hk-stars b"></i><i class="hk-band"></i>'+glints
    +'<i class="hk-horizon"></i>'+hkLanterns()+hkCity(night)+motes
    +'<div class="hk-c">'+grads+wire+hang+shoots
      /* the still life in the empty corner of the home screen: tonight's
         menorah, a dreidel spinning beside it, one that has fallen over, gelt */
      +'<div class="hk-still"><i class="hk-pool"></i>'
        +hkDreidel('d2',true)+hkGelt()+hkDreidel('d1')+hkMenorah(night)
      +'</div>'
    +'</div><i class="hk-vig"></i></div>';
}
/* the little dreidel that hangs from the wire */
function hkDreidelMini(){
  return '<svg viewBox="0 0 30 44"><rect x="13" y="0" width="4" height="10" rx="1.5" fill="url(#hkSg)"/><path d="M4 9H26V26L15 43L4 26Z" fill="url(#hkSb)" stroke="rgba(255,255,255,.8)" stroke-width=".8"/><text x="15" y="23" text-anchor="middle" font-size="11" font-weight="700" fill="#ffe08a" font-family="Arial,sans-serif">ש</text></svg>';
}

/* paper sky lanterns drifting up from behind the city, each on its own loop */
function hkLanterns(){
  const R=hkRand(25);let h='';
  for(let i=0;i<18;i++)h+='<i class="hk-sl'+(i>10?' hk-x':'')+'" style="left:'+(3+R()*94).toFixed(1)+'%;--s:'+(9+R()*9).toFixed(1)+'px;--d:'+(26+R()*22).toFixed(1)+'s;--t:-'+(R()*48).toFixed(1)+'s;--dx:'+((R()-.5)*120).toFixed(0)+'px"></i>';
  return '<div class="hk-sls">'+h+'</div>';
}
