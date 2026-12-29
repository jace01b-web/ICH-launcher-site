/* ===================== THEMES =====================
   a/b/c = accent colours, g1/g2 = background, x = extra background overlay, m = greeting,
   dc = corner decorations, hang = hanging decorations [emoji,x%,length,size], lights = string-light colours,
   sakura, rain, ocean, valentine and newyear have a full background scene instead, in src/themes/,
   fx = particles: k fall|rise|float|drift|fire, e emojis (or col for fireworks colours), n count, sp speed, sz size range */
const TH={
rain:{n:'Rain',e:'🌧️',a:'#8fb8e8',b:'#ff9a6b',c:'#d9534f',g1:'#07080d',g2:'#12131c',d:'Everyday'},
ocean:{n:'Ocean',e:'🌊',a:'#ff6f91',b:'#ffc46b',c:'#3f86a6',g1:'#0c0a18',g2:'#2a1024',d:'Everyday'},
sakura:{n:'Sakura',e:'🌸',a:'#ff9ec4',b:'#ffd3e2',c:'#b388ff',g1:'#120a1e',g2:'#241232',d:'Everyday'},
newyear:{n:'New Year',e:'🎆',a:'#ffd166',b:'#ff9fb2',c:'#8b5cf6',g1:'#060820',g2:'#141342',m:'Happy New Year! 🥳'},
valentine:{n:"Valentine's",e:'💖',a:'#ff5c93',b:'#ffa9c6',c:'#c9184a',g1:'#1a0714',g2:'#2e0d27',m:"Happy Valentine's Day! 💘"},
stpat:{n:"St. Patrick's",e:'🍀',a:'#2ecc71',b:'#f1c40f',c:'#16a34a',g1:'#05140a',g2:'#0c2615',x:'radial-gradient(600px 300px at 90% 0,rgba(241,196,15,.18),transparent 70%)',m:"Happy St. Patrick's Day! 🍀",dc:[['🌈','left:2%;top:14%;font-size:80px']],fx:{k:'fall',e:['🍀','☘️','🌈','🪙'],n:26,sz:[16,28]}},
easter:{n:'Easter',e:'🐣',a:'#b388ff',b:'#ffd54f',c:'#4dd0e1',g1:'#120b24',g2:'#1e1638',x:'radial-gradient(700px 420px at 15% 0%,rgba(179,136,255,.26),transparent 68%),radial-gradient(700px 420px at 90% 100%,rgba(77,208,225,.18),transparent 68%)',m:'Happy Easter! 🐰',dc:[['🐰','right:4%;bottom:7%;font-size:70px'],['🥚','left:3%;top:17%;font-size:56px']],fx:{k:'fall',e:['🐣','🥚','🐰','🌷'],n:22,sp:.8,sz:[16,28]}},
earth:{n:'Earth Day',e:'🌍',a:'#34d399',b:'#38bdf8',c:'#16a34a',g1:'#04130e',g2:'#08241c',x:'radial-gradient(700px 300px at 50% 110%,rgba(52,211,153,.2),transparent 70%)',m:'Happy Earth Day! 🌱',dc:[['🌍','right:4%;top:16%;font-size:76px']],fx:{k:'fall',e:['🍃','🌿','🌱','🍀'],n:24,sp:.8,sz:[16,26]}},
mothers:{n:"Mother's Day",e:'💐',a:'#ff8fab',b:'#ffc8dd',c:'#c77dff',g1:'#170a12',g2:'#2a1220',x:'radial-gradient(600px 400px at 50% 110%,rgba(255,143,171,.25),transparent 70%)',m:"Happy Mother's Day! 💐",dc:[['💐','right:4%;bottom:7%;font-size:70px']],fx:{k:'fall',e:['🌷','🌸','💐','💗'],n:26,sp:.8,sz:[16,28]}},
fathers:{n:"Father's Day",e:'👔',a:'#3b82f6',b:'#60a5fa',c:'#1d4ed8',g1:'#050c1a',g2:'#0c1a33',x:'radial-gradient(800px 420px at 90% 0%,rgba(59,130,246,.26),transparent 68%),radial-gradient(600px 360px at 0% 100%,rgba(96,165,250,.12),transparent 70%)',m:"Happy Father's Day! 🏆",dc:[['🏆','right:4%;top:16%;font-size:66px']],fx:{k:'float',e:['⭐','🏆','👔','🎣'],n:20,sz:[16,26]}},
juneteenth:{n:'Juneteenth',e:'⭐',a:'#ef4444',b:'#f59e0b',c:'#16a34a',g1:'#0d0808',g2:'#1c0f0d',x:'radial-gradient(700px 320px at 50% 0,rgba(245,158,11,.16),transparent 70%)',m:'Happy Juneteenth! ❤️🖤💚',dc:[['⭐','right:5%;top:15%;font-size:70px']],fx:{k:'float',e:['⭐','🎉','❤️','🖤','💚'],n:24,sz:[14,24]}},
pride:{n:'Pride',e:'🏳️‍🌈',a:'#ff5ea8',b:'#5ad1ff',c:'#ffd23f',g1:'#0d0a1c',g2:'#1a1033',special:'pride',m:'Happy Pride! 🌈',dc:[['🌈','right:3%;top:14%;font-size:84px']],fx:{k:'rise',e:['🌈','💖','✨','🦄'],n:24,sp:.8,sz:[16,28]}},
july4:{n:'4th of July',e:'🇺🇸',a:'#ff4757',b:'#3a86ff',c:'#ffffff',g1:'#070b1f',g2:'#14122e',x:'radial-gradient(600px 400px at 0 0,rgba(255,71,87,.22),transparent 70%),radial-gradient(600px 400px at 100% 0,rgba(58,134,255,.24),transparent 70%)',m:'Happy 4th of July! 🇺🇸',dc:[['🇺🇸','right:4%;top:15%;font-size:64px']],fx:{k:'fire',col:['#ff4757','#ffffff','#3a86ff','#ffd166'],e:['⭐'],n:12}},
labor:{n:'Labor Day',e:'🛠️',a:'#f59e0b',b:'#3b82f6',c:'#d97706',g1:'#0e0b05',g2:'#1d1a10',x:'radial-gradient(800px 400px at 10% 0%,rgba(245,158,11,.2),transparent 68%),radial-gradient(700px 400px at 100% 100%,rgba(59,130,246,.16),transparent 70%)',m:'Happy Labor Day! 🌭',dc:[['🌭','right:4%;bottom:7%;font-size:64px']],fx:{k:'fall',e:['🍔','🌭','⭐','🛠️'],n:20,sp:.8,sz:[16,26]}},
halloween:{n:'Halloween',e:'🎃',a:'#ff7a1a',b:'#a855ff',c:'#ff4d00',g1:'#0d0714',g2:'#22101a',x:'radial-gradient(1100px 680px at 12% -8%,rgba(150,70,255,.34),transparent 58%),radial-gradient(950px 640px at 96% 6%,rgba(255,110,30,.22),transparent 58%),radial-gradient(1000px 720px at 50% 118%,rgba(255,90,20,.2),transparent 62%)',m:'Happy Halloween! 👻',special:'halloween'},
veterans:{n:'Veterans Day',e:'🎖️',a:'#ef4444',b:'#3b82f6',c:'#e5e7eb',g1:'#070a14',g2:'#101626',x:'radial-gradient(700px 400px at 0% 0%,rgba(239,68,68,.18),transparent 68%),radial-gradient(700px 400px at 100% 0%,rgba(59,130,246,.2),transparent 68%)',m:'Thank you, veterans 🇺🇸',dc:[['🎖️','right:4%;top:15%;font-size:64px']],fx:{k:'float',e:['⭐','🇺🇸','🎖️'],n:18,sz:[16,24]}},
thanks:{n:'Thanksgiving',e:'🦃',a:'#e67e22',b:'#c0392b',c:'#f1c40f',g1:'#140c05',g2:'#26150a',x:'radial-gradient(800px 420px at 50% 112%,rgba(230,126,34,.34),transparent 70%),radial-gradient(600px 360px at 0% 0%,rgba(192,57,43,.2),transparent 68%)',m:'Happy Thanksgiving! 🦃',dc:[['🍁','left:3%;top:16%;font-size:70px'],['🥧','right:4%;bottom:7%;font-size:64px']],fx:{k:'fall',e:['🍂','🍁','🦃','🌰'],n:28,sp:.8,sz:[16,28]}},
xmas:{n:'Christmas',e:'🎄',a:'#ff4d5a',b:'#3ddc84',c:'#ffd166',g1:'#05110c',g2:'#1a0d10',x:'radial-gradient(900px 560px at 0% -6%,rgba(255,60,80,.22),transparent 62%),radial-gradient(900px 600px at 100% 0%,rgba(40,200,120,.18),transparent 62%),radial-gradient(1000px 340px at 50% 108%,rgba(255,255,255,.2),transparent 70%),radial-gradient(600px 400px at 50% 40%,rgba(255,209,102,.06),transparent 70%)',m:'Merry Christmas! 🎅',special:'xmas'}
};
const HOLIDAYS=Object.keys(HOL);
const THEME_DEF='ocean';                       /* what a new visitor gets */
const EVERYDAY=['ocean','sakura','rain'];
/* order holidays by when they next happen, so the picker reads like a calendar */
function holidayOrder(){return HOLIDAYS.slice().sort((a,b)=>{const x=nearest(a),y=nearest(b);return(x?+x.s:9e15)-(y?+y.s:9e15)})}
const themeLabel=k=>EVERYDAY.includes(k)?'Everyday':rangeLabel(k);

