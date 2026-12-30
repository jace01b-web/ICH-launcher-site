/* ======== js_ui_a2.js ======== */
/* ===================== DATA REGISTRATION ===================== */
const ALL=[];const byKey={};
function register(h){h.key=h.key||(h.sec+'::'+h.name+(h.sec==='proxies'?'::'+h.url:''));if(!byKey[h.key]){byKey[h.key]=h;ALL.push(h)}return h}
HUBS.forEach(register);
const MAIN_ITEM=byKey.main;
const PXDEF=[['Opium','aHR0cHM6Ly9zMy5hbWF6b25hd3MuY29tL2NsZXZlcmxlYXJuaW5nL3N0dWR5','violet'],['Strawberrii','aHR0cHM6Ly9zMy5hbWF6b25hd3MuY29tL3N0cmF3YmVycmlpL2luZGV4Lmh0bWw=','rose'],['Achroma','aHR0cHM6Ly9zaTFhYXdtYXozdy5tYXAuYXppb25lZGdlLm5ldA==','cyan']];
const PX=PXDEF.map(([n,e,c])=>register({sec:'proxies',name:n,url:atob(e),desc:'Web proxy for opening blocked sites.',icon:'🌐',color:c,key:'proxies::'+n}));
const pxCredit='Every proxy here belongs to its original creators. Full credit to them.';

/* both lists are read defensively: a hand-edited or corrupted value becomes an
   empty list instead of an exception, and keys of entries that no longer exist
   are simply skipped wherever they are drawn */
const keyList=k=>{const v=store.get(k,[]);return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]};
const fav=()=>keyList('fav'),rec=()=>keyList('rec');
const isFav=h=>fav().includes(h.key);
function toggleFav(k){
  let f=fav();const on=!f.includes(k);uiSay(on?'fav':'unfav');f=on?[...f,k]:f.filter(x=>x!==k);store.set('fav',f);
  $$('[data-fav="'+CSS.escape(k)+'"]').forEach(b=>{
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    b.classList.remove('beat');void b.offsetWidth;b.classList.add('beat');
  });
  toast(on?'Added to favorites':'Removed from favorites');
  badge();
  if(at==='favs'){
    /* 3.1: unpinning on the Favorites page takes that one card away instead of
       rebuilding the page, which replayed every card's entrance under you */
    const c=!on&&$('#s-favs .card[data-k="'+CSS.escape(k)+'"]');
    if(c&&effects()!=='off'&&fav().length){
      c.classList.add('going');
      setTimeout(()=>{if(at==='favs'&&c.isConnected){c.remove();renderFavs(true)}},240);
    }else renderFavs(true);
  }
  if(at==='home')fillHomeDynamic();
}

/* ===================== CARDS ===================== */
/* An app is a real picture of itself: a screenshot of the game running, in src/assets/covers. To give an app one,
   add the .webp (480x300) there and in __COVERS in launcher.html, then name it here. Without one it gets a plain card. */
const COVER={'1v1.ARENA':'arena','Gemini (AI)':'gemini','Granny: Barbie':'barbie','Granny: SpongeBob':'sponge','Granny vs Grandpa Online':'gvg','Obby: Aimbot Arena Shooter':'obby','Race Survival: Arena King (Modded)':'race','Shrek: Escape The Swamp':'swamp','Browser PC':'pc','Sukis Multi Tools':'tools','The Long Hall [Multiplayer]':'hall','YouTube Premium':'tube',"54's Hoops":'hoops','Opium':'opium','Strawberrii':'strawberri','Achroma':'achroma'};
{const el=document.createElement('style');el.textContent=Object.entries(window.__COVERS).map(([k,v])=>'.cv-'+k+'{background-image:url('+v+')}').join('')+'.cv-hal{background-image:url('+window.__HALSHOT+')}';document.head.appendChild(el)}
/* the Chat Hub's picture: its own face, in the colors of the theme */
const HUBB='M21 15h22a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9H31.6l-8.2 6.4A1.6 1.6 0 0 1 20.8 50v-5.4A9 9 0 0 1 12 35.6V24a9 9 0 0 1 9-9Z';
const hubArt=()=>'<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><g fill="#fff"><path opacity=".1" transform="translate(-34 58) rotate(-14) scale(2.5)" d="'+HUBB+'"/><path opacity=".13" transform="translate(232 -22) rotate(12) scale(2.1)" d="'+HUBB+'"/><path opacity=".08" transform="translate(236 112) rotate(-8) scale(1.7)" d="'+HUBB+'"/></g>'
  +'<path fill="#14040c" opacity=".28" transform="translate(87 18) scale(2.28)" d="'+HUBB+'"/><path fill="#fff" transform="translate(87 11) scale(2.28)" d="'+HUBB+'"/><g class="hub-eyes"><circle cx="145" cy="79.5" r="9.2"/><circle cx="175" cy="79.5" r="9.2"/></g></svg>';
const hasArt=h=>!!(h.main||h.halcyon||COVER[h.name]);
const art=h=>'<i class="po '+(h.main?'po-hub':h.halcyon?'cv-hal':COVER[h.name]?'cv-'+COVER[h.name]:'po-no')+'" aria-hidden="true">'+(h.main?hubArt():hasArt(h)?'':svgi(TYPE_IC[h.sec]||'apps'))+'</i>';
function cover(h){
  if(!hasArt(h))return card(h);
  return '<div class="card cover" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="Open '+esc(h.name)+'"><span class="cv">'+art(h)+'<span class="cv-go">'+svgi('play')+'</span></span>'+heartBtn(h)
   +'<div class="nm"><div class="hub-nm">'+esc(h.name)+'</div><div class="hub-desc">'+esc(h.desc||'')+'</div></div></div>';
}
const heartBtn=h=>'<button class="heart'+(isFav(h)?' on':'')+'" data-fav="'+esc(h.key)+'" type="button" aria-pressed="'+isFav(h)+'" aria-label="Favorite '+esc(h.name)+'">'+svgi('heart')+svgi('heartF','on')+'</button>';
function card(h,i){
  return '<div class="card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="Open '+esc(h.name)+'" style="--i:'+Math.min(i||0,14)+'">'
   +'<i class="xm-cap" aria-hidden="true"></i>'+heartBtn(h)
   +'<div class="nm"><div class="hub-nm">'+esc(h.name)+'</div>'
     +(h.desc?'<div class="hub-desc">'+esc(h.desc)+'</div>':'')
     +(h.group?'<span class="tag">'+esc(h.group)+'</span>':'')
   +'</div>'
   +'</div>';
}
function arena(h){
  if(h.halcyon)return halCard(h);           /* 3.5: Halcyon gets its own card (js_whatsnew.js) */
  const tags=(h.tags||[]).map(t=>'<span>'+esc(t)+'</span>').join('');
  const parts=String(h.name).split('.'),cta=h.cta||'Play now';     /* "1v1.ARENA" -> 1v1 + small .ARENA; a name without a dot stays whole */
  return '<div class="a-card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="'+esc(cta+': '+h.name)+'">'
   +'<div class="a-main"><div class="a-top"><span class="a-badge">'+esc(h.badge||'Featured game')+'</span><span class="a-by">by Suki</span></div>'
   +'<div class="a-title">'+esc(parts[0])+(parts.length>1?'<span>.'+esc(parts.slice(1).join('.'))+'</span>':'')+'</div>'
   +'<div class="a-desc">'+esc(h.desc||'')+'</div><div class="a-tags">'+tags+'</div></div>'
   +'<span class="a-play">'+esc(cta)+' '+svgi('arrow')+'</span></div>';
}
/* Home: what you opened last, and your favorites */
const ago=t=>{const m=(Date.now()-t)/6e4;return !t?'':m<1?'Just now':m<60?(m|0)+' min ago':m<1440?(m/60|0)+(m<120?' hour ago':' hours ago'):m<2880?'Yesterday':(m/1440|0)+' days ago'};
const jump=h=>'<button class="jump" type="button" data-k="'+esc(h.key)+'"><span class="cv">'+art(h)+'<span class="cv-go">'+svgi('play')+'</span></span><span class="jp-t"><b>'+esc(h.name)+'</b><small>'+esc(ago((store.get('recAt',{})||{})[h.key])||TYPE[h.sec]||'App')+'</small></span></button>';
const favRow=h=>'<button class="favr" type="button" data-k="'+esc(h.key)+'">'+art(h)+'<span class="jp-t"><b>'+esc(h.name)+'</b><small>'+(TYPE[h.sec]||'App')+'</small></span>'+svgi('chevr')+'</button>';
const setT=(id,v)=>{const e=$('#'+id);if(e&&e.textContent!==String(v))e.textContent=v};

/* ===================== SLIDING SEGMENTS ===================== */
const segs=[];
function seg(el,cb,start){
  if(!el)return null;
  if(!$('.segi',el))el.insertAdjacentHTML('afterbegin','<i class="segi"></i>');
  let cur=null;const btns=()=>$$('button',el);
  const place=()=>{
    const b=btns().find(x=>x.dataset.k==cur),i=$('.segi',el);
    if(!b||!i||!b.offsetWidth)return;
    const first=!i.dataset.p;if(first)i.style.transition='none';
    i.style.width=b.offsetWidth+'px';i.style.transform='translateX('+b.offsetLeft+'px)';
    if(first){void i.offsetWidth;i.style.transition='';i.dataset.p=1}
  };
  const set=(k,silent)=>{cur=k;btns().forEach(b=>{const on=b.dataset.k==k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});place();if(!silent&&cb)cb(k)};
  for(let i=segs.length-1;i>=0;i--)if(!segs[i].el.isConnected)segs.splice(i,1);
  el.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k!=null&&b.dataset.k!=cur)set(b.dataset.k)};
  const o={el,set,place};segs.push(o);set(start,true);return o;
}
/* one resize listener for the lot, rAF-throttled so dragging a window is cheap */
let rzT=0;
addEventListener('resize',()=>{
  if(rzT)return;
  rzT=requestAnimationFrame(()=>{rzT=0;segs.forEach(s=>s.place());ind();try{setInd()}catch(_){}if(FX.cfg){fxResize();FX.P.forEach(p=>{if(p.x>FX.W)p.x=rnd(0,FX.W)})}});
},{passive:true});

