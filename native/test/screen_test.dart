import 'dart:io';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart' show CupertinoPicker;
import 'package:flutter/services.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tpv/main.dart';
import 'package:tpv/model.dart';
void main(){
 if(!Platform.isLinux)return;
 testWidgets('calendar screenshots with synthetic records',(tester)async{
  final dir=Directory.systemTemp.createTempSync();
  addTearDown(()=>dir.deleteSync(recursive:true));
  final font=File('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf');
  if(font.existsSync()){
   await tester.runAsync(()async{
    try{final icons=FontLoader('MaterialIcons')..addFont(rootBundle.load('fonts/MaterialIcons-Regular.otf'));
    await icons.load();}catch(_){debugPrint('Icon font missing in test bundle');}
    for(final name in ['Roboto','Ahem']){
     final loader=FontLoader(name)..addFont(Future.value(ByteData.sublistView(font.readAsBytesSync())));
     await loader.load();
    }
   });
  }
  final f=File('${dir.path}/tasks.json');
  f.writeAsStringSync(encodeTasks([
   {...fresh('Уточнить сроки доставки'),'urg':0,'group':'Покупки','plan':today(),'time':'12:16'},
   {...fresh('Подготовить материалы'),'group':'Работа','plan':today()},
   {...fresh('Составить список покупок'),'urg':2,'group':'Дом'}]));
  final key=GlobalKey();
  tester.view.devicePixelRatio=1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  tester.view.physicalSize=const Size(390,844);
  await tester.pumpWidget(RepaintBoundary(key:key,child:Planner(dir.path)));
  await tester.pumpAndSettle();
  Future<void> capture(String name)async{
   await tester.pumpAndSettle();
   await tester.runAsync(()async{
    final layer=key.currentContext!.findRenderObject() as RenderRepaintBoundary;
    final img=await layer.toImage();
    final bytes=await img.toByteData(format:ui.ImageByteFormat.png);
    File('qa/$name.png')..createSync(recursive:true)..writeAsBytesSync(bytes!.buffer.asUint8List());
    img.dispose();
   });
  }
  await capture('mobile');
  await tester.tap(find.text('Календарь'));
  await capture('day');
  await tester.tap(find.text('Выбрать без даты · 1'));
  await capture('picker');
  await tester.tap(find.text('Составить список покупок'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Без времени').last);
  await capture('wheel');
  await tester.timedDrag(find.byType(CupertinoPicker).last,const Offset(0,-100),const Duration(milliseconds:700));
  await capture('scrolled');
  expect(find.text('Выбрать 09:00'),findsNothing);
  await tester.tap(find.text('Оставить без времени'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Закрыть').last);
  await tester.pumpAndSettle();
  tester.view.physicalSize=const Size(1280,810);
  await capture('windows-layout');
  await tester.pumpWidget(const SizedBox.shrink());
 });
}
