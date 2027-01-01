from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('http://localhost/**',lambda r:r.fulfill(path='test.html',content_type='text/html'))
 p.add_init_script("""window.q=[];let tm=performance.now();window.requestAnimationFrame=f=>q.push(f);window.step=n=>{while(n--){tm+=100;q.splice(0).forEach(f=>f(tm))}};if(!localStorage.meowchaRush)localStorage.meowchaRush=JSON.stringify({wallet:61})""")
 def ready():
  p.goto('http://localhost/game');p.wait_for_function('q.length>0',polling=100,timeout=90000)
 ready()
 print(p.evaluate("""()=>{
 let calls=0
 window.CafeAds={betweenRounds(){calls++}}
 step(2);go.click();step(1)
 if(calls) throw Error('ad before first shift')
 for(let i=0;i<5;i++){
  const btn=document.querySelector('.order:not([hidden])')
  const name=btn.querySelector('img').alt
  Array.from(document.querySelectorAll('.food')).find(b=>b.innerText===name).click()
  btn.click();step(33)
 }
 if(!panel.open||calls)throw Error('unexpected end state')
 go.click();go.click();document.dispatchEvent(new Event('gameback'))
 if(!panel.inert||calls!==1)throw Error('double transition')
 window.dispatchEvent(new Event('roundready'))
 window.dispatchEvent(new Event('roundready'))
 step(2)
 if(panel.open||panel.inert||calls!==1)throw Error('stuck')
 return 'Round transition OK'
 }"""))
 assert not errors,errors
