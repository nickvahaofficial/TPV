import 'dart:ui' show FontFeature;
import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart' show CupertinoPicker,CupertinoPickerDefaultSelectionOverlay;
import 'package:flutter/gestures.dart';
import 'model.dart';

const colors=[0xffff96b6,0xffbaa4ff,0xff86ead8,0xffffd44e,0xfffc8860,0xff6bcaff,0xffc3ee73,0xffde96ff,0xffff668a,0xff7cdef8,0xffa4b5ff,0xff8ae49d];
const marks=[Color(0xffff405a),Color(0xffffbe27),Color(0xff20d795)];
const months=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const gap=SizedBox(height:12);
Color accent(BuildContext c)=>Theme.of(c).colorScheme.primary;
Color panel(BuildContext c)=>Theme.of(c).colorScheme.surface;
class Scrolls extends MaterialScrollBehavior{
 const Scrolls();
 @override Set<PointerDeviceKind> get dragDevices=>{PointerDeviceKind.touch,PointerDeviceKind.mouse,PointerDeviceKind.stylus,PointerDeviceKind.trackpad};
}
Widget group(List<Widget> children)=>Wrap(spacing:7,runSpacing:6,crossAxisAlignment:WrapCrossAlignment.center,children:children);
Widget heading(String s)=>Text(s,style:const TextStyle(fontSize:18,fontWeight:FontWeight.w700));
Widget glassIcon(BuildContext c,IconData icon)=>Container(
 padding:const EdgeInsets.all(7),decoration:BoxDecoration(borderRadius:BorderRadius.circular(12),border:Border.all(color:accent(c).withOpacity(.48)),
 gradient:LinearGradient(begin:Alignment.topLeft,end:Alignment.bottomRight,colors:[Colors.white.withOpacity(.43),accent(c).withOpacity(.18),accent(c).withOpacity(.05),accent(c).withOpacity(.33)])),
 child:Icon(icon,color:accent(c),size:20));
Widget priority(int p)=>Row(mainAxisSize:MainAxisSize.min,children:[Container(width:10,height:10,decoration:BoxDecoration(shape:BoxShape.circle,color:marks[p])),const SizedBox(width:6),Text(priorities[p],style:const TextStyle(fontWeight:FontWeight.w600,fontSize:13))]);
Widget tile(BuildContext c,Task t,Widget child,{double opacity=.91})=>Container(margin:const EdgeInsets.only(bottom:10),clipBehavior:Clip.antiAlias,
 decoration:BoxDecoration(color:panel(c).withOpacity(opacity),borderRadius:BorderRadius.circular(17),border:Border.all(width:1.5,color:marks[t['urg']].withOpacity(.65))),
 child:DecoratedBox(decoration:BoxDecoration(border:Border(left:BorderSide(width:9,color:marks[t['urg']]))),child:Padding(padding:const EdgeInsets.fromLTRB(20,13,12,12),child:child)));
Future<T?> sheet<T>(BuildContext c,Widget child)=>showModalBottomSheet<T>(context:c,isScrollControlled:true,useSafeArea:true,showDragHandle:true,
 constraints:const BoxConstraints(maxWidth:630),builder:(ctx)=>Padding(padding:EdgeInsets.only(bottom:MediaQuery.viewInsetsOf(ctx).bottom),
 child:SafeArea(top:false,child:SingleChildScrollView(padding:const EdgeInsets.fromLTRB(18,0,18,20),child:child))));
Widget col(List<Widget> items)=>Column(mainAxisSize:MainAxisSize.min,crossAxisAlignment:CrossAxisAlignment.stretch,children:items);
Widget field(String label,String value,ValueChanged<String> change,{int lines=1,String? hint,bool focus=false})=>Padding(padding:const EdgeInsets.only(bottom:10),
 child:TextFormField(initialValue:value,autofocus:focus,maxLines:lines,decoration:InputDecoration(labelText:label,hintText:hint),onChanged:change));

class MonthGrid extends StatefulWidget{
 final String selected;
 final List<Task> tasks;
 final ValueChanged<String> choose;
 const MonthGrid(this.selected,this.tasks,this.choose,{super.key});
 @override State<MonthGrid> createState()=>_Grid();
}
class _Grid extends State<MonthGrid>{
 late DateTime month=date(widget.selected);
 @override void didUpdateWidget(MonthGrid old){super.didUpdateWidget(old);if(old.selected!=widget.selected)month=date(widget.selected);}
 void move(int delta)=>setState(()=>month=DateTime(month.year,month.month+delta,1));
 @override Widget build(BuildContext c){
 final start=DateTime(month.year,month.month),offset=start.weekday-1,count=DateTime(month.year,month.month+1,0).day;
 final counts=<String,int>{};
 for(final t in widget.tasks.where((v)=>v['status']!=4)){
  for(final s in <String>{t['plan'],t['due'],t['review']}){if(s!='')counts[s]=(counts[s]??0)+1;}
 }
 Widget cell(int n){
 if(n<1||n>count)return const SizedBox();
 final k=iso(DateTime(month.year,month.month,n)),sel=k==widget.selected;
 final color=sel?Theme.of(c).colorScheme.onPrimary:accent(c);
 return Semantics(label:'${stamp(k)}, задач ${counts[k]??0}',selected:sel,child:InkWell(onTap:()=>widget.choose(k),child:Container(
 height:44,margin:const EdgeInsets.all(1),
 decoration:BoxDecoration(color:sel?accent(c):counts.containsKey(k)?accent(c).withOpacity(.11):null,
 border:k==today()?Border.all(color:accent(c)):null,borderRadius:BorderRadius.circular(12)),
 child:Column(mainAxisAlignment:MainAxisAlignment.center,children:[Text('$n',style:TextStyle(fontSize:15,fontWeight:FontWeight.w600,color:sel?color:null)),
 if(counts.containsKey(k))Text('• ${counts[k]}',style:TextStyle(height:1,fontSize:10,color:color))]))));
 }
 return GestureDetector(onHorizontalDragEnd:(d){if(d.primaryVelocity!.abs()>120)move(d.primaryVelocity!<0?1:-1);},child:col([
 Row(children:[IconButton(tooltip:'Назад',onPressed:()=>move(-1),icon:const Icon(Icons.chevron_left)),
 Expanded(child:Center(child:heading('${months[month.month-1]} ${month.year}'))),
 IconButton(tooltip:'Вперёд',onPressed:()=>move(1),icon:const Icon(Icons.chevron_right))]),
 Row(children:[for(final d in days)Expanded(child:Center(child:Text(d,style:TextStyle(color:accent(c),fontSize:12))))]),
 for(int i=0;i<offset+count;i+=7)Row(children:[for(int j=0;j<7;j++)Expanded(child:cell(i+j-offset+1))]),
 group([for(final n in [0,1,7])TextButton(onPressed:(){final d=DateTime.now().add(Duration(days:n));setState(()=>month=d);widget.choose(iso(d));},child:Text(n==0?'Сегодня':n==1?'Завтра':'+7 дней'))])
 ]));
 }
}

Future<String?> chooseDay(BuildContext c,String day,List<Task> tasks)async{
 String value=day==''?today():day;
 return sheet<String>(c,StatefulBuilder(builder:(ctx,set)=>col([heading('Дата'),MonthGrid(value,tasks,(s)=>set(()=>value=s)),
 FilledButton(onPressed:()=>Navigator.pop(ctx,value),child:Text('Выбрать · ${stamp(value)}')),
 TextButton(onPressed:()=>Navigator.pop(ctx,''),child:const Text('Убрать дату'))])));
}
class Wheel extends StatefulWidget{
 final String time;
 const Wheel(this.time,{super.key});
 @override State<Wheel> createState()=>_Wheel();
}
class _Wheel extends State<Wheel>{
 late int h=widget.time==''?9:int.parse(widget.time.substring(0,2));
 late int m=widget.time==''?0:int.parse(widget.time.substring(3));
 late final hc=FixedExtentScrollController(initialItem:h),mc=FixedExtentScrollController(initialItem:m);
 @override void dispose(){hc.dispose();mc.dispose();super.dispose();}
 Widget dial(int n,FixedExtentScrollController sc,ValueChanged<int> change)=>Expanded(child:CupertinoPicker(
 scrollController:sc,itemExtent:48,looping:true,magnification:1.15,useMagnifier:true,
 selectionOverlay:CupertinoPickerDefaultSelectionOverlay(background:accent(context).withOpacity(.17)),
 onSelectedItemChanged:change,children:[for(int i=0;i<n;i++)Center(child:Text(two(i),style:TextStyle(inherit:false,fontFamily:'Roboto',fontWeight:FontWeight.w600,fontSize:27,color:Theme.of(context).colorScheme.onSurface,fontFeatures:const [FontFeature.tabularFigures()]))) ]));
 @override Widget build(BuildContext c)=>col([heading('Во сколько начать?'),gap,
 const Row(mainAxisAlignment:MainAxisAlignment.spaceAround,children:[Text('Часы'),Text('Минуты')]),
 SizedBox(height:215,child:Row(children:[dial(24,hc,(i)=>setState(()=>h=i)),heading(':'),dial(60,mc,(i)=>setState(()=>m=i))])),
 FilledButton(onPressed:()=>Navigator.pop(c,'${two(h)}:${two(m)}'),child:Text('Выбрать ${two(h)}:${two(m)}')),
 TextButton(onPressed:()=>Navigator.pop(c,''),child:const Text('Оставить без времени'))]);
}
Future<bool> confirm(BuildContext c,String title,String detail)async=>await showDialog<bool>(context:c,builder:(ctx)=>AlertDialog(title:Text(title),content:Text(detail),actions:[
 TextButton(onPressed:()=>Navigator.pop(ctx,false),child:const Text('Отмена')),FilledButton(onPressed:()=>Navigator.pop(ctx,true),child:const Text('Подтвердить'))]))??false;
Future<String?> reason(BuildContext c,bool pause){
 String text='';
 return sheet<String>(c,StatefulBuilder(builder:(ctx,set)=>col([
 heading(pause?'Причина паузы':'Причина переноса'),gap,
 group([for(final x in ['Нужно больше времени','Сменился приоритет','Жду ответа','Самочувствие','Другое'])
 ChoiceChip(selected:text==x,label:Text(x),onSelected:(_)=>set(()=>text=x))]),gap,
 field('Или напиши свою причину','',(s)=>set(()=>text=s.trim())),
 FilledButton(onPressed:text==''||text=='Другое'?null:()=>Navigator.pop(ctx,text),child:Text(pause?'Поставить на паузу':'Подтвердить перенос'))])));
}
