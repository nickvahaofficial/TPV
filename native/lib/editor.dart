import 'package:flutter/material.dart';
import 'model.dart';
import 'widgets.dart';

class Editor extends StatefulWidget{
 final Task task;
 final List<Task> all;
 final bool adding,planning;
 final String? seedDay;
 const Editor(this.task,this.all,{this.adding=false,this.planning=false,this.seedDay,super.key});
 @override State<Editor> createState()=>_Editor();
}
class _Editor extends State<Editor>{
 late final Task t={...widget.task,'steps':[for(final s in widget.task['steps'])Map<String,dynamic>.from(s)]};
 final fixed=<String>{};
 String steps='',error='',custom='';
 late String minutes=t['minutes'].toString();
 @override void initState(){super.initState();if(widget.seedDay!=null)t['plan']=widget.seedDay;if(t['plan']!='')fixed.add('plan');}
 void smart(String title){
  t['title']=title;
  if(!widget.adding)return;
  final found=suggest(title);
  found['group']=localGroup(title,widget.all,found['group']);
  setState((){found.forEach((k,v){if(!fixed.contains(k))t[k]=v;});});
 }
 Future<void> dayPick(String k)async{
  final val=await chooseDay(context,t[k],widget.all);
  if(!mounted||val==null)return;
  setState((){t[k]=val;fixed.add(k);if(k=='plan'&&val==''){t['time']='';fixed.add('time');}});
 }
 Future<void> save()async{
  if(t['title'].trim()==''||minutes.isEmpty||(int.tryParse(minutes)??0)<1||(int.tryParse(minutes)??0)>480||t['group']=='+'&&custom.trim()==''){
    setState(()=>error='Проверь название, раздел и длительность от 1 до 480 минут');return;
  }
  final old=widget.task;
  Task out={...t,'title':t['title'].trim(),'group':t['group']=='+'?custom.trim():t['group'],'minutes':int.parse(minutes),
   if(widget.adding||t['urg']!=old['urg'])'rank':DateTime.now().millisecondsSinceEpoch,
   'steps':[...t['steps'],for(final s in steps.split('\n'))if(s.trim().isNotEmpty){'name':s.trim(),'ok':false}]};
  if(old['plan']!=t['plan']||clock(old)!=clock(t)){
   final why=old['plan']==''?'':await reason(context,false);if(!mounted||why==null)return;
   out=schedule({...out,'plan':old['plan'],'time':clock(old)},t['plan'],clock(t),why);
  }
  if(out['status']==1&&blocked(out,widget.all)){
   final why=await reason(context,true);if(!mounted||why==null)return;
   out=change(out,5,why);
  }
  try{decodeTasks(encodeTasks([...widget.all.where((x)=>x['id']!=out['id']),out]));}
  catch(_){setState(()=>error='Проверь связи задач. Нельзя создать цикл.');return;}
  if(mounted)Navigator.pop(context,out);
 }
 Widget picker(String k,String label)=>OutlinedButton.icon(icon:const Icon(Icons.event_outlined,size:18),onPressed:()=>dayPick(k),label:Text(t[k]==''?label:stamp(t[k])));
 @override Widget build(BuildContext c){
  final groups={...topics,...widget.all.map<String>((x)=>x['group'] as String),'+'};
  return col([
   heading(widget.planning?('План · '+t['title']):widget.adding?'Новая задача':'Карточка задачи'),gap,
   if(!widget.planning)...[
    field('Что нужно сделать?',t['title'],smart,focus:widget.adding,hint:'Завтра в 15:30 к врачу'),
    group([for(int p=0;p<3;p++)ChoiceChip(selected:t['urg']==p,showCheckmark:true,label:priority(p),onSelected:(_)=>setState((){t['urg']=p;fixed.add('urg');}))]),
    gap,
    DropdownButtonFormField<String>(key:ValueKey(t['group']),isExpanded:true,value:t['group'],decoration:const InputDecoration(labelText:'Раздел'),
     items:[for(final s in groups)DropdownMenuItem(value:s,child:Text(s=='+'?'Свой раздел':s,overflow:TextOverflow.ellipsis))],
     onChanged:(v)=>setState((){t['group']=v;t['manualGroup']=true;fixed.add('group');})),gap,
    if(t['group']=='+')field('Название раздела',custom,(s)=>custom=s)
   ],
   group([picker('plan','Выбрать дату'),OutlinedButton.icon(icon:const Icon(Icons.schedule,size:18),onPressed:()async{
    final value=await sheet<String>(c,Wheel(clock(t)));if(!mounted||value==null)return;
    setState((){t['time']=value;fixed.add('time');if(value!=''&&t['plan']==''){t['plan']=today();fixed.add('plan');}});
   },label:Text(clock(t)==''?'Без времени':clock(t)))]),
   group([for(final n in [0,1,7])TextButton(onPressed:()=>setState((){fixed.add('plan');t['plan']=iso(DateTime.now().add(Duration(days:n)));}),child:Text(n==0?'Сегодня':n==1?'Завтра':'+7 дней')),
    if(t['plan']!='')TextButton(onPressed:()=>setState((){fixed.addAll(['plan','time']);t['plan']='';t['time']='';}),child:const Text('Снять с даты'))]),
   if(!widget.planning)...[
   group([FilterChip(selected:t['key'],label:const Text('Ключевая'),onSelected:(v)=>setState(()=>t['key']=v)),FilterChip(selected:t['study']==true,label:const Text('Изучение'),onSelected:(v)=>setState(()=>t['study']=v))]),
   ExpansionTile(maintainState:true,initiallyExpanded:!widget.adding,tilePadding:EdgeInsets.zero,title:const Text('Срок, описание и подзадачи'),children:[
    Align(alignment:Alignment.centerLeft,child:group([const Text('Крайний срок'),picker('due','Без срока')])),gap,
    field('Первый шаг',t['next'],(s)=>t['next']=s),field('Описание',t['note'],(s)=>t['note']=s,lines:3),
    for(final s in t['steps'])Row(children:[Checkbox(value:s['ok'],onChanged:(v)=>setState(()=>s['ok']=v)),Expanded(child:Text(s['name'])),IconButton(onPressed:()=>setState(()=>t['steps'].remove(s)),icon:const Icon(Icons.close))]),
    field('Новые подзадачи по одной в строке','',(s)=>steps=s,lines:2),field('Длительность, мин',minutes,(s)=>minutes=s),field('Награда',t['reward'],(s)=>t['reward']=s)
   ]),
   ExpansionTile(maintainState:true,tilePadding:EdgeInsets.zero,title:const Text('Ожидание и связи'),children:[
    field('Чего жду',t['wait'],(s)=>t['wait']=s),picker('review','Дата проверки'),gap,
    DropdownButtonFormField<String>(isExpanded:true,value:t['dep'],items:[const DropdownMenuItem(value:'',child:Text('Нет зависимости')),for(final x in widget.all)if(x['id']!=t['id'])DropdownMenuItem(value:x['id'] as String,child:Text(x['title'],overflow:TextOverflow.ellipsis))],onChanged:(v)=>t['dep']=v)
   ]),
   if(t['log'].isNotEmpty)ExpansionTile(tilePadding:EdgeInsets.zero,title:const Text('История и причины'),children:[Text(t['log'].reversed.join('\n\n'))]),
   if(!widget.adding&&opened(t))TextButton(onPressed:()async{if(await confirm(c,'Отменить задачу?','Её можно будет вернуть.')&&c.mounted)Navigator.pop(c,change(widget.task,4));},child:const Text('Отменить задачу'))
   ],
   if(error!='')Text(error,style:TextStyle(color:Theme.of(c).colorScheme.error)),
   gap,FilledButton(onPressed:save,child:Text(widget.adding?'Создать задачу':'Сохранить')),TextButton(onPressed:()=>Navigator.pop(c),child:const Text('Закрыть'))
  ]);
 }
}
