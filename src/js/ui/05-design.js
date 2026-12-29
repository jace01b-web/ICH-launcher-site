/* ======== js_ui_a1.js ======== */
/* ===================== DESIGN =====================
   3.0: the redesigned Modern interface is the only design. Classic is gone as
   a selectable interface (its seasonal themes are not — they now run in
   Modern, see the theme engine). Anyone who had designMode = "classic" saved
   is moved to "modern" once; no other stored value is touched, so favourites,
   recents, the clock settings, the nickname, the launch delay and the theme
   all carry straight over. */
const design=()=>'modern';
const isModern=()=>true;
(function migrateDesign(){
  if(store.get('designMode',null)==='classic')store.set('designMode','modern');
})();

/* one-time migrations from 1.x, each guarded so it only ever runs once */
(function migrate(){
  if(store.get('mig2',false)===true)return;
  /* effects: the old key was full | light | off, the new one is full | subtle | off.
     Only written when there is an old value to carry over — leaving it unset lets
     effects() keep deciding from prefers-reduced-motion. */
  const oldFx=store.get('fx',null);
  if(store.get('effects',null)===null&&oldFx!==null){
    store.set('effects',oldFx==='off'?'off':oldFx==='light'?'subtle':'full');
  }
  /* open mode: blank -> tab, iframe -> viewer */
  const o=store.get('open',null);
  if(o==='blank')store.set('open','tab');
  else if(o==='iframe')store.set('open','viewer');
  /* Carry the user's own tab name across. 1.x stored it as `cname`, and the
     migration used to clear that key along with `tabIcon` and `curl` — which
     meant anyone upgrading silently lost the name and icon they had set. It
     doesn't any more: nothing here deletes a stored value, so an older
     install keeps what it had and an install that upgraded previously keeps
     whatever it has now. `tabIcon` is read and written in place by the icon
     picker, so it is the same key it always was.

     `cloakId` (1.x) is no longer read by anything — 3.1's cloaks use their
     own keys, cloakMode and cloakSite — but it is left where it is rather
     than wiped, since deleting a key gains nothing and an old value does no
     harm. What the user typed themselves was always the part that was theirs. */
  const cn=String(store.get('cname','')||'').trim();
  if(cn&&!String(store.get('tabName','')||'').trim())store.set('tabName',cn);
  store.set('mig2',true);
})();

/* ---- 2.0 effects migration: everybody starts this version on Full ----
   This version's whole point is the background and the water ripple, so it
   ships with effects turned all the way up rather than leaving most people on
   a setting that hides it. It runs exactly once, guarded by its own flag:

     · it writes Full over whatever was there before, including Off and
       Subtle, so an existing install sees the new effects on first load;
     · the flag is set in the same breath, so a reload is not a second
       migration and the setting is never forced again. From here on
       effects() reads what the user chose, and what the user chose wins;
     · an install that has never had the key set gets Full too, which is
       simply the new default below.

   The one exception is a system that asks for reduced motion. Overriding
   that would be the launcher deciding it knows better than an accessibility
   setting, which is not a call it gets to make — so the migration stands
   down and records itself as done, leaving effects() to return Off. Anyone
   in that position can still pick Full by hand, and it will stick.       */
(function migrateFx(){
  if(store.get('mig3fx',false)===true)return;
  store.set('mig3fx',true);
  if(reduceEarly())return;
  store.set('effects','full');
})();
/* ---- 3.0 theme migration: holiday themes become opt-in ----
   2.x kept one key, `theme`, and its default ("auto") followed the holiday
   calendar. 3.0 splits that in two: `theme` is the user's normal theme, and
   `autoHoliday` (on by default) decides whether holidays take over.

     · an explicitly saved "auto" was a choice to follow the calendar, so it
       becomes autoHoliday = true, with Default as the normal theme;
     · an explicitly saved theme stays exactly as it is;
     · nothing saved at all means the new defaults: Default, holidays off;
     · the very first launcher's "Halloween off" (ich.hwTheme = "0") is still
       honoured: it pins the normal theme to Default.
   Runs once, guarded by its own flag, and never touches another key. */
(function migrateTheme(){
  if(store.get('mig4theme',false)===true)return;
  const t=store.get('theme',null);
  let hw=null;try{hw=localStorage.getItem('ich.hwTheme')}catch(_){}
  if(t==='auto'){store.set('autoHoliday',true);store.set('theme','sakura')}
  else if(t===null&&hw==='0'){store.set('theme','sakura')}
  store.set('mig4theme',true);
})();
/* 3.2: holiday themes ON and "Open apps in" = Separate tab for everyone,
   overwriting whatever was saved. Runs once; later changes stick. */
(function migrate5(){
  if(store.get('mig5',false)===true)return;
  store.set('autoHoliday',true);store.set('open','tab');store.set('mig5',true);
})();
/* 3.6: no launch delay for everyone, overwriting whatever was saved, and Sakura is the
   default theme: anyone who was on the old default moves to it, any other theme that was
   picked stays. Runs once; later changes stick. */
(function migrate6(){
  if(store.get('mig6',false)===true)return;
  store.set('delay',0);
  if(store.get('theme',null)==='default')store.set('theme','sakura');
  store.set('mig6',true);
})();
/* 3.7: Midnight became Rain. Sunset, Aurora, Neon City and Lunar New Year are gone; anyone on one of
   them gets the default theme. Desktop mode is gone too, so its settings are cleared. */
(function migrate7(){
  if(store.get('mig7',false)===true)return;
  const t=store.get('theme',null);
  if(t==='default')store.set('theme','rain');
  else if(['sunset','aurora','neon','lunar','eid','cinco'].includes(t))store.set('theme','sakura');
  if(store.get('setCat',null)==='desktop')store.set('setCat','themes');
  ['os','osSkin','osWall'].forEach(k=>{try{localStorage.removeItem('ichl.'+k)}catch(_){}});
  store.set('mig7',true);
})();
/* 3.7: Ocean for everyone and holiday themes off, overwriting whatever was saved, together with the saved
   background quality (it was measured on the old, heavier version). Runs once; later changes stick. */
(function migrate8(){
  if(store.get('mig8',false)===true)return;
  store.set('theme','ocean');store.set('autoHoliday',false);
  ['bgq','bgq.auto','bgq.video','accent','look.blur','dateOv'].forEach(k=>{try{localStorage.removeItem('ichl.'+k)}catch(_){}});
  store.set('mig8',true);
})();
/* ---- 3.9.2: moving to about:blank goes back on, once, for everybody ----
   Some browsers had it saved as off from long ago, and then clicking the launcher just did nothing. Turning it off
   after this sticks. */
(function migrate9(){
  if(store.get('v9.blankOn',false))return;
  store.set('v9.blankOn',true);store.set('blankOnClick',true);
})();
/* matchMedia is cheap and this runs before `reduce` is defined further down */
function reduceEarly(){
  try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}
}

