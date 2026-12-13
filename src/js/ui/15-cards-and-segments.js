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
  let f=fav();const on=!f.includes(k);f=on?[...f,k]:f.filter(x=>x!==k);store.set('fav',f);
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
function ico(h){
  const c=HUB_COLORS[(h.color||'').toLowerCase()]||HUB_COLORS.grey;
  if(h&&h.main)return '<div class="hub-ic" style="background:#000">'+ichMark({label:"Itsuki's Chat Hub"})+'</div>';
  const pic=iconSrc(h);
  if(pic)return '<div class="hub-ic has-img"><img src="'+pic+'" alt="" draggable="false"></div>';
  return '<div class="hub-ic" style="background:'+c.bg+';color:'+c.fg+'">'+esc(String(h.icon||h.name.slice(0,2)).slice(0,4))+'</div>';
}
const heartBtn=h=>'<button class="heart'+(isFav(h)?' on':'')+'" data-fav="'+esc(h.key)+'" type="button" aria-pressed="'+isFav(h)+'" aria-label="Favorite '+esc(h.name)+'">'+svgi('heart')+'</button>';
function card(h,i){
  return '<div class="card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="Open '+esc(h.name)+'" style="--i:'+Math.min(i||0,14)+'">'
   +'<i class="xm-cap" aria-hidden="true"></i>'+heartBtn(h)+ico(h)
   +'<div class="nm"><div class="hub-nm">'+esc(h.name)+'</div>'
     +(h.desc?'<div class="hub-desc">'+esc(h.desc)+'</div>':'')
     +(h.group?'<span class="tag">'+esc(h.group)+'</span>':'')
   +'</div>'
   +'<button class="ext" type="button" data-ext="'+esc(h.key)+'" aria-label="Open '+esc(h.name)+' in a new tab" title="Open in a new tab">'+svgi('ext')+'<span>New tab</span></button>'
   +'</div>';
}
function arena(h){
  if(h.ai)return aiCard(h);                 /* 3.2: an AI app gets its own card (js_whatsnew.js) */
  const tags=(h.tags||[]).map(t=>'<span>'+esc(t)+'</span>').join('');
  const parts=String(h.name).split('.'),cta=h.cta||'Play now';     /* "1v1.ARENA" -> 1v1 + small .ARENA; a name without a dot stays whole */
  return '<div class="a-card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="'+esc(cta+': '+h.name)+'">'
   +'<div class="a-main"><div class="a-top"><span class="a-badge">'+esc(h.badge||'Featured game')+'</span><span class="a-by">by Suki</span></div>'
   +'<div class="a-title">'+esc(parts[0])+(parts.length>1?'<span>.'+esc(parts.slice(1).join('.'))+'</span>':'')+'</div>'
   +'<div class="a-desc">'+esc(h.desc||'')+'</div><div class="a-tags">'+tags+'</div></div>'
   +'<span class="a-play">'+esc(cta)+' '+svgi('arrow')+'</span></div>';
}
const mini=h=>'<button class="mini" type="button" data-k="'+esc(h.key)+'">'+ico(h)+'<span class="t">'+esc(h.name)+'</span></button>';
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

