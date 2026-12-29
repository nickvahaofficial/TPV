part of 'main.dart';

const sections=['Мои задачи','Календарь','Статистика','Настройки'];
const icons=[Icons.task_alt,Icons.calendar_month_outlined,Icons.bar_chart_rounded,Icons.tune_rounded];
extension Pages on Home{
 Widget screen(BuildContext c){
  final wide=MediaQuery.sizeOf(c).width>=900;
  final theme=options['theme'],tone=accent(c);
  final bg=theme=='Космос'||theme=='Сияние';
  final show=theme=='Космос'&&wallpaper.existsSync();
  final body=SafeArea(child:Row(children:[
   if(wide)Container(width:211,padding:const EdgeInsets.symmetric(vertical:18,horizontal:12),color:panel(c).withOpacity(.76),
    child:Material(type:MaterialType.transparency,child:ListView(children:[logo(c),gap,for(int i=0;i<4;i++)ListTile(selected:i==page,shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(15)),selectedTileColor:tone.withOpacity(.15),onTap:()=>reset(i),leading:glassIcon(c,icons[i]),title:Text(sections[i],style:const TextStyle(fontSize:14)),contentPadding:const EdgeInsets.symmetric(horizontal:10),horizontalTitleGap:10),gap,
     const Divider(),TextButton(onPressed:()=>importData(),child:const Text('Импорт JSON')),TextButton(onPressed:()=>exportData(false),child:const Text('Резервная копия'))]))),
   Expanded(child:Align(alignment:Alignment.topCenter,child:ConstrainedBox(constraints:const BoxConstraints(maxWidth:1200),
   child:Padding(padding:EdgeInsets.fromLTRB(wide?24:12,10,wide?24:12,0),child:Column(children:[
    Row(children:[if(!wide)logo(c),Expanded(child:Text(sections[page],style:TextStyle(fontSize:wide?30:19,fontWeight:FontWeight.w700,letterSpacing:-.6))),
     if(page<2)FilledButton.icon(onPressed:()=>edit(null,false,page==1?selected:null),icon:const Icon(Icons.add),label:Text(wide?'Новая задача':'Создать'))]),
    if(problem!='')Text(problem),gap,
    Expanded(child:switch(page){0=>board(c),1=>calendar(c,wide),2=>report(c),_=>settings(c)})
   ])))))
  ]));
  return Scaffold(backgroundColor:panel(c),bottomNavigationBar:wide?null:NavigationBar(height:69,selectedIndex:page,onDestinationSelected:(i)=>reset(i),destinations:[
   for(int i=0;i<4;i++)NavigationDestination(icon:glassIcon(c,icons[i]),label:['Задачи','Календарь','Итоги','Настройки'][i])]),
   body:Stack(fit:StackFit.expand,children:[
    if(bg)DecoratedBox(decoration:BoxDecoration(gradient:RadialGradient(center:const Alignment(.5,-.85),radius:1.3,colors:[tone.withOpacity(.72),tone.withOpacity(.18),Colors.black]))),
    if(show)ClipRect(child:Transform.scale(scale:options['zoom'],child:Image.file(wallpaper,fit:BoxFit.cover,
      color:tone.withOpacity(options['tint']),colorBlendMode:BlendMode.color,errorBuilder:(a,b,d)=>const SizedBox()))),
    if(bg)ColoredBox(color:Colors.black.withOpacity(options['shade'])),body]));
 }
 Widget logo(BuildContext c)=>TextButton(onPressed:()=>reset(),child:const Text('TPV',style:TextStyle(letterSpacing:3,fontSize:19,fontWeight:FontWeight.w900)));
 Widget box(BuildContext c,Widget child)=>Container(padding:const EdgeInsets.all(14),margin:const EdgeInsets.only(bottom:11),decoration:BoxDecoration(
  color:panel(c).withOpacity(options['opacity']),borderRadius:BorderRadius.circular(18),border:Border.all(color:accent(c).withOpacity(.18))),child:Material(type:MaterialType.transparency,child:child));
 Widget rowCard(BuildContext c,Task t,{bool plan=false}){
  final open=opened(t),active=t['status']==1,wait=blocked(t,tasks);
  final steps=t['steps'] as List;
  final meta=[t['group'],if(t['study']==true)'Изучение',if(t['due']!='')'Срок ${stamp(t['due'])}',if(t['review']!='')'Проверить ${stamp(t['review'])}',if(steps.isNotEmpty)'${steps.where((s)=>s['ok']==true).length}/${steps.length} шагов',if(t['moves']>0)'Переносов ${t['moves']}'];
  final time=clock(t);
  final label=t['plan']!=selected?'Контроль':time==''?'В течение дня':time;
  final status=stateName(t,tasks);
  return tile(c,t,col([
   if(plan)Padding(padding:const EdgeInsets.only(bottom:7),child:group([
    Icon(time==''?Icons.wb_sunny_outlined:Icons.schedule,size:18,color:accent(c)),
    Text(label,style:TextStyle(color:accent(c),fontSize:time==''?14:21,fontWeight:FontWeight.w700,fontFeatures:const [FontFeature.tabularFigures()])),priority(t['urg'])])),
   InkWell(onTap:()=>edit(t),child:col([
    group([Text(status,style:TextStyle(fontWeight:FontWeight.w700,color:active?accent(c):null,fontSize:13)),
     if(active)StreamBuilder<int>(stream:Stream.periodic(const Duration(seconds:1),(n)=>n),builder:(a,b)=>Text(duration(spent(t)),style:TextStyle(color:accent(c),fontFeatures:const [FontFeature.tabularFigures()]))),
     if(!active&&spent(t)>0)Text(duration(spent(t))),Text(meta.join(' · '),style:Theme.of(c).textTheme.bodySmall)]),
    const SizedBox(height:5),Text((t['key']?'★  ':'')+t['title'],style:const TextStyle(fontSize:17,height:1.26,fontWeight:FontWeight.w700)),
    if(stepText(t)!=''||t['wait']!='')Padding(padding:const EdgeInsets.only(top:5),child:Text(t['wait']!=''?'Жду · ${t['wait']}':stepText(t),style:Theme.of(c).textTheme.bodyMedium))
   ])),
   if(open&&!wait&&steps.isNotEmpty)...[
    gap,LinearProgressIndicator(value:steps.where((s)=>s['ok']==true).length/steps.length,minHeight:4),
    if(stepText(t)!='')Align(alignment:Alignment.centerLeft,child:TextButton.icon(icon:const Icon(Icons.done,size:18),onPressed:()=>put(advance(t)),label:const Text('Шаг готов')))
   ],
   if(open&&t['moves']>=2)TextButton(onPressed:()=>smaller(t),child:const Text('Частые переносы · Уменьшить шаг')),
   const SizedBox(height:7),
   group([
    if(open)FilledButton.tonal(style:FilledButton.styleFrom(padding:const EdgeInsets.symmetric(horizontal:12)),onPressed:()=>start(t),child:Text(wait?'Условия':active?'Пауза':t['status']==5?'Продолжить':'В работу')),
    if(open)OutlinedButton(onPressed:()=>edit(t,true,t['plan']==''&&plan?selected:null),child:Text(t['plan']==''?'Назначить дату':plan?'Перенести':'${stamp(t['plan'])} $time')),
    TextButton(style:TextButton.styleFrom(padding:const EdgeInsets.symmetric(horizontal:5)),onPressed:()=>finish(t),child:Text(open?'Завершить':'Вернуть')),
    if(!plan)PopupMenuButton<int>(tooltip:'Приоритет',onSelected:(p)=>put({...t,'urg':p,'rank':DateTime.now().millisecondsSinceEpoch}),
      itemBuilder:(_)=>[for(int i=0;i<3;i++)PopupMenuItem(value:i,child:priority(i))],
      child:Padding(padding:const EdgeInsets.all(7),child:Row(mainAxisSize:MainAxisSize.min,children:[priority(t['urg']),const Icon(Icons.expand_more,size:17)])))
   ])
  ]),opacity:options['opacity']);
 }
 Future<void> smaller(Task t)async{
  String name='';
  final val=await sheet<String>(ctx,Builder(builder:(c)=>col([heading('Начни с малого'),gap,
   Text(t['title']),gap,field('Что можно сделать за 5 минут?','',(v)=>name=v,focus:true),
   FilledButton(onPressed:(){if(name.trim().isNotEmpty)Navigator.pop(c,name.trim());},child:const Text('Добавить первым шагом'))])));
  if(val!=null)put({...t,'steps':[{'name':val,'ok':false},...t['steps']],'log':history(t,'Новый первый шаг · $val')});
 }
 Future<void> recommend()async{
  int mins=15;bool easy=false;
  final t=await sheet<Task>(ctx,StatefulBuilder(builder:(c,update){
   final rows=choices(tasks,mins,easy).take(4);
   return col([heading('Сколько есть времени?'),gap,
    group([for(final n in [5,15,30,60])ChoiceChip(label:Text('$n мин'),selected:n==mins,onSelected:(_)=>update(()=>mins=n))]),
    SwitchListTile(contentPadding:EdgeInsets.zero,title:const Text('Мало сил'),subtitle:Text(easy?'Сначала короткие дела':'Сначала сроки и план, затем приоритет'),value:easy,onChanged:(v)=>update(()=>easy=v)),
    if(mins==5)const Text('Только первый шаг. Через 5 минут таймер встанет на паузу.'),
    if(rows.isEmpty)const Text('Подходящих дел пока нет. Попробуй другой интервал.'),
    for(final r in rows)tile(c,r,col([group([priority(r['urg']),Text("${r['group']} · ${r['minutes']} мин")]),gap,
     Text(r['title'],style:const TextStyle(fontWeight:FontWeight.bold)),if(stepText(r)!='')Text(stepText(r)),gap,
     FilledButton.tonal(onPressed:()=>Navigator.pop(c,r),child:Text(mins==5?'Начать на 5 минут':'В работу'))]),opacity:options['opacity'])
   ]);
  }));
  if(t!=null){
   final running=change(t,1);
   if(mins==5)running['focusEnd']=running['started']+300000;
   if(put(running))reset();
  }
 }
 Widget board(BuildContext c){
  final matches=<String,bool Function(Task)>{
   'Открытые':opened,'Сегодня':(t)=>opened(t)&&onDate(t,today()),'Без даты':(t)=>opened(t)&&t['plan']=='',
   'В работе':(t)=>t['status']==1,'Пауза':(t)=>t['status']==5,
   'Ожидание':(t)=>opened(t)&&blocked(t,tasks),'Изучение':(t)=>opened(t)&&t['study']==true,
   'Просрочено':(t)=>opened(t)&&t['due']!=''&&t['due'].compareTo(today())<0,
   'Готово':(t)=>t['status']==2,'Отменено':(t)=>t['status']==4};
  final base=tasks.where((t)=>(category==''||t['group']==category)&&(priorityFilter<0||priorityFilter==t['urg'])&&
   [t['title'],t['group'],t['note'],t['next'],t['wait'],...t['steps'].map((x)=>x['name'])].join(' ').toLowerCase().contains(query.toLowerCase())).toList();
  final rows=base.where(matches[filter]!).toList()..sort(compare);
  final groups={'',...topics,...tasks.map<String>((t)=>t['group'])};
  return ListView.builder(key:const PageStorageKey('board'),itemCount:rows.length+1,itemBuilder:(ctx,i)=>i>0?rowCard(c,rows[i-1]):col([
   if(tasks.isEmpty)box(c,col([heading('Начни со своего списка'),gap,const Text('Импортируй копию TPV или добавь первую задачу.'),gap,
    FilledButton.icon(onPressed:()=>importData(),icon:const Icon(Icons.file_open_outlined),label:const Text('Открыть JSON'))])),
   if(tasks.isNotEmpty)FilledButton.tonalIcon(onPressed:recommend,icon:const Icon(Icons.bolt),label:const Text('Подобрать дело по времени')),gap,
   TextField(controller:search,decoration:InputDecoration(prefixIcon:const Icon(Icons.search),hintText:'Найти задачу',suffixIcon:IconButton(icon:const Icon(Icons.tune),tooltip:'Сбросить фильтры',onPressed:()=>reset())),onChanged:(v)=>setState(()=>query=v)),gap,
   Row(children:[Expanded(child:menu(c,category==''?'Разделы':category,[...groups],(v)=>setState(()=>category=v))),
    const SizedBox(width:8),Expanded(child:menu(c,priorityFilter<0?'Приоритет':priorities[priorityFilter],['',...priorities],(v)=>setState(()=>priorityFilter=priorities.indexOf(v))))]),
   const SizedBox(height:8),
   PopupMenuButton<String>(onSelected:(s)=>setState(()=>filter=s),itemBuilder:(_)=>[for(final k in matches.keys)PopupMenuItem(value:k,child:Text('$k · ${base.where(matches[k]!).length}'))],
    child:box(c,Row(children:[Expanded(child:Text('$filter · ${rows.length}',style:const TextStyle(fontWeight:FontWeight.w700))),const Icon(Icons.expand_more)]))),
   if(rows.isEmpty&&tasks.isNotEmpty)TextButton(onPressed:()=>reset(),child:const Text('Ничего не найдено · Сбросить фильтры'))
  ]));
 }
 Widget menu(BuildContext c,String name,List<String> values,ValueChanged<String> fn)=>PopupMenuButton<String>(onSelected:fn,
 itemBuilder:(_)=>[for(final v in values)PopupMenuItem(value:v,child:Text(v==''?'Все':v))],child:Container(padding:const EdgeInsets.all(11),
 decoration:BoxDecoration(color:panel(c).withOpacity(.85),borderRadius:BorderRadius.circular(13)),child:Row(children:[Expanded(child:Text(name,maxLines:1,overflow:TextOverflow.ellipsis)),const Icon(Icons.expand_more)])));
 Future<void> assign()async{
  String q='';int p=-1;
  final free=pool(tasks);
  final t=await showModalBottomSheet<Task>(context:ctx,useSafeArea:true,isScrollControlled:true,showDragHandle:true,constraints:const BoxConstraints(maxWidth:640),
   builder:(c)=>StatefulBuilder(builder:(context,set){
    final rows=free.where((t)=>(p<0||p==t['urg'])&&'${t['group']} ${t['title']}'.toLowerCase().contains(q.toLowerCase())).toList();
    return SafeArea(child:Padding(padding:EdgeInsets.fromLTRB(14,0,14,MediaQuery.viewInsetsOf(c).bottom),child:SizedBox(height:MediaQuery.sizeOf(c).height*.78,child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     heading('Без даты · ${rows.length}'),gap,field('Поиск по названию или разделу','',(v)=>set(()=>q=v)),
     SizedBox(height:48,child:ListView(scrollDirection:Axis.horizontal,children:[for(int i=-1;i<3;i++)Padding(padding:const EdgeInsets.only(right:6),child:ChoiceChip(padding:const EdgeInsets.symmetric(horizontal:3),labelPadding:const EdgeInsets.symmetric(horizontal:5),showCheckmark:false,label:i<0?const Text('Все'):priority(i),selected:i==p,onSelected:(_)=>set(()=>p=i)))])),
     Expanded(child:ListView.builder(itemCount:rows.length,itemBuilder:(_,i){
      final t=rows[i];return InkWell(onTap:()=>Navigator.pop(c,t),child:tile(c,t,col([
       group([priority(t['urg']),Text('${t['minutes']} мин'),Text(t['group'])]),
       Text(t['title'],style:const TextStyle(fontWeight:FontWeight.w700,fontSize:16)),
       Text([stateName(t,tasks),if(t['due']!='')'до ${stamp(t['due'])}',if(t['steps'].isNotEmpty)'Шагов · ${t['steps'].length}'].join(' · '))
      ])));}))
    ]))));
   }));
  if(t!=null&&mounted)await edit(t,true,selected);
 }
 Widget calendar(BuildContext c,bool wide){
  final rows=agenda(tasks,selected),free=pool(tasks);
  final month=box(c,MonthGrid(selected,tasks,(s)=>setState(()=>selected=s)));
  final other=<String>[];
  for(final t in tasks.where((t)=>t['status']!=4)){
   for(final String d in [t['plan'],t['due'],t['review']]){
    if(d!=selected&&d.startsWith(selected.substring(0,7))&&!other.contains(d))other.add(d);
   }
  }
  other.sort();
  final body=ListView(children:[
   if(!wide)month,
   box(c,col([heading('${days[date(selected).weekday-1]}, ${stamp(selected)}'),gap,
    FilledButton.icon(onPressed:free.isEmpty?null:assign,icon:const Icon(Icons.playlist_add),label:Text(free.isEmpty?'Все дела распределены':'Выбрать без даты · ${free.length}'))])),
   if(rows.isEmpty)box(c,const Text('День свободен. Выбери задачу или создай новую.')),
   for(final t in rows)rowCard(c,t,plan:true),
   if(other.isNotEmpty)box(c,col([heading('В этом месяце'),for(final d in other)ListTile(contentPadding:EdgeInsets.zero,title:Text(stamp(d)),subtitle:Text(agenda(tasks,d).map((t)=>t['title']).join(' · '),maxLines:2,overflow:TextOverflow.ellipsis),trailing:const Icon(Icons.chevron_right),onTap:()=>setState(()=>selected=d))]))
  ]);
  return wide?Row(crossAxisAlignment:CrossAxisAlignment.start,children:[SizedBox(width:330,child:SingleChildScrollView(child:month)),const SizedBox(width:16),Expanded(child:body)]):body;
 }


 Widget report(BuildContext c){
  final done=tasks.where((t)=>t['status']==2&&t['done'].startsWith(today().substring(0,7))).toList();
  final open=tasks.where(opened).toList();
  return ListView(children:[
   box(c,col([heading('За текущий месяц'),gap,Text('Выполнено · ${done.length}',style:TextStyle(fontSize:26,color:accent(c))),
    Text('Ключевых · ${done.where((t)=>t['key']).length}     Время · ${duration(done.fold<int>(0,(s,t)=>s+spent(t)))}'),
    Text('Позже срока · ${done.where((t)=>t['due']!=''&&t['done'].compareTo(t['due'])>0).length}') ])),
   box(c,col([heading('Продвижение по открытым делам'),gap,
    Text('Готово шагов · ${open.expand<dynamic>((t)=>t['steps']).where((x)=>x['ok']).length} из ${open.expand<dynamic>((t)=>t['steps']).length}'),
    Text('На таймере · ${duration(open.fold<int>(0,(s,t)=>s+spent(t)))}'),
    Text('Два переноса и больше · ${open.where((t)=>t['moves']>=2).length}'),
    for(final t in open.where((t)=>t['moves']>=2).take(3))ListTile(contentPadding:EdgeInsets.zero,title:Text(t['title']),subtitle:const Text('Уменьшить шаг'),onTap:()=>smaller(t))
   ])),
   box(c,col([heading('Сейчас открыто · ${open.length}'),gap,Text('Без даты · ${pool(tasks).length}    На паузе · ${open.where((t)=>t['status']==5).length}'),
    for(final g in open.map((x)=>x['group']).toSet())...[
     gap,Text('$g   ·   ${open.where((t)=>t['group']==g).length}'),const SizedBox(height:6),
     LinearProgressIndicator(value:open.where((t)=>t['group']==g).length/max(1,open.length),minHeight:7,borderRadius:BorderRadius.circular(6))
    ]]))
  ]);
 }
 Widget settings(BuildContext c){
  Widget slide(String label,String key,double low,double high)=>Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
   Text('$label · ${(options[key]*100).round()}%'),Slider(value:options[key],min:low,max:high,onChanged:(v)=>setState(()=>options[key]=v),onChangeEnd:(v)=>configure({key:v}))]);
  return ListView(children:[
   box(c,col([heading('Напоминания'),
   SwitchListTile(contentPadding:EdgeInsets.zero,title:const Text('Если не приступил к задаче'),subtitle:Text(Platform.isWindows?'При запущенной или свёрнутой программе':'Разреши уведомления Android. Время доставки зависит от энергосбережения.'),value:options['alarm'],onChanged:enable),
   ListTile(contentPadding:EdgeInsets.zero,title:const Text('Для задач без времени'),trailing:Text(options['fallback']),onTap:()async{final v=await sheet<String>(c,Wheel(options['fallback']));if(v!=null&&v!='')configure({'fallback':v});})])),
   box(c,col([heading('Мои данные'),gap,group([
    FilledButton.tonal(onPressed:()=>importData(),child:const Text('Импорт JSON')),
    OutlinedButton(onPressed:()=>exportData(false),child:const Text('Скачать JSON')),
    TextButton(onPressed:()=>exportData(true),child:const Text('Текстовый список')),
    if(last.existsSync())TextButton(onPressed:()=>importData(backup:true),child:const Text('Предыдущая копия'))
   ]),const Text('Данные хранятся на устройстве. Для переноса на другое устройство используй JSON.')])),
   box(c,col([heading('Оформление'),gap,
    group([for(final s in ['Космос','Сияние','Тёмная','Светлая'])ChoiceChip(label:Text(s),selected:options['theme']==s,onSelected:(_)=>configure({'theme':s}))]),gap,
    group([for(int i=0;i<colors.length;i++)IconButton(onPressed:()=>configure({'color':i}),icon:CircleAvatar(radius:17,backgroundColor:Color(colors[i]),child:options['color']==i?const Icon(Icons.check,size:18,color:Colors.black):null))]),
    OutlinedButton(onPressed:imagePick,child:const Text('Моё изображение')),gap,
    slide('Тонировка фона','tint',0,1),slide('Затемнение','shade',0,.88),slide('Масштаб','zoom',1,2),slide('Плотность стекла','opacity',.45,1)
   ]))
  ]);
 }
}
