from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:140]) if m.type=='error' else None)
 p.route('http://localhost/**',lambda route:route.fulfill(path='test.html',content_type='text/html'))
 p.add_init_script('window.q=[];let t=performance.now();window.requestAnimationFrame=f=>q.push(f);window.step=n=>{while(n--){t+=100;q.splice(0).forEach(f=>f(t))}}')
 def run(s):return p.evaluate('()=>{'+s+'}')
 def ready():
  p.wait_for_function('q.length>0',polling=100,timeout=90000)
  run('step(1)')
 p.goto('http://localhost/');ready()
 run('go.click();step(2)')
 cd=p.context.new_cdp_session(p)
 def drag(touch,wrong=False):
  x,y,u,v=run("""let btn=document.querySelector('.order:not([hidden])'),name=btn.querySelector('img').alt;let a=[...document.querySelectorAll('.food')].find(b=>(b.innerText==name)==="""+str(not wrong).lower()+""").getBoundingClientRect(),c=btn.getBoundingClientRect();return[a.x+a.width/2,a.y+a.height/2,c.x+c.width/2,c.y+c.height/2]""")
  if touch:
   for k,pts in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=u,y=v)]),('touchEnd',[])]:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':pts})
  else:p.mouse.move(x,y);p.mouse.down();p.mouse.move(u,v,steps=3);p.mouse.up()
  run("step(33)")
 drag(True,True);assert run("return score.innerText.startsWith('0/')")
 drag(True);print('Touch',run('return score.innerText'),flush=True);assert run("return score.innerText.startsWith('1/')")
 run("pause.click();step(50);go.click();step(1)")
 p.set_viewport_size(dict(width=1024,height=650));run('step(2)')
 for i in range(4):
  drag(False)
  if i==1:assert run('return !peak.hidden')
 assert run('return panel.open && head.innerText.includes("beat")')
 print('Mouse + rush + win OK',flush=True)
 print(run("actions.querySelector('.home').click();actions.children[3].click();go.click();extra.querySelector('button').click();go.click();actions.querySelector('.store').click();actions.firstChild.click();extra.children[1].click();go.click();return localStorage.meowchaRush"),flush=True)
 p.reload();ready()
 assert run('return JSON.parse(localStorage.meowchaRush).c===1&&go.innerText.includes("2")')
 print(run("actions.children[3].click();if(go.innerText.includes('Claim')||!extra.querySelector('button').disabled)throw Error('Duplicate reward');go.click();actions.children[2].click();if(extra.querySelectorAll('button:disabled').length!==7)throw Error('Map');return 'Rewards and map OK'"))
 run('go.click();step(1);document.querySelector(".food").click();step(900)')
 assert run('return panel.open && head.innerText.includes("Time")')
 print('Reload, expiry OK',errors);assert not errors
