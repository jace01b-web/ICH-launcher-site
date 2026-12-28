/* ===================== EFFECTS =====================
   off | subtle | full (default). `prefers-reduced-motion` forces off unless the
   user has explicitly asked for more, and animations stop while the tab is hidden.

   Full is the 2.0 default, for new installs and — once, through the migration
   above — for existing ones. A stored value always wins over the default, so
   the moment someone picks Off or Subtle that is what they get, on this load
   and every load after it. */
const EFFECTS=['off','subtle','full'];
function effects(){
  const v=store.get('effects',null);
  if(EFFECTS.includes(v))return v;
  return reduce?'off':'full';
}
/* Theme decorations and particles (snow, bats, fireworks, lanterns…) belong to
   the holiday themes. Everyday themes stay still and only
   tint the light, except Sakura, which has a painted scene (themes/scenes). The
   "Seasonal decorations and particles" switch in Effects turns them off without
   touching anything else. */
const themeFxOn=()=>store.get('themeFx',true)!==false;
const seasonal=k=>!!k&&typeof HOLIDAYS!=='undefined'&&HOLIDAYS.includes(k);
function applyEffects(){
  const lv=effects();
  ROOT.dataset.fxlevel=lv;
  /* an explicit Subtle/Full on a reduced-motion system is the user overriding
     it on purpose, so the CSS-wide reduced-motion clamp stands down */
  let over=false;try{over=reduce&&['subtle','full'].includes(store.get('effects',null))}catch(_){}
  ROOT.classList.toggle('fx-override',over);
  const t=TH[curKey]||TH.default;
  fxSet((t.fx&&lv!=='off'&&themeFxOn()&&seasonal(curKey))?t.fx:null);
}
document.addEventListener('visibilitychange',()=>{
  ROOT.classList.toggle('page-hidden',document.hidden);
});

