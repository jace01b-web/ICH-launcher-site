/* ===================== CUSTOM DROPDOWN =====================
   A replacement for <select>. One panel exists for the whole document and is
   lent to whichever dropdown is open, so opening one is a reflow of a few
   rows rather than building and discarding a menu, and there is never more
   than one open — closing the previous one is implicit in taking the panel.

   WHY THE PANEL LIVES ON <body>
   These controls sit in .ctrl and .setrow, which are flex rows that scroll
   and clip. A menu nested inside one gets cut off at the row's edge or ends
   up underneath the next card, and no amount of z-index fixes it because the
   row is its own stacking context. At the top level the panel is clipped by
   nothing, and ddPlace puts it against the trigger by measurement.

   WHAT IT HAS TO GET RIGHT
   · flip up when there is not enough room below, and shrink to fit when
     there is not enough either way — the last setting on a short window is
     the case that catches every home-made dropdown;
   · follow the trigger if the page scrolls or resizes underneath it;
   · close on outside click, on Escape, and when focus leaves;
   · full keyboard control: Up/Down/Home/End to move, Enter/Space to take,
     Escape to abandon, and type-ahead, because that is what a native select
     does and losing it is the usual cost of replacing one;
   · announce itself properly. The trigger is a button with aria-haspopup
     and aria-expanded, the panel is a listbox, the rows are options, and
     aria-activedescendant tells a screen reader which row is highlighted
     without moving focus off the trigger.                                 */
const DD={pop:null,cur:null,hideT:0,typed:'',typeT:0};
let ddSeq=0;
function ddPop(){
  if(DD.pop)return DD.pop;
  const el=document.createElement('div');
  el.className='dd-pop';el.hidden=true;el.setAttribute('role','listbox');
  document.body.appendChild(el);
  return DD.pop=el;
}
/* Put the panel against its trigger: under it if it fits, over it if not,
   and clamped into the viewport either way. Called on open, and again on
   scroll and resize while open. */
function ddPlace(){
  const d=DD.cur;if(!d)return;
  const pop=ddPop(),r=d.el.getBoundingClientRect();
  const sx=window.scrollX||0,sy=window.scrollY||0;
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  const GAP=6,EDGE=8;
  /* Measure at natural height first, then decide which way to go. */
  pop.style.maxHeight='';
  const want=pop.offsetHeight||0,wide=pop.offsetWidth||0;
  const below=vh-r.bottom-GAP-EDGE,above=r.top-GAP-EDGE;
  const up=want>below&&above>below;
  const room=Math.max(96,up?above:below);
  if(want>room)pop.style.maxHeight=room+'px';
  pop.classList.toggle('up',up);
  const h=Math.min(want,room);
  let left=r.left+sx;
  /* keep it on screen horizontally */
  if(left+wide>sx+vw-EDGE)left=sx+vw-EDGE-wide;
  if(left<sx+EDGE)left=sx+EDGE;
  pop.style.left=Math.round(left)+'px';
  pop.style.top=Math.round(up?(r.top+sy-GAP-h):(r.bottom+sy+GAP))+'px';
}
function ddRender(){
  const d=DD.cur;if(!d)return;
  const pop=ddPop();
  pop.id=pop.id||'ddPop';
  pop.innerHTML=d.items.map((it,i)=>{
    if(it.sep)return '<div class="dd-sep"></div>';
    if(it.head)return '<div class="dd-hd">'+esc(it.head)+'</div>';
    const on=it.value===d.value;
    return '<button class="dd-o'+(on?' on':'')+'" type="button" role="option" '
      +'id="'+d.id+'-o'+i+'" data-i="'+i+'" aria-selected="'+on+'">'
      +(it.swatch?'<span class="dd-sw" style="background:'+esc(it.swatch)+'"></span>':'')
      +'<span class="dd-ot">'+esc(it.label)+'</span>'
      +'<svg class="dd-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.check+'"/></svg>'
      +'</button>';
  }).join('');
  pop.style.minWidth=Math.max(168,d.el.offsetWidth)+'px';
}
function ddMark(i){
  const d=DD.cur;if(!d)return;
  const pop=ddPop();
  $$('.dd-o',pop).forEach(b=>b.classList.remove('cur'));
  const b=$('.dd-o[data-i="'+i+'"]',pop);
  if(!b)return;
  b.classList.add('cur');
  d.cursor=i;
  d.btn.setAttribute('aria-activedescendant',b.id);
  /* 3.1: scroll the panel by hand. scrollIntoView also scrolls every
     ancestor, the window included, so a panel opening near the edge of the
     screen used to nudge the whole page as the highlight moved. */
  const top=b.offsetTop,bot=top+b.offsetHeight;
  if(top<pop.scrollTop+4)pop.scrollTop=Math.max(0,top-4);
  else if(bot>pop.scrollTop+pop.clientHeight-4)pop.scrollTop=bot-pop.clientHeight+4;
}
function ddOpen(d){
  if(DD.cur&&DD.cur!==d)ddClose(true);
  const pop=ddPop();
  clearTimeout(DD.hideT);
  DD.cur=d;
  pop.hidden=false;pop.classList.remove('out');
  ddRender();
  ddPlace();
  pop.classList.add('in');
  d.el.classList.add('open');
  d.btn.setAttribute('aria-expanded','true');
  d.btn.setAttribute('aria-controls',pop.id);
  /* start on the chosen row, or the first real one */
  let i=d.items.findIndex(x=>!x.sep&&!x.head&&x.value===d.value);
  if(i<0)i=d.items.findIndex(x=>!x.sep&&!x.head);
  ddMark(i);
}
function ddClose(instant){
  const d=DD.cur;if(!d)return;
  const pop=ddPop();
  DD.cur=null;
  d.el.classList.remove('open');
  d.btn.setAttribute('aria-expanded','false');
  d.btn.removeAttribute('aria-activedescendant');
  pop.classList.remove('in');
  if(instant||effects()==='off'){pop.hidden=true;return}
  pop.classList.add('out');
  clearTimeout(DD.hideT);
  DD.hideT=setTimeout(()=>{pop.hidden=true;pop.classList.remove('out')},130);
}
function ddStep(dir){
  const d=DD.cur;if(!d)return;
  const n=d.items.length;
  let i=d.cursor;
  for(let k=0;k<n;k++){
    i+=dir;
    if(i<0)i=n-1;else if(i>=n)i=0;
    const it=d.items[i];
    if(it&&!it.sep&&!it.head){ddMark(i);return}
  }
}
function ddEdge(last){
  const d=DD.cur;if(!d)return;
  const idx=d.items.map((it,i)=>(!it.sep&&!it.head)?i:-1).filter(i=>i>=0);
  if(idx.length)ddMark(last?idx[idx.length-1]:idx[0]);
}
function ddTake(i){
  const d=DD.cur;if(!d)return;
  const it=d.items[i];
  if(!it||it.sep||it.head)return;
  const changed=it.value!==d.value;
  d.value=it.value;
  ddClose();
  d.paint();
  try{d.btn.focus({preventScroll:true})}catch(_){}
  if(changed&&d.cb)d.cb(it.value,it);
}
/* type-ahead, the same as a native select: letters jump to the next option
   that starts with what has been typed, and the buffer forgets after a
   second of silence */
function ddType(ch){
  const d=DD.cur;if(!d)return;
  clearTimeout(DD.typeT);
  DD.typed+=ch.toLowerCase();
  DD.typeT=setTimeout(()=>{DD.typed=''},900);
  const n=d.items.length;
  for(let k=1;k<=n;k++){
    const i=(d.cursor+k)%n,it=d.items[i];
    if(it&&!it.sep&&!it.head&&String(it.label).toLowerCase().startsWith(DD.typed)){ddMark(i);return}
  }
  /* a repeated single letter cycles through the options beginning with it */
  if(DD.typed.length>1&&DD.typed.split('').every(c=>c===DD.typed[0])){DD.typed=DD.typed[0];ddType('')}
}

/* Build one. `items` is [{value,label,swatch?}] with optional {sep:true} and
   {head:'…'} rows. Returns a handle with .value, .set() and .items() so the
   caller can drive it the way it drove the <select> it replaces. */
function dd(host,opts){
  if(!host)return null;
  opts=opts||{};
  const el=document.createElement('div');
  el.className='dd'+(opts.cls?' '+opts.cls:'');
  const id='dd'+(++ddSeq);
  el.innerHTML='<button class="dd-t" type="button" id="'+id+'b" aria-haspopup="listbox" aria-expanded="false">'
    +'<span class="dd-sw" hidden></span>'
    +'<span class="dd-lb"></span>'
    +'<svg class="dd-cv" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.chevd+'"/></svg>'
    +'</button>';
  const btn=$('.dd-t',el);
  if(opts.label)btn.setAttribute('aria-label',opts.label);
  const d={el,btn,id,items:opts.items||[],value:opts.value,cursor:0,cb:opts.onChange,paint:null};
  d.paint=()=>{
    const it=d.items.find(x=>!x.sep&&!x.head&&x.value===d.value)||d.items.find(x=>!x.sep&&!x.head)||{};
    $('.dd-lb',el).textContent=it.label||'';
    const sw=$('.dd-sw',btn);
    if(it.swatch){sw.hidden=false;sw.style.background=it.swatch}else{sw.hidden=true}
    btn.title=(opts.label?opts.label+': ':'')+(it.label||'');
  };
  btn.onclick=e=>{e.stopPropagation();DD.cur===d?ddClose():ddOpen(d)};
  btn.onkeydown=e=>{
    const open=DD.cur===d;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(!open){ddOpen(d);return}
      ddStep(e.key==='ArrowDown'?1:-1);return;
    }
    if(!open){
      if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){e.preventDefault();ddOpen(d)}
      return;
    }
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();ddClose()}
    else if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){e.preventDefault();ddTake(d.cursor)}
    else if(e.key==='Home'){e.preventDefault();ddEdge(false)}
    else if(e.key==='End'){e.preventDefault();ddEdge(true)}
    else if(e.key==='Tab'){ddClose(true)}
    else if(e.key&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();ddType(e.key)}
  };
  host.appendChild(el);
  d.paint();
  return{
    el,
    get value(){return d.value},
    set(v,silent){d.value=v;d.paint();if(!silent&&d.cb)d.cb(v)},
    items(list){d.items=list;if(DD.cur===d)ddRender();d.paint()},
    close(){if(DD.cur===d)ddClose(true)}
  };
}
/* One set of listeners for every dropdown there will ever be. */
document.addEventListener('click',e=>{
  if(!DD.cur)return;
  const pop=ddPop();
  const row=e.target.closest&&e.target.closest('.dd-o');
  if(row&&pop.contains(row)){ddTake(+row.dataset.i);return}
  if(!e.composedPath().includes(pop)&&!e.composedPath().includes(DD.cur.el))ddClose();
});
document.addEventListener('pointerover',e=>{
  if(!DD.cur)return;
  const row=e.target.closest&&e.target.closest('.dd-o');
  if(row&&ddPop().contains(row))ddMark(+row.dataset.i);
},{passive:true});
document.addEventListener('keydown',e=>{
  if(DD.cur&&e.key==='Escape'){e.stopPropagation();const b=DD.cur.btn;ddClose();try{b.focus({preventScroll:true})}catch(_){}}
},true);
/* The panel is positioned from a measurement, so it has to be re-measured
   when the thing it was measured against can have moved. Capture phase picks
   up scrolling inside .setnav and the library, not just the window. */
addEventListener('scroll',()=>{if(DD.cur)ddPlace()},{passive:true,capture:true});
addEventListener('resize',()=>{if(DD.cur)ddPlace()},{passive:true});
/* A section change replaces the markup the trigger lives in. Without this the
   panel would be left floating next to a button that no longer exists. */
function ddCheck(){if(DD.cur&&!DD.cur.el.isConnected)ddClose(true)}

