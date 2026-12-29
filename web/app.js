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
const views=['Сегодня','Задачи','Календарь','Ожидание','Изучение','Итоги'],priority=['Максимальная','Средняя','Минимальная'],colors=['#ff7289','#efbc63','#58d5aa'];
const demo=()=>({format:1,tasks:[C.make('Собрать портфолио',{key:true,next:'Выбрать три работы для показа',group:'Проекты',plan:day(),steps:[{name:'Отобрать примеры',ok:false},{name:'Описать результат каждой работы',ok:false}]}),C.make('Подготовить встречу',{next:'Записать вопросы к обсуждению',group:'Работа'}),C.make('Разобрать заметки',{group:'Изучение',urg:2}),C.make('Проверить ответ на заявку',{group:'Проекты',wait:'Ответ на письмо',review:day()})]});
let category='',installEvent=null;
let lastDay=day(),localSnapshot=null;
let localKey='tpv.device.1',data,cloud=false,busy=false,view=0,selected=day(),toastId,timerId,finish=0,timerTask='',prefs={},locked=false;
try{localSnapshot=localStorage.getItem(localKey);data=C.valid(JSON.parse(localSnapshot)??demo());prefs=JSON.parse(localStorage.getItem('tpv.style'))||{}}catch{data=demo();locked=true;warning('Хранилище недоступно или повреждено. Запись на устройство остановлена.')}
function warning(t){$('error').hidden=!t;$('error').textContent=t}
function say(t){clearTimeout(toastId);$('toast').hidden=false;$('toast').textContent=t;toastId=setTimeout(()=>$('toast').hidden=true,3300)}
function fail(e){if($('modal').open)$('issue').textContent=e.message;else warning(e.message)}
function apply(){document.body.className=[prefs.theme,prefs.accent,prefs.glass===false?'':'glass',prefs.flat?'flat':''].join(' ');document.body.style.setProperty('--wall',prefs.wall?'url("'+prefs.wall+'")':'none')}
const tasks=()=>data.tasks,find=id=>tasks().find(t=>t.id===id);
async function commit(list){
 if(busy)throw Error('Дождись сохранения');let next=C.valid({format:1,tasks:list});busy=true;
 try{if(cloud)next=await Cloud.save(next);else{if(locked)throw Error('Хранилище недоступно');if(localStorage.getItem(localKey)!==localSnapshot)throw Error('Список изменён в другой вкладке. Перезагрузи страницу.');let encoded=JSON.stringify(next);localStorage.setItem(localKey,encoded);localSnapshot=encoded}
 data=next;warning('');render();return true}finally{busy=false}
}
function put(t){return commit(find(t.id)?tasks().map(x=>x.id===t.id?t:x):[...tasks(),t])}
function btn(label,act,id='',cl=''){return '<button type="button" class="'+cl+'" '+(act==='view'&&+id===view?'aria-current="page" ':act==='start'&&!cl?'aria-label="'+(label==='Ⅱ'?'Пауза':'Начать')+'" ':'')+'data-act="'+act+'" data-id="'+esc(id)+'">'+label+'</button>'}
function art(){
 const canvas=$('sky');if(!canvas||prefs.flat||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;let ctx=canvas.getContext('2d'),w=canvas.width=Math.min(2100,canvas.clientWidth*2),h=canvas.height=Math.min(1150,canvas.clientHeight*2);if(!w||!h||!ctx)return;
 let seed=46,random=()=>((seed=seed*16807%2147483647)/2147483647);
 const glow=(x,y,r,c)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
 ctx.fillStyle='#090d22';ctx.fillRect(0,0,w,h);glow(w*.75,h*.7,w*.59,'#6246c6');glow(w*.95,h*.04,h*.83,'#17608c');
 for(let i=0;i<650;i++){let x=random()*w,y=random()*h;ctx.fillStyle='rgba(213,236,255,'+random()+')';ctx.fillRect(x,y,2,2);if(i%27===0)glow(x,y,8,'#cffcff')}
 let x=w*.84,y=h*.63,r=Math.min(w*.19,h*.43);ctx.translate(x,y);ctx.rotate(-.35);glow(0,0,r*1.55,'#78cfff');
 function rings(front){for(let i=0;i<95;i++){let a=r*(1.14+random()*.86);ctx.strokeStyle='rgba(167,195,255,'+random()*.32+')';ctx.lineWidth=random()*3;ctx.beginPath();ctx.ellipse(0,0,a,a*.21,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke()}}
 rings(false);let g=ctx.createRadialGradient(r*.4,r*.4,r*.2,0,0,r);[['0','#070c20'],['.59','#121837'],['.83','#434886'],['.964','#778eed'],['1','#b7ffff']].forEach(([v,c])=>g.addColorStop(+v,c));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.save();ctx.clip();for(let j=0;j<190;j++){ctx.fillStyle='rgba(115,151,255,'+random()*.067+')';ctx.fillRect(-r,(random()*2-1)*r,r*2,random()*5)}ctx.restore();rings(true);glow(-r*.55,-r*.81,r*.36,'#b8ffff')
}
function card(t){
 const m=[t.group,t.wait?'Жду · '+t.wait:'',t.dep?'Зависит от «'+find(t.dep)?.title+'»':'',t.plan?'План '+stamp(t.plan):'',t.due?'⏳ '+stamp(t.due):'',t.review?'Контроль '+stamp(t.review):'',t.steps.length?t.steps.filter(x=>x.ok).length+'/'+t.steps.length:'',t.moves?'Переносов '+t.moves:''].filter(Boolean);
 return '<div class="card '+(C.open(t)?'':'closed')+'"><button class="check" aria-label="'+(C.open(t)?'Завершить':'Вернуть')+'" data-act="toggle" data-id="'+t.id+'">'+C.states[t.status]+'</button>'+btn('<span class="dot" aria-label="'+priority[t.urg]+'" title="'+priority[t.urg]+'" style="--dot:'+colors[t.urg]+'"></span><span class="name">'+(t.key?'<span class="star">★ </span>':'')+esc(t.title)+'</span><small>'+esc(m.join(' · '))+'</small>','edit',t.id,'info')+(C.open(t)&&!C.blocked(t,tasks())?btn(t.status===1?'Ⅱ':'▶','start',t.id):'')+'</div>'
}
function render(){
 const list=tasks(),active=list.find(t=>t.status===1),focus=C.queue(list)[0],waiting=list.filter(t=>C.open(t)&&C.blocked(t,list)),urgent=list.filter(t=>C.open(t)&&((t.review&&t.review<=day())||(t.due&&t.due<=day()))),done=list.filter(t=>t.status===2&&t.done.startsWith(day().slice(0,7)));
 if(timerTask&&active?.id!==timerTask)stopClock();
 $('nav').innerHTML=views.map((v,i)=>btn(icon(i)+v,'view',i,i===view?'on':'')).join('')+btn(icon(6)+'Ещё','more','',view>2?'on':'');
 $('date').textContent=new Date().toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'});$('heading').textContent=views[view];document.title='TPV · '+views[view];$('sync').textContent=cloud?'Supabase · подключено':'В этом браузере';$('mobileCloud').textContent=cloud?'◎ Облако':'◎ На устройстве';
 $('summary').textContent='За месяц  ☑ '+done.length+'  ·  ★ '+done.filter(t=>t.key).length;
 const search=$('search').value.trim().toLowerCase(),f=$('filter').value,filtered=!!(search||f);
 $('hero').innerHTML=view!==0||filtered?'':'<section class="focus"><canvas aria-hidden="true" id="sky"></canvas><div class="eyebrow">'+(active?'В РАБОТЕ':focus?.plan===day()?'ГЛАВНОЕ НА СЕГОДНЯ':'СЛЕДУЮЩИЙ ШАГ')+'</div><h2>'+esc(focus?.title||'Свободный фокус')+'</h2><p>'+esc(focus?.next||focus?.steps.find(s=>!s.ok)?.name||(focus?'Выбери первый шаг в карточке':'Выбери задачу или добавь новую мысль'))+'</p><div class="actions">'+(focus?btn(active?'Завершить':'Начать',active?'toggle':'start',focus.id,'primary')+btn('Карточка','edit',focus.id)+btn('Застрял','stuck',focus.id)+(active?btn('Ⅱ Пауза','start',focus.id)+btn('⏱ '+active.minutes+' мин','timer',active.id,'timer'):''):btn('Добавить','add','','primary'))+'</div></section>';art();tick();
 $('alerts').innerHTML=view===0&&!filtered&&urgent.length?'<h2>Проверить сегодня</h2>'+urgent.map(card).join(''):'';
 let out='',a=list;
 const groups=[...new Set(list.map(t=>t.group))].sort((x,y)=>x.localeCompare(y,'ru'));
 if(!groups.includes(category))category='';
 $('groups').innerHTML=view===1&&!filtered?['',...groups].map(g=>btn(esc(g||'Все разделы'),'category',esc(g),category===g?'on':'')).join(''):'';
 if(filtered){a=list.filter(t=>(!f||t.urg===+f)&&[t.title,t.group,t.note,t.next,t.wait,...t.steps.map(s=>s.name)].join(' ').toLowerCase().includes(search));out='<h2>Найдено · '+a.length+'</h2>'}
 else if(view===0){a=C.queue(list).filter(t=>t!==focus&&!urgent.includes(t)).slice(0,4);out='<h2>Дальше</h2>'}
 else if(view===1){a=list.filter(t=>!category||t.group===category);out='<h2>'+esc(category||'Все задачи')+' · '+a.length+'</h2>';a.sort((x,y)=>Number(C.open(y))-Number(C.open(x))||x.urg-y.urg)}
 else if(view===2){out=calendar();a=list.filter(t=>[t.plan,t.due,t.review].includes(selected));out+='<div class="flex"><h2>'+stamp(selected)+'</h2>'+btn('+ На эту дату','dated')+'</div>'}
 else if(view===3)a=waiting;
 else if(view===4)a=list.filter(t=>t.group==='Изучение');
 else{a=done;out='<div class="panel"><h2>'+esc($('summary').textContent)+'</h2><p>Осталось '+list.filter(C.open).length+' · Ожидание '+waiting.length+' · Повторно перенесено '+list.filter(t=>C.open(t)&&t.moves>=2).length+'</p><p>Что изменилось за пределами приложения? Какой шаг помог? Что стоит упростить?</p></div>'}
 $('list').innerHTML=out+(a.length?a.map(card).join(''):'<p class="panel sub">Здесь пока нет задач</p>');
}
function calendar(){const d=new Date(selected+'T12:00:00'),year=d.getFullYear(),m=d.getMonth(),n=new Date(year,m+1,0).getDate();let s='<div class="panel"><div class="flex">'+btn('‹','month','-1')+'<strong>'+d.toLocaleDateString('ru',{month:'long',year:'numeric'})+'</strong>'+btn('›','month','1')+'</div><div class="month">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<small>'+x+'</small>').join('')+'<i></i>'.repeat((new Date(year,m,1).getDay()+6)%7);for(let i=1;i<=n;i++){let iso=day(new Date(year,m,i));s+=btn(i,'day',iso,(selected===iso?'on ':'')+(tasks().some(t=>C.open(t)&&[t.plan,t.due,t.review].includes(iso))?'busy':''))}return s+'</div></div>'}
function stopClock(){clearInterval(timerId);finish=0;timerTask=''}
function tick(){if(!finish)return;let s=Math.max(0,Math.ceil((finish-Date.now())/1000)),b=document.querySelector('.timer');if(b)b.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s){stopClock();say('Время вышло. Отметь результат, когда будешь готов.')}}
function modal(title,html,fn,button='Сохранить'){
 if(busy){say('Идёт синхронизация');return}
 $('title').textContent=title;$('fields').innerHTML=html;$('issue').textContent='';$('submit').hidden=!fn;$('submit').textContent=button;
 $('form').onsubmit=async e=>{e.preventDefault();if(!fn||$('submit').disabled)return;if(busy){fail(Error('Идёт синхронизация. Повтори после сохранения.'));return}$('submit').disabled=true;try{if(await fn(new FormData(e.target))!==false)$('modal').close()}catch(e){fail(e)}finally{$('submit').disabled=false}};
 if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0
}
const input=(k,label,v='',type='text',more='')=>'<label>'+label+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+more+'></label>',sel=(k,label,v,items)=>'<label>'+label+'<select name="'+k+'">'+items.map(([id,name])=>'<option value="'+esc(id)+'" '+(id==v?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>',check=(k,label,v)=>'<label class="tick"><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'>'+esc(label)+'</label>';
function edit(t=C.make(''),stuck=false){
 let sub=t.steps.map((s,i)=>'<div class="step"><input type="checkbox" aria-label="Готово '+(i+1)+'" name="s'+i+'" '+(s.ok?'checked':'')+'><input aria-label="Подзадача '+(i+1)+'" name="step'+i+'" required value="'+esc(s.name)+'"><button type="button" aria-label="Убрать подзадачу '+(i+1)+'" data-act="removeStep">×</button></div>').join(''),deps=tasks().filter(x=>x.dep===t.id&&C.open(x));
 modal(stuck?'Что мешает начать?':find(t.id)?'Карточка задачи':'Новая задача',(stuck?'<p>Сделай шаг меньше, выбери паузу или укажи, чей ответ нужен. Если дело потеряло смысл, его можно отменить.</p>':'')+input('title','Задача',t.title,'text','required maxlength="300"')+input('next','▶ Первый шаг',t.next)+sub+input('step','Добавить подзадачу')+'<div class="cols">'+sel('urg','Срочность',t.urg,priority.map((x,i)=>[i,C.urgency[i]+' '+x]))+input('plan','Главное на дату',t.plan,'date')+'</div>'+check('key','★ Ключевая',t.key)+input('due','⏳ Настоящий дедлайн',t.due,'date')+input('wait','🤝 Чего жду',t.wait)+input('review','Проверить ответ',t.review,'date')+sel('dep','Сначала завершить',t.dep,[['','Без зависимости'],...tasks().filter(x=>x.id!==t.id).map(x=>[x.id,x.title])])+(deps.length?'<p>Откроется после завершения · '+deps.map(x=>esc(x.title)).join(', ')+'</p>':'')+'<label>○ Заметка<textarea name="note" rows="3">'+esc(t.note)+'</textarea></label>'+input('group','Раздел',t.group,'text','list="cats" required')+'<datalist id="cats">'+[...new Set(['Изучение','Входящие',...tasks().map(t=>t.group)])].map(g=>'<option value="'+esc(g)+'"></option>').join('')+'</datalist><div class="cols">'+input('minutes','⏱ Минут',t.minutes,'number','min=1 max=480 required')+input('reward','🎁 Награда',t.reward)+'</div><div class="inline">'+(find(t.id)?btn('Перенести','move',t.id)+btn('Отменить задачу','cancel',t.id):'')+'</div><details><summary>История статусов</summary><pre>'+esc(t.log.join('\n')||'Нет изменений')+'</pre></details>',async f=>{
 let u={...t};for(let k of ['title','next','group','plan','due','wait','review','dep','note','reward'])u[k]=f.get(k).trim();u.urg=+f.get('urg');u.minutes=+f.get('minutes');u.key=f.has('key');u.steps=t.steps.flatMap((s,i)=>f.has('step'+i)?[{...s,name:f.get('step'+i).trim(),ok:f.has('s'+i)}]:[]);if(u.steps.some(s=>!s.name))throw Error('Введи название подзадачи');if(f.get('step').trim())u.steps.push({name:f.get('step').trim(),ok:false});
 if(u.status===1&&C.blocked(u,tasks()))u=C.change(u,0);
 if(t.plan&&u.plan!==t.plan&&C.open(u)){u.moves++;u.log=[...u.log,day()+' · → '+(u.plan||'Без даты')];if(u.moves>1&&!confirm('Повторный перенос. Уже уменьшил шаг или выбрал ожидание? Продолжить перенос?'))return false}
 await put(u);say('Сохранено')
 })
}
function quick(plan=''){modal('Добавить задачу',input('title','Что сделать?','','text','required maxlength="300" autofocus')+input('plan','Главное на дату',plan,'date')+check('study','В изучение',false),async f=>{await put(C.make(f.get('title').trim(),{plan:f.get('plan'),group:f.has('study')?'Изучение':'Входящие'}));say('Задача добавлена')},'Добавить')}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event});
window.addEventListener('appinstalled',()=>{installEvent=null;say('TPV установлен')});
function installInfo(){
 const standalone=window.matchMedia('(display-mode: standalone)').matches;
 const info=standalone?'TPV открыт как приложение.':location.protocol==='file:'?'Установка доступна в веб-версии TPV по HTTPS. Перед переходом скачай JSON в разделе «Мои данные».':installEvent?'Подтверди установку в браузере.':'В Chrome на Android открой меню ⋮ → «Добавить на главный экран». На ПК проверь значок установки в адресной строке Chrome или Edge.';
 modal('Установка TPV','<p>'+info+'</p>'+(!standalone&&installEvent?btn('Установить TPV','install','','primary'):'')+'<p>После первого открытия с интернетом локальные задачи можно редактировать без сети. Для облака нужен интернет.</p>')
}
function settings(){
 modal('Настройки',sel('theme','Тема',prefs.theme||'night',[['night','Космос'],['black','AMOLED'],['light','Светлая']])+sel('accent','Акцент',prefs.accent||'mint',[['mint','Мята'],['violet','Ирис'],['blue','Лёд'],['rose','Роза']])+check('glass','Стеклянные иконки и карточки',prefs.glass!==false)+check('flat','Сплошной фон',prefs.flat)+input('wall','Свой фон до 1 МБ · только на устройстве','','file','accept="image/png,image/jpeg,image/webp"')+check('clear','Убрать своё изображение',false)+'<div class="inline">'+btn('Импорт и экспорт','space')+btn('Установка TPV','installInfo')+btn('Условные обозначения','help')+'</div>',async f=>{
 let wall=f.has('clear')?'':prefs.wall,file=f.get('wall');if(file?.size){if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>1048576)throw Error('Выбери PNG, JPG или WebP до 1 МБ');wall=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
 let u={theme:f.get('theme'),accent:f.get('accent'),glass:f.has('glass'),flat:f.has('flat'),wall};localStorage.setItem('tpv.style',JSON.stringify(u));prefs=u;apply();render()})
}
function panel(){
 const lines=['ДЕЛА · '+stamp(day()),'☐ План · 🚧 В работе · → Перенос · ★ Главное','🔴 Срочно · 🟡 Средняя · 🟢 Позже','▶ Шаг · ⏳ Срок · 🤝 Жду'];
 const active=tasks().filter(C.open).sort((a,b)=>a.urg-b.urg);
 for(const group of new Set(active.map(t=>t.group))){
  lines.push('',group.toUpperCase());
  for(const t of active.filter(x=>x.group===group)){
   lines.push([C.states[t.status],C.urgency[t.urg],t.key?'★':'',t.title].filter(Boolean).join(' '));
   if(t.plan)lines.push('  Главное на '+stamp(t.plan));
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
function login(){modal('Вход в Supabase','<p>Для заранее добавленного пользователя. Письмо должно содержать одноразовый код. Локальные записи останутся на устройстве.</p>'+input('email','Почта','','email','required'),async f=>{let email=f.get('email').trim();await exclusiveRequest(()=>Cloud.send(email));modal('Код из письма',input('code','Одноразовый код','','text','inputmode="numeric" autocomplete="one-time-code" required'),async v=>{data=await exclusiveRequest(()=>Cloud.login(email,v.get('code').trim()));cloud=true;stopClock();go(0);warning('')},'Войти');return false},'Получить код')}
function go(n){category='';view=n;$('search').value='';$('filter').value='';render();window.scrollTo(0,0)}
function guide(){modal('Условные обозначения','<p>🔴 Близкие последствия · 🟡 Средняя срочность · 🟢 Может подождать</p><p>☐ План · 🚧 В работе · ☑ Готово · → Перенос · ✕ Отменено</p><p>★ Ключевая задача · ▶ Первый шаг · ⏱ Время · ⏳ Настоящий дедлайн · 🤝 Ожидание · 🎁 Награда · ○ Заметка</p><p>Выбери одно главное дело на дату и держи в работе один шаг. Делам длиннее часа добавляй подзадачи. Перенос оставляет дедлайн на месте. При втором переносе уменьши шаг, делегируй или укажи ожидание.</p><p>Нажми на заголовок для правки, на статус для завершения или возврата. В «Итогах» считаются выполненные за месяц и отдельно ключевые. Пропуски не обнуляют результат.</p>',null)}
async function action(a,id){
 if(busy){say('Идёт синхронизация. Повтори после сохранения.');return}let t=find(id);
 switch(a){
 case 'view':$('toast').hidden=true;$('modal').close();go(+id);break;
 case 'more':modal('Ещё','<div class="more">'+views.slice(3).map((v,i)=>btn(icon(i+3)+v,'view',i+3)).join('')+btn('Мои данные','space')+btn('Установка','installInfo')+btn('Обозначения','help')+'</div>');break;
 case 'installInfo':installInfo();break;
 case 'install':if(installEvent){const prompt=installEvent;installEvent=null;await prompt.prompt();await prompt.userChoice;installInfo()}break;
 case 'category':category=id;render();break;
 case 'clearDemo':if(!cloud&&localSnapshot===null){await commit([]);$('modal').close();go(0)}break;
 case 'edit':edit(t);break;
 case 'add':quick();break;
 case 'dated':quick(selected);break;
 case 'day':selected=id;render();break;
 case 'month':{let d=new Date(selected+'T12:00:00');selected=day(new Date(d.getFullYear(),d.getMonth()+Number(id),1));render();break}
 case 'start':{let active=tasks().find(x=>x.status===1&&x.id!==id);if(active&&!confirm('Поставить на паузу «'+active.title+'»?'))return;await commit(tasks().map(x=>x.id===id?C.change(t,t.status===1?0:1):x===active?C.change(x,0):x));break}
 case 'toggle':if(C.open(t)&&(t.steps.some(s=>!s.ok)||C.blocked(t,tasks()))&&!confirm('Есть открытые шаги или ожидание. Завершить задачу?'))return;await put(C.change(t,C.open(t)?2:0));if(t.reward&&C.open(t))say('🎁 '+t.reward);break;
 case 'stuck':edit(t,true);break;
 case 'move':case 'cancel':if(!confirm((a==='move'?'Снять с плана':'Отменить задачу')+'? Несохранённые изменения карточки будут потеряны.'))return;await put(C.change(t,a==='move'?3:4));$('modal').close();if(a==='move'&&t.moves>=1)edit(find(id),true);break;
 case 'timer':if(finish){stopClock();render()}else{timerTask=id;finish=Date.now()+t.minutes*60000;timerId=setInterval(tick,1000);tick()}break;
 case 'space':space();break;
 case 'help':guide();break;
 case 'login':login();break;
 case 'panel':case 'export':{const txt=a==='panel';let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([txt?panel():JSON.stringify(data,null,2)],{type:txt?'text/plain;charset=utf-8':'application/json'}));link.download='TPV-'+day()+(txt?'.private.txt':'.private.json');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);break}
 case 'refresh':await refresh();$('modal').close();break;
 case 'logout':busy=true;try{await Cloud.logout()}finally{cloud=false;busy=false;stopClock();data=demo();try{localSnapshot=localStorage.getItem(localKey);data=C.valid(JSON.parse(localSnapshot)??demo())}finally{$('modal').close();$('fields').replaceChildren();go(0)}}break;
 }}
async function refresh(){if(!cloud||busy)return;busy=true;try{let d=await Cloud.read();if(JSON.stringify(d)!==JSON.stringify(data)){data=d;render()}warning('')}finally{busy=false}}
let frame;window.addEventListener('resize',()=>{if($('sky')){cancelAnimationFrame(frame);frame=requestAnimationFrame(art)}});
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b?.dataset.act==='removeStep'){if(!busy&&confirm('Убрать подзадачу при сохранении?'))b.closest('.step').remove();return}if(b)action(b.dataset.act,b.dataset.id).catch(fail)});
$('modal').oncancel=e=>{if(busy)e.preventDefault()};
$('close').onclick=()=>{if(!busy)$('modal').close()};$('add').onclick=()=>quick();$('settings').onclick=$('prefs').onclick=settings;$('account').onclick=$('mobileCloud').onclick=space;$('guide').onclick=guide;$('search').oninput=render;$('filter').onchange=render;
setInterval(()=>{if(!document.hidden&&!$('modal').open&&!busy){if(lastDay!==day()){lastDay=day();render()}if(cloud)refresh().catch(fail)}},30000);
window.addEventListener('storage',e=>{if(e.key===localKey&&!cloud){if($('modal').open){locked=true;fail(Error('Другая вкладка изменила список. Перезагрузи страницу.'))}else{try{data=C.valid(JSON.parse(e.newValue));localSnapshot=e.newValue;render()}catch{locked=true;warning('Обнови страницу')}}}});
apply();render();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>say('Офлайн-режим недоступен'));
