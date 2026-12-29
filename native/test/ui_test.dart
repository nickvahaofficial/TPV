import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tpv/main.dart';
import 'package:tpv/model.dart';
import 'package:tpv/widgets.dart';

void main(){
 for(final width in [390,1280]){
 testWidgets('planning and pausing on $width', (tester) async{
  final dir=Directory.systemTemp.createTempSync();
  addTearDown(()=>dir.deleteSync(recursive:true));
  final file=File('${dir.path}/tasks.json');
  file.writeAsStringSync(encodeTasks([fresh('Отчёт'),fresh('Уборка')]));
  tester.view.devicePixelRatio=1;
  tester.view.physicalSize=Size(width.toDouble(),850);
  addTearDown(tester.view.resetPhysicalSize); addTearDown(tester.view.resetDevicePixelRatio);
  await tester.pumpWidget(Planner(dir.path));
  await tester.pumpAndSettle();
  Future<void> tap(String label)async{
   final finder=find.text(label).last;
   await tester.ensureVisible(finder);
   await tester.pumpAndSettle();
   await tester.tap(finder);
   await tester.pumpAndSettle();
  }
  await tap('Подобрать дело по времени');
  await tap('30 мин');
  expect(find.text('Мало сил'),findsOneWidget);
  Navigator.of(tester.element(find.text('Мало сил'))).pop();
  await tester.pumpAndSettle();
  await tap('Календарь');
  await tap('Выбрать без даты · 2');
  await tap('Отчёт');
  await tap('Без времени');
  expect(find.byType(Wheel),findsOneWidget);
  await tap('Выбрать 09:00');
  await tap('Сохранить');
  expect(find.text('Выбрать без даты · 1'),findsOneWidget);
  await tap('В работу');
  await tap('Пауза');
  await tap('Жду ответа');
  await tap('Поставить на паузу');
  final t=agenda(decodeTasks(file.readAsStringSync()),today()).single;
  expect(t['status'],5);
  expect(clock(t),'09:00');
  expect(t['log'].last,contains('Жду ответа'));
  await tester.pump(const Duration(seconds:2));
  await tester.pumpAndSettle();
  await tap('Перенести');
  await tap('Завтра');
  await tap('Сохранить');
  await tap('Сменился приоритет');
  await tap('Подтвердить перенос');
  final moved=decodeTasks(file.readAsStringSync());
  expect(agenda(moved,today()),isEmpty);
  expect(pool(moved).length,1);
  expect(alarms(moved,'10:00').length,1);
  expect(moved.last['log'].last,contains('Сменился приоритет'));
  await tap('Настройки');
  expect(find.text('Напоминания'),findsOneWidget);
  await tap('TPV');
  expect(find.text('Мои задачи'),findsWidgets);
  await tester.pumpWidget(const SizedBox.shrink());
 });
 }
}
