/* ===================== OPEN IN A SEPARATE TAB =====================
   A plain, user-initiated action: it opens a second tab running the launcher
   from GitHub (with a full copy of this page baked in as the offline fallback).
   It tells you what it did, it handles a blocked popup, and it leaves this tab
   exactly where it is. */
function openTabDialog(){
  const bg=$('#stBg');if(!bg)return;
  setStatusSt(null);
  modalShow(bg);
  const b=$('#stGo');if(b)setTimeout(()=>{try{b.focus({preventScroll:true})}catch(_){}},40);
}
function closeTabDialog(){modalHide($('#stBg'))}
function doSeparateTab(){
  const ok=blankGo(false);        // false: this tab stays open, always
  if(ok){closeTabDialog();toast('Opened in a new tab');return true}
  const m=$('#stMsg');
  if(m)m.textContent='Your browser blocked the new tab. Allow popups for this page (the icon at the right of the address bar), then try again.';
  const s=$('#stBox');if(s)s.classList.add('busy');
  setStatusSt('err','Couldn’t open a new tab.');
  return false;
}
function setStatusSt(kind,msg){
  const box=$('#stBox'),st=$('#stStatus');if(!box||!st)return;
  if(!kind){box.classList.remove('busy');st.classList.remove('err');return}
  box.classList.add('busy');st.classList.toggle('err',kind==='err');
  $('#stStatusTxt').textContent=msg;$('#stRetry').hidden=kind!=='err';
}
/* kept so desktop mode's power buttons keep working */
function abDone(){try{sessionStorage.setItem('ichl.autoDone','1')}catch(_){}}
function abBlocked(){popupBlocked(null)}

