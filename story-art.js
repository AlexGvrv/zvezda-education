/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.108 */
'use strict';

const StoryArt = (() => {
 const symbols = {
  book:'M12 6v14m0-14C8 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-6-1-10 1Z',
  graph:'M3 3v18h18M6 17c6 0 8-11 14-11',
  triangle:'M3 20 12 3l9 17Z M9 20v-5h5',
  exam:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h4',
  play:'M9 5l11 7-11 7Z',
  check:'m5 12 4 4L19 6',
  clock:'M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  mic:'M8 9a4 4 0 0 1 8 0v3a4 4 0 0 1-8 0ZM5 12a7 7 0 0 0 14 0m-7 7v3',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  target:'M18 12a6 6 0 1 1-6-6m9-3-9 9m5-9h4v4',
  search:'M15 15l5 5m-4-9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  link:'M10 8l2-2a4 4 0 0 1 6 6l-2 2m-2 2-2 2a4 4 0 0 1-6-6l2-2m0 6 8-8',
  file:'M5 2h10l4 4v16H5zM15 2v5h4m-10 5h6m-6 4h6',
  swap:'M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2m-3-7-2 2M5 19l2-2M5 5l2 2m10 10 2 2m-3-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  layers:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 17l9 5 9-5',
  cube:'m12 2 9 5v10l-9 5-9-5V7zm0 10 9-5m-9 5L3 7m9 5v10',
  grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  flag:'M5 21V4c4-4 10 3 14 0v11c-4 3-10-4-14 0',
  bars:'M3 21h18M6 17V9m6 8V5m6 12V3',
  game:'M7 6h10l4 6v5l-3 1-4-4h-4l-4 4-3-1v-5zm0 4v4m-2-2h4m6-1h1m2 2h1',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  star:'M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z'
 };
 const icon = (key,x,y,size=24) => `<g transform="translate(${x} ${y}) scale(${size/24})"><path class="art-glyph art-${key}" d="${symbols[key]}"/></g>`;
 const tile=(x,y,w,h=48)=>`<rect class="art-tile" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>`;
 const line=(x,y,w)=>`<path class="art-line" d="M${x} ${y}h${w}"/>`;
 const chip=(x,y,key)=>tile(x,y,37,37)+icon(key,x+9,y+9,19);
 const text=(x,y,value)=>`<text x="${x}" y="${y}">${value}</text>`;
 const compositions = {
  home:[
   tile(91,19,150,107)+text(105,42,'8 класс')+line(105,54,92)+chip(105,69,'book')+chip(147,69,'graph')+chip(189,69,'exam')+chip(230,52,'arrow'),
   tile(77,39,171,72)+icon('book',94,56,27)+line(133,59,90)+line(133,70,57)+'<rect class="art-soft" x="133" y="85" width="75" height="6" rx="3"/><rect class="art-fill" x="133" y="85" width="48" height="6" rx="3"/>'+chip(225,83,'play'),
   chip(85,36,'book')+chip(125,24,'exam')+chip(165,36,'graph')+chip(205,24,'game')+tile(116,82,94,38)+icon('bars',153,91,21)
  ],
  academy:[
   tile(78,29,171,94)+[0,1,2].map(i=>icon(['layers','book','grid'][i],95,42+i*23,16)+line(124,49+i*23,88-i*11)).join('')+chip(228,76,'search'),
   '<path class="art-tile" d="M163 47Q127 27 83 42v71q42-11 80 11 36-22 80-11V42q-45-15-80 5Z"/><path class="art-line" d="M163 47v75"/>'+text(97,74,'x² + 9')+line(97,88,39)+text(179,74,'√25 = 5')+line(179,88,41),
   tile(92,32,142,89)+text(111,61,'3 × 7 = ?')+tile(109,74,54,30)+text(119,93,'21')+chip(177,70,'check')
  ],
  examHub:[
   tile(95,22,132,106)+icon('exam',111,37,25)+text(148,53,'ВПР')+text(148,78,'ОГЭ')+text(148,103,'ЕГЭ')+chip(214,43,'flag'),
   tile(88,31,148,91)+text(104,56,'2x + 4 = 10')+line(106,73,77)+icon('check',109,84,18)+line(136,94,45)+chip(218,42,'clock'),
   tile(93,27,142,98)+[0,1,2].map(i=>icon(i===1?'target':'check',109,43+i*24,17)+line(140,51+i*24,65-i*7)).join('')+chip(225,75,'book')
  ],
  masterHub:[
   tile(77,31,95,82)+icon('graph',102,48,44)+tile(164,50,96,76)+icon('triangle',186,63,46)+chip(148,24,'layers'),
   tile(76,29,177,96)+'<path class="art-line" d="M112 36v80m-26-24h155M136 38v76m24-76v76m24-76v76m24-76v76M87 54h152m-152 19h152"/><path class="art-curve" d="M89 48Q151 150 229 43"/><circle class="art-fill" cx="160" cy="94" r="5"/>'+chip(217,88,'search'),
   tile(79,38,166,84)+icon('game',98,59,54)+text(165,71,'6 × 4')+text(165,99,'24')+chip(223,29,'check')
  ],
  progress:[
   tile(79,38,172,82)+[0,1,2,3,4].map(i=>`<rect class="${i<3?'art-fill':'art-soft'}" x="${96+i*29}" y="79" width="22" height="7" rx="3"/>`).join('')+text(96,67,'Мои навыки')+chip(213,29,'check'),
   tile(90,26,150,100)+[21,36,48,63].map((h,i)=>`<rect class="art-fill" x="${108+i*28}" y="${109-h}" width="17" height="${h}" rx="4"/>`).join('')+chip(217,22,'target'),
   tile(66,30,59,96)+tile(206,30,59,96)+line(87,114,17)+line(226,114,17)+icon('file',81,53,28)+icon('file',221,53,28)+icon('swap',144,60,40)
  ],
  guide:[
   '<ellipse class="art-line orbit" cx="164" cy="76" rx="76" ry="34" transform="rotate(-19 164 76)"/>'+icon('star',126,40,74)+text(82,60,'x²')+text(230,96,'√')+icon('star',213,30,19),
   tile(63,45,102,65)+icon('mic',75,61,30)+'<path class="art-line" d="M115 76h5l4-10 5 18 5-18 5 10h11"/>'+icon('star',192,38,46)+chip(218,80,'search'),
   tile(78,46,98,64)+icon('book',97,57,31)+icon('sound',139,70,22)+icon('star',194,38,47)+'<path class="art-curve" d="M190 103h9l5-10 6 18 6-18 6 10h12"/>'
  ]
 };
 const pairings = {
  games:[['game','graph'],['clock','layers'],['grid','link']], route:[['flag','target'],['clock','book']],
  personal:[['link','grid'],['layers','book']], lab:[['graph','grid'],['target','search']],
  workshop:[['triangle','layers'],['triangle','check']], geometryHelper:[['triangle','file'],['exam','check']],
  geometry24:[['triangle','target'],['triangle','search']], geometry25:[['cube','swap'],['cube','grid']],
  visuals:[['graph','target'],['graph','book']], steps:[['layers','search'],['arrow','check']],
  mind:[['grid','game'],['link','target']], rules:[['book','search'],['book','check']],
  settings:[['sun','layers'],['file','swap']], gradeProfile:[['layers','book'],['layers','sun']],
  track:[['target','exam'],['exam','layers']], reference:[['exam','grid'],['file','link']],
  catalog:[['search','file'],['book','link']], practice:[['target','check'],['swap','play']]
 };
 function illustration(id,index) {
  const pairs=pairings[id];
  const renderPair=()=>{
   const [main,detail]=pairs[index];
   // Each pair depicts the two actions or objects described on this slide.
   const x=index%2?105:93;
   return tile(x,25,122,96)+icon(main,x+22,41,49)+line(x+22,103,72)+chip(x+100,65,detail);
  };
  return `<svg viewBox="0 0 328 148" aria-hidden="true" focusable="false">
   <path class="art-field" d="M25 83h35m-17-17v34m235-36h32m-16-16v32M60 124h15m185-96h14"/>
   <g class="story-art-content">${compositions[id]?.[index]??renderPair()}</g></svg>`;
 }
 return Object.freeze({illustration});
})();
