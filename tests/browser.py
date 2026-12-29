import subprocess
subprocess.run(["node","tests/sessions.cjs"],check=True)
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
class ShellHandler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if getattr(self.server, 'unavailable', False):
   self.send_error(503)
   return
  super().do_GET()

server=ThreadingHTTPServer(('127.0.0.1',0),partial(ShellHandler,directory='web'))
Thread(target=server.serve_forever,daemon=True).start()
Path('shots').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width,height in [(1360,612),(1440,950),(390,844),(320,740)]:
  context=b.new_context(viewport=dict(width=width,height=height))
  t=context.new_page()
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(5000)
  t.goto('http://127.0.0.1:%s/'%server.server_port)
  t.screenshot(path='shots/home-%s.png'%width)
  print('VIEW',width,errors,flush=True)
  assert t.locator('body').evaluate('(el)=>el.scrollWidth<=innerWidth')
  assert t.locator('aside').evaluate('(el)=>el.scrollHeight<=el.clientHeight+1')
  t.locator('.card').filter(has_text='Разобрать заметки').locator('select').select_option('0')
  expect(t.locator('.card').first).to_contain_text('Разобрать заметки')
  t.locator('.card').filter(has_text='Собрать портфолио').locator('.work').click()
  t.locator('.card').filter(has_text='Разобрать заметки').locator('.work').click()
  assert t.locator('.active').count()==2
  t.locator('.card').filter(has_text='Разобрать заметки').locator('.work').click()
  assert t.locator('.active').count()==1 and 'На паузе' in t.locator('#list').inner_text()
  t.once("dialog",lambda prompt:prompt.accept())
  t.locator('.active .complete').click()
  t.locator('.card [data-act=release]').first.wait_for()
  t.once('dialog',lambda prompt:prompt.accept())
  t.locator('.card [data-act=release]').first.click()
  assert t.locator('[data-act=release]').count()==0
  t.locator('#add').click()
  t.locator('[name=title]').fill('Срочно завтра в 15:30 записаться к врачу')
  assert t.locator('[name=group]').input_value()=='Здоровье'
  assert t.locator('[name=urg]').input_value()=='0'
  assert t.locator('[name=time]').input_value()=='15:30'
  assert t.locator('[name=plan]').input_value()==t.evaluate('plusDays(1)')
  t.locator('[name=urg]').select_option('2')
  t.locator('[name=title]').fill('Срочно завтра в 15:30 записаться к врачу на приём')
  assert t.locator('[name=urg]').input_value()=='2'
  t.screenshot(path='shots/add-%s.png'%width)
  t.locator('[name=title]').fill('Контрольный пример <b>текст</b>')
  t.locator('[name=urg]').select_option('0')
  t.locator('[name=plan]').fill(t.evaluate('day()'))
  t.locator('[name=time]').fill('09:35')
  t.locator('[name=study]').check()
  t.locator('#submit').click()
  t.reload()
  if width<=850:
   t.locator('#mobileFilter').select_option('study')
  else:
   t.locator('#tabs [data-id=study]').click()
  assert 'Контрольный пример' in t.locator('#list').inner_text()
  t.locator('#search').fill('Контрольный пример')
  assert t.locator('.info b').count()==0
  t.locator('.info').click()
  t.locator('[name=step]').fill('Проверка')
  t.screenshot(path='shots/edit-%s.png'%width)
  t.locator('#submit').click()
  t.locator('[data-act=view][data-id="2"]').click()
  t.screenshot(path='shots/report-%s.png'%width)
  assert 'Выполнено' in t.locator('#list').inner_text()
  t.locator('nav [data-id="1"]').click()
  assert '09:35' in t.locator('.agendaBody').inner_text()
  t.locator('.month button').first.click()
  assert '09:35' in t.locator('.agendaBody').inner_text()
  t.locator('.picker>button').click()
  t.locator('#assign').select_option(index=1)
  t.locator('#assignTime').fill('12:40')
  t.locator('[data-act=assign]').click()
  assert '12:40' in t.locator('.agendaBody').inner_text()
  assert t.locator('.agendaBody .prio,.agendaBody .work,.agendaBody .complete').count()==0
  t.locator('.slot [data-act=plan]').first.click()
  assert t.locator('[name=time]').count()==1
  t.locator('#close').click()
  assert t.locator('.agendaBody .card').count()>=3
  t.locator('[data-act=dated]').click()
  assert t.locator('[name=plan]').input_value()==t.evaluate('day()')
  t.locator('#close').click()
  t.locator('nav [data-id="1"]').click()
  t.screenshot(path='shots/calendar-%s.png'%width)
  assert t.locator('.month button').count()>=28
  t.locator('#account:visible, #mobileCloud:visible').first.click()
  for act in ['panel','export']:
   with t.expect_download() as dl:
    t.locator('[data-act='+act+']').click()
   payload=dl.value.path().read_text(encoding='utf-8')
   assert 'Контрольный пример' in payload and 'Проверка' in payload
   if act=='panel':
    assert 'Собрать портфолио' not in payload
  upload=t.locator('[name=file]')
  def restore(raw):
   upload.set_input_files(dict(name='sample.json',mimeType='application/json',buffer=raw.encode()))
   t.locator('#submit').click()
  before=t.evaluate("localStorage.getItem('tpv.device.1')")
  restore('{')
  t.wait_for_function("document.getElementById('issue').textContent.length>0")
  assert t.evaluate("localStorage.getItem('tpv.device.1')")==before
  handled=[]
  t.once('dialog',lambda dialog:(dialog.dismiss(),handled.append(True)))
  restore('{"format":1,"tasks":[]}')
  t.wait_for_function("!document.getElementById('submit').disabled")
  assert handled
  t.wait_for_function("!document.getElementById('submit').disabled")
  assert t.evaluate("localStorage.getItem('tpv.device.1')")==before
  handled=[]
  t.once('dialog',lambda dialog:(dialog.accept(),handled.append(True)))
  restore(payload.replace('Контрольный пример','Восстановлено'))
  t.wait_for_function("!document.getElementById('submit').disabled")
  assert handled
  t.locator('#modal').wait_for(state='hidden')
  t.reload()
  assert 'Восстановлено' in t.evaluate("localStorage.getItem('tpv.device.1')")
  t.wait_for_function("navigator.serviceWorker.controller !== null")
  t.context.set_offline(True)
  t.reload()
  t.locator('#add').click()
  t.locator('[name=title]').fill('Проверка без сети')
  t.locator('#submit').click()
  t.locator('#toast').wait_for(state='visible')
  if width<=850:
   assert t.evaluate("document.querySelector('#toast').getBoundingClientRect().bottom <= document.querySelector('aside').getBoundingClientRect().top")
  t.reload()
  assert 'Проверка без сети' in t.evaluate("localStorage.getItem('tpv.device.1')")
  t.locator('#add').wait_for(state='visible')
  t.context.set_offline(False)
  t.evaluate("navigator.serviceWorker.ready.then(() => true)")
  server.unavailable=True
  try:
   assert t.reload().status==200
   assert t.evaluate("fetch('/uncached').then(r=>r.status)")==503
   t.locator('#add').click()
   t.locator('[name=title]').fill('Сохранено при сбое')
   t.locator('#submit').click()
   t.context.set_offline(True)
   assert t.reload().status==200
   t.locator('#search').fill('Сохранено при сбое')
   assert 'Сохранено при сбое' in t.locator('.info').first.inner_text()
  finally:
   t.context.set_offline(False)
   server.unavailable=False
  t.context.set_offline(False)
  t.reload()
  if width<850:
   assert t.locator('nav').evaluate('(n)=>n.scrollWidth<=n.clientWidth')
   t.locator('#settings').click()
   t.locator('[data-act=installInfo]').click()
   assert 'Установка' in t.locator('#title').inner_text()
   t.locator('#close').click()
  t.locator('nav [data-id="1"]').click()
  t.locator('.miniLogo:visible,.brand:visible').first.click()
  assert t.locator('#heading').inner_text()=='Мои задачи'
  t.locator('#group').select_option(index=1)
  t.locator('#group').select_option(index=0)
  assert t.locator('#list .info').count()>0
  t.locator('#search').fill('Восстановлено')
  t.locator('.info').first.click()
  t.locator('[name=step0]').fill('Новая формулировка')
  t.locator('#submit').click()
  t.reload()
  assert 'Новая формулировка' in t.evaluate("localStorage.getItem('tpv.device.1')")
  t.locator('#add').click()
  t.locator('[name=title]').fill('Устаревшая правка')
  other=t.context.new_page()
  other.goto(t.url)
  other.locator('#add').click()
  other.locator('[name=title]').fill('Из второй вкладки')
  other.locator('#submit').click()
  t.wait_for_function("document.getElementById('issue').textContent.length>0")
  t.locator('#submit').click()
  raw=t.evaluate("localStorage.getItem('tpv.device.1')")
  assert 'Из второй вкладки' in raw and 'Устаревшая правка' not in raw
  other.close()
  t.reload()
  t.emulate_media(reduced_motion='reduce')
  t.locator('#settings:visible, #prefs:visible').first.click()
  t.locator('.colors label').nth(4).click()
  assert t.evaluate("document.body.style.getPropertyValue('--wash')")=='#ffce0d'
  t.locator('#submit').click()
  t.reload()
  assert t.evaluate("document.body.style.getPropertyValue('--dye')")=='#ffce0d'
  t.screenshot(path=f'shots/yellow-{width}.png')
  t.locator('#settings:visible, #prefs:visible').first.click()
  t.locator('[name=theme]').select_option('custom')
  t.locator('[name=wall]').set_input_files('web/icon-192.png')
  t.wait_for_function("document.body.style.getPropertyValue('--photo').includes('data:image')")
  assert t.evaluate("document.body.style.getPropertyValue('--strength')")=='0'
  t.locator('[name=tint]').select_option('rose')
  assert t.evaluate("document.body.style.getPropertyValue('--wash')")=='#ff66a3'
  t.locator('#close').click()
  t.wait_for_function("document.body.classList.contains('night')")
  for theme in ['aurora','light','black']:
   t.locator('#settings:visible, #prefs:visible').first.click()
   assert t.locator('[name=accent]').count()==12
   t.locator('[name=theme]').select_option(theme)
   t.locator('.colors label').nth(4).click()
   if theme=='aurora':t.screenshot(path=f'shots/themes-{width}.png')
   t.locator('#submit').click()
   t.locator('body.'+theme).wait_for()
   assert t.evaluate("document.body.scrollWidth<=innerWidth")
   t.screenshot(path=f'shots/{theme}-{width}.png')
  if width==320:
   import json
   print('Checking manifest',flush=True)
   session=t.context.new_cdp_session(t)
   manifest=session.send('Page.getAppManifest')
   assert not [e for e in manifest['errors'] if e.get('critical')]
   assert json.loads(manifest['data'])['display']=='standalone'
   info=session.send('Page.getInstallabilityErrors')
   Path('shots/install.json').write_text(json.dumps(info))
   for size in [192,512]:
    assert t.evaluate("""async size=>{
      const image=new Image();image.src='icon-'+size+'.png';await image.decode();
      return image.naturalWidth===size && image.naturalHeight===size
    }""",size)
   # Local TLS smoke test. No external accounts or data.
   import ssl, tempfile, subprocess
   with tempfile.TemporaryDirectory() as tmp:
    cert=tmp+'/server.pem'
    key=tmp+'/key.pem'
    subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1','-keyout',key,'-out',cert],check=True,stderr=subprocess.DEVNULL)
    class TLSHandler(ShellHandler):
     def setup(self):
      self.request.settimeout(8)
      self.request=config.wrap_socket(self.request,server_side=True)
      super().setup()
    tls=ThreadingHTTPServer(('127.0.0.1',0),partial(TLSHandler,directory='web'))
    config=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    config.load_cert_chain(cert,key)
    Thread(target=tls.serve_forever,daemon=True).start()
    import hashlib,base64
    public=subprocess.check_output(['openssl','pkey','-in',key,'-pubout','-outform','DER'])
    fingerprint=base64.b64encode(hashlib.sha256(public).digest()).decode()
    # Trust only the ephemeral test key within this disposable browser profile.
    profile=p.chromium.launch_persistent_context(tmp+'/profile',channel='chrome',
       args=['--ignore-certificate-errors-spki-list='+fingerprint])
    tab=profile.new_page()
    tab.set_default_timeout(8000)
    print("Checking loopback TLS",flush=True)
    tab.goto('https://127.0.0.1:%s/'%tls.server_port)
    assert tab.evaluate("isSecureContext && location.protocol==='https:'")
    tab.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,fail)=>setTimeout(()=>fail(Error('SW timeout')),9000))])")
    tab.reload()
    tab.wait_for_function('navigator.serviceWorker.controller !== null')
    inspector=profile.new_cdp_session(tab)
    info=inspector.send('Page.getInstallabilityErrors')
    Path('shots/profile.json').write_text(json.dumps(info))
    report=tab.evaluate("""async()=>{
      let result={};
      for(let n of [65,1000]){
        let start=performance.now();
        await commit(Array.from({length:n},(_,i)=>Core.make('Пример '+i)));
        go(0);
        if(document.querySelectorAll('.card').length!==n)throw Error('missing rows');
        result[n]={renderMs:performance.now()-start,height:document.body.offsetHeight};
        start=performance.now();
        document.getElementById('search').value='Пример 64';
        render();
        result[n].searchMs=performance.now()-start;
      }
      return result
    }""")
    Path('shots/perf.json').write_text(json.dumps(report))
    profile.close()
    tls.shutdown()
  assert not errors,errors
  context.close()
 b.close()
server.shutdown()
