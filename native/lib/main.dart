import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'dart:ui' show ImageFilter,FontFeature;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:file_picker/file_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'widgets.dart';
import 'editor.dart';
import 'model.dart';
part 'pages.dart';

void main()async{
 WidgetsFlutterBinding.ensureInitialized();
 final path=(await getApplicationSupportDirectory()).path;
 runApp(Planner(path));
}
class Planner extends StatefulWidget{
 final String path;
 const Planner(this.path,{super.key});
 @override State<Planner> createState()=>Home();
}
class Home extends State<Planner>{
 final nav=GlobalKey<NavigatorState>();
 final messenger=GlobalKey<ScaffoldMessengerState>();
 BuildContext get ctx=>nav.currentContext!;
 late final File store=File('${widget.path}/tasks.json'),last=File('${store.path}.bak'),config=File('${widget.path}/style.json');
 late final wallpaper=File('${widget.path}/wall.jpg');
 Task options={'color':0,'theme':'Космос','tint':.72,'shade':.32,'opacity':.78,'alarm':false,'fallback':'09:00','zoom':1.0};
 List<Task> tasks=[];
 int page=0,priorityFilter=-1;
 String filter='Открытые',query='',category='',selected=today(),problem='',lastDay=today();
 late Timer pulse;
 final search=TextEditingController();
 final sent=<String>{};
 bool busy=false;
 static const notifications=MethodChannel('tpv/reminders');
 void say(String msg){messenger.currentState?..hideCurrentSnackBar()..showSnackBar(SnackBar(duration:const Duration(milliseconds:1800),content:Text(msg)));}
 @override void initState(){
  super.initState();
  try{
   if(config.existsSync())options.addAll(jsonDecode(config.readAsStringSync()));
   if(!store.existsSync()&&last.existsSync())last.copySync(store.path);
   if(store.existsSync()){
    tasks=decodeTasks(store.readAsStringSync());
   }else if(Platform.isWindows&&Platform.resolvedExecutable.toLowerCase().endsWith('tpv.exe')){
    final initial=File('${File(Platform.resolvedExecutable).parent.path}/TPV_104_Personal.json');
    if(initial.existsSync()&&initial.lengthSync()<16000000){
     final raw=initial.readAsStringSync();
     final seed=decodeTasks(raw);
     final image=jsonDecode(raw)['wallpaper'];
     if(image is String&&image.length<4000000&&!wallpaper.existsSync())wallpaper.writeAsBytesSync(base64Decode(image));
     write(store,encodeTasks(seed));
     tasks=seed;
    }
   }
  }catch(_){problem='Ошибка чтения данных. Восстанови копию в настройках.';}
  WidgetsBinding.instance.addPostFrameCallback((_){if(problem==''){checkFocus();syncAlarms();}});
  pulse=Timer.periodic(const Duration(seconds:1),(tick){
    checkFocus();if(tick.tick%15!=0)return;
    if(lastDay!=today()){setState((){lastDay=today();});}
    if(Platform.isWindows)desktopAlarms();
  });
 }
 void checkFocus(){
  if(busy||problem!=''||nav.currentState?.canPop()==true)return;
  final now=DateTime.now().millisecondsSinceEpoch;
  if(tasks.any((t)=>t['status']==1&&t['focusEnd'] is int&&t['focusEnd']>0&&t['focusEnd']<=now)){
   if(save(tasks.map((t)=>settleFocus(t,now)).toList()))say('Пять минут прошли. Продолжить можно из паузы.');
  }
 }
 @override void dispose(){pulse.cancel();search.dispose();super.dispose();}
 Future<void> desktopAlarms()async{
  if(options['alarm']!=true)return;
  final missed=<String>[];
  for(final e in alarms(tasks,options['fallback']).entries){
    final dt=DateTime.parse(e.value),past=DateTime.now().difference(dt);
    if(!past.isNegative&&past.inHours<24&&sent.add('${e.key}|${e.value}'))missed.add(e.value);
  }
  if(missed.isEmpty)return;
  final text='Не начато задач по расписанию: ${missed.length}. Проверь календарь.';
  say(text);
  try{await notifications.invokeMethod('notify',text);}catch(_){say(text);}
 }
 Future<void> syncAlarms()async{
  try{
   if(Platform.isAndroid)await notifications.invokeMethod('replace',jsonEncode(options['alarm']==true?alarms(tasks,options['fallback']):{}));
   if(Platform.isWindows)await desktopAlarms();
  }catch(_){say('Проверь разрешения для уведомлений');}
 }
 void write(File file,String value){
  final temp=File('${file.path}.tmp');temp.writeAsStringSync(value,flush:true);
  if(file.existsSync())file.copySync('${file.path}.bak');
  temp.renameSync(file.path);
 }
 bool save(List<Task> next,{bool recover=false}){
  if(problem!=''&&!recover){say(problem);return false;}
  try{
   final raw=encodeTasks(next);decodeTasks(raw);
   if(recover&&problem!=''&&store.existsSync())store.renameSync('${store.path}.broken-${DateTime.now().millisecondsSinceEpoch}');
   write(store,raw);
   setState((){tasks=next;problem='';});syncAlarms();return true;
  }catch(e){say(e is FormatException?e.message:'Не удалось сохранить. Данные не изменены.');return false;}
 }
 bool put(Task task)=>save([for(final t in tasks)if(t['id']!=task['id'])t,task]);
 void reset([int tab=0]){setState((){page=tab;query='';search.clear();category='';filter='Открытые';priorityFilter=-1;});}
 Future<void> edit([Task? t,bool plan=false,String? when])async{
  final item=<String,dynamic>{...(t??fresh(''))};
  
  final value=await sheet<Task>(ctx,Editor(item,tasks,adding:t==null,planning:plan,seedDay:when));
  if(value==null||!mounted)return;
  if(put(value)){
   if(page==1&&value['plan']!='')setState(()=>selected=value['plan']);
   if(t==null&&page!=1)reset();
   say(t==null?'Задача добавлена':'Сохранено');
  }
 }
 Future<void> start(Task t)async{
  if(blocked(t,tasks)){await edit(t);return;}
  final pause=t['status']==1;
  final why=pause?await reason(ctx,true):'';
  if(why!=null&&put(change(t,pause?5:1,why))){
   if(page==0&&filter!='Открытые')reset();
   messenger.currentState?.removeCurrentSnackBar();
  }
 }
 Future<void> finish(Task t)async{
  if(opened(t)&&(blocked(t,tasks)||t['steps'].any((s)=>s['ok']==false))&&!await confirm(ctx,'Завершить?','Остались открытые шаги или ожидание.'))return;
  if(put(change(t,opened(t)?2:0)))say(opened(t)?(t['reward']==''?'Выполнено':t['reward']):'Задача возвращена');
 }
 Future<void> importData({bool backup=false})async{
  if(busy)return;busy=true;
  try{
   Uint8List bytes;
   if(backup){bytes=await last.readAsBytes();}else{
    final pick=await FilePicker.platform.pickFiles(type:FileType.any,withData:true);
    if(pick==null)return;
    bytes=pick.files.single.bytes??await File(pick.files.single.path!).readAsBytes();
   }
   if(bytes.length>16000000)throw const FormatException('Копия слишком большая');
   final raw=utf8.decode(bytes);
   var next=decodeTasks(raw);
   bool merge=false;
   if(!backup&&tasks.isNotEmpty&&problem==''){
    final mode=await sheet<String>(ctx,Builder(builder:(c)=>col([heading('Загрузка списка'),gap,
     Text('На устройстве · ${tasks.length}    В файле · ${next.length}'),gap,
     FilledButton(onPressed:()=>Navigator.pop(c,'add'),child:const Text('Объединить')),
     const Text('Добавятся новые задачи и шаги в пустые списки одноимённых открытых задач с тем же ID. Твои записи сохранятся.'),gap,
     OutlinedButton(onPressed:()=>Navigator.pop(c,'replace'),child:const Text('Заменить весь список'))])));
    if(mode==null)return;
    merge=mode=='add';
    if(merge)next=combine(tasks,next);
   }
   final wall=jsonDecode(raw)['wallpaper'];
   if(merge){if(!await confirm(ctx,'Объединить списки?','Новых задач · ${next.length-tasks.length}. Всего · ${next.length}.'))return;}else if(!await confirm(ctx,'Загрузить задачи?','Сейчас ${tasks.length}. В файле ${next.length}. Список будет заменён. Перед заменой сохраняется одна резервная копия.'))return;
   if(save(next,recover:true)){
    if(!merge&&wall is String&&wall.length<4000000){await setImage(base64Decode(wall));}
    reset();say('Загружено · ${next.length}');
   }
  }catch(e){say(e is FormatException?'Проверь файл TPV JSON':'Не удалось прочитать копию');}finally{busy=false;}
 }
 Future<void> exportData(bool txt)async{
  try{
   final out=txt?tasks.where(opened).map((t)=>'• ${t['title']} · ${priorities[t['urg']]} · ${stamp(t['plan'])} ${clock(t)}\n${stepText(t)}').join('\n\n'):encodeTasks(tasks);
   final bytes=Uint8List.fromList(utf8.encode(out));
   final path=await FilePicker.platform.saveFile(fileName:'TPV-${today()}.${txt?'txt':'json'}',bytes:bytes);
   if(path==null)return;
   if(Platform.isWindows)await File(path).writeAsBytes(bytes,flush:true);
   say('Копия сохранена');
  }catch(_){say('Не удалось сохранить файл');}
 }
 void configure(Task changes){
  final next={...options,...changes};
  try{write(config,jsonEncode(next));setState(()=>options=next);syncAlarms();}
  catch(_){say('Настройки не сохранились');}
 }
 Future<void> setImage(Uint8List bytes)async{
  await wallpaper.writeAsBytes(bytes,flush:true);
  await FileImage(wallpaper).evict();
  configure({'theme':'Космос'});
 }
 Future<void> imagePick()async{
  try{
   final pick=await FilePicker.platform.pickFiles(type:FileType.image,withData:true);
   if(pick==null)return;
   await setImage(pick.files.single.bytes??await File(pick.files.single.path!).readAsBytes());
   configure({'tint':0.0});
  }catch(_){say('Не удалось выбрать фон');}
 }
 Future<void> enable(bool value)async{
  if(value&&Platform.isAndroid){
   try{if(await notifications.invokeMethod('permission')!=true){say('Дай разрешение на уведомления в настройках Android');return;}}catch(_){say('Уведомления недоступны');return;}
  }
  configure({'alarm':value});
 }
 @override Widget build(BuildContext context){
  final light=options['theme']=='Светлая';
  final seed=Color(colors[options['color']]);
  final scheme=ColorScheme.fromSeed(seedColor:seed,brightness:light?Brightness.light:Brightness.dark);
  final palette=light?scheme:scheme.copyWith(primary:seed,onPrimary:const Color(0xff180e17),surface:Color.lerp(const Color(0xff121117),seed,.09));
  return MaterialApp(navigatorKey:nav,scaffoldMessengerKey:messenger,debugShowCheckedModeBanner:false,title:'TPV',
   localizationsDelegates:GlobalMaterialLocalizations.delegates,supportedLocales:const [Locale('ru')],locale:const Locale('ru'),
   scrollBehavior:const Scrolls(),theme:ThemeData(useMaterial3:true,colorScheme:palette,
    inputDecorationTheme:InputDecorationTheme(filled:true,fillColor:palette.surface.withOpacity(.76),border:OutlineInputBorder(borderRadius:BorderRadius.circular(13),borderSide:BorderSide.none)),
    bottomSheetTheme:BottomSheetThemeData(backgroundColor:palette.surface),
    filledButtonTheme:FilledButtonThemeData(style:FilledButton.styleFrom(shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(12)),minimumSize:const Size(44,44))),
    outlinedButtonTheme:OutlinedButtonThemeData(style:OutlinedButton.styleFrom(shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(12)),padding:const EdgeInsets.symmetric(horizontal:12)))),
   home:Builder(builder:(c)=>screen(c)));
 }
}
