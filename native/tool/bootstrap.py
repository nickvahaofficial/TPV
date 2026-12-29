"""Generate only missing native shells. Keep the tracked Dart sources."""
import os, pathlib, shutil, tempfile, subprocess
P=pathlib.Path
os.chdir(P(__file__).resolve().parents[1])
with tempfile.TemporaryDirectory() as base:
 root=P(base)/'tpv'
 subprocess.run([shutil.which('flutter'),'create','--platforms=android,windows','--org','app.vahainc','--no-pub',str(root)],check=True)
 for platform in ('android','windows'):
  if not P(platform).exists():shutil.copytree(root/platform,platform)
src=P('android/app/src/main')
manifest=src/'AndroidManifest.xml'
xml=manifest.read_text()
if 'TaskAlarm' not in xml:
 xml=xml.replace('<application','''<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <application android:allowBackup="false"''').replace('android:label="tpv"','android:label="TPV"').replace('</application>','''    <receiver android:name=".TaskAlarm" android:exported="false">
        <intent-filter>
          <action android:name="android.intent.action.BOOT_COMPLETED"/>
          <action android:name="android.intent.action.TIME_SET"/>
          <action android:name="android.intent.action.TIMEZONE_CHANGED"/>
          <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>
        </intent-filter>
      </receiver>
    </application>''')
 manifest.write_text(xml.replace('".TaskAlarm"', '"app.vahainc.tpv.TaskAlarm"').replace('".MainActivity"', '"app.vahainc.tpv.MainActivity"').replace('android:label="TPV"', 'android:label="TPV 104"'))
gradle=P('android/app/build.gradle.kts')
gradle.write_text(gradle.read_text().replace('applicationId = "app.vahainc.tpv"', 'applicationId = "app.vahainc.tpv.pilot104"'))
assert 'app.vahainc.tpv.pilot104' in gradle.read_text()
shutil.copyfile('tool/MainActivity.kt',next(src.rglob('MainActivity.kt')))
for f in (src/'res').glob('mipmap-*/ic_launcher.png'):
 shutil.copyfile('../web/icon-192.png',f)
p=P('windows/runner/flutter_window.cpp')
s=p.read_text()
if 'tpv/reminders' not in s:
 assert 'RegisterPlugins(' in s
 start=s.index(';',s.index('RegisterPlugins('))+1
 s='#include <flutter/method_channel.h>\n#include <flutter/standard_method_codec.h>\n#include <windows.h>\n#include <shellapi.h>\n'+s[:start]+P('tool/tray.inc').read_text()+s[start:]
 p.write_text(s)
p=P('windows/runner/main.cpp')
p.write_text(p.read_text().replace('L"tpv"', 'L"TPV"'))
p=P('windows/runner/resources/app_icon.ico')
png=P('../web/icon-192.png').read_bytes()
import struct
p.write_bytes(struct.pack('<HHHBBBBHHII',0,1,1,192,192,0,0,1,32,len(png),22)+png)
subprocess.run([shutil.which('flutter'),'pub','get'],check=True)
