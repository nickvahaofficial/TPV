import 'dart:convert';
import 'dart:math';
typedef Task=Map<String,dynamic>;
String two(int i)=>i.toString().padLeft(2,'0');
String iso(DateTime d)=>'${d.year}-${two(d.month)}-${two(d.day)}';
String today()=>iso(DateTime.now());
DateTime date(String s)=>DateTime.parse(s);
String stamp(String s)=>s.split('-').reversed.join('.');
String nowText()=>DateTime.now().toIso8601String().substring(0,16).replaceFirst('T',' ');
String uid(){final r=Random.secure();return List.generate(16,(_)=>r.nextInt(256).toRadixString(16).padLeft(2,'0')).join();}
const topics=['Входящие','Работа','Дом','Здоровье','Финансы','Покупки','Учёба','Спорт','Семья','Транспорт','Проекты','Личное','Отдых','Технологии'];
const priorities=['Высокий','Средний','Низкий'];
const statuses=['К выполнению','В работе','Выполнено','Перенесено','Отменено','На паузе'];
Task fresh(String title)=>{'id':uid(),'title':title,'urg':1,'group':'Входящие','key':false,'study':false,'status':0,
 'next':'','note':'','plan':'','time':'','due':'','wait':'','dep':'','review':'','done':'','reward':'','moves':0,'minutes':25,
 'steps':[],'log':[],'spent':0,'started':0};
bool opened(Task t)=>![2,4].contains(t['status']);
bool blocked(Task t,List<Task> list)=>t['wait']!=''||t['dep']!=''&&!list.any((v)=>v['id']==t['dep']&&v['status']==2);
String stateName(Task t,List<Task> list)=>opened(t)&&blocked(t,list)?'Ожидание':statuses[t['status']];
int spent(Task t){
 final start=t['started'] as int? ?? 0;
 return (t['spent'] as int? ?? 0)+(start>0&&t['status']==1?max(0,DateTime.now().millisecondsSinceEpoch-start):0);
}
String duration(int ms){final d=Duration(milliseconds:ms);return '${two(d.inHours)}:${two(d.inMinutes%60)}:${two(d.inSeconds%60)}';}
List history(Task t,String event)=>[...t['log'],'${nowText()}  ·  $event'].reversed.take(80).toList().reversed.toList();
Task change(Task t,int code,[String reason=''])=>{
 ...t,'focusEnd':0,'status':code,'spent':spent(t),'started':code==1?DateTime.now().millisecondsSinceEpoch:0,
 'done':code==2?today():'','log':history(t,statuses[code]+(reason.isEmpty?'':' · $reason')),
 if(code==1)'notifiedStart':'${t['plan']} ${clock(t)}'
};
String clock(Task t)=>t['time']??'';
Task schedule(Task old,String plan,String time,String reason){
 final moved=old['plan']!=''&&(plan!=old['plan']||clock(old)!=time);
 if(moved&&reason.trim().isEmpty)throw const FormatException('Укажи причину переноса');
 final before='${stamp(old['plan'])} ${clock(old)}'.trim();
 final after=plan==''?'Без даты':'${stamp(plan)} $time'.trim();
 final t=moved&&old['status']==1?change(old,5,reason):old;
 return {...t,'plan':plan,'time':plan==''?'':time,'moves':old['moves']+(moved?1:0),
 if(moved)'notifiedStart':'',if(moved&&t['status']==5)'status':0,'log':history(t,moved?'$before → $after · $reason':'В плане · $after')};
}
int compare(Task a,Task b){
 if((a['status']==1)!=(b['status']==1))return a['status']==1?-1:1;
 final n=(a['urg'] as int).compareTo(b['urg']);
 if(n!=0)return n;
 final r=((b['rank']??0) as int).compareTo(a['rank']??0);
 if(r!=0)return r;
 if(a['key']!=b['key'])return a['key']?-1:1;
 return (a['title'] as String).compareTo(b['title']);
}
List<Task> pool(List<Task> list)=>list.where((t)=>opened(t)&&t['plan']=='').toList()..sort(compare);
bool onDate(Task t,String d)=>t['status']!=4&&[t['plan'],t['due'],t['review']].contains(d);
List<Task> agenda(List<Task> list,String d){
 String key(Task t)=>t['plan']==d&&clock(t)!=''?clock(t):'99';
 return list.where((t)=>onDate(t,d)).toList()..sort((a,b)=>key(a)==key(b)?compare(a,b):key(a).compareTo(key(b)));
}
Map<String,String> alarms(List<Task> list,String fallback){
 final out=<String,String>{};
 for(final t in list){
  if(![0,3].contains(t['status'])||t['plan']==''||blocked(t,list))continue;
  final time=clock(t);
  if(t['notifiedStart']=='${t['plan']} $time')continue;
  out[t['id']]='${t['plan']} ${time.isEmpty?fallback:time}';
 }
 return out;
}
bool validTime(String s)=>RegExp(r'^([01]\d|2[0-3]):[0-5]\d$').hasMatch(s);
List<Task> decodeTasks(String raw){
 final d=jsonDecode(raw);
 if(d is! Task||d['format']!=1||d['tasks'] is! List||d['tasks'].length>5000)throw const FormatException('Нужна копия TPV JSON');
 final list=(d['tasks'] as List).cast<Task>().toList();
 final ids=<String,Task>{};
 for(final t in list){
  if(t['id'] is! String||!RegExp(r'^[a-zA-Z0-9-]{1,80}$').hasMatch(t['id'])||ids.containsKey(t['id'])||
    ['title','group','plan','wait','dep','done','due','review','reward','note','next'].any((s)=>t[s] is! String)||
    t['title'].trim().isEmpty||t['group'].trim().isEmpty||t['key'] is! bool||t['moves'] is! int||
    t['minutes'] is! int||t['minutes']<1||t['minutes']>480||t['status'] is! int||t['status']<0||t['status']>5||
    t['urg'] is! int||t['urg']<0||t['urg']>2||t['steps'] is! List||t['log'] is! List||
    t['steps'].any((x)=>x is! Task||x['name'] is! String||x['ok'] is! bool)||t['log'].any((e)=>e is! String)||
    ['started','rank','spent'].any((k)=>t[k]!=null&&t[k] is! int)||
    (t['study']!=null&&t['study'] is! bool)||
    (clock(t)!=''&&(!validTime(clock(t))||t['plan']=='')))throw const FormatException('Проверь данные задачи');
  for(final k in ['plan','due','review','done']){
   final s=t[k];if(s!=''&&(DateTime.tryParse(s)==null||iso(date(s))!=s))throw const FormatException('Некорректная дата');
  }
  ids[t['id']]=t;
 }
 final seen=<String>{};
 for(final t in list){
  final path=<String>{}; String id=t['id'];
  while(id!=''&&!seen.contains(id)){
   if(!ids.containsKey(id)||!path.add(id))throw const FormatException('Ошибка в зависимостях');
   id=ids[id]!['dep'];
  }
  seen.addAll(path);
  if(t['status']==1&&blocked(t,list))throw const FormatException('Сначала заверши связанную задачу');
 }
 return list;
}
String encodeTasks(List<Task> list)=>jsonEncode({'format':1,'tasks':list});
Task suggest(String title){
 final s=title.toLowerCase();
 final offset=s.contains('послезавтра')?2:s.contains('завтра')?1:s.contains('сегодня')?0:null;
 final m=RegExp(r'(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?!\d)').firstMatch(s);
 final d=RegExp(r'(?:^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?(?!\d)').firstMatch(s);
 String plan=offset!=null?iso(DateTime.now().add(Duration(days:offset))):m!=null?today():'';
 if(d!=null){
  final a=int.parse(d[1]!),b=int.parse(d[2]!);
  var y=int.tryParse(d[3]??'')??DateTime.now().year;
  if(d[3]==null&&iso(DateTime(y,b,a)).compareTo(today())<0)y++;
  if(DateTime(y,b,a).day==a&&DateTime(y,b,a).month==b)plan=iso(DateTime(y,b,a));
 }
 final groups={'Здоровье':'врач|аптек|стоматолог|лекарств|клиник','Спорт':'трениров|фитнес|пробеж','Транспорт':'машин|авто|гибдд','Учёба':'курс|изуч|урок|экзамен','Финансы':'оплат|платёж|долг|кредит','Работа':'резюме|клиент|собеседован|отчёт','Покупки':'купить|магазин','Дом':'убор|ремонт|починить'};
 return {'plan':plan,'time':m==null?'':'${two(int.parse(m[1]!))}:${m[2]}','urg':s.contains('не срочно')?2:s.contains('срочно')?0:1,
 'group':groups.keys.firstWhere((k)=>RegExp(groups[k]!).hasMatch(s),orElse:()=>'Входящие')};
}

List<Task> combine(List<Task> current,List<Task> incoming){
 final byId={for(final t in incoming)t['id']:t};
 final existing=current.map((t)=>t['id']).toSet();
 return [
  for(final t in current)
   if(opened(t)&&t['steps'].isEmpty&&byId[t['id']]?['title']==t['title']&&byId[t['id']]!['steps'].isNotEmpty)
    {...t,'steps':byId[t['id']]!['steps']}
   else t,
  for(final t in incoming)if(!existing.contains(t['id']))t
 ];
}
String stepText(Task t){
 for(final s in t['steps']){if(!s['ok'])return s['name'];}
 return t['steps'].isEmpty?t['next']:'';
}
Task advance(Task t){
 final items=[for(final x in t['steps'])Map<String,dynamic>.from(x)];
 final i=items.indexWhere((x)=>!x['ok']);
 if(i<0)return t;
 items[i]['ok']=true;
 return {...t,'steps':items,'log':history(t,'Шаг выполнен · ${items[i]['name']}')};
}
List<Task> choices(List<Task> all,int minutes,bool easy){
 final now=DateTime.now();
 final day=iso(now),hour='${two(now.hour)}:${two(now.minute)}';
 final list=all.where((t)=>opened(t)&&t['status']!=1&&!blocked(t,all)&&
  (t['plan'] as String).compareTo(day)<=0&&(t['plan']!=day||clock(t).compareTo(hour)<=0)&&
  (t['minutes']<=minutes||minutes==5&&stepText(t)!='')).toList();
 int urgent(Task t)=>t['due']!=''&&t['due'].compareTo(day)<=0?0:t['plan']!=''?1:2;
 list.sort((a,b){
  if(easy&&a['minutes']!=b['minutes'])return (a['minutes'] as int).compareTo(b['minutes']);
  final diff=urgent(a)-urgent(b);
  return diff!=0?diff:compare(a,b);
 });
 return list;
}
String localGroup(String title,List<Task> all,String fallback){
 Set<String> words(String s)=>RegExp(r'[а-яa-z]{4,}').allMatches(s.toLowerCase().replaceAll('ё','е'))
  .map((m)=>m[0]!).where((v)=>!{'сегодня','срочно','завтра','сделать','проверить','новый','найти','купить','позвонить','узнать','уточнить','подготовить'}.contains(v))
  .map((v)=>v.substring(0,min(6,v.length))).toSet();
 final query=words(title);
 if(query.isEmpty)return fallback;
 final scores=<String,int>{};
 for(final t in all){
  if(t['manualGroup']!=true||t['group']=='Входящие')continue;
  final n=words(t['title']).intersection(query).length;
  if(n>0)scores.update(t['group'],(v)=>v+n,ifAbsent:()=>n);
 }
 final top=scores.values.fold<int>(0,(a,b)=>max(a,b));
 if(top<2||scores.values.where((x)=>x==top).length!=1)return fallback;
 return scores.keys.firstWhere((k)=>scores[k]==top);
}

Task settleFocus(Task t,int now){
 final end=t['focusEnd'];
 if(end is! int||end<=0||t['status']!=1||end>now)return t;
 return {...change(t,5,'Пять минут прошли'),'spent':(t['spent']??0)+max(0,end-(t['started'] as int))};
}
