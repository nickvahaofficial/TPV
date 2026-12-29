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
 const canvas=$('sky');if(!canvas||!canvas.clientWidth||prefs.flat||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;let ctx=canvas.getContext('2d'),w=canvas.width=Math.min(2100,canvas.clientWidth*2),h=canvas.height=Math.min(1150,canvas.clientHeight*2);if(!w||!h||!ctx)return;
 let seed=46,random=()=>((seed=seed*16807%2147483647)/2147483647);
 const glow=(x,y,r,c)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
 ctx.fillStyle='#090d22';ctx.fillRect(0,0,w,h);glow(w*.75,h*.7,w*.59,'#6246c6');glow(w*.95,h*.04,h*.83,'#17608c');
 for(let i=0;i<650;i++){let x=random()*w,y=random()*h;ctx.fillStyle='rgba(213,236,255,'+random()+')';ctx.fillRect(x,y,2,2);if(i%27===0)glow(x,y,8,'#cffcff')}
 let x=w*.52,y=h*.51,r=Math.min(w*.25,h*.31);ctx.translate(x,y);ctx.rotate(-.35);glow(0,0,r*1.55,'#78cfff');
 function rings(front){for(let i=0;i<95;i++){let a=r*(1.14+random()*.86);ctx.strokeStyle='rgba(167,195,255,'+random()*.32+')';ctx.lineWidth=random()*3;ctx.beginPath();ctx.ellipse(0,0,a,a*.21,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke()}}
 rings(false);let g=ctx.createRadialGradient(r*.4,r*.4,r*.2,0,0,r);[['0','#070c20'],['.59','#121837'],['.83','#434886'],['.964','#778eed'],['1','#b7ffff']].forEach(([v,c])=>g.addColorStop(+v,c));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.save();ctx.clip();for(let j=0;j<190;j++){ctx.fillStyle='rgba(115,151,255,'+random()*.067+')';ctx.fillRect(-r,(random()*2-1)*r,r*2,random()*5)}ctx.restore();rings(true);glow(-r*.55,-r*.81,r*.36,'#b8ffff')
}
const views=['Мои задачи','Календарь','Статистика'],priority=['Высокий','Средний','Низкий'];
const accents={mint:['Мята','#82efd4','#006756'],violet:['Ирис','#c0afff','#6440ad'],blue:['Лёд','#93cdff','#165997'],rose:['Роза','#ffacca','#a62860'],amber:['Янтарь','#ffd082','#8c4c00'],coral:['Коралл','#ff9986','#a73622'],lime:['Лайм','#c5ee7a','#476600'],aqua:['Бирюза','#62e4fc','#006377'],plum:['Сирень','#e3adff','#81319b'],ruby:['Рубин','#ff8fa7','#ae1e43'],green:['Трава','#8be8a2','#126530'],indigo:['Индиго','#a8baff','#3547a0']};
let filter='open',period=day().slice(0,7);
const btn=(label,act,id='',cl='')=>'<button type="button" class="'+cl+'" data-act="'+act+'" data-id="'+esc(id)+'">'+label+'</button>';
const study=t=>t.study??(t.group==='Изучение');
const status=t=>!C.open(t)?(t.status===2?'Выполнено':'Отменено'):C.blocked(t,tasks())?'Ожидание':['В очереди','В работе','','Перенесено','','На паузе'][t.status];
const human=(date,opts={day:'numeric',month:'short'})=>new Date(date+'T12:00:00').toLocaleDateString('ru',opts);
const overdue=t=>C.open(t)&&t.due&&t.due<day();
const scheduled=(t,d)=>[t.plan,t.review,t.due].includes(d);
const matches={
 open:t=>C.open(t),today:t=>C.open(t)&&scheduled(t,day()),working:t=>t.status===1,paused:t=>t.status===5,
 waiting:t=>C.open(t)&&C.blocked(t,tasks()),study:t=>C.open(t)&&study(t),late:overdue,done:t=>t.status===2,cancel:t=>t.status===4
};
const labels={open:'Открытые',today:'На сегодня',working:'В работе',paused:'На паузе',waiting:'Ожидание',study:'Изучение',late:'Просрочено',done:'Готово',cancel:'Отменено'};
function apply(){
 const theme=prefs.theme||'night',light=theme==='light',style=document.body.style;
 document.body.className=[theme,prefs.glass===false?'':'glass',prefs.flat?'flat':''].join(' ');
 style.setProperty('--a',(accents[prefs.accent]||accents.mint)[light?2:1]);
 style.setProperty('--wall',prefs.wall?'url("'+prefs.wall+'")':'none');
 art()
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
 const hints=[t.group,study(t)&&t.group!=='Изучение'?'Изучение':'',t.plan?'План '+human(t.plan)+(t.time?' · '+t.time:''):'',t.due?'Срок '+human(t.due):'',t.review?'Проверить '+human(t.review):'',t.steps.length?'Шаги '+t.steps.filter(s=>s.ok).length+'/'+t.steps.length:'',t.done?'Готово '+human(t.done):''].filter(Boolean);
 const info=blocked&&open?(t.wait||'Сначала · '+find(t.dep)?.title):t.next||t.steps.find(s=>!s.ok)?.name;
 const clock=(active||t.spent)?'<span data-clock="'+t.id+'">'+duration(C.elapsed(t))+'</span>':'';
 const name='<span class="name">'+(t.key?'<span class="star">★ </span>':'')+esc(t.title)+'</span>';
 const state='<span class="state">'+status(t)+'</span>';
 const right='<select class="prio" data-priority="'+t.id+'" aria-label="Приоритет — '+esc(t.title)+'">'+priority.map((v,n)=>'<option value="'+n+'" '+(n===t.urg?'selected':'')+'>'+v+'</option>').join('')+'</select>';
 const controls=open?(blocked?(t.wait?btn('Снять ожидание','release',t.id):btn('Зависимость','edit',t.id)):btn(active?'Ⅱ Пауза':t.status===5?'Продолжить':'В работу','start',t.id,'work'))+btn('Завершить','toggle',t.id,'complete'):btn('Вернуть','toggle',t.id);
 return '<article class="card p'+t.urg+(active?' active':'')+(open?'':' closed')+'" data-row="'+t.id+'">'+
 btn('<span class="meta">'+state+clock+'<span class="'+(overdue(t)?'late':'')+'">'+esc(hints.join('  ·  '))+'</span></span>'+name+(info?'<small>'+esc(info)+'</small>':''),'edit',t.id,'info')+
 '<div class="actions">'+controls+right+'</div></article>'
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
 const group=$('group').value||'',groups=[...new Set(list.map(t=>t.group))].sort((a,b)=>a.localeCompare(b,'ru'));
 $('group').innerHTML='<option value="">Все разделы</option>'+groups.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('');
 $('group').value=groups.includes(group)?group:'';
 const q=$('search').value.trim().toLowerCase(),p=$('filter').value;
 const base=list.filter(t=>(!p||+p===t.urg)&&(!$('group').value||t.group===$('group').value)&&[t.title,t.group,t.note,t.next,t.wait,...t.steps.map(s=>s.name)].join(' ').toLowerCase().includes(q));
 $('tabs').innerHTML=tabs(base);
 const rows=base.filter(matches[filter]).sort(C.compare);
 $('list').innerHTML='<div class="listTitle"><strong>'+labels[filter]+' · '+rows.length+'</strong><small>Сначала в работе, затем по приоритету ↓</small></div>'+
 (rows.length?rows.map(card).join(''):'<div class="panel">Задач с такими условиями нет. '+btn('Сбросить фильтры','view',0)+'</div>')
}
function go(n){view=n;reset();$('toast').hidden=true;render();window.scrollTo(0,0)}
function monthHead(d){
 return '<div class="flex">'+btn('‹','month','-1')+'<strong>'+human(d,{month:'long',year:'numeric'})+'</strong>'+btn('›','month','1')+'</div>'
}
function calendar(){
 const d=new Date(selected+'T12:00:00'),y=d.getFullYear(),m=d.getMonth(),n=new Date(y,m+1,0).getDate();
 const items=tasks().filter(t=>t.status!==4),plans=items.filter(t=>C.open(t)&&!t.plan).sort(C.compare);
 let grid='<div class="month">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(s=>'<small>'+s+'</small>').join('')+'<i></i>'.repeat((new Date(y,m,1).getDay()+6)%7),agenda='';
 for(let i=1;i<=n;i++){
  const iso=day(new Date(y,m,i)),rows=items.filter(t=>scheduled(t,iso)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||C.compare(a,b));
  grid+=btn(i+(rows.length?'<sup>'+rows.length+'</sup>':''),'day',iso,(selected===iso?'on ':'')+(iso===day()?'now':''));
  if(rows.length&&iso!==selected)agenda+='<section class="agenda">'+btn(human(iso,{weekday:'short',day:'numeric',month:'long'}),'day',iso,iso===selected?'picked':'')+rows.map(t=>btn('<span>'+[iso===t.plan?t.time||'План':'',iso===t.due?'Срок':'',iso===t.review?'Проверка':''].filter(Boolean).join(' · ')+'</span>'+esc(t.title)+(t.status===2?' ✓':''),'edit',t.id,'event p'+t.urg)).join('')+'</section>'
 }
 const todayRows=items.filter(t=>scheduled(t,selected)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||C.compare(a,b));
 return '<div class="schedule"><section class="panel picker">'+monthHead(selected)+grid+'</div>'+btn('Сегодня','day',day())+'<small>Цифра рядом с датой — число задач</small></section><div class="agendaBody"><div class="flex"><h2>'+human(selected,{weekday:'short',day:'numeric',month:'long'})+'</h2>'+btn('+ На эту дату','dated')+'</div>'+
 (plans.length?'<div class="assign"><select id="assign" aria-label="Задача без даты"><option value="">Без даты · '+plans.length+'</option>'+plans.map(t=>'<option value="'+t.id+'">'+esc(t.title)+'</option>').join('')+'</select>'+btn('Назначить','assign')+'</div>':'')+
 (todayRows.map(card).join('')||'<p class="empty">На этот день ничего не назначено</p>')+(agenda?'<h2>Другие дни месяца</h2>'+agenda:todayRows.length?'':'<p>Выбери день и назначь задачу из списка выше или создай новую.</p>')+'</div></div>'
}
function modal(title,html,fn,button='Сохранить'){
 if(busy){say('Идёт синхронизация');return}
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
 const groups=[...new Set([...done,...open].map(t=>t.group))].map(g=>[g,done.filter(t=>t.group===g).length,open.filter(t=>t.group===g).length]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
 return '<div class="panel report">'+monthHead(period+'-01')+'<div class="metrics">'+[['Выполнено',total],['Из них ключевых',key],['Позже срока',late],['Затрачено на выполненные',duration(done.reduce((s,t)=>s+(t.spent||0),0))]].map(([name,num])=>'<div><small>'+name+'</small><strong>'+num+'</strong></div>').join('')+'</div>'+
 (total?'<h3>Завершено по дням</h3><div class="bars">'+counts.map((v,i)=>'<div title="'+(i+1)+' · '+v+'"><small>'+(v||'')+'</small><i style="height:'+Math.round(90*v/Math.max(...counts))+'px"></i>'+(i+1)+'</div>').join('')+'</div>':'<p>За выбранный месяц пока нет завершённых задач.</p>')+'</div><div class="panel"><h2>Текущая нагрузка</h2><p>Без даты — '+open.filter(t=>!t.plan).length+' · Просрочено — '+open.filter(overdue).length+' · Повторных переносов — '+open.filter(t=>t.moves>1).length+'</p><table><thead><tr><th>Раздел</th><th>Готово за месяц</th><th>Открыто сейчас</th></tr></thead><tbody>'+groups.map(([g,d,o])=>'<tr><td>'+esc(g)+'</td><td>'+d+'</td><td>'+o+'</td></tr>').join('')+'</tbody></table></div>'
}
function edit(t=C.make('')){
 const exists=!!find(t.id);
 const sub=t.steps.map((s,i)=>'<div class="step"><input type="checkbox" aria-label="Готово '+(i+1)+'" name="s'+i+'" '+(s.ok?'checked':'')+'><input aria-label="Подзадача '+(i+1)+'" name="step'+i+'" required value="'+esc(s.name)+'"><button type="button" aria-label="Убрать подзадачу" data-act="removeStep">×</button></div>').join('');
 const groups=[...new Set(['Входящие',...tasks().map(x=>x.group)])];
 modal(exists?'Изменить задачу':'Новая задача',
 input('title','Название задачи',t.title,'text','required maxlength="300" autofocus placeholder="Что нужно сделать?"')+
 '<div class="cols">'+sel('urg','Приоритет',t.urg,priority.map((v,i)=>[i,v]))+input('group','Раздел',t.group,'text','list="cats" required')+'</div><datalist id="cats">'+groups.map(g=>'<option value="'+esc(g)+'"></option>').join('')+'</datalist>'+
 '<div class="dates">'+input('plan','Дата выполнения',t.plan,'date')+input('time','Время',t.time||'','time')+input('due','Крайний срок',t.due,'date')+'</div>'+
 '<div class="inline">'+check('key','★ Ключевая',t.key)+check('study','Изучение',study(t))+'</div>'+
 input('next','Первый шаг',t.next)+'<label>Описание<textarea name="note" rows="2">'+esc(t.note)+'</textarea></label>'+sub+
 '<label>Подзадачи · каждая с новой строки<textarea name="step" rows="2"></textarea></label>'+
 '<details '+(t.wait||t.review||t.dep?'open':'')+'><summary>Ожидание и зависимости</summary>'+input('wait','Чего жду',t.wait)+input('review','Дата проверки',t.review,'date')+sel('dep','Сначала завершить',t.dep,[['','Без зависимости'],...tasks().filter(x=>x.id!==t.id).map(x=>[x.id,x.title])])+'</details>'+
 '<details><summary>Оценка времени и награда</summary><div class="cols">'+input('minutes','План, мин',t.minutes,'number','min=1 max=480 required')+input('reward','Награда',t.reward)+'</div></details>'+
 (exists?'<details><summary>История изменений</summary><pre>'+esc(t.log.join('\n')||'Изменений нет')+'</pre></details>'+(C.open(t)?'<div class="inline">'+(t.plan?btn('Снять с даты','move',t.id):'')+btn('Отменить задачу','cancel',t.id)+'</div>':''):''),async f=>{
 let u={...t};
 for(const k of ['title','next','group','plan','time','due','wait','review','dep','note','reward'])u[k]=f.get(k).trim();
 u.urg=+f.get('urg');u.minutes=+f.get('minutes');u.key=f.has('key');u.study=f.has('study');
 if(!u.study&&u.group==='Изучение'&&t.group==='Изучение')u.group='Входящие';else if(u.group==='Изучение')u.study=true;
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
 },exists?'Сохранить':'Создать задачу')
}
function quick(plan=''){edit(C.make('',{plan,urg:$('filter').value?+$('filter').value:1,group:$('group').value||'Входящие',study:filter==='study'||$('group').value==='Изучение'}))}
function guide(){modal('Как пользоваться','<p>Нажми название, чтобы изменить задачу. Приоритет справа меняет её место в списке. Начатые задачи закреплены сверху.</p><p>«В работу» запускает счётчик времени. Пауза сохраняет прогресс. Можно выполнять несколько задач параллельно. В разделе «Готово» задачу можно вернуть.</p><p>В календаре выбери дату, затем назначь задачу без даты или создай новую. Условия ожидания меняются в карточке.</p>')}
function reveal(id){
 const el=document.querySelector('[data-row="'+id+'"]');
 if(el){el.scrollIntoView({block:'nearest'});el.classList.add('fresh');setTimeout(()=>el.classList.remove('fresh'),1600)}
}
function settings(){
 modal('Настройки',sel('theme','Тема приложения',prefs.theme||'night',[['night','Космос'],['black','Тёмная'],['light','Светлая']])+
 '<fieldset><legend>Цвет акцента</legend><div class="colors">'+Object.entries(accents).map(([k,v])=>'<label><input type="radio" name="accent" value="'+k+'" '+((prefs.accent||'mint')===k?'checked':'')+'><span style="--tone:'+v[1]+'">'+v[0]+'</span></label>').join('')+'</div></fieldset>'+
 check('glass','Стеклянные панели',prefs.glass!==false)+check('flat','Однотонный фон',prefs.flat)+
 input('wall','Свой фон до 1 МБ · только на устройстве','','file','accept="image/png,image/jpeg,image/webp"')+check('clear','Убрать своё изображение',false)+'<div class="inline">'+btn('Импорт и экспорт','space')+btn('Установка TPV','installInfo')+btn('Помощь','help')+'</div>',async f=>{
 let wall=f.has('clear')?'':prefs.wall,file=f.get('wall');if(file?.size){if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>1048576)throw Error('Выбери PNG, JPG или WebP до 1 МБ');wall=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
 let u={theme:f.get('theme'),accent:f.get('accent'),glass:f.has('glass'),flat:f.has('flat'),wall};localStorage.setItem('tpv.style',JSON.stringify(u));prefs=u;apply();render()})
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
 for(const group of new Set(active.map(t=>t.group))){
  lines.push('',group.toUpperCase());
  for(const t of active.filter(x=>x.group===group)){
   lines.push([C.states[t.status],C.urgency[t.urg],t.key?'★':'',t.title].filter(Boolean).join(' '));
   if(t.plan)lines.push('  План на '+stamp(t.plan));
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
 case 'dated':quick(selected);break;
 case 'assign':{
  const x=find($('assign').value);
  if(!x){say('Выбери задачу из списка без даты');return}
  await put({...x,plan:selected});say('Назначено на '+stamp(selected));break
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
let frame;window.addEventListener('resize',()=>{if($('sky')){cancelAnimationFrame(frame);frame=requestAnimationFrame(art)}});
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
apply();render();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>say('Офлайн-режим недоступен'));
