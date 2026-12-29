from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='web'))
Thread(target=server.serve_forever,daemon=True).start()
Path('shots').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width,height in [(1440,950),(390,844),(320,740)]:
  t=b.new_page(viewport=dict(width=width,height=height))
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(5000)
  t.goto('http://127.0.0.1:%s/'%server.server_port)
  t.screenshot(path='shots/home-%s.png'%width)
  print('VIEW',width,errors,flush=True)
  assert t.locator('body').evaluate('(el)=>el.scrollWidth<=innerWidth')
  t.locator('#hero [data-act=start]').click()
  t.locator('[data-act=timer]').click()
  t.once("dialog",lambda prompt:prompt.accept())
  t.locator('#hero [data-act=toggle]').click()
  t.locator('#add').click()
  t.locator('[name=title]').fill('Контрольный пример <b>текст</b>')
  t.locator('#submit').click()
  t.reload()
  t.locator('#search').fill('Контрольный пример')
  assert t.locator('.info b').count()==0
  t.locator('.info').click()
  t.locator('[name=step]').fill('Проверка')
  t.screenshot(path='shots/edit-%s.png'%width)
  t.locator('#submit').click()
  t.locator('[data-act=view][data-id="2"]').click()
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
  assert not errors,errors
  t.close()
 b.close()
server.shutdown()
