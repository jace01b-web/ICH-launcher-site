/* ======== js_ui_b.js ======== */
/* ===================== SEARCH ===================== */
let sSel=-1,sList=[],sDeb=0;
const SMAX=9;
function searchClose(){
  const box=$('#sres');if(box){box.hidden=true}
  const q=$('#q');if(q){q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
}
function searchPanel(v){
  const box=$('#sres'),bar=$('#sbarTop')||(box&&box.parentNode);if(!box)return;
  const q=$('#q'),has=!!String(v).trim();
  if(q)q.setAttribute('aria-expanded',String(has));
  if(bar)bar.classList.toggle('filled',has);
  if(!has){box.hidden=true;box.innerHTML='';if(q)q.removeAttribute('aria-activedescendant');return}
  sList=searchMatch(v);sSel=sList.length?0:-1;
  const t=String(v).trim();
  box.hidden=false;
  box.innerHTML=sList.length
   ? '<div class="sres-h"><span>'+sList.length+' result'+(sList.length===1?'':'s')+'</span><span class="kh"><kbd>↑</kbd><kbd>↓</kbd> move · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close</span></div>'
     +sList.slice(0,SMAX).map((h,i)=>'<button class="row'+(i===0?' sel':'')+'" style="--ri:'+i+'" id="sr'+i+'" role="option" aria-selected="'+(i===0)+'" type="button" data-k="'+esc(h.key)+'" data-sec="'+esc(h.sec)+'">'
       +ico(h)+'<span class="nm2"><b>'+hlName(h.name,t)+'</b><small>'+esc((h.desc||'').slice(0,90))+'</small></span>'
       +'<span class="ty t-'+esc(h.sec)+'">'+svgi(TYPE_IC[h.sec]||'games')+(TYPE[h.sec]||'App')+'</span></button>').join('')
     +(sList.length>SMAX?'<div class="none more"><a data-go="lib">'+(sList.length-SMAX)+' more — see everything in Games '+svgi('chevr')+'</a></div>':'')
   : '<div class="none"><span class="ne">'+svgi('search')+'</span><b>Nothing matches “'+esc(t)+'”</b><small>Try a shorter word, or browse <a data-go="lib">Games</a> and <a data-go="px">Proxies</a>.</small></div>';
  if(q){if(sSel>=0)q.setAttribute('aria-activedescendant','sr0');else q.removeAttribute('aria-activedescendant')}
}
function searchMark(i){
  const box=$('#sres');if(!box)return;
  const rows=$$('.row',box);if(!rows.length)return;
  sSel=(i+rows.length)%rows.length;
  rows.forEach((r,k)=>{r.classList.toggle('sel',k===sSel);r.setAttribute('aria-selected',k===sSel)});
  {const rw=rows[sSel],t=rw.offsetTop,bt=t+rw.offsetHeight;      /* by hand: never scrolls the page */
   if(t<box.scrollTop+4)box.scrollTop=Math.max(0,t-4);else if(bt>box.scrollTop+box.clientHeight-4)box.scrollTop=bt-box.clientHeight+4}
  const q=$('#q');if(q)q.setAttribute('aria-activedescendant',rows[sSel].id);
}
function searchTake(row){
  const h=row&&byKey[row.dataset.k];if(!h)return;
  searchClose();launch(h);
}
function searchKeys(e){
  const box=$('#sres');if(!box)return;
  if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation();
    if(e.target.value){e.target.value='';searchPanel('')}else{searchClose();e.target.blur()}
    return;
  }
  if(box.hidden){
    if(e.key==='ArrowDown'&&e.target.value.trim()){e.preventDefault();searchPanel(e.target.value)}
    return;
  }
  const rows=$$('.row',box);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();if(!rows.length)return;
    searchMark(sSel+(e.key==='ArrowDown'?1:-1));
  }else if((e.key==='Home'||e.key==='End')&&rows.length&&(e.ctrlKey||e.metaKey)){
    e.preventDefault();searchMark(e.key==='Home'?0:rows.length-1);
  }else if(e.key==='Enter'){
    e.preventDefault();
    if(rows[sSel])searchTake(rows[sSel]);
  }else if(e.key==='Tab'){searchClose()}
}
function wireSearch(q){
  if(!q)return;
  q.oninput=()=>{clearTimeout(sDeb);const v=q.value;
    /* the clear button and the "filled" look follow the field at once; only
       the results wait for typing to pause */
    const bar=$('#sbarTop');if(bar)bar.classList.toggle('filled',!!v.trim());
    sDeb=setTimeout(()=>searchPanel(v),v.trim().length>1?70:110)};
  q.onfocus=()=>{if(q.value.trim())searchPanel(q.value)};
  q.onkeydown=searchKeys;
  const c=$('#qClear');if(c)c.onclick=()=>{q.value='';searchPanel('');q.focus()};
}
/* 2.x BUG: the top-bar results live outside #stage, where every other click is
   handled, so clicking a result (or "see all") did nothing — only Enter worked.
   They get their own handler now. mousedown is prevented so the field keeps
   focus and the dropdown cannot close before the click lands. */
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#sres'))e.preventDefault()});
document.addEventListener('click',e=>{
  const box=$('#sres');
  if(!box)return;
  const inBox=e.target.closest&&e.target.closest('#sres');
  if(inBox){
    const g=e.target.closest('[data-go]');
    if(g){searchClose();go(g.dataset.go);return}
    const r=e.target.closest('.row');
    if(r){searchTake(r);return}
    return;
  }
  if(!box.hidden&&!e.target.closest('.sbar'))searchClose();
});
document.addEventListener('pointerover',e=>{
  const r=e.target.closest&&e.target.closest('#sres .row');
  if(!r)return;
  const rows=$$('#sres .row'),i=rows.indexOf(r);
  if(i>=0&&i!==sSel){sSel=i;rows.forEach((x,k)=>{x.classList.toggle('sel',k===i);x.setAttribute('aria-selected',k===i)})}
},{passive:true});

