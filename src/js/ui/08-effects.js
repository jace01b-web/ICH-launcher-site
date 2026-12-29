/* ===================== EFFECTS =====================
   off | subtle | full (default). `prefers-reduced-motion` forces off unless the
   user has explicitly asked for more, and animations stop while the tab is hidden.

   Full is the 2.0 default, for new installs and — once, through the migration
   above — for existing ones. A stored value always wins over the default, so
   the moment someone picks Off or Subtle that is what they get, on this load
   and every load after it. */
const EFFECTS=['off','subtle','full'];
/* ---- frame rate: how often anything the launcher draws itself is redrawn ----
   0 is no limit, which means as often as the screen refreshes; no web page can go past that. */
const FPSOPT=[['30','30'],['60','60'],['120','120'],['0','Unlimited']];
const fpsCap=()=>{const v=+store.get('fps',60);return [0,30,60,120].includes(v)?v:60};
/* true when it is time for the next frame. o remembers when that is */
function pace(o,t,max){
  let c=fpsCap();if(max&&(!c||c>max))c=max;
  if(!c)return true;
  const g=1000/c;if(o.next&&t<o.next-1)return false;
  o.next=(o.next||t)+g;if(o.next<t)o.next=t+g*.5;
  return true;
}
function effects(){
  const v=store.get('effects',null);
  if(EFFECTS.includes(v))return v;
  return reduce?'off':'full';
}
/* Theme decorations and particles (snow, bats, fireworks, lanterns…) belong to
   the holiday themes. The everyday themes, Valentine's and New Year have a
   full background instead (themes/scenes). The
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
  const t=TH[curKey]||TH[THEME_DEF];
  fxSet((t.fx&&lv!=='off'&&themeFxOn()&&seasonal(curKey))?t.fx:null);
}
document.addEventListener('visibilitychange',()=>{
  ROOT.classList.toggle('page-hidden',document.hidden);
});

