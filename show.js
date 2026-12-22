const main = document.querySelector('#main');
const nav = document.querySelector('#nav');
const toggle = document.querySelector('.nav-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = ['破局之前','並肩之時','未完待續'];
const steps = ['邀請函','迎賓','識別牌','入場'];
let stage = 0;
let selected = stories[0];
let sound = false;
let soundContext;

let lastRoute;

function closeNav(){
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
}
toggle.addEventListener('click',()=>{
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',String(open));
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    closeNav();
    toggle.focus();
  }
});

function image(key, alt='', lazy=false){
  return `<img src="${art[key]}" alt="${alt}" ${lazy ? 'loading="lazy"' : ''}>`;
}
function button(label, action, extra=''){
  return `<button class="button ${extra}" type="button" data-action="${action}">${label}</button>`;
}
function arrow(){return '<span aria-hidden="true">↗</span>';}
const regalia={
 community:['#ed5262','#ffb2a9','#57202c','M32 48 10 27C-2 11 21 1 32 16 44 1 66 11 54 27Z M7 39Q18 57 32 57T57 39'],
 government:['#307bea','#a2d6ff','#0c3464','M32 5 55 14V29Q55 47 32 59 9 47 9 29V14Z M20 30 29 39 45 22'],
 customer:['#ed9e1d','#ffe1a2','#613707','M5 29 32 6 59 29M12 25V56H52V25M32 48 23 39C16 30 27 25 32 32 37 25 48 30 41 39Z'],
 business:['#0d9c74','#90f4ca','#073e34','M9 24 15 9H49L55 24M9 24H55Q55 39 40 30 32 39 24 30 9 39 9 24M13 34V55H51V34M24 55V40H37V55'],
 startup:['#9653f2','#d4b6ff','#3c2263','M20 34Q30 9 57 7 55 34 30 44Z M22 30 8 32 18 19 30 18M34 42 32 56 45 46 46 34M20 45 9 56M13 43 7 49M24 51 17 58M44 21a5 5 0 1 0-10 0 5 5 0 1 0 10 0'],
 employee:['#fa611a','#ffbd85','#622608','M32 5V15M6 31H15M49 31H58M12 11 20 19M52 11 44 19M20 36a14 14 0 1 1 24 0L39 45H25Z M25 51H39M29 57H35M32 45V34L27 29M32 34 37 29']
};
const markOf=s=>regalia[s.room||s.id];
function colors(s){
 const [ribbon,foil,leather]=markOf(s);
 return `--ribbon:${ribbon};--foil:${foil};--leather:${leather}`;
}
function emblem(s){
 return `<svg class="insignia" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="${markOf(s)[3]}"/></svg>`;
}
function pass(story){
 return `<div class="pass" style="${colors(story)}"><p class="kicker">30 週年特展識別牌</p>${emblem(story)}<em>VIP</em><strong>${story.role}</strong><p>${story.badge}</p></div>`;
}
function hangingPass(s){
 const [ribbon,foil,leather,d]=markOf(s);
 return `<div class="portrait-pass" role="img" aria-label="${s.role}專屬 VIP 識別牌">${image('lanyard')}
 <svg class="pass-print" viewBox="0 0 1672 941" aria-hidden="true">
  <path d="M903 0H993L988 85V143H910L908 85Z" fill="${ribbon}" style="mix-blend-mode:color"/>
  <path d="M903 0H993L988 85V143H910L908 85Z" fill="${ribbon}" opacity=".32"/>
  <path d="M914 0L919 130M982 0L979 130" stroke="${foil}" stroke-width="2.5" stroke-dasharray="4 3" opacity=".9"/>
  <path d="M788 212H916V242H907Q887 260 907 273H990Q1015 261 995 242H981V212H1118Q1145 212 1145 241V673Q1095 666 1084 706Q1076 740 1113 764H789Q762 764 762 736V239Q762 212 788 212Z" fill="${ribbon}" style="mix-blend-mode:color" opacity=".88"/>
  <g fill="none" stroke="${foil}" stroke-linejoin="round" stroke-linecap="round">
   <path d="${d}" stroke-width="3" transform="translate(922 357)"/>
   <path d="M842 567H886M1020 567H1064" stroke-width="1.8"/>
   <path d="M782 280V234H830 M1078 234H1125V280M782 695V741H830" opacity=".8" stroke-width="2.5"/>
  </g>
  <text x="954" y="578" font-size="${s.role.length>4?23:26}" font-weight="600" text-anchor="middle" fill="${foil}" letter-spacing="2">${s.role}</text>
 </svg></div>`;
}
function progress(){
  return `<div class="entry-path"><ol aria-label="入場步驟">${steps.map((step,i)=>
    `<li ${stage===i ? 'aria-current="step"' : ''}>${step}</li>`).join('')}</ol>
    <button type="button" data-action="sound" aria-pressed="${sound}">${sound ? '音效已開啟' : '開啟音效'}</button></div>`;
}
function launch(){
  return `<section class="launch hero" aria-labelledby="entry-title">
  <div class="wrap">
   <div class="launch-text">
    <p class="edition">台灣大哥大 30 週年數位特展</p>
    <h1 id="entry-title" tabindex="-1">情義有<em>你</em><span>・力</span></h1>
    <h2>大哥 30，因你而力</h2>
    <p class="lead">從山上的一張訂單，到火場裡的兩分鐘。<br>三十年來，你和台灣大一起做到了什麼？</p>
   </div>
   <div class="orb"><canvas id="art" aria-label="彩色摺面環繞的立體數字 30"></canvas></div>
  </div>
  <div class="edge"><a href="#invitation"><i></i> 往下探索</a><strong>1997 <em></em> 2027</strong><button class="pause" data-action="pause" aria-label="暫停動畫">Ⅱ</button></div></section>`;
}
function entrance(){
  const scenes = ['arrival','host','lanyard','doors'];
  let content;
  if(stage===0){
    content=`<p class="kicker">1997 — 2027　特展邀請函</p><h2 class="invitation-heading" id="invitation-title" tabindex="-1">親愛的夥伴</h2>
    <p class="hero-lead">你想讓遠方的客人也能下單，想在濃煙裡找到隊友，想替家人多留一份安心。<br><br>這些年，你出的每一道難題，都讓我們多學會一件事。這場展覽，想邀你一起回來看看。</p>
    <div class="actions">${button('接受邀請 '+arrow(),'welcome')}<a class="text-link" href="#home">回首頁</a></div>`;
  } else if(stage===1){
    content = `<p class="kicker">情義有你・力</p>
      <h2 id="invitation-title" tabindex="-1">這座展廳為你而開</h2>
      <p class="hero-lead">選擇你的身分，領取專屬 VIP 識別牌。</p>
      <div class="role-list" aria-label="選擇身分">${stories.map(story=>
        `<button type="button" style="${colors(story)}" data-action="choose" data-story="${story.id}">${emblem(story)}${story.role}</button>`).join('')}</div>
      <div class="actions"><button class="text-link" type="button" data-action="reset">← 回邀請函</button></div>`;
  } else if(stage===2){
    content = `<p class="kicker">情義有你・力</p>
      <h2 id="invitation-title" tabindex="-1">你的 VIP 識別牌</h2>
      ${pass(selected)}
      <div class="actions">${button('推開展廳大門 '+arrow(),'doors')}<button class="text-link" type="button" data-action="welcome">重選身分</button></div>`;
  } else {
    content = `<p class="kicker gallery-role" style="${colors(selected)}">${emblem(selected)}${selected.role}｜${selected.theme}</p>
      <h2 id="invitation-title" tabindex="-1">大哥 30，因你而力</h2>
      <p class="hero-lead">${selected.badge}<br>選一幅畫，走進夥伴的故事。</p>
      <button class="text-link change-gallery" data-action="welcome" type="button">更換觀展身分</button>`;
  }
  return `<section class="hero entry-book${stage===3?' museum':''}" id="invitation" data-stage="${stage}" tabindex="-1" aria-labelledby="invitation-title">
      <div class="scene" data-view="${scenes[stage]}">${stage===2?hangingPass(selected):image(scenes[stage])}</div>${stage===3 ? '<div class="door-panes" aria-hidden="true"></div>' : ''}
      <div class="wrap"><div class="hero-copy">${content}</div>${stage===3?museumWall():''}</div>${progress()}</section>`;
}
function exhibitImage(s){
 if(s.tile==null)return image(s.image,s.alt);
 return `<span class="scene-crop" role="img" aria-label="${s.alt}"><img alt="" src="${art.panels}" style="--column:${s.tile%4};--row:${Math.floor(s.tile/4)}"></span>`;
}
function carvedFrame(id){
 const rails=[[0,0,0,300],[300,0,90,390],[300,390,180,300],[0,390,270,390]];
 return `<svg class="walnut" viewBox="0 0 300 390" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="stain-${id}" x2="0" y2="1">
 ${['#2c1c14','#78513a','#65422e','#412a1d','#704a32','#533521','#2b1b12','#65442f','#8b6245','#38251a'].map((c,i)=>`<stop offset="${[0,6,13,21,43,62,75,83,90,100][i]}%" stop-color="${c}"/>`).join('')}</linearGradient>
 <pattern id="grain-${id}" width="112" height="24" patternUnits="userSpaceOnUse">
 <g stroke="#2d1b12" stroke-width=".85" opacity=".52" fill="none">
 <path d="M0 3Q33 1 58 4T112 3M0 6Q30 3 56 6T112 6M0 11C28 12 38 5 72 10Q98 15 112 11M0 15Q38 13 56 15T112 15M0 19Q68 17 112 19M0 22Q38 20 70 22T112 22"/><ellipse cx="45" cy="11" rx="15" ry="1.7"/>
 </g><path d="M0 8C32 6 42 11 65 8S92 5 112 8M0 17Q36 15 60 17T112 17" stroke="#a07855" opacity=".24" stroke-width=".7" fill="none"/></pattern>
 <g id="leaf-${id}" fill="none" stroke-linecap="round">
 <path d="M8 8Q20 17 49 10T94 12M14 12Q35 4 31 12T22 11M35 13Q53 22 63 11T73 12M17 6Q48 18 54 5" stroke="#2e1b12" stroke-width="4"/>
 <path d="M8 7Q20 16 49 9T94 11M14 11Q35 3 31 11T22 10M35 12Q53 21 63 10T73 11M17 5Q48 17 54 4" stroke="#956a49" stroke-width="2"/>
 </g></defs>
 ${rails.map(([x,y,angle,w])=>`<g transform="translate(${x} ${y}) rotate(${angle})">
 <path d="M0 0H${w}l-24 24H24Z" fill="url(#stain-${id})"/><path d="M0 0H${w}l-24 24H24Z" fill="url(#grain-${id})"/>
 <use href="#leaf-${id}"/><use href="#leaf-${id}" transform="translate(${w} 0) scale(-1 1)"/>
 <path d="M85 12H${w-85}" stroke="#302017" stroke-width="3.5" stroke-dasharray="2 5" stroke-linecap="round"/>
 <path d="M85 11H${w-85}" stroke="#946748" stroke-width="2.2" stroke-dasharray="2 5" stroke-linecap="round"/>
 </g>`).join('')}
 ${rails.map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a}) translate(12 12)"><circle r="8.5" fill="#423025" stroke="#896047"/><path fill="#825b40" stroke="#352218" stroke-width=".7" d="M0-9Q2-2 9 0Q2 2 0 9Q-2 2-9 0Q-2-2 0-9"/></g>`).join('')}
 </svg>`;
}
function museumWall(){
  return `<div class="museum-collection"><p class="museum-guide">左右滑動看三幅作品</p><nav class="museum-wall" aria-label="${selected.role}展廳故事">
    ${exhibits.filter(s=>s.room===selected.id).map(s=>{
      return `<a class="exhibit" href="#story/${s.id}">
        <div class="exhibit-art">${exhibitImage(s)}${carvedFrame(s.id)}</div>
        <div class="exhibit-caption"><p class="case-project">${projectNames[s.id]}</p><h3 class="exhibit-label">${s.title.replace('，','，<wbr>')}</h3></div>
      </a>`;
    }).join('')}
  </nav></div>`;
}
function focusStory(s){
 return `<a href="#story/${s.id}" class="storypic">${image(s.image,s.alt)}<small class="illustration">AI 情境示意</small><span>${s.person} <b>↗</b></span></a>
 <div class="caption"><div class="caption-title"><p class="case-project">${projectNames[s.id]}</p><h3><a href="#story/${s.id}">${s.title}</a></h3></div><a class="jump" href="#story/${s.id}">閱讀故事 ↗</a></div>`;
}
const impactTitles={
0:'轉帳，不必趕銀行',9:'資深球員，有自己的賽場',6:'急救團隊，共用一張網',
10:'街頭藝術，也能用聽的',3:'善意，跟著一通電話抵達',11:'回收，多一個順路的地方',
1:'山裡的農產，接到山外的訂單',12:'湖畔音樂，向每個人開放',4:'救急的善款，多一條路',
7:'災難現場，保持聯絡',13:'下一站比賽，有人一起支持',14:'選購手機，也能支持綠能',
15:'每天的連線，用上更多綠電',16:'站上世界，也有長期後援',2:'人不在店裡，訂單照樣接',
18:'線路斷了，連結還在',17:'好故事，多一條成長的路',8:'濃煙之中，也看得見隊友',
5:'用屋頂的陽光，準備未來的照護'};
const impactPhotos={2:['shop','案例照片'],3:['tile',0],7:['herogovernment','AI 情境示意'],8:['drill','消防演練'],17:['people','案例照片'],18:['tile',2],5:['sun','案場示意']};
const impactRelated={2:'business-chicken',3:'community-relief',4:'community-relief',5:'community',8:'government',18:'government-satellite'};
const impactPalette={1:['#c9d8d9','#176475'],2:['#ead2c1','#a54527'],3:['#becfda','#263f68'],4:['#d3d9c1','#52664b'],5:['#ddd1c7','#886045'],6:['#ccd6cf','#355d50']};
function impactGraphic(r){
 const ref=r[6],[paper,ink]=impactPalette[r[1]];
 const phone='<rect x="191" y="42" width="116" height="196" rx="17" fill="#faf6ed" stroke="currentColor" stroke-width="5"/><path d="M228 55h42M240 224h19" stroke="currentColor" stroke-width="4"/>';
 const drawings={
 0:phone+'<path d="M93 119h74l-17-17m17 17-17 17M404 162h-73l17-17m-17 17 17 17" fill="none" stroke="currentColor" stroke-width="5"/><text x="249" y="155" text-anchor="middle" font-size="48">＄</text>',
 6:'<path d="M250 140 110 85M250 140 390 85M250 140 110 227M250 140 390 227" stroke="currentColor" stroke-width="2" stroke-dasharray="6 6"/><circle cx="250" cy="140" r="40" fill="currentColor"/><path d="M233 140h34M250 123v34" stroke="#faf6ed" stroke-width="8"/>'+[[110,85],[390,85],[110,227],[390,227]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><rect x="-33" y="-26" width="66" height="50" fill="#faf6ed"/><path d="M-12 0h24M0-12v24" stroke="currentColor" stroke-width="5"/></g>').join(''),
 10:'<path d="M88 225h146v15H88zM148 225V107l54 23-54 33 37 27-37 35z" fill="currentColor"/><circle cx="172" cy="87" r="23" fill="currentColor"/><g transform="translate(145 0)">'+phone+'<path d="M231 129h16l18-19v55l-18-18h-16zM279 119q24 19 0 38" fill="none" stroke="currentColor" stroke-width="4"/></g>',
 11:'<rect x="161" y="92" width="178" height="137" rx="8" fill="currentColor"/><path d="M147 92h206M177 76h145" stroke="currentColor" stroke-width="9"/><rect x="215" y="34" width="70" height="108" rx="8" fill="#faf6ed" stroke="currentColor" stroke-width="4"/><path d="M237 22h26v12M232 88h36M250 70v36" stroke="currentColor" stroke-width="5"/><path d="m228 174 20-18 20 18m-8-8 12 34h-25m11 0h-35l6-16" fill="none" stroke="#faf6ed" stroke-width="5"/>',
 1:'<path d="M0 208 125 40l130 168M166 205 316 63l184 142" fill="currentColor" opacity=".24"/><path d="M38 240q125-88 209-22t242-10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M110 216v-56h66v56M99 160l44-35 44 35" fill="#faf6ed" stroke="currentColor" stroke-width="4"/><path d="M303 150h102v67H303zM290 217h128" fill="#faf6ed" stroke="currentColor" stroke-width="4"/><path d="m187 179 91-32m-18-5 18 5-11 16" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>',
 12:'<path d="M0 195q70-25 143 0t150 0 207 0M0 221q70-25 143 0t150 0 207 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M153 180h195l-40-60H192z" fill="currentColor"/><path d="M206 122v57m56-57v57m44-57v57" stroke="#faf6ed" stroke-width="3"/><g stroke="currentColor" stroke-width="3"><path d="M101 55v43m-23-22h46M382 32v45m-23-22h46M331 77v24m-13-12h26"/></g><path d="M254 97V51l36-8v43" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="247" cy="99" rx="12" ry="8" fill="currentColor"/><ellipse cx="283" cy="88" rx="12" ry="8" fill="currentColor"/>',
 4:phone+'<text x="249" y="143" text-anchor="middle" font-size="37" font-weight="700">5180</text><path d="M78 183q31-56 61-7 30-49 61 7l-61 48zM325 183q31-56 61-7 30-49 61 7l-61 48z" fill="currentColor" opacity=".55"/>',
 14:phone+'<path d="M250 187q-58-25-31-81 62-4 53 45M239 186l17-58" fill="currentColor"/><circle cx="111" cy="110" r="30" fill="#faf6ed"/><path d="M102 110h18M111 101v18M363 173h30" stroke="currentColor" stroke-width="4"/>',
 15:'<circle cx="370" cy="65" r="31" fill="#faf6ed"/><path d="M126 135h238l28 94H98z" fill="currentColor"/><g stroke="#faf6ed" stroke-width="2"><path d="M130 166h243M115 198h266M176 135l-11 94M245 135v94M310 135l12 94"/></g><path d="M163 230v24M326 230v24" stroke="currentColor" stroke-width="5"/><text x="105" y="88" font-size="38" font-weight="700">RE100</text>',
 13:'<path d="M80 53h340l45 196H35z" fill="currentColor" opacity=".5"/><g stroke="#faf6ed" fill="none" stroke-width="2"><path d="M95 63h310l36 174H59zM110 63 83 237M390 63l26 174M75 143h350M250 63v80"/></g><path d="M52 142h396" stroke="currentColor" stroke-width="7"/><ellipse cx="337" cy="70" rx="22" ry="31" transform="rotate(35 337 70)" fill="none" stroke="currentColor" stroke-width="5"/><path d="m320 96-24 33" stroke="currentColor" stroke-width="9"/><circle cx="190" cy="93" r="8" fill="#faf6ed"/>'
 };
 const golf='<path d="M0 225q150-119 309-51t191 8V280H0z" fill="currentColor" opacity=".35"/><path d="M298 188V52l63 18-63 22" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="297" cy="200" rx="30" ry="8" fill="currentColor"/><circle cx="164" cy="144" r="26" fill="#faf6ed"/><path d="m162 173-19 40" stroke="currentColor" stroke-width="6"/><circle cx="185" cy="217" r="5" fill="#faf6ed"/>';
 return '<svg class="impact-graphic" viewBox="0 0 500 280" aria-hidden="true" style="color:'+ink+';background:'+paper+'"><path d="M0 36H500M0 245H500" stroke="currentColor" opacity=".1"/>'+((ref===9||ref===16)?golf:drawings[ref]||drawings[15])+'</svg>';
}
function impactVisual(r){
 const p=impactPhotos[r[6]];
 if(!p)return impactGraphic(r);
 if(p[0]==='tile')return '<span class="impact-atlas">'+exhibitImage({image:'panels',tile:p[1],alt:''})+'</span><small class="impact-image-note">AI 情境示意</small>';
 return image(p[0],'',true)+'<small class="impact-image-note">'+p[1]+'</small>';
}
let impactDecade=-1,impactOpenRef=null;
function impactEntries(){
 return records.filter(r=>(!topicIndex||r[1]===topicIndex||r[7].includes(topicIndex))&&(impactDecade<0||Math.floor((r[0]-1997)/10)===impactDecade));
}
function impactCards(){
 return impactEntries().map(r=>'<button class="impact-card" type="button" data-action="impact-open" data-ref="'+r[6]+'" aria-haspopup="dialog" aria-label="'+r[0]+' 年，'+impactTitles[r[6]]+'"><span class="impact-year">'+r[0]+'<span aria-hidden="true">＋</span></span><span class="impact-picture">'+impactVisual(r)+'</span><strong>'+impactTitles[r[6]]+'</strong></button>').join('')||'<p class="impact-empty">這個年代尚未收錄此議題的事件。你可以切換年代或看全部。</p>';
}
function timeline(){
 return `<section id="history" tabindex="-1" aria-labelledby="histitle"><div class="wrap">
  <div class="impact-heading"><div><p class="chapterlabel">03　／　1997 — 2026</p><h2 id="histitle"><span>影響</span><b>30</b><small>一起做到的改變</small></h2></div><p class="sub">每一格，都是和夥伴一起走過的一步。<br>選一個瞬間，看見誰的生活因此變得不一樣。</p></div>
  <div class="ruler"><div class="filters" role="group" aria-label="依議題篩選">${topics.map((topic,i)=>`<button data-action="topic" data-i="${i}" aria-pressed="${i===topicIndex}">${topic}</button>`).join('')}</div>
  <div class="impact-browse"><div class="decades" role="group" aria-label="依年代篩選"><button data-action="decade" data-i="-1" aria-pressed="${impactDecade===-1}">全部年代</button>${dates.map((date,i)=>`<button data-action="decade" data-i="${i}" aria-pressed="${impactDecade===i}">${date}</button>`).join('')}</div><p id="impact-count" aria-live="polite">${impactEntries().length} 個改變的瞬間</p></div></div>
  <div class="impact-wall">${impactCards()}</div><p class="impact-footnote">30 年持續累積的影響，從這 ${records.length} 個瞬間開始。點開卡片，閱讀故事與資料來源。</p>
  </div><dialog id="impact-detail" aria-labelledby="impact-detail-title"></dialog></section>`;
}
function refreshImpact(){
 $('.impact-wall').innerHTML=impactCards();
 $('#impact-count').textContent=impactEntries().length+' 個改變的瞬間';
 all('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===topicIndex)));
 all('.decades button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===impactDecade)));
}
function openImpact(ref){
 const r=records.find(item=>item[6]===ref);
 if(!r)return;
 impactOpenRef=ref;
 const [year,t,who,title,copy,skill,source,extra]=r, entries=impactEntries(),index=entries.indexOf(r);
 const dialog=$('#impact-detail');
 dialog.innerHTML=`<div class="impact-detail-plate">
 <button class="impact-close" type="button" data-action="impact-close" aria-label="關閉事件故事">×</button>
 <div class="impact-detail-image">${impactVisual(r)}</div>
 <div class="impact-detail-copy"><p class="impact-detail-year">${year}<span>${[t,...extra].map(i=>topics[i]).join('・')}</span></p>
 <h2 id="impact-detail-title" tabindex="-1">${impactTitles[ref]}</h2>
 <p class="impact-detail-who">${who}</p><p class="impact-detail-summary">${copy}</p>
 <p class="impact-detail-skill">一起做到的能力 <b>${skill}</b></p>
 <div class="impact-detail-links"><a href="${refs[source]}" target="_blank" rel="noopener">閱讀資料來源</a>${impactRelated[ref]?`<a href="#story/${impactRelated[ref]}" data-action="impact-read">走進夥伴故事</a>`:''}</div>
 </div>
 <div class="impact-detail-nav"><button type="button" data-action="impact-prev" ${index<=0?'disabled':''}>上一個瞬間</button><span>${index+1} / ${entries.length}</span><button type="button" data-action="impact-next" ${index===entries.length-1?'disabled':''}>下一個瞬間</button></div></div>`;
 if(!dialog.open)dialog.showModal();
 document.body.classList.add('impact-modal-open');
 dialog.onclose=()=>document.body.classList.remove('impact-modal-open');
 dialog.onclick=e=>{
  if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}
 };
 $('#impact-detail-title').focus({preventScroll:true});
}

function partnersPage(){
  return `<section class="index" id="partners" tabindex="-1" aria-labelledby="partners-title">
    <div class="wrap"><p class="chapterlabel">01　／　有情・有義</p><div class="section-head">
    <h1 id="partners-title" class="display" tabindex="-1">六個夥伴，六道難題</h1><p>選一位夥伴，看看他們怎麼和台灣大一起解題。</p></div>
    <div class="chooser"><div class="names">${stories.map((s,i)=>`<button data-action="pick" data-i="${i}" aria-pressed="${i===choice}"><span>0${i+1}</span>${s.role}<small>${s.theme}</small><b>→</b></button>`).join('')}</div>
    <div class="picked" aria-live="polite">${focusStory(stories[choice])}</div></div></div></section>`;
}
function portraits(preview=false){
  return `<div class="portraits${preview?' duo-preview':''}">
    <figure>${image('chair','蔡明忠肖像',preview)}<figcaption><span>2003</span>蔡明忠</figcaption></figure>
    <figure>${image('president','林之晨肖像',preview)}<figcaption><span>2027</span>林之晨（擬訪）</figcaption></figure>
  </div>`;
}
function home(){
  return `${launch()}${entrance()}
    <div class="era-transition" role="group" aria-label="跨越二十四年的對談">
      <div class="wrap era-track">
        <div class="era-point"><time datetime="2003">2003</time><span>《遠見》封面專訪</span></div>
        <div class="era-span"><span>24 年</span></div>
        <div class="era-point era-next"><time datetime="2027">2027</time><span>30 週年擬訪</span></div>
      </div>
    </div>
    <section id="dialog" tabindex="-1" class="interlude">${image('wave','',true)}<div class="wrap">
    <p class="kicker">02　／　2003 × 2027</p><h2 class="display">雙領袖跨時空對談</h2>
    ${portraits(true)}
    <p>2003 年，《遠見》以〈蔡明忠要當台灣真正的大哥大〉為題刊出封面專訪。二十四年後，我們以競爭、風險與底線三個議題，向林之晨提出新時代的問題。</p><a class="button secondary" href="#interview">走進對談 ${arrow()}</a>
    </div></section>${timeline()}<div class="signoff">繼續 Open Possible，為你能所不能</div>`;
}
function storyPage(story){
  const room=exhibits.filter(s=>s.room===story.room);
  const next=room[(room.indexOf(story)+1)%room.length];
  return `<section class="feature" data-story-id="${story.id}">
      ${exhibitImage(story)}
      <div class="wrap"><a class="text-link" href="#gallery/${story.room}">回到展廳選故事</a>
        <p class="kicker">${story.theme} ／ ${story.role}</p><p class="case-project">${projectNames[story.id]}</p><h1 id="view-title" tabindex="-1">${story.title.replace('，','，<br>')}</h1>
        <p class="summary">${story.intro}</p></div><span class="illustration">AI 情境示意</span>
    </section>
    <div class="chapter-index"><div class="wrap" role="navigation" aria-label="故事章節">
      ${chapters.map((c,i)=>`<button type="button" data-action="chapter" data-chapter="${i}">${i+1}　${c}</button>`).join('')}
      <button type="button" data-action="chapter" data-chapter="events">三十而立</button>
    </div></div>
    <div class="chapters">${story.chapters.map(([heading,copy,follow],i)=>`<section class="chapter" id="chapter-${i}" tabindex="-1">
      <span class="chapter-num" aria-hidden="true">0${i+1}</span><div class="chapter-inner">
      <p class="kicker">${chapters[i]}</p><h2>${heading.replace('，','，<wbr>')}</h2><p class="body">${copy}</p><p class="body">${follow}</p>
      ${i===1 && story.photo ? `<figure>${image(story.photo,story.caption,true)}<figcaption>${story.caption}</figcaption></figure>` : ''}</div></section>`).join('')}</div>
    <section class="events" id="chapter-events" tabindex="-1"><div class="wrap">
      <p class="kicker">三十而立　／　${story.person}</p><h2 class="display">${story.stat} <small>${story.unit}</small></h2><div class="event-list">
      ${story.events.map(([marker,title,desc])=>`<div class="event">${/^\d{4}$/.test(marker) ? `<time datetime="${marker}">${marker}</time>` : `<span class="topic">${marker}</span>`}<h3>${title}</h3><p>${desc}</p></div>`).join('')}
      </div><div class="references"><a target="_blank" rel="noopener" href="${story.url}">${story.source} ↗</a>${story.more?`<a target="_blank" rel="noopener" href="${story.more[1]}">${story.more[0]} ↗</a>`:""}${(story.moreSources||[]).map(([title,url])=>`<a target="_blank" rel="noopener" href="${url}">${title} ↗</a>`).join('')}<a href="#history">30 年影響力事件地圖 →</a></div></div></section>
    <section class="share-panel" id="keepsake" aria-labelledby="card-title" tabindex="-1" style="${colors(story)}">
      ${image('wave','')}<div class="wrap">
        <div class="card-intro">
          <p class="kicker">領取專屬 VIP 識別牌</p>
          <h2 class="display" id="card-title">這一步，因你而做到</h2>
          <p>領取你的 VIP 識別牌，分享你認同的故事，也向一路同行的夥伴說聲謝謝。</p>
        </div>
        <figure class="card-proof">
          <img width="1080" height="1350" hidden alt="">
          <figcaption>${pass(story)}<p>${badgeLines[story.id].join('')}</p></figcaption>
        </figure>
        <div class="card-editor">
          <label class="question" for="wish">你想對同行夥伴說的一句話</label>
          <div class="prompt"><input id="wish" maxlength="36" placeholder="寫一句感謝的話（選填）" autocomplete="off" aria-describedby="wish-hint limit"><small id="limit">0 / 36</small></div>
          <p id="wish-hint" class="hint">文字會印在圖卡上，只在這台裝置處理。</p>
          <div class="actions">
            <button class="button" type="button" data-action="share" disabled hidden>分享這份感謝</button>
            <button class="button" type="button" data-action="download" disabled>下載我的識別牌</button>
            <button class="copy-story" type="button" data-action="copy-story">複製故事連結</button>
          </div>
          <p class="status" role="status"></p>
          <input class="manual-link" aria-label="故事連結" readonly hidden>
        </div>
      </div>
    </section>
    ${questionWall(story)}
    <div class="story-more"><div class="wrap"><a class="text-link" href="#story/${next.id}">下一則｜${next.title}</a><a class="text-link" href="#interview">雙領袖跨時空對談</a>
    <a class="button more-stories" href="#partners/${story.room}"><strong lang="en">MORE</strong>全部夥伴故事</a></div></div>`;
}
const dialogueTopics=[
  {
    theme:'談競爭',
    title:'從搶占通路與規模，到重新定義「強大」',
    question:'當市場已經成形，下一場競爭該比什麼？',
    pastTitle:'從爭取門號，走向經營既有客戶',
    past:'2003 年電信市場進入三雄競爭。蔡明忠判斷，靠手機補貼擴張用戶的階段即將結束，未來的重點是鞏固既有客戶，深化服務使用。當時富邦也開始思考，如何讓電信通路與金融資源產生綜效。',
    futureTitle:'強大的企業，也讓合作夥伴更有能力',
    future:'今天，衡量電信公司的競爭力，我會看它能替多少人創造新的可能性。當餐廳有能力導入 AI、新創有資源把服務帶到海外、中小企業能使用原本難以負擔的算力，整個產業的能力才會一起提升。我們希望把網路、通路、AI 和雲端變成夥伴可以使用的資源，讓彼此都能創造下一階段的成長。',
    link:['台灣大｜2025 科技電信與企業賦能策略','https://corp.taiwanmobile.com/press-release/news/press_20250701_340661.html']
  },
  {
    theme:'談風險',
    title:'從市場與營運考驗，延伸至永續與社會信任',
    question:'企業一旦跨入新的領域，如何承擔隨之而來的風險？',
    pastTitle:'在擴張的同時，掌握經營風險',
    past:'當年太電集團財務狀況轉差，富邦為防止台灣固網與台灣大的資金遭挪用，以法律程序介入，最後取得經營權。蔡明忠在報導中談到，集團發展新事業之際，已更重視風險控管。',
    futureTitle:'韌性、資安與減碳，都要進入經營決策',
    future:'當企業和政府把更多工作交給科技，台灣大要承擔的責任也變大了。災害來時，通訊能不能維持？客戶把資料交給我們，能不能安心？AI 帶動用電需求之後，能源能否永續？我希望這些問題從一開始就進入投資及產品決策，讓成長的每一步都有能力承受風險，也讓合作夥伴願意把長期的需求交給我們。',
    link:['台灣大｜2026 AI 行動網路與 ESG 合作','https://corp.taiwanmobile.com/press-release/news/press_20260304_596399.html']
  },
  {
    theme:'談底線',
    title:'工具與賽局全換，始終守住對人的承諾',
    question:'無論環境如何改變，一家企業必須守住什麼？',
    pastTitle:'讓公司治理與社會信任跟上企業規模',
    past:'2003 年報導記錄了投資人對公司治理與財務透明的期待，也呈現外界對富邦在擴張後贏得社會尊重的期許。從這段歷史回望，企業做大以後，如何對股東、客戶及社會負責，同樣是當時的重要命題。',
    futureTitle:'讓每個人都能安心把需要交給我們',
    future:'科技一直會變，但我希望台灣大對人的承諾能維持很久。守護家人的防詐工具、災難時的一通電話、店家的一筆訂單，都是客戶把重要的事交給我們的時刻。我們要把服務做好、保護資料，並讓新的科技能力也能走進資源較少的地方。企業走了三十年，下一個三十年的價值，還是要從這些人的真實生活裡找答案。',
    link:['台灣大｜2026 數位信任基礎與跨業防詐','https://corp.taiwanmobile.com/press-release/news/press_20260707_407016.html']
  }
];
function interviewPage(){
  return `<section class="interview-hero">${image('wave')}
    <div class="interview-title"><p class="kicker">2003 × 2027｜雙領袖跨時空對談</p>
    <h1 id="view-title" tabindex="-1">什麼才是真正的大哥大？</h1><p>從蔡明忠 2003 年的經營抉擇，到林之晨 2027 年的三道新提問。</p></div>
    ${portraits()}
    </section>
    <div class="conversation"><div class="wrap">
      <div class="dialogue-intro">
        <figure>${image('cover','2003 年 8 月《遠見》封面，蔡明忠要當台灣真正的大哥大',true)}</figure>
        <div><p class="kicker">2003｜《遠見》第 206 期</p><h2 class="display">二十四年，三個經營命題</h2>
          <p>2003 年，蔡明忠接掌台灣大哥大，面對電信市場與集團經營的新局勢。2027 年，從競爭、風險與底線三道問題，想像科技電信如何與台灣社會一起走向下一階段。</p>
          <a href="https://www.gvm.com.tw/article/8769" target="_blank" rel="noopener noreferrer">閱讀 2003 年《遠見》原訪</a>
          <p class="dialogue-disclosure">2003 年為原報導觀點及背景摘要。2027 年為依公開經營策略撰寫的模擬回答，尚未進行訪談。</p>
        </div>
      </div>
      ${dialogueTopics.map(topic=>`<article class="dialogue-topic">
        <div class="dialogue-question"><p class="kicker">${topic.theme}</p><h2>${topic.title}</h2><p>${topic.question}</p></div>
        <div class="dialogue-grid">
          <section><p class="kicker">2003｜蔡明忠　原報導摘要</p><h3>${topic.pastTitle}</h3><p>${topic.past}</p></section>
          <section><p class="kicker">2027｜林之晨　模擬回答</p><h3>${topic.futureTitle}</h3><p>${topic.future}</p>
          <a class="dialogue-source" href="${topic.link[1]}" target="_blank" rel="noopener noreferrer">撰擬參考｜${topic.link[0]}</a></section>
        </div>
      </article>`).join('')}
      <a class="button secondary" href="#invitation">回到展廳入口</a>
    </div></div>`;
}

let topicIndex=0,choice=0,active=0,paused=reduced.matches,dispose=()=>{},observer,invitationObserver;
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const behavior=()=>reduced.matches?'instant':'smooth';
const root=r=>['home','invitation','history','dialog'].includes(r);
function mark(which){
 for(const a of all('[data-nav]')) a.toggleAttribute('aria-current',a.dataset.nav===which);
}
function line(){return ($('.mast').offsetHeight+($('.ruler')?.offsetHeight||0)+18)}
function setClockOffset(){
 const clock=$('.clock');
 if(clock)clock.style.setProperty('--clock-offset',line()+'px');
}
function setupInvitationPin(){
 invitationObserver?.disconnect();
 const panel=$('#invitation');
 if(!panel||panel.dataset.stage!=='0')return;
 updateInvitationPin();
 invitationObserver=new ResizeObserver(updateInvitationPin);
 invitationObserver.observe(panel);
}
function updateInvitationPin(){
 const panel=$('#invitation');
 if(!panel||panel.dataset.stage!=='0')return;
 if(reduced.matches){
   panel.removeAttribute('data-pinned');
   panel.inert=false;
   return;
 }
 const header=$('.mast').offsetHeight;
 const top=Math.min(header,innerHeight-panel.offsetHeight);
 panel.style.setProperty('--invitation-top',top+'px');
 const startingPosition=$('.launch').getBoundingClientRect().bottom;
 panel.toggleAttribute('data-pinned',startingPosition<top-1);
 panel.inert=$('.era-transition').getBoundingClientRect().top<=header;
}
function scrollToInvitation(scrollBehavior){
 const panel=$('#invitation');
 if(panel.dataset.stage==='0'){
   panel.inert=false;
   panel.removeAttribute('data-pinned');
   const top=$('.launch').getBoundingClientRect().bottom+scrollY-$('.mast').offsetHeight;
   scrollTo({top,behavior:scrollBehavior});
 }else panel.scrollIntoView({behavior:scrollBehavior});
}
function update(){
 const bar=$('.ruler');
 if(!bar){
   const list=all('.chapter,.events');
   if(list.length) {
    const body=$('.chapters'),rect=body.getBoundingClientRect();
    body.style.setProperty('--trail',Math.min(100,Math.max(0,(innerHeight*.55-rect.top)/rect.height*100))+'%');
    const id=list.filter(c=>c.getBoundingClientRect().top<innerHeight*.55).pop()?.id||'chapter-0';
    all('[data-chapter]').forEach(b=>b.toggleAttribute('aria-current','chapter-'+b.dataset.chapter===id));
   }
   return;
 }
 updateInvitationPin();
 const h=$('#history').getBoundingClientRect().top, p=$('.launch').getBoundingClientRect().bottom;
 mark(h<innerHeight*.42?'history':$('#dialog').getBoundingClientRect().top<innerHeight*.55?'interview':p<innerHeight*.42?'invitation':'home');
}
function jumpToRow(row){
 if(!row)return;
 scrollTo({top:scrollY+row.getBoundingClientRect().top-line(),behavior:behavior()});
}
function setup(){
 dispose();
 dispose=$('#art')?orbital($('#art')):()=>{};
 const btn=$('.pause');
 if(btn){btn.textContent=paused?'▶':'Ⅱ';btn.setAttribute('aria-label',paused?'播放動畫':'暫停動畫')}
 observer?.disconnect();
 observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('seen');observer.unobserve(item.target)}}),{threshold:.07});
 all('.chooser,.chapter-inner,.section-head,.dialogue-grid,.duo-preview,.event').forEach(el=>{el.classList.add('reveal');observer.observe(el)});
 setupInvitationPin();
 setClockOffset();
 update()
}
let waiting=false;
function schedule(){
 if(waiting)return;waiting=true;requestAnimationFrame(()=>{waiting=false;update()})
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{setClockOffset();schedule()});
reduced.addEventListener('change',()=>{paused=reduced.matches;setup()});
function showRoute(moveFocus=true){
 $('#impact-detail')?.close();
 document.body.classList.remove('impact-modal-open');
 let route=location.hash.slice(1)||'home';
 const updatedStories={'community-giving':'community-charityguard','government-ambulance':'government-satellite','government-lake':'government-fraudalliance','customer-artwalk':'customer-earthquake','business-harvest':'business-reservation','startup-studio':'startup-appworks','employee-paper':'employee-volunteers'};
 const previousId=route.startsWith('story/')?route.slice(6):'';
 if(updatedStories[previousId]){
   route='story/'+updatedStories[previousId];
   history.replaceState(null,'','#'+route);
 }
 const gallery=stories.find(s=>route==='gallery/'+s.id);
 const badge=stories.find(s=>route==='badge/'+s.id);
 if(badge){selected=badge;route='invitation'}
 if(gallery){selected=gallery;route='invitation'}
 const cardRoute=route.startsWith('card/');
 const story=exhibits.find(s=>route===(cardRoute?'card/':'story/')+s.id);
 const partner=stories.find(s=>route==='partners/'+s.id);
 if(route==='partners')route='invitation';
 if(!story&&!partner&&!root(route)&&route!=='interview')route='home';
 closeNav();
 if(partner)choice=stories.indexOf(partner);
 if(gallery||badge||!(root(lastRoute)&&root(route))){
   if(root(route))stage=gallery?3:badge?2:0;
   disposeCard();
   main.innerHTML=story?storyPage(story):partner?partnersPage():route==='interview'?interviewPage():home();
   if(story){
     const stopCard=setupCard(story),stopWall=setupQuestionWall(story);
     disposeCard=()=>{stopCard();stopWall()};
   }
   setup();
 }
 lastRoute=route;
 mark(story||partner?'invitation':route);
 document.title=(story?story.role+'｜':partner?'全部夥伴故事｜':route==='interview'?'跨時空對談｜':'')+'情義有你・力｜台灣大哥大 30 週年特展';
 const target=story&&cardRoute?$('#keepsake'):['invitation','history','dialog'].includes(route)?$('#'+route):null;
 if(route==='invitation')scrollToInvitation(moveFocus&&scrollY<innerHeight*2?behavior():'instant');
 else if(target)target.scrollIntoView({behavior:moveFocus&&scrollY<innerHeight*2?behavior():'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
 if(moveFocus)(target||$('#view-title,#entry-title,#partners-title'))?.focus({preventScroll:true});
 schedule();
}
function replaceEntrance(nextStage){
 stage=nextStage;
 $('#invitation').outerHTML=entrance();
 setupInvitationPin();
 scrollToInvitation('instant');
 $('#invitation-title').focus({preventScroll:true});
 schedule();
}
function playFootsteps(){
  if(!soundContext || !sound) return;
  soundContext.resume().catch(()=>{});
  const duration=.17;
  for(let i=0;i<4;i++){
    const buffer=soundContext.createBuffer(1,Math.floor(soundContext.sampleRate*duration),soundContext.sampleRate);
    const data=buffer.getChannelData(0);
    for(let j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*Math.exp(-j/data.length*7);
    const source=soundContext.createBufferSource();
    source.buffer=buffer;
    const filter=soundContext.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=240+i*22;
    const gain=soundContext.createGain();
    gain.gain.value=.38;
    source.connect(filter).connect(gain).connect(soundContext.destination);
    source.start(soundContext.currentTime+i*.25);
  }
}

function loadArt(key){
  return new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=reject;
    im.src=art[key];
  });
}
function wrappedText(ctx,text,x,y,maxWidth,lineHeight){
  let line='';
  for(const char of text){
    if(line && ctx.measureText(line+char).width>maxWidth){
      ctx.fillText(line,x,y);
      line='';
      y+=lineHeight;
    }
    line+=char;
  }
  if(line) ctx.fillText(line,x,y);
}
const questionApi='https://taiwanmobile30-qingyi.mighty-harp-8860.chatgpt.site/api/questions';
function questionWall(story){
 return `<section class="question-wall" aria-labelledby="wall-title"><div class="wrap">
  <div class="wall-intro"><p class="kicker">和夥伴一起，繼續 Open Possible</p>
  <h2 id="wall-title">下一個不可能，<wbr>換你出題</h2>
  <p>這個故事，讓你想到哪一道還沒解開的題目？留下你想和台灣大一起解決的問題，讓更多夥伴看見。</p></div>
  <form class="question-form">
   <label for="next-question">我想和台灣大一起解決⋯⋯</label>
   <textarea id="next-question" name="question" rows="3" minlength="8" maxlength="180" required placeholder="例如，如何讓偏鄉長輩不用出遠門，也能學會辨識詐騙？" aria-describedby="question-note"></textarea>
   <div class="question-form-foot"><p id="question-note">問題會公開顯示，請勿填寫個人聯絡資料。</p><span class="question-length">0 / 180</span></div>
   <button class="button" type="submit">留下我的問題</button>
   <p class="wall-status" role="status"></p>
  </form>
  <div class="wall-heading"><h3>夥伴留下的問題</h3><p class="question-total" aria-live="polite">讀取中</p></div>
  <div class="question-list"></div>
  <button class="wall-more" type="button" hidden>看更多問題</button>
 </div></section>`;
}
function setupQuestionWall(story){
 const form=$('.question-form'),input=$('#next-question'),list=$('.question-list');
 const total=$('.question-total'),status=$('.wall-status'),more=$('.wall-more');
 const controller=new AbortController();
 let cursor=null,busy=false,requestId=crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
 function display(items,append){
  if(!append)list.replaceChildren();
  for(const item of items){
   const article=document.createElement('article'),body=document.createElement('p'),meta=document.createElement('div');
   body.textContent=item.question;
   const context=document.createElement('span'),date=document.createElement('time');
   context.textContent=item.project;
   date.dateTime=item.createdAt;date.textContent=new Date(item.createdAt).toLocaleDateString('zh-TW');
   meta.append(context,date);article.append(body,meta);list.append(article);
  }
  if(!list.children.length){const p=document.createElement('p');p.className='wall-empty';p.textContent='這裡還沒有問題。你想邀夥伴一起解決什麼？';list.append(p)}
 }
 async function getPage(append=false){
  const query=cursor&&append?'?before='+encodeURIComponent(cursor):'';
  const response=await fetch(questionApi+query,{signal:controller.signal});
  if(!response.ok)throw Error('load');
  const data=await response.json();
  display(data.items,append);total.textContent='累積 '+data.total+' 道問題';
  cursor=data.next;more.hidden=!cursor;
 }
 input.addEventListener('input',()=>{$('.question-length').textContent=input.value.length+' / 180'});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(busy||!form.reportValidity())return;
  const question=input.value.trim();
  if(question.length<8){status.textContent='請寫下至少 8 個字，讓夥伴更了解你的問題。';return}
  busy=true;const btn=form.querySelector('button');btn.disabled=true;status.textContent='正在留下你的問題⋯⋯';
  try{
   const response=await fetch(questionApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:requestId,question,storyId:story.id}),signal:controller.signal});
   const data=await response.json();
   if(!response.ok)throw Error(data.error||'問題未送出，請稍後再試。');
   input.value='';$('.question-length').textContent='0 / 180';
   requestId=crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
   status.textContent='已收到你的問題，謝謝你邀夥伴一起思考。';
   try{await getPage()}catch{status.textContent+=' 問題牆暫時無法更新，請稍後重新整理。'}
  }catch(error){if(error.name!=='AbortError')status.textContent=error.message==='Failed to fetch'?'問題未送出，請檢查連線後再試。':error.message}
  finally{busy=false;btn.disabled=false}
 });
 more.addEventListener('click',async()=>{
  more.disabled=true;
  try{await getPage(true)}catch(error){if(error.name!=='AbortError')status.textContent='暫時無法載入更多問題，請稍後再試。'}
  finally{more.disabled=false}
 });
 getPage().catch(error=>{if(error.name!=='AbortError'){total.textContent='暫時無法載入';const p=document.createElement('p');p.textContent='問題牆連線中斷，請稍後重新整理。';list.replaceChildren(p)}});
 return ()=>controller.abort();
}

const relayLine='這一步，因你而做到';
let disposeCard=()=>{};
let cardArt;
function cardImages(){
  if(!cardArt)cardArt=Promise.all([loadArt('wave'),loadArt('brand'),$('.footer-marks img:last-child').decode().then(()=>$('.footer-marks img:last-child'))])
    .catch(error=>{cardArt=null;throw error});
  return cardArt;
}
async function makeBadge(story,wish){
  const [wave,brand,gvm]=await cardImages();
  const canvas=document.createElement('canvas');
  canvas.width=1080; canvas.height=1350;
  const ctx=canvas.getContext('2d');
  const [ribbon,foil,leather,d]=markOf(story);
  const ivory='#fff6ea';
  const sans='"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
  function label(text,y,size,color=ivory,weight=700,x=100,max=880){
    ctx.fillStyle=color;
    ctx.font=weight+' '+size+'px '+sans;
    ctx.fillText(text,x,y,max);
  }
  function line(x,y,to,color){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(to,y);
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
  }
  const w=1350*wave.width/wave.height;
  ctx.drawImage(wave,(1080-w)/2,0,w,1350);
  const tone=ctx.createLinearGradient(0,0,0,1350);
  tone.addColorStop(0,leather+'fa');
  tone.addColorStop(.43,leather+'b8');
  tone.addColorStop(.72,'#160e0bd1');
  tone.addColorStop(1,'#100c0bed');
  ctx.fillStyle=tone;ctx.fillRect(0,0,1080,1350);
  ctx.strokeStyle=foil+'aa';ctx.lineWidth=2;ctx.strokeRect(46,46,988,1258);

  // Stitched ribbon and the same emblem the visitor wore into this hall.
  const silk=ctx.createLinearGradient(773,0,934,0);
  silk.addColorStop(0,leather);silk.addColorStop(.18,ribbon);
  silk.addColorStop(.7,ribbon);silk.addColorStop(1,leather);
  ctx.fillStyle=silk;ctx.fillRect(773,0,161,278);
  ctx.strokeStyle=foil;ctx.setLineDash([7,6]);
  ctx.strokeRect(787,-10,133,270);ctx.setLineDash([]);
  ctx.fillStyle=leather;
  for(const radius of [125,111]){
    ctx.beginPath();ctx.arc(854,270,radius,0,2*Math.PI);
    if(radius===125)ctx.fill();
    ctx.lineWidth=radius===125?5:1.5;ctx.stroke();
  }
  ctx.save();ctx.translate(780,196);ctx.scale(2.31,2.31);
  ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(new Path2D(d));ctx.restore();
  ctx.drawImage(brand,100,96,278,278*brand.height/brand.width);
  ctx.drawImage(gvm,410,96,116,116*gvm.naturalHeight/gvm.naturalWidth);
  label('大哥 30，因你而力',248,49,foil);
  ctx.fillStyle=foil;ctx.font='italic 154px Georgia,serif';ctx.fillText('VIP',90,433);
  label(story.role,431,57,ivory,700,392,330);
  line(100,501,980,foil+'94');
  const offset=wish?0:84;
  label(projectNames[story.id],599+offset,40,foil);
  const lines=badgeLines[story.id];
  const size=Math.min(66,Math.floor(880/Math.max(...lines.map(s=>s.length))));
  lines.forEach((s,i)=>label(s,716+offset+i*91,size));
  if(wish){
    label('想對同行的你說',926,33,foil);
    // Two lines of up to 18 full-width characters, even at the input limit.
    ctx.fillStyle=ivory;ctx.font='600 44px '+sans;
    wrappedText(ctx,wish,100,1002,880,62);
  }
  line(100,1134,980,foil+'94');
  label(relayLine,1235,49,foil);
  label('情義有你・力',1233,38,ivory,700,750,230);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export failed')),'image/png'));
}
function setupCard(story){
  const panel=$('#keepsake'), input=$('#wish'), preview=$('.card-proof img');
  const fallback=$('.card-proof figcaption'), status=$('.share-panel .status');
  const download=$('[data-action=download]'), share=$('[data-action=share]');
  const manual=$('.manual-link');
  const title=projectNames[story.id];
  const url='https://nomowho.github.io/taiwanmobile30-qingyi/#story/'+story.id;
  const name='台灣大哥大30週年_VIP識別牌_'+story.role+'_'+title+'.png';
  let revision=0,timer,objectUrl,file;
  async function render(ticket){
    try{
      const wish=input.value.trim();
      const blob=await makeBadge(story,wish);
      if(ticket!==revision)return;
      if(objectUrl)URL.revokeObjectURL(objectUrl);
      objectUrl=URL.createObjectURL(blob);
      preview.src=objectUrl;
      preview.alt=[story.role+' VIP 識別牌',title,badgeLines[story.id].join(''),wish,relayLine].filter(Boolean).join('｜');
      preview.hidden=false;fallback.hidden=true;
      download.disabled=false;
      if(navigator.share&&navigator.canShare){
        file=new File([blob],name,{type:'image/png'});
        try{share.hidden=!navigator.canShare({files:[file]})}catch{share.hidden=true}
        download.classList.toggle('secondary',!share.hidden);
        share.disabled=false;
      }
    }catch{
      if(ticket!==revision)return;
      preview.hidden=true;fallback.hidden=false;
      status.textContent='圖卡製作失敗，請重新整理頁面，或先複製故事連結。';
    }
  }
  function refresh(){
    clearTimeout(timer);
    const ticket=++revision;
    $('#limit').textContent=input.value.length+' / 36';
    status.textContent='';
    download.disabled=share.disabled=true;
    if(ticket===1)render(ticket);
    else timer=setTimeout(()=>render(ticket),140);
  }
  input.addEventListener('input',refresh);
  download.addEventListener('click',()=>{
    const a=document.createElement('a');
    a.href=objectUrl;a.download=name;panel.append(a);a.click();a.remove();
    status.textContent='已開始下載，儲存後即可分享圖卡。';
  });
  share.addEventListener('click',async()=>{
    status.textContent='';
    try{
      // Use the already rendered file while the user gesture is still active.
      await navigator.share({title:'大哥 30，因你而力｜'+title,
        text:[badgeLines[story.id].join(''),input.value.trim(),relayLine,url].filter(Boolean).join('\n'),files:[file]});
    }catch(error){
      if(error.name!=='AbortError')status.textContent='無法開啟分享選單，請先下載圖卡，再貼到社群。';
    }
  });
  $('[data-action=copy-story]').addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(url);
      status.textContent='已複製〈'+title+'〉故事連結。';
    }catch{
      manual.value=url;manual.hidden=false;manual.focus();manual.select();
      status.textContent='請複製下方的故事連結。';
    }
  });
  refresh();
  return ()=>{
    revision++;clearTimeout(timer);
    if(objectUrl)URL.revokeObjectURL(objectUrl);
  };
}

document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link){
    const target=link.getAttribute('href');
    if(target==='#main'){
      event.preventDefault();
      main.focus();
    } else if(target===location.hash || (target==='#home' && location.hash==='')){
      event.preventDefault();
      
      showRoute();
    }
    return;
  }
  const control=event.target.closest('[data-action]');
  if(!control) return;
  switch(control.dataset.action){
    case 'pause': paused=!paused;setup();break;
    case 'pick':
      choice=+control.dataset.i;
      lastRoute='partners/'+stories[choice].id;
      history.replaceState(null,'','#'+lastRoute);
      all('.names button').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
      $('.picked').innerHTML=focusStory(stories[choice]);break;
    case 'topic':
      topicIndex=+control.dataset.i;
      refreshImpact();break;
    case 'decade':impactDecade=+control.dataset.i;refreshImpact();break;
    case 'impact-open':openImpact(+control.dataset.ref);break;
    case 'impact-close':$('#impact-detail').close();break;
    case 'impact-prev':case 'impact-next':{
      const entries=impactEntries(),index=entries.findIndex(r=>r[6]===impactOpenRef);
      const next=entries[index+(control.dataset.action==='impact-next'?1:-1)];
      if(next)openImpact(next[6]);
      break;
    }
    case 'welcome': playFootsteps(); replaceEntrance(1); break;
    case 'reset': replaceEntrance(0); break;
    case 'choose': selected=stories.find(s=>s.id===control.dataset.story); replaceEntrance(2); break;
    case 'doors':
      playFootsteps();
      if(location.hash==='#gallery/'+selected.id)showRoute();
      else location.hash='gallery/'+selected.id;
      break;
    case 'chapter': {
      const section=document.getElementById('chapter-'+control.dataset.chapter);
      section.focus({preventScroll:true});
      section.scrollIntoView({behavior:behavior()});
      break;
    }
    case 'sound': {
      if(!soundContext){
        if(typeof AudioContext!=='function'){
          control.textContent='音效不適用';
          control.disabled=true;
          break;
        }
        soundContext=new AudioContext();
      }
      sound=!sound;
      if(sound) playFootsteps();
      else soundContext.suspend().catch(()=>{});
      control.textContent=sound?'音效已開啟':'開啟音效';
      control.setAttribute('aria-pressed',String(sound));
      break;
    }
  }
});
window.addEventListener('hashchange',()=>showRoute());
if('scrollRestoration' in history) history.scrollRestoration='manual';
showRoute(false);



