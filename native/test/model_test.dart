import 'package:flutter_test/flutter_test.dart';
import 'package:tpv/model.dart';
void main(){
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
