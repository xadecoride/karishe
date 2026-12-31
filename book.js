const $ = id => document.getElementById(id);
const book = $('book');
const popup = $('popup');
const inside = $('inside');
const narrow = matchMedia('(max-aspect-ratio: 11/10), (max-width: 700px)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const end = pages.length - 1;
const imagePath = id => window.embedded?.[id] || 'photos/' + id + '.webp';
const action = (name,label) => '<button class="action" data-act="'+name+'">'+label+'</button>';

// Позиции заданы относительно отдельного листа, включая его поля.
// [мотив, центр по горизонтали, центр по вертикали, ширина, поворот]
const decorations = {
  1: [['rose',78,82,24,17], ['tape',82,89,20,-12], ['spark',74,16,10,-8], ['star',84,12,15,12]],
  2: [['heart',16,36,16,-16], ['ink',76,63,20,-5,'27.09.22']],
  3: [['star',20,21,21,-12],['spark',12,32,8,12],['stripHearts',74,53,6,6]],
  4: [['lace',77,59,25,-13],['butterfly',84,58,24,16],['cut',24,63,26,-6,'с любовью']],
  5: [['check',20,66,23,7],['key',18,61,24,-15],['spark',27,53,7,-4]],
  6: [['tape',74,20,28,8],['cut',75,66,18,-7,'снова'],['ink',84,70,13,3,'мы']],
  7: [['heart',83,17,20,14]],
  8: [['books',81,10,23,6]],
  9: [['check',81,19,17,16],['cherries',80,18,19,-6]],
  10:[['cat',84,63,22,10],['ink',79,73,21,-3,'Марсик'],['spark',88,49,7,9]],
  11:[['star',16,68,17,-15],['spark',11,58,7,12]],
  12:[['lace',22,12,30,-12],['shell',87,82,21,17],['cut',74,80,16,-5,'море']],
  13:[['tag',84,20,19,10],['key',72,20,19,-9],['ink',22,64,22,-9,'завтрак']],
  14:[['check',16,69,21,13],['cup',20,69,26,-9],['stripHearts',87,21,6,4]],
  15:[['camera',85,22,23,15],['ink',78,31,20,-7,'плёнка']],
  16:[['butterfly',16,36,21,-26],['butterfly',25,24,12,16]],
  17:[['cherries',85,17,18,13],['cut',77,23,19,-5,'август'],['spark',91,26,6,8]],
  18:[['tape',27,15,32,-10],['star',87,69,17,16],['spark',77,72,7,-6]],
  19:[['gull',72,14,39,-8]],
  20:[['star',83,14,15,6],['spark',70,10,7,9]],
  21:[['check',86,18,20,-9],['butterfly',82,19,19,13],['spark',69,18,6,-14]],
  22:[['tape',30,11,24,-18],['ink',78,69,20,-5,'5 из 5'],['star',89,63,14,14]],
  24:[['gull',49,14,42,6]],
  25:[['lace',20,66,29,8],['cup',19,65,25,-12],['cut',23,72,18,-7,'кофе']],
  26:[['heart',80,80,17,14],['spark',67,83,8,9]],
  27:[['heart',80,67,17,10],['stripHearts',20,23,6,-6],['ink',72,72,19,-4,'вдвоём']],
  28:[['check',82,21,17,-11],['scissors',84,25,22,19],['spark',12,60,10,8]],
  29:[['check',19,64,23,-14],['bow',16,62,23,-18],['cut',23,69,24,4,'вместе']],
  30:[['books',81,18,23,8],['ink',79,25,18,-6,'4 года'],['spark',91,23,6,3]],
  31:[['camera',22,27,24,-14],['cut',33,32,16,6,'щёлк']],
  32:[['cherries',83,65,19,18],['tape',70,15,24,7],['heart',78,14,13,-13]],
  33:[['pumpkin',81,66,23,9],['spark',89,54,9,-12]],
  34:[['spark',16,18,12,10],['star',84,57,16,-9]],
  35:[['star',81,20,23,15],['spark',91,31,9,-14],['ink',24,65,21,-7,'декабрь']],
  36:[['bow',19,15,22,-16],['lace',74,67,35,-4],['heart',84,64,15,16]],
  37:[['fir',83,65,24,12],['bow',84,70,15,-9]],
  38:[['star',18,64,20,-11],['spark',11,54,8,14],['cut',27,68,22,-6,'Москва']],
  39:[['fir',74,16,24,6],['star',23,75,21,-16],['spark',37,81,8,7]],
  40:[['bow',51,10,19,-6],['rose',83,86,17,24],['lace',79,92,24,-13],['stripHearts',15,48,6,-4]]
};
function stickerImage(name) {
  return '<img src="'+(window.embedded?.[name] || 'stickers/'+name+'.webp')+'" alt="">';
}
function stickers(index) {
  return (decorations[index] || []).map(([name,x,y,width,angle,label]) => {
    const placement = 'left:'+x+'%;top:'+y+'%;width:'+width+'%;rotate:'+angle+'deg';
    const paper = {tape:'',spark:'',tag:'3',check:'',lace:'',stripHearts:'♥ ♥ ♥',cut:label,ink:label};
    const art = paper[name] ?? stickerImage(name);
    return '<span class="sticker motif-'+name+'" aria-hidden="true" style="'+placement+'">'+art+'</span>';
  }).join('');
}

function sheet(index) {
  const page = pages[index];
  const type = page.type || '';
  if (!index) return '<button class="cover" data-act="start" aria-label="Открыть книгу"><span class="ribbon"></span><span class="title">Карише</span><span class="frame"><img src="photos/g4.webp" alt="Мы над облаками в Гомисмте"></span><span class="signature">от Дани <i>♡</i></span></button>';
  let body = page.title ? '<h2>'+page.title+'</h2>' : '';
  if (type==='calendar') body += '<button data-act="note" class="calendar">пн　 вт　 ср<br>26 <b>27</b> 28</button>';
  if (type==='date') body += '<button data-act="newyear" class="tear">31<small>Перевернуть листок ↗</small></button>';
  if (type==='letter') body += '<button data-act="note" class="envelope" aria-label="Открыть конверт"><span>♥</span></button>';
  if (page.photo) body += '<button class="print" data-act="zoom" aria-label="Рассмотреть фотографию"><img src="'+imagePath(page.photo)+'" alt="'+(page.caption||page.title||'Фотография из альбома')+'"></button>';
  if (page.caption) body += '<div class="caption">'+page.caption+'</div>';
  if (page.text) body += '<p>'+page.text+'</p>';
  if (page.action) body += action('note',page.action);
  if (type==='light') body += action('light','Зажечь гирлянду');
  if (type==='collage') body += action('collage','Собрать коллаж');
  if (type==='strip') body += action('strip','Вытянуть снимки');
  const layouts = {
    k1:'snapshot', k2:'snapshot', g1:'film', g15:'film', d4:'film',
    k6:'portrait', g16:'portrait', g6:'portrait', d12:'portrait',
    g12:'sunset', k10:'blue', r12:'night', r3:'scrap', g7:'scrap',
    d3:'scrap', r6:'scrap', g21:'snapshot', g2:'snapshot', g3:'snapshot'
  };
  const layout = layouts[page.photo] || '';
  if (type==='light') body = body.replace('</button>', '<span class="lights"></span></button>');
  return '<article data-index="'+index+'" class="'+layout+' '+type+' '+(page.photo?'':'plain')+'">'+body+stickers(index)+'<small class="folio">'+index+'</small></article>';
}

// У старого и нового разворота один корешок. При повороте видна только
// лицевая или оборотная сторона листа, а страницы под ним остаются на месте.
let finishTurn;
function turnPage(oldLeaves, forward) {
  const spread = oldLeaves.length === 2;
  const animations = [];
  const duration = spread ? 640 : 430;
  const direction = forward ? -1 : 1;
  const oldFace = forward ? oldLeaves.at(-1) : oldLeaves[0];
  const newFace = forward ? book.firstElementChild : book.lastElementChild;
  const flat = 'perspective(calc(var(--w) * 11)) rotateY(0deg)';
  const fold = side => 'perspective(calc(var(--w) * 11)) rotateY(' + side * 90 + 'deg)';

  function animateLeaf(leaf, stack, frames) {
    leaf.style.zIndex = stack;
    const animation = leaf.animate(frames, {
      duration, easing: 'cubic-bezier(.36,.1,.24,1)', fill: 'both'
    });
    animations.push(animation);
  }

  for (const leaf of oldLeaves) {
    leaf.classList.add('turning');
    leaf.inert = true;
    book.append(leaf);
  }
  if (spread) {
    animateLeaf(oldFace, 4, [
      {transform:flat, filter:'brightness(1)'},
      {transform:fold(direction), filter:'brightness(.78)', offset:.5},
      {transform:fold(direction), filter:'brightness(.78)'}
    ]);
    animateLeaf(newFace, 3, [
      {transform:fold(-direction), filter:'brightness(.78)'},
      {transform:fold(-direction), filter:'brightness(.78)', offset:.5},
      {transform:flat, filter:'brightness(1)'}
    ]);
  } else {
    // На телефоне при движении назад предыдущая страница опускается на текущую.
    const frames = [
      {transform:flat, filter:'brightness(1)'},
      {transform:fold(-1), filter:'brightness(.8)'}
    ];
    animateLeaf(forward ? oldFace : newFace, 3, forward ? frames : frames.reverse());
  }
  function cleanUp() {
    animations.forEach(animation => animation.cancel());
    oldLeaves.forEach(leaf => leaf.remove());
    newFace.style.removeProperty('z-index');
    finishTurn = undefined;
  }
  finishTurn = cleanUp;
  animations[0].onfinish = () => {
    if (finishTurn === cleanUp) cleanUp();
  };
}

function render(index, animate=true) {
  finishTurn?.();
  book.getAnimations().forEach(animation => animation.cancel());
  const previous = current;
  const oldLeaves = Array.from(book.children);
  const oldLayout = book.className;
  const double = !narrow.matches && index > 0 && index < end - 1;
  current = double && index % 2 === 0 ? index - 1 : index;
  const last = current + (double ? 1 : 0);
  book.className = double ? 'spread' : current ? 'single' : 'closed';
  book.innerHTML = sheet(current) + (double ? sheet(last) : '');
  $('back').hidden = !current;
  $('count').hidden = !current;
  $('count').textContent = (double ? current+'–'+last : current)+' / '+end;
  $('next').textContent = !current ? 'Открыть книгу' : current===end ? 'К обложке' : current===end-1 ? '1 января →' : '→';
  $('next').setAttribute('aria-label',current===end?'К обложке':current?'Дальше':'Открыть книгу');
  document.body.classList.toggle('reading',!!current);
  if (animate && !motion.matches && previous !== current) {
    if (oldLayout === book.className) {
      turnPage(oldLeaves,current > previous);
    } else if (current) {
      // Обложка, разворот и отрывной календарь имеют разную ширину.
      book.animate([
        {clipPath:'inset(0 26% 0 26% round 8px)',opacity:.65},
        {clipPath:'inset(-12% -12% -12% -12% round 8px)',opacity:1}
      ],{duration:420,easing:'ease-out'});
    }
  }
  for (const nextPage of pages.slice(last+1,last+3)) {
    if (nextPage.photo) new Image().src = imagePath(nextPage.photo);
  }
}

function next() {
  render(current===end ? 0 : current + (book.classList.contains('spread') ? 2 : 1));
}
function back() { if (current) render(current-1); }
function readNote(page) {
  if (page.type !== 'letter') {
    show('note', '<p>'+page.note+'</p>');
    return;
  }
  show('note personal',
    '<div class="letters" role="group" aria-label="В конверте">'+
    '<button data-letter="note" aria-pressed="true">Письмо</button>'+
    '<button data-letter="poem" aria-pressed="false">Стихи</button></div>'+
    '<section id="message" aria-live="polite"></section>');
  selectLetter('note');
}
function selectLetter(kind) {
  const verse = kind === 'poem';
  const paragraphs = pages[end][kind].split('\n\n');
  const greeting = paragraphs.shift();
  const signature = paragraphs.pop();
  popup.classList.toggle('verse', verse);
  inside.querySelectorAll('.letters button').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.letter===kind));
  });
  $('message').innerHTML = '<h2>'+greeting+'</h2><p>'+paragraphs.join('\n\n')+'</p>'+
    (verse ? catPhotos() : '') + '<div class="sign">'+signature+'</div>'+
    (verse ? '' : '<button class="postscript" data-letter="poem">А ещё я написал тебе стихи ♡</button>');
  popup.scrollTop=0;
}

function catPhotos() {
  const prints = [['g18','К морю'],['k7','К круглому окну'],['k5','К нам с Марсиком']];
  const buttons = prints.map(([photo,label],index)=>
    '<button data-seat="'+index+'" aria-label="'+label+'" aria-pressed="'+(index===2)+'">'+
    '<img src="'+imagePath(photo)+'" alt=""></button>').join('');
  return '<div class="cat-pics" role="group" aria-label="Куда посадить кота?">'+buttons+
    '<span class="traveller">'+stickerImage('cat')+'</span></div>'+
    '<small>Нажми на фото, чтобы пересадить кота</small>';
}

function show(kind,html) {
  popup.className=kind;
  inside.innerHTML=html;
  popup.showModal();
  popup.scrollTop=0;
}
$('back').onclick=back;
$('next').onclick=next;
$('close').onclick=()=>popup.close();
popup.onclick=e=>{if(e.target===popup)popup.close()};
$('menu').onclick=()=>{
  const links=pages.map((p,i)=>p.chapter||!i?'<button data-go="'+i+'">'+(p.chapter||'Обложка')+'</button>':'').join('');
  show('contents','<h2>Главы</h2>'+links);
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
document.onfullscreenchange=()=>{
  const label=document.fullscreenElement?'Свернуть':'На весь экран';
  $('full').title=label;
  $('full').setAttribute('aria-label',label);
};
book.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const page=pages[button.closest('article')?.dataset.index];
  switch(button.dataset.act){
    case 'start': next(); break;
    case 'zoom': show('zoom','<img alt="Фото крупным планом" src="'+imagePath(page.photo)+'">'); break;
    case 'note':
      if (page.type==='letter' && !motion.matches) {
        const envelope = button.parentElement.querySelector('.envelope');
        envelope.classList.add('opened');
        setTimeout(()=>{
          envelope.classList.remove('opened');
          if (envelope.isConnected && !envelope.closest('.turning') && !popup.open) readNote(page);
        },600);
      } else {
        readNote(page);
      }
      break;
    case 'light':
      button.textContent=button.parentElement.classList.toggle('lit')?'Погасить гирлянду':'Зажечь гирлянду';
      break;
    case 'strip':
      button.parentElement.classList.toggle('out');
      button.textContent=button.parentElement.classList.contains('out')?'Спрятать снимки':'Вытянуть снимки';
      break;
    case 'collage': openCollage(); break;
    case 'newyear':next();break;
  }
};
inside.onclick=e=>{
  const button = e.target.closest('button');
  if (button?.dataset.letter) {
    const kind = button.dataset.letter;
    selectLetter(kind);
    inside.querySelector('.letters [data-letter="'+kind+'"]').focus({preventScroll:true});
  }
  if (button?.dataset.seat) {
    const group = button.parentElement;
    group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    group.style.setProperty('--seat',button.dataset.seat);
  }
  const target=e.target.dataset.go;
  if(target!==undefined){popup.close();render(Number(target))}
  if(popup.className==='zoom')popup.close();
};
document.onkeydown=e=>{
  if(popup.open)return;
  if(e.key==='ArrowRight')next();
  if(e.key==='ArrowLeft')back();
  if(e.key==='Home')render(0);
};
let touch;
$('stage').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
$('stage').ontouchend=e=>{
  if(!touch || window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.3)) dx<0?next():back();
  touch=null;
};
narrow.onchange=()=>render(current,false);
render(0,false);

// Координаты хранятся в долях листа, чтобы коллаж сохранял вид при повороте телефона.
function openCollage(){
  show('craft','<h2>Наш коллаж</h2><canvas width="900" height="1000"></canvas><p>Перетаскивай снимки и сердечко</p><button id="reset">Сначала</button> <a download="Мы.png">Скачать</a>');
  const canvas=inside.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const initial=()=>[['k1',.32,.29,-.12],['g21',.68,.46,.13],['d4',.36,.71,-.07],['heart',.73,.8,.14]];
  let items=initial();
  try{items=JSON.parse(localStorage.getItem('ourCollage'))||items}catch{}
  const images={};
  function draw(){
    ctx.fillStyle='#fff4de';
    ctx.fillRect(0,0,900,1000);
    for(const [id,x,y,angle] of items){
      ctx.save();
      ctx.translate(x*900,y*1000);
      ctx.rotate(angle);
      ctx.shadowColor='#492e233b';ctx.shadowBlur=15;
      if(id==='heart'){
        ctx.fillStyle='#bd4044';ctx.font='160px serif';ctx.textAlign='center';ctx.fillText('♥',0,50);
      }else{
        ctx.fillStyle='white';ctx.fillRect(-240,-190,480,380);
        if(images[id]?.naturalWidth)ctx.drawImage(images[id],-224,-174,448,336);
      }
      ctx.restore();
    }
  }
  for(const [id] of items){
    if(id==='heart')continue;
    const img=images[id]=new Image();
    img.onload=draw;img.src=imagePath(id);
  }
  function save(){
    try{localStorage.setItem('ourCollage',JSON.stringify(items))}catch{}
  }
  const pos=e=>[e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight];
  let drag;
  canvas.onpointerdown=e=>{
    const [x,y]=pos(e);
    const i=items.findLastIndex(([id,a,b])=>Math.abs(a-x)<(id==='heart'?.1:.27)&&Math.abs(b-y)<(id==='heart'?.1:.19));
    if(i<0)return;
    const item=items.splice(i,1)[0];items.push(item);
    drag=[x-item[1],y-item[2]];
    canvas.setPointerCapture(e.pointerId);draw();
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const item=items.at(-1);
    pos(e).forEach((value,i)=>item[i+1]=Math.min(.93,Math.max(.07,value-drag[i])));
    draw();
  };
  canvas.onlostpointercapture=()=>{drag=null;save()};
  $('reset').onclick=()=>{items=initial();draw();save()};
  inside.querySelector('a').onclick=e=>{
    try{e.currentTarget.href=canvas.toDataURL()}catch{e.preventDefault();inside.querySelector('p').textContent='Не получается скачать коллаж. Сделай снимок экрана, чтобы сохранить его.'}
  };
  draw();
}
