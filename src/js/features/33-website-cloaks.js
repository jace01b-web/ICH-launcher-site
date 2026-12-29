/* ===================== WEBSITE CLOAKS =====================
   3.3: with Cloak on (the default) the launcher tab itself wears the cloak
   too, from the very first frame (preboot.js reads the ckNow snapshot this
   file keeps up to date). "Cloak this launcher tab" in Settings turns that
   part off and leaves only launched apps cloaked. You can also add your own
   website (your school's site, say) as the cloak: a title plus an address,
   and its favicon is fetched the same careful way as the presets'.

   What a cloak is, precisely: the title and the icon your browser shows for a
   tab. With Cloak on, every tab the launcher opens for an app — the loading
   screen, the about:blank wrapper and a page written straight into a tab —
   carries the website you pick here, and so does this tab while an app is
   running inside it. K (in Cloak mode) opens that website itself, full-screen,
   inside the launcher.

   What it is not: it does not hide your history, your network traffic, the
   address bar, or anything any monitoring software records. It changes a
   title and an icon. Nothing here imitates a sign-in page or collects
   anything; K shows the real website, loaded from its real address.

   ICONS. Each preset has a drawn fallback (its initial on its own colour),
   which is what is shown first and what stays if nothing loads. The real
   favicon is tried in the background — the site's own where one is known,
   then Google's favicon service — and only used once it has actually loaded,
   so a blocked or failed request can never leave a broken image or a blank
   tab icon. What worked is remembered in this browser.

   EMBEDDING. Many sites tell browsers not to let them appear inside another
   page, and a page cannot detect that (see the note above vBlocked). So each
   preset carries what is known: f:1 embeds, f:-1 refuses (Google and
   Microsoft apps, the big school portals), f:0 unknown. A refuser goes
   straight to an honest panel with "Open in a new tab"; an unknown one is
   tried, and offers the same way out a few seconds in.                   */
const S2=d=>'https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(d);
const GS='https://ssl.gstatic.com/';
const WPI='https://en.wikipedia.org/static/favicon/wikipedia.ico';
const CLOAKS=[
  /* Wikipedia articles: Wikipedia allows its articles to be shown inside
     other pages, so these always show properly. The default is Algebra. */
  {id:'wp-algebra',n:'Algebra',t:'Algebra - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Algebra',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-photosynthesis',n:'Photosynthesis',t:'Photosynthesis - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Photosynthesis',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-pythagoras',n:'Pythagorean theorem',t:'Pythagorean theorem - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Pythagorean_theorem',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-periodic',n:'Periodic table',t:'Periodic table - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Periodic_table',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-cell',n:'Cell (biology)',t:'Cell (biology) - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Cell_(biology)',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-solar',n:'Solar System',t:'Solar System - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Solar_System',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-watercycle',n:'Water cycle',t:'Water cycle - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Water_cycle',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-revolution',n:'American Revolution',t:'American Revolution - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/American_Revolution',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-ww2',n:'World War II',t:'World War II - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/World_War_II',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'wp-shakespeare',n:'William Shakespeare',t:'William Shakespeare - Wikipedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/William_Shakespeare',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Wikipedia articles',f:1,ik:'wikipedia',ic:[WPI]},
  /* school platforms */
  {id:'classroom',n:'Google Classroom',t:'Google Classroom',d:'classroom.google.com',u:'https://classroom.google.com/',c:'#1e8e3e',m:'C',g:'School',f:-1,ic:[GS+'classroom/favicon.png']},
  {id:'canvas',n:'Canvas',t:'Dashboard',d:'instructure.com',u:'https://canvas.instructure.com/',c:'#e13f2b',m:'C',g:'School',f:-1},
  {id:'schoology',n:'Schoology',t:'Home | Schoology',d:'schoology.com',u:'https://app.schoology.com/',c:'#1e70b8',m:'S',g:'School',f:-1},
  {id:'clever',n:'Clever',t:'Clever | Portal',d:'clever.com',u:'https://clever.com/',c:'#4274f6',m:'C',g:'School',f:-1},
  {id:'classlink',n:'ClassLink',t:'ClassLink LaunchPad',d:'classlink.com',u:'https://launchpad.classlink.com/',c:'#1d9bd6',m:'CL',g:'School',f:-1},
  {id:'powerschool',n:'PowerSchool',t:'PowerSchool',d:'powerschool.com',u:'https://www.powerschool.com/',c:'#00427c',m:'P',g:'School',f:-1},
  {id:'infinitecampus',n:'Infinite Campus',t:'Infinite Campus',d:'infinitecampus.com',u:'https://www.infinitecampus.com/',c:'#0d5b9e',m:'IC',g:'School',f:-1},
  {id:'seesaw',n:'Seesaw',t:'Seesaw',d:'seesaw.me',u:'https://app.seesaw.me/',c:'#7f3fbf',m:'S',g:'School',f:0},
  {id:'edpuzzle',n:'Edpuzzle',t:'Edpuzzle',d:'edpuzzle.com',u:'https://edpuzzle.com/',c:'#1c74d9',m:'E',g:'School',f:0},
  {id:'nearpod',n:'Nearpod',t:'Nearpod',d:'nearpod.com',u:'https://nearpod.com/',c:'#2c7ef4',m:'N',g:'School',f:0},
  {id:'peardeck',n:'Pear Deck',t:'Pear Deck',d:'peardeck.com',u:'https://www.peardeck.com/',c:'#22a565',m:'PD',g:'School',f:0},
  {id:'kahoot',n:'Kahoot!',t:'Kahoot!',d:'kahoot.it',u:'https://kahoot.it/',c:'#46178f',m:'K!',g:'School',f:0},
  {id:'quizizz',n:'Quizizz',t:'Quizizz',d:'quizizz.com',u:'https://quizizz.com/',c:'#8854c0',m:'Q',g:'School',f:0},
  {id:'formative',n:'Formative',t:'Formative',d:'goformative.com',u:'https://app.formative.com/',c:'#ef5a2a',m:'F',g:'School',f:0},
  {id:'padlet',n:'Padlet',t:'Padlet',d:'padlet.com',u:'https://padlet.com/',c:'#ea4335',m:'P',g:'School',f:0},
  {id:'turnitin',n:'Turnitin',t:'Turnitin',d:'turnitin.com',u:'https://www.turnitin.com/',c:'#d22630',m:'T',g:'School',f:-1},
  {id:'blackboard',n:'Blackboard',t:'Blackboard Learn',d:'blackboard.com',u:'https://www.blackboard.com/',c:'#262626',m:'Bb',g:'School',f:0},
  {id:'moodle',n:'Moodle',t:'Dashboard | Moodle',d:'moodle.org',u:'https://moodle.org/',c:'#f98012',m:'M',g:'School',f:0},
  {id:'brightspace',n:'Brightspace',t:'Homepage - Brightspace',d:'d2l.com',u:'https://www.d2l.com/',c:'#003b4c',m:'D2L',g:'School',f:0},
  {id:'aeries',n:'Aeries',t:'Aeries: Portals',d:'aeries.net',u:'https://www.aeries.com/',c:'#1a5e9a',m:'A',g:'School',f:0},
  {id:'skyward',n:'Skyward',t:'Skyward Family Access',d:'skyward.com',u:'https://www.skyward.com/',c:'#00539b',m:'S',g:'School',f:0},
  {id:'studentvue',n:'StudentVUE',t:'StudentVUE',d:'edupoint.com',u:'https://www.edupoint.com/',c:'#2f6db5',m:'SV',g:'School',f:0},
  {id:'naviance',n:'Naviance',t:'Naviance Student',d:'naviance.com',u:'https://student.naviance.com/',c:'#00857c',m:'N',g:'School',f:0},
  {id:'apclassroom',n:'AP Classroom',t:'AP Classroom',d:'collegeboard.org',u:'https://apclassroom.collegeboard.org/',c:'#0077c8',m:'AP',g:'School',f:0},
  {id:'kami',n:'Kami',t:'Kami',d:'kamiapp.com',u:'https://web.kamihq.com/',c:'#3d7af5',m:'K',g:'School',f:0},
  /* online courses and curriculum */
  {id:'edgenuity',n:'Edgenuity',t:'Edgenuity',d:'edgenuity.com',u:'https://student.edgenuity.com/',c:'#1b75bb',m:'E',g:'Online courses',f:0},
  {id:'imaginelearning',n:'Imagine Learning',t:'Imagine Learning',d:'imaginelearning.com',u:'https://www.imaginelearning.com/',c:'#6a2c91',m:'IL',g:'Online courses',f:0},
  {id:'apex',n:'Apex Learning',t:'Apex Learning',d:'apexvs.com',u:'https://course.apexlearning.com/',c:'#00539f',m:'A',g:'Online courses',f:0},
  {id:'edmentum',n:'Edmentum',t:'Edmentum',d:'edmentum.com',u:'https://www.edmentum.com/',c:'#00a3e0',m:'E',g:'Online courses',f:0},
  {id:'savvas',n:'Savvas Realize',t:'Savvas Realize',d:'savvasrealize.com',u:'https://www.savvasrealize.com/',c:'#00818a',m:'S',g:'Online courses',f:0},
  {id:'mcgrawhill',n:'McGraw Hill',t:'McGraw Hill',d:'mheducation.com',u:'https://my.mheducation.com/',c:'#d6002a',m:'MH',g:'Online courses',f:0},
  {id:'hmh',n:'HMH Ed',t:'HMH Ed',d:'hmhco.com',u:'https://www.hmhco.com/',c:'#f05a28',m:'HMH',g:'Online courses',f:0},
  {id:'pearson',n:'Pearson',t:'Pearson',d:'pearson.com',u:'https://www.pearson.com/',c:'#003057',m:'P',g:'Online courses',f:0},
  {id:'bigideas',n:'Big Ideas Math',t:'Big Ideas Math',d:'bigideasmath.com',u:'https://www.bigideasmath.com/',c:'#e4002b',m:'BI',g:'Online courses',f:0},
  {id:'amplify',n:'Amplify',t:'Amplify',d:'amplify.com',u:'https://learning.amplify.com/',c:'#f26b21',m:'A',g:'Online courses',f:0},
  {id:'studycom',n:'Study.com',t:'Study.com',d:'study.com',u:'https://study.com/',c:'#1e88c8',m:'S',g:'Online courses',f:0},
  /* math and practice */
  {id:'deltamath',n:'DeltaMath',t:'DeltaMath',d:'deltamath.com',u:'https://www.deltamath.com/',c:'#2563eb',m:'Δ',g:'Math & practice',f:0},
  {id:'desmos',n:'Desmos',t:'Desmos | Graphing Calculator',d:'desmos.com',u:'https://www.desmos.com/calculator',c:'#2f7d32',m:'D',g:'Math & practice',f:1},
  {id:'ixl',n:'IXL',t:'IXL | Learning',d:'ixl.com',u:'https://www.ixl.com/',c:'#1a9b48',m:'IXL',g:'Math & practice',f:0},
  {id:'khan',n:'Khan Academy',t:'Khan Academy',d:'khanacademy.org',u:'https://www.khanacademy.org/',c:'#14bf96',m:'K',g:'Math & practice',f:0},
  {id:'quizlet',n:'Quizlet',t:'Quizlet',d:'quizlet.com',u:'https://quizlet.com/',c:'#4255ff',m:'Q',g:'Math & practice',f:0},
  {id:'zearn',n:'Zearn',t:'Zearn',d:'zearn.org',u:'https://www.zearn.org/',c:'#e85d2a',m:'Z',g:'Math & practice',f:0},
  {id:'iready',n:'i-Ready',t:'i-Ready',d:'i-ready.com',u:'https://login.i-ready.com/',c:'#e4572e',m:'i',g:'Math & practice',f:0},
  {id:'mathway',n:'Mathway',t:'Mathway | Algebra Problem Solver',d:'mathway.com',u:'https://www.mathway.com/',c:'#ee3d48',m:'M',g:'Math & practice',f:0},
  {id:'wolfram',n:'Wolfram|Alpha',t:'Wolfram|Alpha',d:'wolframalpha.com',u:'https://www.wolframalpha.com/',c:'#dd1100',m:'W',g:'Math & practice',f:0},
  {id:'geogebra',n:'GeoGebra',t:'GeoGebra',d:'geogebra.org',u:'https://www.geogebra.org/calculator',c:'#666699',m:'G',g:'Math & practice',f:0},
  {id:'blooket',n:'Blooket',t:'Blooket',d:'blooket.com',u:'https://www.blooket.com/',c:'#0bc2cf',m:'B',g:'Math & practice',f:0},
  {id:'gimkit',n:'Gimkit',t:'Gimkit',d:'gimkit.com',u:'https://www.gimkit.com/',c:'#3d1a6e',m:'G',g:'Math & practice',f:0},
  {id:'prodigy',n:'Prodigy',t:'Prodigy Education',d:'prodigygame.com',u:'https://www.prodigygame.com/',c:'#4a2b8f',m:'P',g:'Math & practice',f:0},
  {id:'gizmos',n:'Gizmos',t:'Gizmos | ExploreLearning',d:'explorelearning.com',u:'https://gizmos.explorelearning.com/',c:'#f7941d',m:'G',g:'Math & practice',f:0},
  {id:'phet',n:'PhET Simulations',t:'PhET Interactive Simulations',d:'phet.colorado.edu',u:'https://phet.colorado.edu/',c:'#2b5797',m:'P',g:'Math & practice',f:0},
  {id:'ck12',n:'CK-12',t:'CK-12 Foundation',d:'ck12.org',u:'https://www.ck12.org/',c:'#56b146',m:'CK',g:'Math & practice',f:0},
  {id:'albert',n:'Albert',t:'Albert',d:'albert.io',u:'https://www.albert.io/',c:'#3651d4',m:'A',g:'Math & practice',f:0},
  {id:'mobymax',n:'MobyMax',t:'MobyMax',d:'mobymax.com',u:'https://www.mobymax.com/',c:'#29abe2',m:'M',g:'Math & practice',f:0},
  {id:'freckle',n:'Freckle',t:'Freckle',d:'freckle.com',u:'https://student.freckle.com/',c:'#7e57c2',m:'F',g:'Math & practice',f:0},
  {id:'mapgrowth',n:'MAP Growth',t:'MAP Growth',d:'mapnwea.org',u:'https://student.mapnwea.org/',c:'#00a3ad',m:'MAP',g:'Math & practice',f:0},
  {id:'lexia',n:'Lexia',t:'Lexia Core5 Reading',d:'lexialearning.com',u:'https://www.lexiacore5.com/',c:'#00a651',m:'L',g:'Math & practice',f:0},
  /* reading and reference */
  {id:'wikipedia',n:'Wikipedia',t:'Wikipedia, the free encyclopedia',d:'wikipedia.org',u:'https://en.wikipedia.org/wiki/Main_Page',c:'#ffffff',fg:'#202122',serif:1,m:'W',g:'Reading & reference',f:1,ik:'wikipedia',ic:[WPI]},
  {id:'britannica',n:'Britannica',t:'Encyclopedia Britannica',d:'britannica.com',u:'https://www.britannica.com/',c:'#0c5ba5',m:'B',g:'Reading & reference',f:0},
  {id:'merriam',n:'Merriam-Webster',t:'Dictionary by Merriam-Webster',d:'merriam-webster.com',u:'https://www.merriam-webster.com/',c:'#305f7a',m:'MW',g:'Reading & reference',f:0},
  {id:'newsela',n:'Newsela',t:'Newsela',d:'newsela.com',u:'https://newsela.com/',c:'#2563eb',m:'N',g:'Reading & reference',f:0},
  {id:'commonlit',n:'CommonLit',t:'CommonLit',d:'commonlit.org',u:'https://www.commonlit.org/',c:'#2b6cb0',m:'CL',g:'Reading & reference',f:0},
  {id:'readworks',n:'ReadWorks',t:'ReadWorks',d:'readworks.org',u:'https://www.readworks.org/',c:'#f26522',m:'R',g:'Reading & reference',f:0},
  {id:'brainpop',n:'BrainPOP',t:'BrainPOP',d:'brainpop.com',u:'https://www.brainpop.com/',c:'#f7941d',m:'BP',g:'Reading & reference',f:0},
  {id:'duolingo',n:'Duolingo',t:'Duolingo',d:'duolingo.com',u:'https://www.duolingo.com/',c:'#58cc02',m:'D',g:'Reading & reference',f:0},
  {id:'noredink',n:'NoRedInk',t:'NoRedInk',d:'noredink.com',u:'https://www.noredink.com/',c:'#146aff',m:'N',g:'Reading & reference',f:0},
  {id:'membean',n:'Membean',t:'Membean',d:'membean.com',u:'https://membean.com/',c:'#2e7d32',m:'M',g:'Reading & reference',f:0},
  {id:'achieve3000',n:'Achieve3000',t:'Achieve3000',d:'achieve3000.com',u:'https://portal.achieve3000.com/',c:'#e35205',m:'A',g:'Reading & reference',f:0},
  {id:'quill',n:'Quill',t:'Quill.org',d:'quill.org',u:'https://www.quill.org/',c:'#027360',m:'Q',g:'Reading & reference',f:0},
  {id:'readingplus',n:'Reading Plus',t:'Reading Plus',d:'readingplus.com',u:'https://www.readingplus.com/',c:'#0072bc',m:'R+',g:'Reading & reference',f:0},
  {id:'epic',n:'Epic',t:'Epic',d:'getepic.com',u:'https://www.getepic.com/',c:'#4a90e2',m:'E',g:'Reading & reference',f:0},
  {id:'sora',n:'Sora',t:'Sora',d:'soraapp.com',u:'https://soraapp.com/',c:'#5b3cc4',m:'S',g:'Reading & reference',f:0},
  {id:'flocabulary',n:'Flocabulary',t:'Flocabulary',d:'flocabulary.com',u:'https://www.flocabulary.com/',c:'#ef4136',m:'F',g:'Reading & reference',f:0},
  {id:'gale',n:'Gale',t:'Gale',d:'gale.com',u:'https://www.gale.com/',c:'#00539f',m:'G',g:'Reading & reference',f:0},
  {id:'jstor',n:'JSTOR',t:'JSTOR',d:'jstor.org',u:'https://www.jstor.org/',c:'#990000',m:'J',g:'Reading & reference',f:0},
  {id:'grammarly',n:'Grammarly',t:'Grammarly',d:'grammarly.com',u:'https://app.grammarly.com/',c:'#15c39a',m:'G',g:'Reading & reference',f:0},
  {id:'easybib',n:'EasyBib',t:'EasyBib',d:'easybib.com',u:'https://www.easybib.com/',c:'#1a8cd8',m:'EB',g:'Reading & reference',f:0},
  {id:'brainly',n:'Brainly',t:'Brainly',d:'brainly.com',u:'https://brainly.com/',c:'#4fb3f6',m:'B',g:'Reading & reference',f:0},
  /* coding and typing */
  {id:'codeorg',n:'Code.org',t:'Code.org',d:'code.org',u:'https://code.org/',c:'#00adbc',m:'</>',g:'Coding & typing',f:0},
  {id:'scratch',n:'Scratch',t:'Scratch - Imagine, Program, Share',d:'scratch.mit.edu',u:'https://scratch.mit.edu/',c:'#f9a51b',m:'S',g:'Coding & typing',f:0},
  {id:'typing',n:'Typing.com',t:'Typing.com',d:'typing.com',u:'https://www.typing.com/',c:'#13a89e',m:'T',g:'Coding & typing',f:0},
  {id:'typingclub',n:'TypingClub',t:'TypingClub',d:'typingclub.com',u:'https://www.typingclub.com/',c:'#29a8e0',m:'TC',g:'Coding & typing',f:0},
  /* Google */
  {id:'docs',n:'Google Docs',t:'Google Docs',d:'docs.google.com',u:'https://docs.google.com/document/',c:'#4285f4',m:'D',g:'Google',f:-1,ic:[GS+'docs/documents/images/kix-favicon7.ico']},
  {id:'drive',n:'Google Drive',t:'My Drive - Google Drive',d:'drive.google.com',u:'https://drive.google.com/',c:'#1fa463',m:'D',g:'Google',f:-1,ic:[GS+'images/branding/product/1x/drive_2020q4_32dp.png']},
  {id:'slides',n:'Google Slides',t:'Google Slides',d:'docs.google.com',u:'https://docs.google.com/presentation/',c:'#f4b400',m:'S',g:'Google',f:-1,ic:[GS+'docs/presentations/images/favicon5.ico']},
  {id:'sheets',n:'Google Sheets',t:'Google Sheets',d:'docs.google.com',u:'https://docs.google.com/spreadsheets/',c:'#0f9d58',m:'S',g:'Google',f:-1,ic:[GS+'docs/spreadsheets/favicon3.ico']},
  {id:'forms',n:'Google Forms',t:'Google Forms',d:'docs.google.com',u:'https://docs.google.com/forms/',c:'#7248b9',m:'F',g:'Google',f:-1,ic:[GS+'docs/forms/device_home/android_192.png']},
  {id:'gmail',n:'Gmail',t:'Inbox - Gmail',d:'mail.google.com',u:'https://mail.google.com/',c:'#ea4335',m:'M',g:'Google',f:-1,ic:[GS+'ui/v1/icons/mail/rfr/gmail.ico']},
  {id:'calendar',n:'Google Calendar',t:'Google Calendar',d:'calendar.google.com',u:'https://calendar.google.com/',c:'#4285f4',m:'31',g:'Google',f:-1},
  {id:'google',n:'Google',t:'Google',d:'google.com',u:'https://www.google.com/',c:'#4285f4',m:'G',g:'Google',f:-1},
  {id:'sites',n:'Google Sites',t:'Google Sites',d:'sites.google.com',u:'https://sites.google.com/',c:'#4c3fbd',m:'S',g:'Google',f:-1},
  {id:'meet',n:'Google Meet',t:'Google Meet',d:'meet.google.com',u:'https://meet.google.com/',c:'#00897b',m:'M',g:'Google',f:-1},
  {id:'scholar',n:'Google Scholar',t:'Google Scholar',d:'scholar.google.com',u:'https://scholar.google.com/',c:'#4285f4',m:'S',g:'Google',f:-1},
  {id:'translate',n:'Google Translate',t:'Google Translate',d:'translate.google.com',u:'https://translate.google.com/',c:'#4285f4',m:'T',g:'Google',f:-1},
  /* Microsoft */
  {id:'m365',n:'Microsoft 365',t:'Home | Microsoft 365',d:'office.com',u:'https://www.office.com/',c:'#d83b01',m:'M',g:'Microsoft',f:-1},
  {id:'outlook',n:'Outlook',t:'Mail - Outlook',d:'outlook.office.com',u:'https://outlook.office.com/mail/',c:'#0078d4',m:'O',g:'Microsoft',f:-1},
  {id:'word',n:'Word',t:'Microsoft Word',d:'word.office.com',u:'https://www.office.com/launch/word',c:'#185abd',m:'W',g:'Microsoft',f:-1},
  {id:'powerpoint',n:'PowerPoint',t:'Microsoft PowerPoint',d:'powerpoint.office.com',u:'https://www.office.com/launch/powerpoint',c:'#c43e1c',m:'P',g:'Microsoft',f:-1},
  {id:'teams',n:'Microsoft Teams',t:'Microsoft Teams',d:'teams.microsoft.com',u:'https://teams.microsoft.com/',c:'#4b53bc',m:'T',g:'Microsoft',f:-1},
  {id:'onedrive',n:'OneDrive',t:'My files - OneDrive',d:'onedrive.live.com',u:'https://onedrive.live.com/',c:'#0364b8',m:'O',g:'Microsoft',f:-1},
  {id:'excel',n:'Excel',t:'Microsoft Excel',d:'excel.office.com',u:'https://www.office.com/launch/excel',c:'#107c41',m:'X',g:'Microsoft',f:-1},
  {id:'onenote',n:'OneNote',t:'Microsoft OneNote',d:'onenote.com',u:'https://www.onenote.com/',c:'#7719aa',m:'N',g:'Microsoft',f:-1},
  {id:'msforms',n:'Microsoft Forms',t:'Microsoft Forms',d:'forms.office.com',u:'https://forms.office.com/',c:'#008272',m:'F',g:'Microsoft',f:-1},
  {id:'canva',n:'Canva',t:'Home - Canva',d:'canva.com',u:'https://www.canva.com/',c:'#00c4cc',m:'C',g:'Microsoft',f:-1}
];
/* Canva sits with the big productivity suites for grouping; it is not Microsoft's */
CLOAKS[CLOAKS.length-1].g='Productivity';
const CLOAK_BY={};CLOAKS.forEach(c=>{CLOAK_BY[c.id]=c});
const CLOAK_GROUPS=['Your own','Wikipedia articles','School','Online courses','Math & practice','Reading & reference','Coding & typing','Google','Microsoft','Productivity'];
const cloakOn=()=>store.get('cloakMode','cloak')!=='normal';
/* On by default: with Cloak on, the launcher tab itself wears the cloak too */
const cloakSelfOn=()=>cloakOn()&&store.get('cloakSelf',true)!==false;

/* ---- your own website ----
   A title and an address you type (your school's site, for example). It is
   stored as typed and rebuilt into a cloak entry on demand. Its icon cache key
   includes the host, so changing the address fetches that site's favicon
   rather than reusing the previous one. */
function ckHost(raw){
  let s=String(raw||'').trim();if(!s)return '';
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(s))s='https://'+s;
  try{const u=new URL(s);if(!/^https?:$/.test(u.protocol))return '';const h=u.hostname.toLowerCase();return(h.includes('.')&&!/\s/.test(h))?h:''}catch(_){return ''}
}
function ckUrl(raw){
  let s=String(raw||'').trim();if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(s))s='https://'+s;
  try{return new URL(s).href}catch(_){return ''}
}
let ckCustomMemo={k:'',v:null};
function ckCustom(){
  const v=store.get('ckCustom',null);
  if(!v||typeof v!=='object')return null;
  const d=ckHost(v.u);if(!d)return null;
  const t=String(v.t||'').trim().slice(0,80)||d;
  const k=t+'|'+v.u;
  if(ckCustomMemo.k===k)return ckCustomMemo.v;
  const first=Array.from(t.replace(/^[^A-Za-z0-9]+/,''))[0]||'•';
  const c={id:'custom',ik:'custom:'+d,n:t,t:t,d:d,u:ckUrl(v.u),c:'#4b5563',m:first.toUpperCase(),g:'Your own',f:0,ic:['https://'+d+'/favicon.ico']};
  ckCustomMemo={k:k,v:c};
  return c;
}
/* every lookup by id goes through here, so "custom" works like a preset */
function ckById(id){return id==='custom'?ckCustom():(CLOAK_BY[id]||null)}
/* The default cloak is a Wikipedia article, which always shows inside the
   launcher: Algebra since 3.3.4 (Photosynthesis in 3.3.3, DeltaMath before).
   Only changes anyone who never picked a site themselves. */
const CK_DEFAULT='wp-algebra';
function cloakSite(){const id=store.get('cloakSite',CK_DEFAULT);return ckById(id)||CLOAK_BY[CK_DEFAULT]}
/* icon caches are keyed by this, not the id (see ckCustom) */
const ckKey=c=>c.ik||c.id;
/* the drawn fallback: the site's initial on its own colour */
const ckMonoCache={};
function cloakMono(c){
  if(ckMonoCache[ckKey(c)+c.m])return ckMonoCache[ckKey(c)+c.m];
  const m=String(c.m||c.n.slice(0,1)),len=Array.from(m).length;
  const fs=len>=3?22:len===2?28:38;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+c.c+'"/>'
   +(c.fg?'<rect x="1" y="1" width="62" height="62" rx="13" fill="none" stroke="#c8ccd1" stroke-width="2"/>':'')
   +'<text x="32" y="'+(c.serif?35:33)+'" text-anchor="middle" dominant-baseline="central" font-family="'+(c.serif?'Georgia,Times New Roman,serif':'Arial,Helvetica,sans-serif')+'" font-size="'+(c.serif?fs+4:fs)+'" font-weight="'+(c.serif?400:700)+'" fill="'+(c.fg||'#fff')+'">'+esc(m)+'</text></svg>';
  return ckMonoCache[ckKey(c)+c.m]='data:image/svg+xml,'+encodeURIComponent(svg);
}
/* what has actually loaded, remembered between visits ("" = nothing did) */
const ckIcons=(()=>{const v=store.get('ckIcons',{});return(v&&typeof v==='object')?v:{}})();
const ckPend={};
function cloakIconSrc(c){const u=ckIcons[ckKey(c)];return u?u:cloakMono(c)}
function cloakIconResolve(c){
  const key=ckKey(c);
  if(ckIcons[key]!==undefined)return Promise.resolve(cloakIconSrc(c));
  if(ckPend[key])return ckPend[key];
  /* Google's service first for your own site: a school site's /favicon.ico
     is often missing or blocked, and Google's almost always answers */
  const list=c.id==='custom'?[S2(c.d)].concat(c.ic||[]):(c.ic||[]).concat([S2(c.d)]);
  return ckPend[key]=new Promise(res=>{
    let i=0;
    const next=()=>{
      if(i>=list.length){ckIcons[key]='';store.set('ckIcons',ckIcons);res(cloakMono(c));return}
      const u=list[i++],im=new Image();let done=false;
      const to=setTimeout(()=>{if(!done){done=true;next()}},5000);
      im.onload=()=>{if(done)return;done=true;clearTimeout(to);
        if((im.naturalWidth||0)<8){next();return}
        ckIcons[key]=u;store.set('ckIcons',ckIcons);res(u)};
      im.onerror=()=>{if(done)return;done=true;clearTimeout(to);next()};
      im.referrerPolicy='no-referrer';im.src=u;
    };
    next();
  }).then(u=>{delete ckPend[key];if(ckKey(cloakSite())===key)identitySync();return u});
}
/* ---- tab icons as embedded images ----
   An about:blank tab (a launched app, the about:blank copy of the launcher)
   or a downloaded page has no web address of its own, and Chrome often won't
   fetch a web-hosted favicon for it at all: the tab just shows the grey
   globe. Content filters on school Chromebooks can block that fetch too. So
   the real favicon is copied once into a data: image (a 64px PNG), which the
   tab never has to fetch. That copy only works where the icon server allows
   it (CORS); where it doesn't, those tabs get the drawn icon, which always
   shows, instead of a globe. A normal launcher tab can still use the web URL. */
const ckData=(()=>{const v=store.get('ckData',{});return(v&&typeof v==='object')?v:{}})();
const ckDataPend={},ckDataFail={};
function ckBlobToPng(blob){
  return new Promise((res,rej)=>{
    const u=URL.createObjectURL(blob),im=new Image();
    const end=()=>{try{URL.revokeObjectURL(u)}catch(_){}};
    im.onload=()=>{
      try{
        if((im.naturalWidth||0)<8){end();rej(0);return}
        const cv=document.createElement('canvas');cv.width=cv.height=64;
        const x=cv.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,64,64);
        /* an icon that comes out (nearly) see-through would show as nothing
           in the tab, so it doesn't count as found */
        const px=x.getImageData(0,0,64,64).data;let seen=0;
        for(let i=3;i<px.length;i+=4)if(px[i]>40)seen++;
        if(seen<64*64*0.06){end();rej(0);return}
        const d=cv.toDataURL('image/png');end();
        d&&d.length>200?res(d):rej(0);
      }catch(e){end();rej(e)}
    };
    im.onerror=()=>{end();rej(0)};
    im.src=u;
  });
}
function ckFetchData(url){
  const c=window.AbortController?new AbortController():null,t=setTimeout(()=>{if(c)c.abort()},6000);
  return fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:c?c.signal:undefined})
    .then(r=>{if(!r.ok)throw 0;return r.blob()})
    .then(b=>{clearTimeout(t);if(!b||!b.size||b.size>300000)throw 0;return ckBlobToPng(b)})
    .catch(e=>{clearTimeout(t);throw e});
}
function cloakDataResolve(c){
  const key=ckKey(c);
  if(ckData[key])return Promise.resolve(ckData[key]);
  if(ckDataFail[key])return Promise.resolve('');
  if(ckDataPend[key])return ckDataPend[key];
  return ckDataPend[key]=cloakIconResolve(c).then(found=>{
    const list=[];
    if(found&&!/^data:/.test(found))list.push(found);
    [S2(c.d),'https://icons.duckduckgo.com/ip3/'+c.d+'.ico'].concat(c.ic||[]).forEach(u=>{if(!list.includes(u))list.push(u)});
    let i=0;
    const next=()=>i>=list.length?Promise.resolve(''):ckFetchData(list[i++]).catch(next);
    return next();
  }).then(d=>{
    delete ckDataPend[key];
    /* a failure is remembered for this visit only, so it's retried next time */
    if(!d){ckDataFail[key]=1;return ''}
    ckData[key]=d;
    /* keep the store small: only the few most recent sites */
    const ks=Object.keys(ckData);if(ks.length>12)ks.slice(0,ks.length-12).forEach(k=>{if(k!==key)delete ckData[k]});
    store.set('ckData',ckData);
    if(ckKey(cloakSite())===key)identitySync();
    return d||'';
  });
}
/* The drawn icon as a PNG for tabs. An SVG with text in it can come out
   blank as a tab icon (it depends on fonts the tab's icon renderer may not
   use), so tabs get it drawn on a canvas instead: plain pixels, always shows. */
const ckPngCache={};
function cloakMonoPng(c){
  const k=ckKey(c)+c.m;if(ckPngCache[k])return ckPngCache[k];
  try{
    const cv=document.createElement('canvas');cv.width=cv.height=64;
    const x=cv.getContext('2d');
    const rr=(o,w,r)=>{x.beginPath();x.moveTo(o+r,o);x.arcTo(o+w,o,o+w,o+w,r);x.arcTo(o+w,o+w,o,o+w,r);x.arcTo(o,o+w,o,o,r);x.arcTo(o,o,o+w,o,r);x.closePath()};
    rr(0,64,14);x.fillStyle=c.c;x.fill();
    if(c.fg){rr(1,62,13);x.strokeStyle='#c8ccd1';x.lineWidth=2;x.stroke()}
    const m=String(c.m||c.n.slice(0,1)),len=Array.from(m).length;
    const fs=(len>=3?22:len===2?28:38)+(c.serif?4:0);
    x.fillStyle=c.fg||'#fff';x.textAlign='center';x.textBaseline='middle';
    x.font=(c.serif?'400 ':'700 ')+fs+'px '+(c.serif?'Georgia,"Times New Roman",serif':'Arial,Helvetica,sans-serif');
    x.fillText(m,32,c.serif?35:34);
    return ckPngCache[k]=cv.toDataURL('image/png');
  }catch(_){return cloakMono(c)}
}
/* the icon for a tab with no address of its own: embedded copy, or the drawn one */
function cloakTabIcon(c){return ckData[ckKey(c)]||cloakMonoPng(c)}
/* the icon for this tab: in about:blank the same as above; on the real page
   the embedded copy if there is one, else the web favicon */
function cloakSelfIcon(c){
  const d=ckData[ckKey(c)];if(d)return d;
  let blank=false;try{blank=inBlank()}catch(_){}
  return blank?cloakMonoPng(c):cloakIconSrc(c);
}
/* What the launcher tab itself shows: the cloak when Cloak and "Cloak this
   launcher tab" are both on (the default), otherwise your tab name and icon.
   Used by this tab, the about:blank copy and the downloadable loader (the
   last two have no address of their own, so they get the embedded icon). */
function launcherTitle(){return cloakSelfOn()?cloakSite().t:tabTitle()}
function launcherIcon(){return cloakSelfOn()?cloakTabIcon(cloakSite()):tabIcon()}
/* preboot.js runs before any of this exists, so it reads a snapshot of the
   launcher's identity instead. Kept current here, written only on change. */
let ckSnap='';
function ckSnapshot(){
  try{
    const v=cloakSelfOn()?{t:cloakSite().t,i:cloakTabIcon(cloakSite())}:null;
    const s=JSON.stringify(v);
    if(s!==ckSnap){ckSnap=s;store.set('ckNow',v)}
    /* a different site was picked: have it ready before it is needed */
    if(READY_DONE&&CK.el&&!CK.on)setTimeout(ckPreload,200);
  }catch(_){}
}
/* ---- the document's own identity ----
   In Cloak mode this tab shows the cloak the whole time — while you browse
   the launcher, while an app runs inside it and while the cloak screen is up.
   With "Cloak this launcher tab" off it shows your tab name and icon while
   you browse, and the cloak only while an app runs or the cloak screen is
   up. In Normal mode it is always your tab name and icon (except the cloak
   screen itself, which always carries the site it shows). */
function setDocIdentity(title,icon){
  try{if(document.title!==title)document.title=title}catch(_){}
  try{
    const cur=document.querySelector('link[rel~="icon"][data-id]');
    if(cur&&cur.getAttribute('href')===icon)return;
    document.querySelectorAll('link[rel~="icon"]').forEach(x=>x.remove());
    const l=document.createElement('link');l.rel='icon';l.href=icon;l.setAttribute('data-id','1');
    document.head.appendChild(l);
  }catch(_){}
}
function identitySync(){
  ckSnapshot();
  try{
    const appUp=(V.classList.contains('show')&&!V.classList.contains('closing'))||ROOT.classList.contains('app-open');
    if(CK.on||(cloakOn()&&(appUp||cloakSelfOn()))){const s=CK.on&&CK.site?CK.site:cloakSite();setDocIdentity(s.t,cloakSelfIcon(s));
      /* make sure the real favicon (and its embedded copy) is on its way */
      cloakDataResolve(s);
      return}
    /* launched tabs need the embedded icon even when this tab isn't cloaked */
    if(cloakOn())cloakDataResolve(cloakSite());
  }catch(_){}
  setDocIdentity(tabTitle(),tabIcon());
}

/* ---- after a launch ----
   When an app opens in its own tab, this tab shows the cloak site while you are away (the same screen K opens), and
   the launcher is back as soon as you are. Nobody has to know a key for it. If the browser opened the app without
   leaving this tab, nothing is covered. "Show the cloak site after launching" in Settings turns it off. */
const ckAfterOn=()=>cloakOn()&&store.get('ckAfter',true)!==false;
function cloakAfterLaunch(){
  if(!ckAfterOn())return;
  let n=0;const look=()=>{
    if(CK.on)return;
    if(document.hidden||!document.hasFocus())cloakOpen('away');
    else if(++n<8)setTimeout(look,150);          /* the new tab can take a moment to come to the front */
  };
  setTimeout(look,120);
}

/* ---- the cloak screen (K, Quick hide, after a launch) ----
   3.3.3: nothing but the website, framed over the whole launcher. No bar, no
   buttons, no messages: whatever the site shows is what is on screen, sites
   that refuse to be framed included (the browser shows its own page for
   those). Esc, or the shortcut key again, brings the launcher back exactly
   where you were.

   Esc has to keep working, so the keyboard stays with the launcher: when a
   click hands focus to the framed site, focus comes straight back here. You
   can still scroll the site and click its links; typing into it doesn't work.

   The site is loaded in the background as soon as the launcher has started, and again whenever you pick
   another one, so Quick hide is instant rather than a blank page. 3.7: a Wikipedia page also stays drawn
   (see-through, .idle) instead of display:none. A browser doesn't draw a page that isn't displayed, and it
   doesn't draw anything in a tab you have just left, so the cover could come up as an empty white page. */
const CK={el:null,on:false,why:'',site:null,ret:null,t:0,tok:0};
function ckBuild(){
  if(CK.el)return CK.el;
  const el=document.createElement('div');
  el.id='cloakv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Website');
  el.tabIndex=-1;
  el.innerHTML='<iframe id="ckFrame" title="Website" allow="fullscreen; clipboard-read; clipboard-write; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  CK.el=el;ckRest();
  document.body.appendChild(el);
  const refocus=()=>{if(CK.on&&document.activeElement===$('#ckFrame',el)){try{el.focus({preventScroll:true})}catch(_){}}};
  addEventListener('blur',()=>setTimeout(refocus,0));
  el.addEventListener('focusin',()=>setTimeout(refocus,0));
  /* clicks inside the screen are the site's business, not the launcher's */
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  return CK.el=el;
}
function ckLoad(s,force){
  const f=$('#ckFrame',ckBuild());
  if(!force&&f.dataset.u===s.u&&f.getAttribute('src'))return;
  /* always a new frame that has its address from the start. Changing the address of one that is already on the page
     adds a step to the tab's Back button, and a browser won't let a tab with more than one step close itself */
  const n=f.cloneNode(false);n.dataset.u=s.u;n.src=s.u;f.replaceWith(n);if(!CK.on)ckRest(s);
  ckCheck(s);
}
/* put away: a Wikipedia page stays drawn, anything else (it may have animations) is really hidden */
function ckRest(s){
  const el=CK.el,keep=(s||cloakSite()).ik==='wikipedia';
  el.classList.remove('out','in','now');el.classList.toggle('idle',keep);el.hidden=!keep;el.inert=true;el.setAttribute('aria-hidden','true');
}
/* A framed page can't say that it failed to load, so Wikipedia is asked separately. If it couldn't be
   reached (the wifi dropped, the laptop was waking up), the frame is loaded again until it can. */
function ckCheck(s){
  clearTimeout(CK.rt);const n=CK.tok=(CK.tok||0)+1;CK.bad=false;
  if(s.ik!=='wikipedia')return;
  fetch(s.u,{mode:'no-cors',credentials:'omit'}).then(()=>{if(n===CK.tok)CK.fails=0},()=>{
    if(n!==CK.tok)return;
    CK.bad=true;CK.fails=(CK.fails||0)+1;
    if(CK.fails<8)CK.rt=setTimeout(()=>ckLoad(s,true),Math.min(2000*CK.fails,15000));
  });
}
addEventListener('online',()=>{if(CK.bad){CK.fails=0;ckLoad(CK.site&&CK.on?CK.site:cloakSite(),true)}});
/* the background load: only with Cloak on, and only once the launcher has
   settled, so it never competes with the launcher's own start-up */
function ckPreload(){try{if(cloakOn()&&!CK.on)ckLoad(cloakSite())}catch(_){}}
(function(){
  const go=()=>setTimeout(ckPreload,700);
  if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});
})();
function cloakOpen(why,site){
  const el=ckBuild();
  if(CK.on){try{el.focus({preventScroll:true})}catch(_){}return}
  const s=site||cloakSite();
  CK.on=true;CK.why=why||'key';CK.site=s;CK.at=Date.now();
  CK.ret={at:at,y:scY(),focus:document.activeElement};
  ddClose(true);searchClose();closePop();try{tcClose()}catch(_){}
  if(ROOT.classList.contains('drawer'))closeDrawer();
  clearTimeout(CK.out);
  el.hidden=false;el.inert=false;el.removeAttribute('aria-hidden');
  if(el.classList.contains('idle')){el.classList.add('now');el.classList.remove('idle');void el.offsetWidth}
  el.classList.remove('out');
  if(why==='away'||effects()==='off')el.classList.add('in','now');
  else{el.classList.remove('now');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(CK.on)el.classList.add('in')}))}
  lockScroll();coverSync();identitySync();
  ckLoad(s,CK.bad);
  /* focus the screen itself so Esc works straight away */
  setTimeout(()=>{try{el.focus({preventScroll:true})}catch(_){}},40);
}
function cloakClose(){
  if(!CK.on)return;
  const el=CK.el,ret=CK.ret;
  CK.on=false;CK.why='';
  clearTimeout(CK.t);
  el.classList.remove('in','now');el.classList.add('out');
  lockScroll();coverSync();identitySync();
  /* back to exactly the section and the row you were on */
  if(ret){
    if(ret.at&&at!==ret.at)go(ret.at);
    if(Math.abs(scY()-ret.y)>1)scTo(ret.y);
    try{if(ret.focus&&ret.focus.isConnected&&ret.focus.focus)ret.focus.focus({preventScroll:true})}catch(_){}
  }
  CK.ret=null;
  const fin=()=>{if(CK.on)return;ckRest()};
  clearTimeout(CK.out);
  if(effects()==='off')fin();else CK.out=setTimeout(fin,260);
}

