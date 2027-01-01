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
 print(p.evaluate("""()=>{const check=(v,m)=>{if(!v)throw Error(m)},back=()=>document.dispatchEvent(new Event('gameback'))
 step(2);go.click();step(1);document.querySelector('.food').click();step(8);pause.click();let t=clock.innerText
 for(let i=0;i<3;i++){
 actions.firstChild.click();check(panel.className==='store'&&!go.disabled,'shop')
 check(extra.querySelectorAll(':disabled').length===3,'prices')
 actions.firstChild.click();check(go.disabled,'equipped')
 extra.children[3].click();check(go.disabled,'cost')
 if(i)back();else actions.lastChild.click()
 check(!go.disabled&&panel.className==='store','back from outfits')
 if(i)back();else go.click()
 check(!go.disabled&&panel.className==='pause','resume available')
 step(20);check(clock.innerText===t,'pause time')
 if(i)back();else go.click()
 check(!panel.open,'resumed');pause.click()
 }
 actions.querySelector('.help').click();back();check(panel.className==='pause','guide')
 go.click();step(15);check(t!==clock.innerText,'clock')
 return '61 coins · Back, Resume, guide, Android back, countdown OK'}"""),flush=True)
 p.evaluate("localStorage.meowchaRush=JSON.stringify({wallet:3000})")
 ready()
 print(p.evaluate("""()=>{step(2);actions.firstChild.click()
 for(let i=0;i<3;i++){extra.children[i].click();extra.children[i].click()}
 let saved=JSON.parse(localStorage.meowchaRush)
 if(saved.wallet!==250||saved.buy.join()!=='1,1,1')throw Error(JSON.stringify(saved))
 go.click();go.click();step(2);if(clock.innerText!=='64s')throw Error(clock.innerText)
 return '3 purchases, no duplicate charge, 10s upgrade OK'}"""),flush=True)
 p.keyboard.press('Escape')
 assert p.evaluate("panel.open && head.innerText==='Paused'")
 p.keyboard.press('Escape')
 assert p.evaluate("!panel.open")
 assert not errors,errors
