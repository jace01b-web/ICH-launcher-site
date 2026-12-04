/* ===================== LIBRARY ===================== */
let libSec=store.get('libSec','all'),libQ='',libSort=store.get('libSort','default'),libSeg=null;
const SORTS=[['default','Grouped'],['az','A → Z'],['za','Z → A'],['fav','Favorites first']];
function renderLib(){
  const cnt={all:0};
  ALL.filter(h=>h.sec!=='proxies').forEach(h=>{cnt[h.sec]=(cnt[h.sec]||0)+1;cnt.all++});
  $('#s-lib').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Hubs &amp; Games</h2><p>Every hub, game, app and link from the main site. All unlocked, no sign-in needed.</p></div>'
   +'<div class="ctrl">'
     +'<div class="segc" id="libTabs" role="group" aria-label="Filter by type">'+[['all','All'],...SECS].map(([k,l])=>'<button type="button" data-k="'+k+'">'+l+'<small>'+(cnt[k]||0)+'</small></button>').join('')+'</div>'
     +'<div class="segc" id="libLay" role="group" aria-label="Layout">'
        +'<button type="button" data-k="cards" title="Cards" aria-label="Cards layout">'+svgi('grid')+'</button>'
        +'<button type="button" data-k="list" title="List" aria-label="List layout">'+svgi('rows')+'</button>'
        +'<button type="button" data-k="tiles" title="Tiles" aria-label="Tiles layout">'+svgi('box')+'</button></div>'
     +'<span class="cspace"></span>'
     +'<span id="libSortHost"></span>'
     +'<span class="ccount" id="libCount"></span>'
   +'</div>'
   +'<div class="sbar lsbar"><svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.search+'"/></svg><input class="search" id="lq" placeholder="Filter this list…" autocomplete="off" spellcheck="false" aria-label="Filter the library" value="'+esc(libQ)+'"></div>'
   +'<div class="grid" id="libGrid"></div></div>';
  libSeg=seg($('#libTabs'),k=>{libSec=k;store.set('libSec',k);drawLib()},libSec);
  seg($('#libLay'),k=>lookSet('layout',k),lookGet('layout'));
  const lq=$('#lq');
  if(lq){
    let t=0;
    lq.oninput=()=>{clearTimeout(t);const v=lq.value;t=setTimeout(()=>{libQ=v.trim().toLowerCase();drawLib()},120)};
  }
  /* The sorting menu — the one the custom dropdown was asked for by name.
     Same four orders as before, same stored key, so an existing preference
     carries straight over. */
  dd($('#libSortHost'),{
    label:'Sort',
    value:libSort,
    items:SORTS.map(([k,l])=>({value:k,label:l})),
    onChange:k=>{libSort=k;store.set('libSort',libSort);drawLib()}
  });
  drawLib(true);
}
function drawLib(first){
  const g=$('#libGrid');if(!g)return;
  /* the section's own entrance staggers the cards in once; a filter, a sort or
     a type switch after that gets a short cross-fade instead, so typing in the
     filter box no longer re-plays the whole entrance on every keystroke */
  if(first!==true)g.dataset.anim='q';else delete g.dataset.anim;
  const q=libQ,m=h=>!q||h.name.toLowerCase().includes(q)||(h.desc||'').toLowerCase().includes(q)||(h.group||'').toLowerCase().includes(q)||(h.tags||[]).join(' ').toLowerCase().includes(q);
  const out=[];let i=0,shown=0;
  const sortIt=a=>{
    const l=a.slice();
    if(libSort==='az')l.sort((x,y)=>x.name.localeCompare(y.name));
    else if(libSort==='za')l.sort((x,y)=>y.name.localeCompare(x.name));
    else if(libSort==='fav')l.sort((x,y)=>(isFav(y)-isFav(x))||x.name.localeCompare(y.name));
    return l;
  };
  SECS.forEach(([sec,label])=>{
    if(libSec!=='all'&&libSec!==sec)return;
    const items=sortIt(ALL.filter(h=>h.sec===sec&&m(h)));
    if(!items.length)return;
    shown+=items.length;
    if(libSec==='all')out.push('<div class="grp-h">'+esc(label)+'<i>'+items.length+'</i></div>');
    if(libSort==='default'){
      let lastG=null;
      items.forEach(h=>{
        if(h.group&&h.group!==lastG){lastG=h.group;out.push('<div class="grp-h">'+esc(h.group)+'</div>')}
        out.push(card(h,i++));
      });
    }else items.forEach(h=>out.push(card(h,i++)));
  });
  g.innerHTML=out.length?out.join('')
   :'<div class="empty2"><span class="em2">'+svgi('search')+'</span><b>Nothing found'+(q?' for “'+esc(q)+'”':'')+'</b>Try a different word, or check the Proxies tab.</div>';
  const c=$('#libCount');if(c)c.textContent=shown+' shown';
}

/* ===================== PROXIES ===================== */
function renderPx(){
  $('#s-px').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Proxies</h2><p>Web proxies for opening sites that are blocked on your network. Each one belongs to its original creators.</p></div>'
   +'<div class="grid">'+PX.map((h,i)=>card(h,i)).join('')
   +'<div class="credit">'+esc(pxCredit)+'</div></div></div>';
}

/* ===================== FAVORITES ===================== */
function renderFavs(quiet){
  const f=fav().map(k=>byKey[k]).filter(Boolean);
  $('#s-favs').innerHTML='<div class="wrap">'
   +'<div class="ph"><h2>Favorites</h2><p>Your pinned games, hubs and proxies. Saved in this browser.</p></div>'
   +(f.length?'<div class="grid"'+(quiet===true?' data-anim="0"':'')+'>'+f.map((h,i)=>card(h,i)).join('')+'</div>'
     :'<div class="empty2"><span class="em2">'+svgi('star')+'</span><b>No favorites yet</b>Tap the heart on any game, hub or proxy and it shows up here.</div>')
   +'</div>';
}

