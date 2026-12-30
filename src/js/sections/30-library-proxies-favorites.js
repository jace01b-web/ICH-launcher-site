/* ===================== LIBRARY ===================== */
let libSec=store.get('libSec','all'),libQ='',libSort=store.get('libSort','default'),libSeg=null;
const SORTS=[['default','Grouped'],['az','A → Z'],['za','Z → A'],['fav','Favorites first']];
function renderLib(){
  const cnt={all:0};
  ALL.filter(h=>h.sec!=='proxies').forEach(h=>{cnt[h.sec]=(cnt[h.sec]||0)+1;cnt.all++});
  $('#s-lib').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Hubs &amp; Games</h2><p>Every hub, game, app and link from the main site. All unlocked, no sign-in needed.</p></div>'
   +'<div class="ctrl">'
     +'<div class="sbar lsbar">'+svgi('search','si')+'<input class="search" id="lq" placeholder="Filter this list…" autocomplete="off" spellcheck="false" aria-label="Filter the library" value="'+esc(libQ)+'"></div>'
     +'<div class="segc" id="libTabs" role="group" aria-label="Filter by type">'+[['all','All'],...SECS].map(([k,l])=>'<button type="button" data-k="'+k+'">'+l+'<small>'+(cnt[k]||0)+'</small></button>').join('')+'</div>'
     +'<div class="segc" id="libLay" role="group" aria-label="Layout">'
        +'<button type="button" data-k="cards" title="Cards" aria-label="Cards layout">'+svgi('grid')+'</button>'
        +'<button type="button" data-k="list" title="List" aria-label="List layout">'+svgi('rows')+'</button>'
        +'<button type="button" data-k="tiles" title="Tiles" aria-label="Tiles layout">'+svgi('tiles')+'</button></div>'
     +'<span id="libSortHost"></span>'
     +'<span class="ccount" id="libCount"></span>'
   +'</div>'
   +'<div class="lib-view" id="libView"></div></div>';
  libSeg=seg($('#libTabs'),k=>{const d=libOrd(k)<libOrd(libSec)?-1:1;libSec=k;store.set('libSec',k);libShow(d)},libSec);
  seg($('#libLay'),k=>{if(lookGet('layout')!==k){lookSet('layout',k);libRedo()}},lookGet('layout'));
  const lq=$('#lq');
  if(lq){
    let t=0;
    lq.oninput=()=>{clearTimeout(t);const v=lq.value;t=setTimeout(()=>{libQ=v.trim().toLowerCase();libRedo()},90)};
  }
  /* The sorting menu — the one the custom dropdown was asked for by name.
     Same four orders as before, same stored key, so an existing preference
     carries straight over. */
  dd($('#libSortHost'),{
    label:'Sort',
    value:libSort,
    items:SORTS.map(([k,l])=>({value:k,label:l})),
    onChange:k=>{libSort=k;store.set('libSort',libSort);libRedo()}
  });
  LIB.k='';LIB.g={};libShow(0);
}
/* Every tab in Games has its own list. A list is built the first time it is needed and then kept, so changing tab moves
   lists that already exist instead of throwing one away and building the next. */
const LIB={g:{},k:'',on:null};
const libOrd=k=>['all',...SECS.map(x=>x[0])].indexOf(k);
const libKey=()=>[libQ,libSort,lookGet('layout')].join('|');
function libGrid(sec){
  if(LIB.k!==libKey()){Object.values(LIB.g).forEach(x=>{if(x!==LIB.on)x.remove()});LIB.g={};LIB.k=libKey()}
  let g=LIB.g[sec];if(g)return g;
  g=document.createElement('div');g.className='grid lgrid';g._n=drawLib(g,sec);$('#libView').appendChild(g);riseWatch(g);
  return LIB.g[sec]=g;
}
/* dir: 1 or -1 slides that way, 0 swaps in place */
function libShow(dir){
  const box=$('#libView');if(!box)return;
  slideEnd('lib');
  const old=LIB.on,g=libGrid(libSec),from=LIB.sec;if(old===g)return;
  const swap=()=>{
    if(old){old.removeAttribute('id');old.classList.add('off')}
    g.classList.remove('off');g.id='libGrid';LIB.on=g;LIB.sec=libSec;
    if(old&&dir&&effects()!=='off')old.classList.add('out');
  };
  const drop=()=>{if(old){old.classList.remove('out');if(!Object.values(LIB.g).includes(old))old.remove()}};
  const c=$('#libCount');if(c)c.textContent=g._n+' shown';
  if(!old||at!=='lib'){swap();drop();return}
  const bar=$('#s-lib .ctrl'),z=uiScale(),st=getComputedStyle(bar),line=st.position==='sticky'?(parseFloat(st.top)+bar.offsetHeight+18)*z:78*z;
  tabSwap({box,group:'lib',old,neu:g,from,to:libSec,line,swap,axis:'x',dir,dist:Math.ceil((innerWidth/z+box.offsetWidth)/2)+24,done:drop});
}
/* the same tab with another search, order or layout: what stays slides to its new place, what is new grows in */
function libRedo(){
  if(at!=='lib'||effects()==='off'||!LIB.on){libShow(0);return}
  const pos={},z=uiScale(),H=innerHeight;
  $$('.card',LIB.on).forEach(c=>{const r=c.getBoundingClientRect();if(r.bottom>-200&&r.top<H+200)pos[c.dataset.k]=[r.left,r.top]});
  libShow(0);let i=0;
  for(const c of $$('.card',LIB.on)){
    const r=c.getBoundingClientRect();if(r.top>H||i>40)break;if(r.bottom<0)continue;i++;
    const p=pos[c.dataset.k];
    if(p){const x=(p[0]-r.left)/z,y=(p[1]-r.top)/z;if(x||y)c.animate([{transform:'translate3d('+x+'px,'+y+'px,0)'},{transform:'none'}],{duration:520,easing:GLIDE})}
    else c.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:380,easing:GLIDE});
  }
}
/* back on the page: a search from the top bar or another card layout may have changed what it should show */
function libFresh(){
  const q=$('#lq');if(q&&q.value.trim().toLowerCase()!==libQ)q.value=libQ;
  if(libSeg)libSeg.set(libSec,true);libShow(0);
}
function drawLib(g,sec0){
  const q=libQ,hit=q?new Set(searchMatch(q)):null,m=h=>!hit||hit.has(h);     /* the same search as the top bar */
  const out=[];let i=0,shown=0;
  const sortIt=a=>{
    const l=a.slice();
    if(libSort==='az')l.sort((x,y)=>x.name.localeCompare(y.name));
    else if(libSort==='za')l.sort((x,y)=>y.name.localeCompare(x.name));
    else if(libSort==='fav')l.sort((x,y)=>(isFav(y)-isFav(x))||x.name.localeCompare(y.name));
    return l;
  };
  SECS.forEach(([sec,label])=>{
    if(sec0!=='all'&&sec0!==sec)return;
    const items=sortIt(ALL.filter(h=>h.sec===sec&&m(h)));
    if(!items.length)return;
    shown+=items.length;
    const pic=(h,i)=>sec==='apps'&&lookGet('layout')==='cards'?cover(h):card(h,i),named=libSort==='default'&&items.some(h=>h.group);
    if(sec0==='all'&&!named)out.push('<div class="grp-h">'+esc(label)+'<i>'+items.length+'</i></div>');
    if(libSort==='default'){
      let lastG=null;
      items.forEach(h=>{
        if(h.group&&h.group!==lastG){lastG=h.group;out.push('<div class="grp-h">'+esc(h.group)+'<i>'+items.filter(x=>x.group===h.group).length+'</i></div>')}
        out.push(pic(h,i++));
      });
    }else items.forEach(h=>out.push(pic(h,i++)));
  });
  g.innerHTML=out.length?out.join('')
   :'<div class="empty2"><span class="em2">'+svgi('search')+'</span><b>Nothing found'+(q?' for “'+esc(q)+'”':'')+'</b>Try a different word, or check the Proxies tab.</div>';
  return shown;
}

/* ===================== PROXIES ===================== */
function renderPx(){
  $('#s-px').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Proxies</h2><p>Web proxies for opening sites that are blocked on your network. Each one belongs to its original creators.</p></div>'
   +'<div class="covers px">'+PX.map(cover).join('')+'</div><p class="credit">'+esc(pxCredit)+'</p></div>';
}

/* ===================== FAVORITES ===================== */
function renderFavs(quiet){
  const f=fav().map(k=>byKey[k]).filter(Boolean);
  $('#s-favs').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Favorites</h2><p>Your pinned games, hubs and proxies. Saved in this browser.</p></div>'
   +(f.length?(f.some(hasArt)?'<div class="covers">'+f.filter(hasArt).map(cover).join('')+'</div>':'')+(f.some(h=>!hasArt(h))?'<div class="grid more">'+f.filter(h=>!hasArt(h)).map(card).join('')+'</div>':'')
     :'<div class="empty2"><span class="em2">'+svgi('star')+'</span><b>No favorites yet</b>Tap the heart on any game, hub or proxy and it shows up here.</div>')
   +'</div>';
}

