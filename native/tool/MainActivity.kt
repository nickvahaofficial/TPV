package app.vahainc.tpv

import android.app.*
import android.content.*
import android.os.Build
import android.content.pm.PackageManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Locale

class MainActivity: FlutterActivity(){
    private var request: MethodChannel.Result?=null
    override fun configureFlutterEngine(engine:FlutterEngine){
        super.configureFlutterEngine(engine)
        MethodChannel(engine.dartExecutor.binaryMessenger,"tpv/reminders").setMethodCallHandler { call,result ->
            try {
                when(call.method){
                    "permission" -> {
                        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED){
                            if(request!=null) result.error("busy","permission",null)
                            else { request=result;requestPermissions(arrayOf("android.permission.POST_NOTIFICATIONS"),92) }
                        }else result.success(true)
                    }
                    "replace" -> { TaskAlarm.replace(this, JSONObject(call.arguments as String)); result.success(true) }
                    else -> result.notImplemented()
                }
            }catch(e:Exception){result.error("schedule",e.message,null)}
        }
    }
    override fun onRequestPermissionsResult(code:Int,permissions:Array<out String>,results:IntArray){
        super.onRequestPermissionsResult(code,permissions,results)
        if(code==92){ request?.success(results.firstOrNull()==PackageManager.PERMISSION_GRANTED); request=null }
    }
}
class TaskAlarm: BroadcastReceiver(){
    companion object{
        private const val P="reminders"
        private fun read(c:Context)=JSONObject(c.getSharedPreferences(P,0).getString("plan","{}")?:"{}")
        private fun stamp(s:String)=SimpleDateFormat("yyyy-MM-dd HH:mm",Locale.US).parse(s)!!.time
        private fun pending(c:Context,id:String)=PendingIntent.getBroadcast(c,0,
             Intent(c,TaskAlarm::class.java).setAction("tpv.notify."+id).putExtra("task",id),
             PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        fun replace(c:Context,next:JSONObject,reboot:Boolean=true){
            val a=c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val old=read(c)
            val store=c.getSharedPreferences(P,0)
            val edit=store.edit().putString("plan",next.toString())
            for(k in old.keys()){
                if(!next.has(k)||old.optString(k)!=next.optString(k)){
                    a.cancel(pending(c,k))
                    (c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(k,1)
                    edit.remove("sent."+k)
                }
            }
            edit.commit()
            for(k in next.keys()){
                val value=next.getString(k)
                val time=stamp(value)
                if(store.getString("sent."+k,"")==value||time < System.currentTimeMillis()-86400000L) continue
                if(!reboot && old.optString(k)==value)continue
                a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,time.coerceAtLeast(System.currentTimeMillis()+2000L),pending(c,k))
            }
        }
    }
    override fun onReceive(c:Context,i:Intent){
        val plan=read(c)
        val k=i.getStringExtra("task")
        if(k==null){replace(c,plan,true);return}
        if(!plan.has(k))return
        val time=plan.getString(k)
        val store=c.getSharedPreferences(P,0)
        if(stamp(time)>System.currentTimeMillis()+1000 || store.getString("sent."+k,"")==time)return
        if(Build.VERSION.SDK_INT>=33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)return
        val m=c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val builder=if(Build.VERSION.SDK_INT>=26){
            m.createNotificationChannel(NotificationChannel("plans","Расписание",NotificationManager.IMPORTANCE_HIGH))
            Notification.Builder(c,"plans")
        }else Notification.Builder(c)
        val launch=PendingIntent.getActivity(c,0,Intent(c,MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE)
        m.notify(k,1,builder.setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("TPV · "+time.takeLast(5))
            .setContentText("Задача ещё не начата. Проверь план на день.").setAutoCancel(true).setContentIntent(launch).build())
        store.edit().putString("sent."+k,time).apply()
    }
}
