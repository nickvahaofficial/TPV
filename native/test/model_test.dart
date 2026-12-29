import 'package:flutter_test/flutter_test.dart';
import 'package:tpv/model.dart';
void main(){
 test('merge preserves local edits and progression',(){
  final t=fresh('Первое');
  final incoming={...t,'steps':[{'name':'Собрать','ok':false}]};
  final updated=combine([{...t,'plan':today()}],[incoming,fresh('Второе')]);
  expect(updated.length,2);
  expect(updated.first['plan'],today());
  expect(stepText(updated.first),'Собрать');
  final done=advance(updated.first);
  expect(stepText(done),'');
  expect(combine([done],[incoming]).single['steps'].first['ok'],true);
  expect(decodeTasks(encodeTasks(updated)),updated);
 });
 test('shortlist and timed session',(){
  final t={...fresh('Текст'),'next':'Начать'};
  expect(choices([t,{...fresh('Жду'),'wait':'ответ'},{...fresh('Позже'),'plan':'2099-01-01'}],5,false),[t]);
  final r={...change(t,1),'started':1,'focusEnd':300001};
  expect(settleFocus(r,300000)['status'],1);
  expect(settleFocus(r,400000)['spent'],300000);
  expect(settleFocus(r,400000)['status'],5);
 });
 test('local category uses repeated choices only',(){
  final t={...fresh('Семинар весной'),'group':'Клуб','manualGroup':true};
  expect(localGroup('Семинар вечером',[t],'Дом'),'Дом');
  expect(localGroup('Семинар вечером',[t,t],'Дом'),'Клуб');
 });
 test('65 → 61 across all dates, sorted slots, no duplicates',(){
 final list=List.generate(65,(i)=>fresh('Задача $i'));
 for(int i=0;i<4;i++){list[i]=schedule(list[i],i==0?'2026-12-29':'2026-12-30',i==2?'12:16':'','');}
 expect(pool(list).length,61);
 expect(agenda(list,'2026-12-29').length,1);
 expect(agenda(list,'2026-12-30').first, list[2]);
 expect(decodeTasks(encodeTasks(list)),list);
 expect(()=>schedule(list.first,'2026-12-31','',''),throwsFormatException);
 list[0]=schedule(list.first,'2026-12-31','','Занят');
 expect(pool(list).length,61);
 expect(agenda(list,'2026-12-29'),isEmpty);
 list[0]=schedule(list.first,'','','Отложено');
 expect(pool(list).length,62);
 });
 test('notifications follow unstarted tasks only',(){
 final t=schedule(fresh('Тест'),today(),'','');
 expect(alarms([t],'09:00').length,1);
 for(int i in [1,2,4,5]){expect(alarms([change(t,i)],'09:00'),isEmpty);}
 expect(alarms([schedule(t,today(),'12:00','Планы')],'09:00').values.first,endsWith('12:00'));
 expect(suggest('Срочно завтра в 15:30 к врачу')['time'],'15:30');
 });
}
