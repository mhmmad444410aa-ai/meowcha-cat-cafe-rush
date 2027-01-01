from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':960,'height':600})
 p.on('pageerror',lambda e:print(e))
 p.set_content(open('test.html').read().replace('<script>',"""<script>let q=[],tm=performance.now();window.requestAnimationFrame=f=>q.push(f);function step(n){while(n--){tm+=100;q.splice(0).forEach(f=>f(tm))}};"""))
 p.wait_for_function('q.length>0',polling=100,timeout=90000)
 print(p.evaluate("""()=>{step(2);let result=[];go.click();step(1)
 for(let day=1;day<=9;day++){
 for(let i=0;i<36&&!panel.open;i++){let btn=document.querySelector('.order:not([hidden])'),name=btn.querySelector('img').alt;[...document.querySelectorAll('.food')].find(b=>b.innerText==name).click();btn.click();step(33);if(!panel.open&&!power.disabled)power.click()}
 result.push([head.innerText,extra.innerText]);if(day===1){actions.firstChild.click();extra.firstChild.click();go.click()}if(day<9){go.click();step(2)}}
 return result}"""))
 p.wait_for_timeout(1100);p.screenshot(path='win.png')
 print(p.evaluate("""()=>{go.click();step(2);document.querySelector('.food').click();step(480);return head.innerText}"""))
