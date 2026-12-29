'use strict';
const $=k=>document.getElementById(k),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),C=Core,day=C.today,stamp=d=>d?d.split('-').reverse().join('.'):''; 
const glyphs=[
 'M21 12a9 9 0 1 1-9-9m5 0v4h4m-4 0-5 5m4 0a4 4 0 1 1-4-4',
 'M4 6l2 2 3-4m3 2h8M4 13l2 2 3-4m3 2h8M4 20h16',
 'M3 6h18v15H3zM7 3v5m10-5v5M3 11h18m-13 5h2m4 0h2',
 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 'M4 20V10m8 10V4m8 16v-7',
 'M4 12h1m6 0h1m6 0h1'
];
const icon=i=>'<b aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(i===6?3:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg></b>';
const demo=()=>({format:1,tasks:[C.make('Собрать портфолио',{key:true,next:'Выбрать три работы для показа',group:'Проекты',plan:day(),steps:[{name:'Отобрать примеры',ok:false},{name:'Описать результат каждой работы',ok:false}]}),C.make('Подготовить встречу',{next:'Записать вопросы к обсуждению',group:'Работа'}),C.make('Разобрать заметки',{group:'Изучение',urg:2}),C.make('Проверить ответ на заявку',{group:'Проекты',wait:'Ответ на письмо',review:day()})]});
let installEvent=null;
let lastDay=day(),localSnapshot=null;
let localKey='tpv.device.1',data,cloud=false,busy=false,view=0,selected=day(),toastId,prefs={},locked=false;
try{localSnapshot=localStorage.getItem(localKey);data=C.valid(JSON.parse(localSnapshot)??demo());prefs=JSON.parse(localStorage.getItem('tpv.style'))||{}}catch{data=demo();locked=true;warning('Хранилище недоступно или повреждено. Запись на устройство остановлена.')}
function warning(t){$('error').hidden=!t;$('error').textContent=t}
function say(t){clearTimeout(toastId);$('toast').hidden=false;$('toast').textContent=t;toastId=setTimeout(()=>$('toast').hidden=true,3300)}
function fail(e){if($('modal').open)$('issue').textContent=e.message;else warning(e.message)}
const tasks=()=>data.tasks,find=id=>tasks().find(t=>t.id===id);
async function commit(list){
 if(busy)throw Error('Дождись сохранения');let next=C.valid({format:1,tasks:list});busy=true;
 try{if(cloud)next=await Cloud.save(next);else{if(locked)throw Error('Хранилище недоступно');if(localStorage.getItem(localKey)!==localSnapshot)throw Error('Список изменён в другой вкладке. Перезагрузи страницу.');let encoded=JSON.stringify(next);localStorage.setItem(localKey,encoded);localSnapshot=encoded}
 data=next;warning('');render();return true}finally{busy=false}
}
function put(t){return commit(find(t.id)?tasks().map(x=>x.id===t.id?t:x):[...tasks(),t])}
function art(){
 const canvas=$('sky');if(!canvas)return;let ctx=canvas.getContext('2d'),w=canvas.width=1680,h=canvas.height=960;if(!w||!h||!ctx)return;
 let seed=46,random=()=>((seed=seed*16807%2147483647)/2147483647);
 const glow=(x,y,r,c)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
 ctx.fillStyle='#090d22';ctx.fillRect(0,0,w,h);glow(w*.75,h*.7,w*.59,'#6246c6');glow(w*.95,h*.04,h*.83,'#17608c');
 for(let i=0;i<650;i++){let x=random()*w,y=random()*h;ctx.fillStyle='rgba(213,236,255,'+random()+')';ctx.fillRect(x,y,2,2);if(i%27===0)glow(x,y,8,'#cffcff')}
 let x=w*.69,y=h*.19,r=h*.155;ctx.translate(x,y);ctx.rotate(-.35);glow(0,0,r*1.55,'#78cfff');
 function rings(front){for(let i=0;i<95;i++){let a=r*(1.14+random()*.86);ctx.strokeStyle='rgba(167,195,255,'+random()*.32+')';ctx.lineWidth=random()*3;ctx.beginPath();ctx.ellipse(0,0,a,a*.21,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke()}}
 rings(false);let g=ctx.createRadialGradient(r*.4,r*.4,r*.2,0,0,r);[['0','#070c20'],['.59','#121837'],['.83','#434886'],['.964','#778eed'],['1','#b7ffff']].forEach(([v,c])=>g.addColorStop(+v,c));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.save();ctx.clip();for(let j=0;j<190;j++){ctx.fillStyle='rgba(115,151,255,'+random()*.067+')';ctx.fillRect(-r,(random()*2-1)*r,r*2,random()*5)}ctx.restore();rings(true);glow(-r*.55,-r*.81,r*.36,'#b8ffff')
}
const views=['Мои задачи','Календарь','Статистика'],priority=['Высокий','Средний','Низкий'];
const accents={mint:['Мята','#82efd4','#006756'],violet:['Ирис','#c0afff','#6440ad'],blue:['Лёд','#93cdff','#165997'],rose:['Роза','#ffacca','#a62860'],amber:['Жёлтый','#ffdb56','#805300'],coral:['Коралл','#ff9986','#a73622'],lime:['Лайм','#c5ee7a','#476600'],aqua:['Бирюза','#62e4fc','#006377'],plum:['Сирень','#e3adff','#81319b'],ruby:['Рубин','#ff8fa7','#ae1e43'],green:['Трава','#8be8a2','#126530'],indigo:['Индиго','#a8baff','#3547a0']};
let filter='open',period=day().slice(0,7);
const btn=(label,act,id='',cl='')=>'<button type="button" class="'+cl+'" data-act="'+act+'" data-id="'+esc(id)+'">'+label+'</button>';
const study=t=>t.study??(t.group==='Изучение');
const status=t=>!C.open(t)?(t.status===2?'Выполнено':'Отменено'):C.blocked(t,tasks())?'Нужно дождаться':['К выполнению','В работе','','Перенесено','','На паузе'][t.status];
const human=(date,opts={day:'numeric',month:'short'})=>new Date(date+'T12:00:00').toLocaleDateString('ru',opts);
const overdue=t=>C.open(t)&&t.due&&t.due<day();
const scheduled=(t,d)=>[t.plan,t.review,t.due].includes(d);
const matches={
 open:t=>C.open(t),today:t=>C.open(t)&&scheduled(t,day()),working:t=>t.status===1,paused:t=>t.status===5,
 waiting:t=>C.open(t)&&C.blocked(t,tasks()),study:t=>C.open(t)&&study(t),late:overdue,done:t=>t.status===2,cancel:t=>t.status===4
};
const labels={open:'Открытые',today:'На сегодня',working:'В работе',paused:'На паузе',waiting:'Жду ответа',study:'Изучение',late:'Просрочено',done:'Готово',cancel:'Отменено'};
const themes=[['night','Космос'],['aurora','Сияние'],['black','Тёмная'],['light','Светлая'],['custom','Моё фото']];
const palette=()=>Object.entries(accents).map(([k,v])=>[k,v[0]]);
const skyColors=['#24efbe','#ac72ff','#409cff','#ff66a3','#ffce0d','#ff714b','#b2ec28','#23d6ff','#da75ff','#ff3559','#35e578','#6882ff'];
const pigment=k=>skyColors[Object.keys(accents).indexOf(k)]||'#ac72ff';
function apply(o=prefs){
 const theme=o.theme||'night',light=theme==='light',accent=o.accent||'violet',style=document.body.style;
 const a=accents[accent]||accents.violet;
 document.body.className=[theme,o.glass===false?'':'glass',o.frost||'medium'].join(' ');
 const set=(k,v)=>style.setProperty('--'+k,v);
 set('a',a[light?2:1]);set('dye',pigment(accent));set('wash',pigment(o.tint||accent));
 set('strength',String((o.tintMode==='original'?0:o.strength??93)/100));
 set('veil',String((o.shade??27)/100));set('x',(o.x??50)+'%');set('y',(o.y??45)+'%');set('scale',(o.zoom??100)/100);
 set('photo',theme==='custom'&&o.wall?'url("'+o.wall+'")':'none');
}
function original(){
 const canvas=$('sky');
 if(!canvas?.getContext||document.getElementById('seed'))return;
 art();if(canvas.toDataURL)document.body.style.setProperty('--space','url('+canvas.toDataURL('image/webp',.93)+')')
}
const slider=(name,label,value,min=0,max=100)=>'<label class="slider">'+label+'<output>'+value+'%</output><input type="range" name="'+name+'" value="'+value+'" min="'+min+'" max="'+max+'"></label>';
let preview=null;
function cancelPreview(){
 if(!preview)return;
 preview=null;apply();$('modal').className='';$('fields').oninput=null;$('fields').onchange=null;
}
async function localPhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25000000)throw Error('Выбери PNG, JPG или WebP до 25 МБ');
 const img=await createImageBitmap(file);
 try{
  const canvas=document.createElement('canvas');
  for(const limit of [2200,1700,1280,960]){
   const ratio=Math.min(1,limit/Math.max(img.width,img.height));
   canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   const value=canvas.toDataURL('image/webp',.9);
   if(value.length<1400000&&value.startsWith('data:image/'))return value
  }
  throw Error('Выбери изображение меньшего размера')
 }finally{img.close()}
}
function settings(){
 const o={theme:'night',accent:'violet',strength:93,shade:27,zoom:100,x:50,y:45,frost:'medium',...prefs};
 if(o.flat)o.theme='black';
 const swatches=Object.entries(accents).map(([k,v])=>'<label title="'+v[0]+'"><input type="radio" name="accent" value="'+k+'" aria-label="'+v[0]+'" '+(o.accent===k?'checked':'')+'><span style="--tone:'+pigment(k)+'"></span></label>').join('');
 modal('Оформление',
 '<div class="appearance"><div class="sample"><div class="landscape"></div><div class="sampleText">'+icon(2)+'<strong>Мои задачи</strong><span>Предпросмотр</span></div></div>'+
 '<div class="choices">'+sel('theme','Тема',o.theme,themes)+'<fieldset><legend>Цвет интерфейса</legend><div class="colors">'+swatches+'</div></fieldset></div></div>'+
 '<section id="photoBox">'+input('wall','Фотография на устройстве','','file','accept="image/jpeg,image/webp,image/png"')+'</section>'+
 '<div id="tintBox">'+sel('tint','Цвет фона',o.tintMode==='original'?'original':o.tint||'follow',[['follow','В цвет интерфейса'],['original','Исходные цвета'],...palette()])+
 '<div class="cols">'+slider('strength','Тонировка',o.strength)+slider('shade','Затемнение',o.shade,0,85)+'</div>'+
 '<details><summary>Масштаб и положение</summary>'+slider('zoom','Масштаб',o.zoom,100,200)+slider('x','По горизонтали',o.x)+slider('y','По вертикали',o.y)+'</details></div>'+
 '<div class="cols">'+sel('frost','Стекло',o.glass===false?'off':o.frost,[['off','Выключено'],['soft','Прозрачное'],['medium','Матовое'],['strong','Плотное']])+
 '<div class="inline">'+btn('Сбросить','defaults')+'</div></div><div class="inline">'+btn('Мои данные','space')+btn('Установка TPV','installInfo')+btn('Помощь','help')+'</div>',
 async f=>{
  if(preview!==o)return false;
  if(o.theme==='custom'&&!o.wall)throw Error('Сначала выбери фотографию');
  try{localStorage.setItem('tpv.style',JSON.stringify(o))}catch{throw Error('Не хватило места. Попробуй фотографию меньшего размера.')}
  prefs={...o};cancelPreview();render()
 },'Применить');
 if(!$('form').elements)return;
 preview=o;$('modal').className='dress';
 const form=$('form').elements;
 function update(){
  if(preview!==o)return;
  o.theme=form.theme.value;o.accent=form.accent.value;
  o.tintMode=form.tint.value==='original'?'original':'color';
  o.tint=accents[form.tint.value]?form.tint.value:'';
  o.flat=false;o.glass=form.frost.value!=='off';o.frost=form.frost.value;
  for(const k of ['strength','shade','zoom','x','y']){
   o[k]=+form[k].value;form[k].previousElementSibling.textContent=o[k]+'%'
  }
  form.strength.disabled=o.tintMode==='original';
  $('photoBox').hidden=o.theme!=='custom';$('tintBox').hidden=['light','black'].includes(o.theme);
  apply(o)
 }
 $('fields').oninput=update;
 $('fields').onchange=async e=>{
  if(e.target!==form.wall||!form.wall.files.length)return;
  try{
   const value=await exclusiveRequest(()=>localPhoto(form.wall.files[0]));
   if(preview!==o)return;
   o.wall=value;form.tint.value='original';$('issue').textContent='';update()
  }catch(err){fail(err)}
 };
 update()
}
const topics=['Входящие','Работа','Дом','Здоровье','Финансы','Покупки','Учёба','Спорт','Семья','Транспорт','Проекты','Личное','Отдых','Технологии'];
const aliases={'Изучение':'Учёба'};
const topic=t=>Object.hasOwn(aliases,t.group)?aliases[t.group]:t.group;
const rules=[
 ['Здоровье',/врач|клиник|больниц|стоматолог|дерматолог|анализы|лекарств|аптек|поликлиник|терапевт/],
 ['Спорт',/трениров|пробеж|спортзал|фитнес|плавани/],
 ['Транспорт',/автомоб|машин|права|гибдд|осаго|шиномонтаж|автосервис/],
 ['Учёба',/изуч|прочита|урок|экзамен|лекци|курс |вебинар/],
 ['Финансы',/оплат|плат[её]ж|кредит|долг|налог|бюджет|сч[её]т/],
 ['Работа',/клиент|заказчик|собеседован|резюме|ваканси|совещан|отч[её]т/],
 ['Дом',/убор|убрать|ремонт|помыть|починить|квартир/],
 ['Покупки',/купить|заказать|магазин|покупк/],
 ['Семья',/маме|маму|папе|папу|родител|брату/],
 ['Отдых',/отпуск|отдохн|отель|кинотеатр|путешеств/]
];
function plusDays(n){const d=new Date();d.setDate(d.getDate()+n);return day(d)}
function parseTask(value){
 const s=value.toLowerCase();
 const date=s.match(/(?:^|\s)([0-3]?\d)\.([01]?\d)(?:\.(\d{4}))?(?=\s|$|[,!])/);
 const clock=s.match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/);
 let plan=/послезавтра/.test(s)?plusDays(2):/завтра/.test(s)?plusDays(1):/сегодня/.test(s)?day():'';
 if(date){
  const d=new Date(+(date[3]||new Date().getFullYear()),+date[2]-1,+date[1]);
  if(!date[3]&&day(d)<day())d.setFullYear(d.getFullYear()+1);
  if(d.getMonth()+1===+date[2]&&d.getDate()===+date[1])plan=day(d)
 }
 const weekday=['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'].findIndex(x=>s.includes(x));
 if(!plan&&weekday!==-1)plan=plusDays((weekday-new Date().getDay()+7)%7);
 return {plan:plan||(clock?day():''),time:clock?clock[1].padStart(2,'0')+':'+clock[2]:'',
  urg:/не\s*срочно|потом|когда-нибудь/.test(s)?2:/срочно|важно|!!/.test(s)?0:null,
  group:rules.find(([,re])=>re.test(s))?.[0]||'',study:/изуч|урок|лекци|вебинар/.test(s)}
}
function smartForm(t,exists){
 const f=$('form').elements;if(!f)return;
 const original={},manual=new Set();
 for(const k of ['urg','group','plan','time','study'])original[k]=k==='study'?f[k].checked:f[k].value;
 if(t.plan)manual.add('plan');
 if(t.group!=='Входящие')manual.add('group');
 if($('filter').value)manual.add('urg');
 if(t.study)manual.add('study');
 function sync(){
  const g=f.group.value;
  $('customGroup').hidden=g!=='__new';f.customGroup.required=g==='__new'
 }
 function suggest(){
  const parsed=parseTask(f.title.value),changed=[];
  for(const k of Object.keys(original)){
   if(manual.has(k))continue;
   let v=parsed[k];if(v===''||v===null||v===false)v=original[k];
   if(k==='study')f[k].checked=v;else f[k].value=v;
   if(String(v)!==String(original[k]))changed.push(({urg:'приоритет',time:'время',plan:'дата',group:'раздел',study:'метка'})[k])
  }
  $('suggested').textContent=changed.length?'Из названия · '+changed.join(', '):'';
  sync()
 }
 $('fields').oninput=e=>{
  const k=e.target.name;
  if(k==='title'&&!exists){suggest();return}
  if(Object.hasOwn(original,k))manual.add(k);
  if(k==='time'&&f.time.value&&!f.plan.value){f.plan.value=day();manual.add('plan')}
  if(k==='plan'&&!f.plan.value){f.time.value='';manual.add('time')}
  sync()
 };
 sync()
}
function setPlan(t){
 modal('Когда выполнить?', '<h3>'+esc(t.title)+'</h3>'+dateChips()+'<div class="cols">'+input('plan','Дата',t.plan||(view===1?selected:day()),'date','required')+input('time','Время',t.time||'','time')+'</div>'+
 (t.plan?'<div class="inline">'+btn('Снять с календаря','move',t.id)+'</div>':''),async f=>{
  const plan=f.get('plan'),time=f.get('time');
  await put({...t,plan,time,moves:t.moves+Number(!!t.plan&&plan!==t.plan),log:[...t.log,day()+' · Запланировано на '+stamp(plan)+' '+time].slice(-80)});
  selected=plan;render();say('В расписании · '+stamp(plan)+(time?' в '+time:''))
 },'Сохранить дату')
}
const dateChips=()=>'<div class="inline shortcuts">'+btn('Сегодня','setday','0')+btn('Завтра','setday','1')+btn('Через неделю','setday','7')+'</div>';
function calendarRow(t){
 const when=[t.plan===selected?t.time||'Без времени':'',t.review===selected?'Проверка':'',t.due===selected?'Срок':''].filter(Boolean).join(' · ');
 return '<article class="card slot p'+t.urg+'"><time>'+esc(when)+'</time>'+
 btn('<span class="name">'+esc(t.title)+'</span><small>'+esc(topic(t))+' · '+status(t)+'</small>','edit',t.id,'info')+
 (C.open(t)?btn(t.plan?'Перенести':'Выбрать дату','plan',t.id):'')+'</article>'
}
function duration(ms){
 let v=Math.floor(ms/1000);
 return [Math.floor(v/3600),Math.floor(v/60)%60,v%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function tick(){
 for(const e of document.querySelectorAll?.('[data-clock]')||[]){
  const t=find(e.dataset.clock);
  if(t)e.textContent=duration(C.elapsed(t))
 }
}
function card(t){
 const active=t.status===1,blocked=C.blocked(t,tasks()),open=C.open(t);
 const hints=[topic(t),study(t)&&t.group!=='Изучение'?'Изучение':'',t.plan?'План '+human(t.plan)+(t.time?' · '+t.time:''):'',t.due?'Срок '+human(t.due):'',t.review?'Проверить '+human(t.review):'',t.steps.length?'Шаги '+t.steps.filter(s=>s.ok).length+'/'+t.steps.length:'',t.done?'Готово '+human(t.done):''].filter(Boolean);
 const info=blocked&&open?(t.wait||'Сначала · '+find(t.dep)?.title):t.next||t.steps.find(s=>!s.ok)?.name;
 const clock=(active||t.spent)?'<span data-clock="'+t.id+'">'+duration(C.elapsed(t))+'</span>':'';
 const name='<span class="name">'+(t.key?'<span class="star">★ </span>':'')+esc(t.title)+'</span>';
 const state='<span class="state">'+status(t)+'</span>';
 const right='<select class="prio" data-priority="'+t.id+'" aria-label="Приоритет — '+esc(t.title)+'">'+priority.map((v,n)=>'<option value="'+n+'" '+(n===t.urg?'selected':'')+'>'+v+'</option>').join('')+'</select>';
 const controls=open?(blocked?(t.wait?btn('Ответ получен','release',t.id):btn('Что мешает?','edit',t.id)):btn(active?'Ⅱ Пауза':t.status===5?'Продолжить':'В работу','start',t.id,'work'))+btn('Завершить','toggle',t.id,'complete'):btn('Вернуть','toggle',t.id);
 return '<article class="card p'+t.urg+(active?' active':'')+(open?'':' closed')+'" data-row="'+t.id+'">'+
 btn('<span class="meta">'+state+clock+'<span class="'+(overdue(t)?'late':'')+'">'+esc(hints.join('  ·  '))+'</span></span>'+name+(info?'<small>'+esc(info)+'</small>':''),'edit',t.id,'info')+
 '<div class="actions">'+(open?btn(t.plan?'Изменить дату':'Назначить дату','plan',t.id,'dateBtn'):'')+controls+right+'</div></article>'
}
function tabs(list){
 const counts=Object.keys(matches).map(k=>[k,list.filter(matches[k]).length]);
 return counts.map(([k,n])=>btn(labels[k]+' <span>'+n+'</span>','filter',k,filter===k?'on':'')).join('')+
 '<select id="mobileFilter" aria-label="Статус или метка">'+counts.map(([k,n])=>'<option value="'+k+'" '+(k===filter?'selected':'')+'>'+labels[k]+' · '+n+'</option>').join('')+'</select>'
}
function reset(){
 filter='open';$('search').value='';$('filter').value='';$('group').value=''
}
function render(){
 const list=tasks();
 $('nav').innerHTML=views.map((v,i)=>btn(icon([1,2,5][i])+v,'view',i,i===view?'on':'')).join('');
 $('date').textContent=human(day(),{weekday:'long',day:'numeric',month:'long'});
 document.title='TPV · '+views[view];$('heading').textContent=views[view];
 $('sync').textContent=cloud?'Облако подключено':'На этом устройстве';
 $('mobileCloud').textContent=cloud?'Облако':'Мои данные';
 $('summary').textContent=list.length+' всего · '+list.filter(C.open).length+' открыто';
 $('side').innerHTML='<small>СРОКИ</small>'+['today','late'].map(k=>btn(labels[k]+'<span>'+list.filter(matches[k]).length+'</span>','filter',k,view===0&&filter===k?'on':'')).join('');
 $('controls').hidden=view!==0;
 if(view===1){$('list').innerHTML=calendar();return}
 if(view===2){$('list').innerHTML=stats();return}
 const group=$('group').value||'',groups=[...new Set([...topics,...list.map(topic)])].sort((a,b)=>a.localeCompare(b,'ru'));
 $('group').innerHTML='<option value="">Все разделы</option>'+groups.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('');
 $('group').value=groups.includes(group)?group:'';
 const q=$('search').value.trim().toLowerCase(),p=$('filter').value;
 const base=list.filter(t=>(!p||+p===t.urg)&&(!$('group').value||topic(t)===$('group').value)&&[t.title,topic(t),t.group,t.note,t.next,t.wait,...t.steps.map(s=>s.name)].join(' ').toLowerCase().includes(q));
 $('tabs').innerHTML=tabs(base);
 const rows=base.filter(matches[filter]).sort(C.compare);
 $('list').innerHTML='<div class="listTitle"><strong>'+labels[filter]+' · '+rows.length+'</strong><small>В работе ↑  ·  Затем по приоритету</small></div>'+
 (rows.length?rows.map(card).join(''):'<div class="panel">Задач с такими условиями нет. '+btn('Сбросить фильтры','view',0)+'</div>')
}
function go(n){view=n;reset();$('toast').hidden=true;render();window.scrollTo(0,0)}
function monthHead(d){
 return '<div class="flex">'+btn('‹','month','-1')+'<strong>'+human(d,{month:'long',year:'numeric'})+'</strong>'+btn('›','month','1')+'</div>'
}
function calendar(){
 const d=new Date(selected+'T12:00:00'),y=d.getFullYear(),m=d.getMonth(),n=new Date(y,m+1,0).getDate();
 const items=tasks().filter(t=>t.status!==4),plans=items.filter(t=>C.open(t)&&t.plan!==selected).sort((a,b)=>Number(!!a.plan)-Number(!!b.plan)||C.compare(a,b));
 let grid='<div class="month">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(s=>'<small>'+s+'</small>').join('')+'<i></i>'.repeat((new Date(y,m,1).getDay()+6)%7),agenda='';
 for(let i=1;i<=n;i++){
  const iso=day(new Date(y,m,i)),rows=items.filter(t=>scheduled(t,iso)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||C.compare(a,b));
  grid+=btn(i+(rows.length?'<sup>'+rows.length+'</sup>':''),'day',iso,(selected===iso?'on ':'')+(iso===day()?'now':''));
  if(rows.length&&iso!==selected)agenda+='<section class="agenda">'+btn(human(iso,{weekday:'short',day:'numeric',month:'long'}),'day',iso,iso===selected?'picked':'')+rows.map(t=>btn('<span>'+[iso===t.plan?t.time||'План':'',iso===t.due?'Срок':'',iso===t.review?'Проверка':''].filter(Boolean).join(' · ')+'</span>'+esc(t.title)+(t.status===2?' ✓':''),'edit',t.id,'event p'+t.urg)).join('')+'</section>'
 }
 const todayRows=items.filter(t=>scheduled(t,selected)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||C.compare(a,b));
 return '<div class="schedule"><section class="panel picker">'+monthHead(selected)+grid+'</div>'+btn('Сегодня','day',day())+'<small>Цифра рядом с датой — число задач</small></section><div class="agendaBody"><div class="flex dayHead"><div><small>РАСПИСАНИЕ</small><h2>'+human(selected,{weekday:'short',day:'numeric',month:'long'})+'</h2></div>'+btn('+ Новая задача','dated')+'</div>'+
 (plans.length?'<div class="assign"><select id="assign" aria-label="Выбрать задачу"><option value="">Выбрать из списка · '+plans.length+'</option>'+plans.map(t=>'<option value="'+t.id+'">'+esc(t.title)+(t.plan?' · '+stamp(t.plan):'')+'</option>').join('')+'</select><input type="time" id="assignTime" aria-label="Время выполнения">'+btn('В план','assign','','primary')+'</div>':'')+
 (todayRows.map(calendarRow).join('')||'<p class="empty">На этот день ничего не назначено</p>')+(agenda?'<h2>Другие дни месяца</h2>'+agenda:todayRows.length?'':'<p>Выбери день и назначь задачу из списка выше или создай новую.</p>')+'</div></div>'
}
function modal(title,html,fn,button='Сохранить'){
 if(busy){say('Идёт синхронизация');return}
 cancelPreview();$('fields').oninput=null;$('fields').onchange=null;
 $('title').textContent=title;$('fields').innerHTML=html;$('issue').textContent='';$('submit').hidden=!fn;$('submit').textContent=button;
 $('form').onsubmit=async e=>{e.preventDefault();if(!fn||$('submit').disabled)return;if(busy){fail(Error('Идёт синхронизация. Повтори после сохранения.'));return}$('submit').disabled=true;try{if(await fn(new FormData(e.target))!==false)$('modal').close()}catch(e){fail(e)}finally{$('submit').disabled=false}};
 if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0
}
const input=(k,label,v='',type='text',more='')=>'<label>'+label+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+more+'></label>',sel=(k,label,v,items)=>'<label>'+label+'<select name="'+k+'">'+items.map(([id,name])=>'<option value="'+esc(id)+'" '+(id==v?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>',check=(k,label,v)=>'<label class="tick"><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'>'+esc(label)+'</label>';
function stats(){
 const list=tasks(),done=list.filter(t=>t.status===2&&t.done.startsWith(period)),open=list.filter(C.open);
 const total=done.length,key=done.filter(t=>t.key).length,late=done.filter(t=>t.due&&t.done>t.due).length;
 const n=new Date(+period.slice(0,4),+period.slice(5),0).getDate();
 const counts=Array.from({length:n},(_,i)=>done.filter(t=>+t.done.slice(-2)===i+1).length);
 const groups=[...new Set([...done,...open].map(topic))].map(g=>[g,done.filter(t=>topic(t)===g).length,open.filter(t=>topic(t)===g).length]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
 return '<div class="panel report">'+monthHead(period+'-01')+'<div class="metrics">'+[['Выполнено',total],['Из них ключевых',key],['Позже срока',late],['Затрачено на выполненные',duration(done.reduce((s,t)=>s+(t.spent||0),0))]].map(([name,num])=>'<div><small>'+name+'</small><strong>'+num+'</strong></div>').join('')+'</div>'+
 (total?'<h3>Завершено по дням</h3><div class="bars">'+counts.map((v,i)=>'<div title="'+(i+1)+' · '+v+'"><small>'+(v||'')+'</small><i style="height:'+Math.round(90*v/Math.max(...counts))+'px"></i>'+(i+1)+'</div>').join('')+'</div>':'<p>За выбранный месяц пока нет завершённых задач.</p>')+'</div><div class="panel"><h2>Текущая нагрузка</h2><p>Без даты — '+open.filter(t=>!t.plan).length+' · Просрочено — '+open.filter(overdue).length+' · Повторных переносов — '+open.filter(t=>t.moves>1).length+'</p><table><thead><tr><th>Раздел</th><th>Готово за месяц</th><th>Открыто сейчас</th></tr></thead><tbody>'+groups.map(([g,d,o])=>'<tr><td>'+esc(g)+'</td><td>'+d+'</td><td>'+o+'</td></tr>').join('')+'</tbody></table></div>'
}
function edit(t=C.make('')){
 const exists=!!find(t.id);
 const sub=t.steps.map((s,i)=>'<div class="step"><input type="checkbox" aria-label="Готово '+(i+1)+'" name="s'+i+'" '+(s.ok?'checked':'')+'><input aria-label="Подзадача '+(i+1)+'" name="step'+i+'" required value="'+esc(s.name)+'"><button type="button" aria-label="Убрать подзадачу" data-act="removeStep">×</button></div>').join('');
 const groups=[...new Set([...topics,...tasks().map(topic)])];
 modal(exists?'Изменить задачу':'Новая задача',
 input('title','Что нужно сделать?',t.title,'text','required maxlength="300" autofocus placeholder="Завтра в 15:30 записаться к врачу"')+
 '<small id="suggested" role="status"></small>'+
 '<div class="cols">'+sel('urg','Приоритет',t.urg,priority.map((v,i)=>[i,v]))+sel('group','Раздел',topic(t),[...groups.map(g=>[g,g]),['__new','+ Свой раздел']])+'</div><div hidden id="customGroup">'+input('customGroup','Название раздела','','text','maxlength="70"')+'</div>'+dateChips()+
 '<div class="dates">'+input('plan','Дата выполнения',t.plan,'date')+input('time','Время',t.time||'','time')+input('due','Крайний срок',t.due,'date')+'</div>'+
 '<div class="inline">'+check('key','★ Ключевая',t.key)+check('study','Изучение',study(t))+'</div>'+
 '<details '+(exists?'open':'')+'><summary>Описание, первый шаг и подзадачи</summary>'+input('next','Первый шаг',t.next)+'<label>Описание<textarea name="note" rows="2">'+esc(t.note)+'</textarea></label>'+sub+
 '<label>Подзадачи · каждая с новой строки<textarea name="step" rows="2"></textarea></label></details>'+
 '<details '+(t.wait||t.review||t.dep?'open':'')+'><summary>Ожидание и зависимости</summary>'+input('wait','Чего жду',t.wait)+input('review','Дата проверки',t.review,'date')+sel('dep','Сначала завершить',t.dep,[['','Без зависимости'],...tasks().filter(x=>x.id!==t.id).map(x=>[x.id,x.title])])+'</details>'+
 '<details><summary>Оценка времени и награда</summary><div class="cols">'+input('minutes','План, мин',t.minutes,'number','min=1 max=480 required')+input('reward','Награда',t.reward)+'</div></details>'+
 (exists?'<details><summary>История изменений</summary><pre>'+esc(t.log.join('\n')||'Изменений нет')+'</pre></details>'+(C.open(t)?'<div class="inline">'+(t.plan?btn('Снять с даты','move',t.id):'')+btn('Отменить задачу','cancel',t.id)+'</div>':''):''),async f=>{
 let u={...t};
 for(const k of ['title','next','group','plan','time','due','wait','review','dep','note','reward'])u[k]=f.get(k).trim();
 if(u.group==='__new')u.group=f.get('customGroup').trim();
 u.urg=+f.get('urg');u.minutes=+f.get('minutes');u.key=f.has('key');u.study=f.has('study');
 
 if(!exists||t.urg!==u.urg)u.rank=Date.now();
 u.steps=t.steps.flatMap((s,i)=>f.has('step'+i)?[{...s,name:f.get('step'+i).trim(),ok:f.has('s'+i)}]:[]);
 if(u.steps.some(s=>!s.name))throw Error('Введи название подзадачи');
 for(const name of f.get('step').split('\n').map(s=>s.trim()).filter(Boolean))u.steps.push({name,ok:false});
 if(u.status===1&&C.blocked(u,tasks()))u=C.change(u,5);
 if(t.plan&&u.plan!==t.plan&&C.open(u)){u.moves++;u.log=[...u.log,day()+' · Перенос на '+(u.plan||'без даты')]}
 await put(u);
 if(view===1&&(u.plan||u.due||u.review)){selected=u.plan||u.due||u.review;render()}
 else if(!exists||view===0){go(0);if(!C.open(u)){filter=u.status===2?'done':'cancel';render()}reveal(u.id)}
 say(exists?'Сохранено':'Задача добавлена')
 },exists?'Сохранить':'Создать задачу');smartForm(t,exists)
}
function quick(plan=''){edit(C.make('',{plan,urg:$('filter').value?+$('filter').value:1,group:$('group').value||'Входящие',study:filter==='study'||$('group').value==='Изучение'}))}
function guide(){modal('Как пользоваться','<p>Нажми название, чтобы изменить задачу. Приоритет справа меняет её место в списке. Начатые задачи закреплены сверху.</p><p>«В работу» запускает счётчик времени. Пауза сохраняет прогресс. Можно выполнять несколько задач параллельно. В разделе «Готово» задачу можно вернуть.</p><p>В календаре выбери дату, затем назначь задачу без даты или создай новую. Условия ожидания меняются в карточке.</p>')}
function reveal(id){
 const el=document.querySelector('[data-row="'+id+'"]');
 if(el){el.scrollIntoView({block:'nearest'});el.classList.add('fresh');setTimeout(()=>el.classList.remove('fresh'),1600)}
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event});
window.addEventListener('appinstalled',()=>{installEvent=null;say('TPV установлен')});
function installInfo(){
 const standalone=window.matchMedia('(display-mode: standalone)').matches;
 const info=standalone?'TPV открыт как приложение.':location.protocol==='file:'?'Установка доступна в веб-версии TPV по HTTPS. Перед переходом скачай JSON в разделе «Мои данные».':installEvent?'Подтверди установку в браузере.':'В Chrome на Android открой меню ⋮ → «Добавить на главный экран». На ПК проверь значок установки в адресной строке Chrome или Edge.';
 modal('Установка TPV','<p>'+info+'</p>'+(!standalone&&installEvent?btn('Установить TPV','install','','primary'):'')+'<p>После первого открытия с интернетом локальные задачи можно редактировать без сети. Для облака нужен интернет.</p>')
}
function panel(){
 const lines=['ДЕЛА · '+stamp(day()),'☐ План · 🚧 В работе · Ⅱ Пауза · → Перенос · ★ Главное','🔴 Срочно · 🟡 Средняя · 🟢 Позже','▶ Шаг · ⏳ Срок · 🤝 Жду'];
 const active=tasks().filter(C.open).sort((a,b)=>a.urg-b.urg);
 for(const group of new Set(active.map(topic))){
  lines.push('',group.toUpperCase());
  for(const t of active.filter(x=>topic(x)===group)){
   lines.push([C.states[t.status],C.urgency[t.urg],t.key?'★':'',t.title].filter(Boolean).join(' '));
   if(t.plan)lines.push('  План на '+stamp(t.plan)+(t.time?' в '+t.time:''));
   if(t.next)lines.push('  ▶ '+t.next);
   if(t.due)lines.push('  ⏳ '+stamp(t.due));
   if(t.wait)lines.push('  🤝 '+t.wait);
   if(t.review)lines.push('  Проверить '+stamp(t.review));
   if(t.dep&&C.open(find(t.dep)))lines.push('  Сначала '+find(t.dep).title);
   for(const step of t.steps)lines.push('  '+(step.ok?'☑ ':'☐ ')+step.name);
  }
 }
 return lines.join('\n');
}
function space(){modal('Моё пространство','<p>'+(cloud?'Облако Supabase. Сеанс действует в этой вкладке. Перед редактированием на другом устройстве проверь обновления.':'Локальный режим. Данные сохраняются в этом браузере после первой правки. При первом запуске показаны примеры. Облако открывается отдельно.')+'</p><div class="inline">'+(cloud?btn('Обновить','refresh')+btn('Выйти','logout'):btn('Войти по коду','login'))+btn('Скачать JSON','export')+btn('ВК / Telegram · TXT','panel')+(!cloud&&localSnapshot===null?btn('Убрать примеры','clearDemo'):'')+'</div><p>TXT — открытые дела и шаги без заметок. JSON — полная копия для восстановления. Оба файла личные.</p>'+input('file','Восстановление из JSON','','file','accept=".json" required')+'<p>Импорт заменяет текущий список после подтверждения. Перед заменой сохрани копию.</p>',async f=>{let file=f.get('file');if(!file.size||file.size>5000000)throw Error('Проверь размер файла');let d=C.valid(JSON.parse(await exclusiveRequest(()=>file.text())));if(JSON.stringify(d.tasks)===JSON.stringify(tasks()))throw Error('Этот список уже открыт. Повторный импорт не нужен.');if(!confirm('Заменить '+tasks().length+' записей на '+d.tasks.length+' в '+(cloud?'облаке':'браузере')+'?'))return false;await commit(d.tasks);go(0)},'Проверить и импортировать')}
async function exclusiveRequest(fn){
 if(busy)throw Error('Дождись завершения запроса');
 busy=true;
 try{return await fn()}finally{busy=false}
}
function login(){modal('Вход в Supabase','<p>Для заранее добавленного пользователя. Письмо должно содержать одноразовый код. Локальные записи останутся на устройстве.</p>'+input('email','Почта','','email','required'),async f=>{let email=f.get('email').trim();await exclusiveRequest(()=>Cloud.send(email));modal('Код из письма',input('code','Одноразовый код','','text','inputmode="numeric" autocomplete="one-time-code" required'),async v=>{data=await exclusiveRequest(()=>Cloud.login(email,v.get('code').trim()));cloud=true;go(0);warning('')},'Войти');return false},'Получить код')}
async function action(a,id){
 if(busy){say('Идёт синхронизация. Повтори после сохранения.');return}let t=find(id);
 switch(a){
 case 'view':$('toast').hidden=true;$('modal').close();go(+id);break;
 case 'installInfo':installInfo();break;
 case 'install':if(installEvent){const prompt=installEvent;installEvent=null;await prompt.prompt();await prompt.userChoice;installInfo()}break;
 case 'clearDemo':if(!cloud&&localSnapshot===null){await commit([]);$('modal').close();go(0)}break;
 case 'edit':edit(t);break;
 case 'add':quick();break;

 case 'filter':if(view!==0){view=0;reset()}filter=id;render();window.scrollTo(0,0);break;
 case 'defaults':{
  const f=$('form').elements;
  Object.assign(f.theme,{value:'night'});f.accent.value='violet';f.tint.value='follow';f.frost.value='medium';
  for(const [k,v] of Object.entries({x:50,y:45,zoom:100,shade:27,strength:93}))f[k].value=v;
  f.theme.dispatchEvent(new Event('input',{bubbles:true}));break
 }
 case 'setday':{const field=$('form').elements.plan;field.value=plusDays(+id);field.dispatchEvent(new Event('input',{bubbles:true}));break}
 case 'plan':setPlan(t);break;
 case 'dated':quick(selected);break;
 case 'assign':{
  const x=find($('assign').value);
  if(!x){say('Сначала выбери задачу из списка');return}
  if(x.plan&&!confirm('Перенести «'+x.title+'» с '+stamp(x.plan)+' на '+stamp(selected)+'?'))return;
  await put({...x,plan:selected,time:$('assignTime').value||x.time||'',moves:x.moves+Number(!!x.plan)});say('Назначено на '+stamp(selected));break
 }
 case 'day':selected=id;render();break;
 case 'month':{
  const d=new Date((view===2?period+'-01':selected)+'T12:00:00');
  const next=day(new Date(d.getFullYear(),d.getMonth()+Number(id),1));
  if(view===2)period=next.slice(0,7);else selected=next;
  render();break
 }
 case 'release':{
  if(!confirm('Больше не ждёшь «'+t.wait+'»? Убрать ожидание и дату проверки?'))return;
  await put({...t,wait:'',review:'',log:[...t.log,day()+' · Снято ожидание']});
  if(view===0){filter='open';render();reveal(id)}
  say('Ожидание снято');break
 }
 case 'start':{
  const pause=t.status===1;
  await put(C.change(t,pause?5:1));
  if(view===0&&!matches[filter](find(id))){filter='open';render()}
  reveal(id);say(pause?'На паузе · время сохранено':'В работе · время идёт');break
 }
 case 'toggle':if(C.open(t)&&(t.steps.some(s=>!s.ok)||C.blocked(t,tasks()))&&!confirm('Есть открытые шаги или ожидание. Завершить задачу?'))return;await put(C.change(t,C.open(t)?2:0));say(C.open(t)?'Готово · '+(t.reward||'задача завершена'):'Задача возвращена');break;
 case 'move':case 'cancel':if(!confirm((a==='move'?'Снять с плана':'Отменить задачу')+'? Несохранённые изменения карточки будут потеряны.'))return;await put(C.change(t,a==='move'?3:4));$('modal').close();break;
 case 'space':space();break;
 case 'help':guide();break;
 case 'login':login();break;
 case 'panel':case 'export':{const txt=a==='panel';let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([txt?panel():JSON.stringify(data,null,2)],{type:txt?'text/plain;charset=utf-8':'application/json'}));link.download='TPV-'+day()+(txt?'.private.txt':'.private.json');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);break}
 case 'refresh':await refresh();$('modal').close();break;
 case 'logout':busy=true;try{await Cloud.logout()}finally{cloud=false;busy=false;data=demo();try{localSnapshot=localStorage.getItem(localKey);data=C.valid(JSON.parse(localSnapshot)??demo())}finally{$('modal').close();$('fields').replaceChildren();go(0)}}break;
 }}
async function refresh(){if(!cloud||busy)return;busy=true;try{let d=await Cloud.read();if(JSON.stringify(d)!==JSON.stringify(data)){data=d;render()}warning('')}finally{busy=false}}
$('modal').onclose=()=>{if(!$('modal').open)cancelPreview()};
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b?.dataset.act==='removeStep'){if(!busy&&confirm('Убрать подзадачу при сохранении?'))b.closest('.step').remove();return}if(b)action(b.dataset.act,b.dataset.id).catch(fail)});
$('modal').oncancel=e=>{if(busy)e.preventDefault()};
$('close').onclick=()=>{if(!busy)$('modal').close()};$('add').onclick=()=>quick();$('settings').onclick=$('prefs').onclick=settings;$('account').onclick=$('mobileCloud').onclick=space;$('guide').onclick=guide;$('search').oninput=render;$('filter').onchange=render;

$('group').onchange=render;
$('add').onclick=()=>quick(view===1?selected:filter==='today'?day():'');
document.addEventListener('change',async e=>{
 const el=e.target;if(el.id==='mobileFilter'){filter=el.value;render();return}const id=el.dataset?.priority;if(!id)return;
 const t=find(id);if(!t)return;
 try{
  const urg=Number(el.value);
  await put({...t,urg,rank:Date.now()});
  if(view===0&&$('filter').value){$('filter').value='';render()}
  reveal(id);say('Приоритет · '+priority[urg])
 }catch(err){el.value=t.urg;fail(err)}
});
setInterval(tick,1000);
setInterval(()=>{if(!document.hidden&&!$('modal').open&&!busy){if(lastDay!==day()){lastDay=day();render()}if(cloud)refresh().catch(fail)}},30000);
window.addEventListener('storage',e=>{if(e.key===localKey&&!cloud){if($('modal').open){locked=true;fail(Error('Другая вкладка изменила список. Перезагрузи страницу.'))}else{try{data=C.valid(JSON.parse(e.newValue));localSnapshot=e.newValue;render()}catch{locked=true;warning('Обнови страницу')}}}});
original();apply();render();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>say('Офлайн-режим недоступен'));
