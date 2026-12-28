/* ======== js_tzqt.js ======== */
const TZ=[['New York','America/New_York'],['London','Europe/London'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney']],MN=['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'],ME=Array.from('🌑🌒🌓🌔🌕🌖🌗🌘'),
QT=['Small steps every day beat big plans someday.','Done is better than perfect — ship it.','Take a breath. You are doing better than you think.','Curiosity is a superpower. Follow it today.','Focus on one thing for the next 25 minutes.','Rest is productive too. Drink some water.','Make something today that you would use yourself.','Progress, not perfection.','Your future self will thank you for starting now.','Be kind to yourself and to others today.'];

/* ======== js_tick.js ======== */
/* 3.4.1: the progress bars and the day ring used to be written every second, each write starting a
   fresh CSS transition, so the ring repainted on every frame and the bars re-laid-out the page half of
   every second, forever. They now only change when the value they show actually moves. */
function styleIf(id,prop,v){const e=$('#'+id);if(!e)return;const k='_'+prop;if(e[k]===v)return;e[k]=v;e.style[prop]=v}
function tick(){
  if(document.hidden)return;
  const n=now(),h24=store.get('h24',true),sec=store.get('secs',true),y=n.getFullYear(),hr=n.getHours();
  const hc=$('#hc');if(hc){
    setT('hc',n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:sec?'2-digit':undefined,hour12:!h24}));
    const g=GREET(hr),nick=store.get('nick','Guest');
    setT('hd',g[0]+(nick?', '+nick:'')+' '+g[1]+' · '+n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:'numeric'}));
    const d0=D(y,n.getMonth(),n.getDate()),yl=(D(y+1,0,1)-D(y,0,1))/864e5,doy=Math.round((d0-D(y,0,1))/864e5)+1,yp=(doy-1+(n-d0)/864e5)/yl*100;
    setT('yp',yp.toFixed(1)+'%');styleIf('yb','width',yp.toFixed(1)+'%');setT('yl','Day '+doy+' of '+yl);
    const m=n.getMonth(),dd=n.getDate(),dim=D(y,m+1,0).getDate(),mp=(dd-1+(n-d0)/864e5)/dim*100;
    setT('mp',mp.toFixed(0)+'%');styleIf('mb','width',mp.toFixed(1)+'%');setT('ml',(dim-dd)+' days left in '+n.toLocaleDateString([],{month:'long'}));
    const di=(n.getDay()+6)%7;$$('#wk i').forEach((e,i)=>{const c=i<di?'dn':i===di?'now':'';if(e.className!==c)e.className=c});
    setT('we',di>=5?"It's the weekend 🎉":'Weekend in '+(5-di)+' day'+(5-di>1?'s':''));
    const t=new Date(Date.UTC(y,m,dd)),dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);setT('wn','· Week '+Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7));
    const jd=n/864e5+2440587.5,ph=(((jd-2451550.1)/29.530588853)%1+1)%1,mi=Math.round(ph*8)%8,fd=Math.round(((.5-ph+1)%1)*29.53);
    setT('me',ME[mi]);setT('mn',MN[mi]);setT('mi',Math.round((1-Math.cos(2*Math.PI*ph))/2*100)+'% illuminated');setT('mf',fd<1?'Today':fd===1?'Tomorrow':fd+' days');
    TZ.forEach((z,i)=>setT('wc'+i,n.toLocaleTimeString([],{timeZone:z[1],hour:'numeric',minute:'2-digit',hour12:!h24})));
    setT('qt',QT[doy%QT.length]);
    const pd=(n-d0)/864e5,left=864e5-(n-d0);setT('dp',Math.floor(pd*100)+'%');styleIf('rp','strokeDashoffset',(100-pd*100).toFixed(1));setT('dl',(left/36e5|0)+'h '+Math.floor(left%36e5/6e4)+'m left today');
    const nd=Math.round(((1-ph)%1)*29.53);setT('mnn',nd<1?'Today':nd===1?'Tomorrow':nd+' days');
    setT('pd',hr<5?'Late night 🌌':hr<12?'Morning 🌅':hr<17?'Afternoon ☀️':hr<21?'Evening 🌇':'Night 🌙');setT('tz',Intl.DateTimeFormat().resolvedOptions().timeZone);
    const o=-n.getTimezoneOffset();setT('off','UTC'+(o<0?'−':'+')+pad(Math.abs(o)/60|0)+':'+pad(Math.abs(o)%60));setT('iso',y+'-'+pad(m+1)+'-'+pad(dd));setT('ux',Math.floor(n/1e3));
    setT('st1',store.get('opens',0));setT('st2',fav().length);setT('st3',ALL.length+' hubs & games · '+(TH[curKey]||TH.default).e+' '+(TH[curKey]||TH.default).n+' theme');
  }
  /* the corner clock is on every section, not just the dashboard */
  if(typeof tcPaint==='function')tcPaint();
  nyTick();
}
setInterval(tick,1000);

