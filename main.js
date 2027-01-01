import tracks from './media.json'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import data from './data.json'
import icons from './icons.json'
const $=s=>document.getElementById(s),V=T.Vector3,scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,100),models={},layer=$('layer')
async function load([name,[count,raw]]){
 let arr=Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),buf=await new Response(new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),dv=new DataView(buf),pos=[],norm=[],col=[],c=new T.Color()
 for(let i=0;i<count*18;i+=18){
 for(let k=0;k<3;k++){pos.push(dv.getFloat32(i+4*k,true));norm.push(dv.getInt8(i+12+k)/127)}
 c.setRGB(...[15,16,17].map(k=>dv.getUint8(i+k)/255),T.SRGBColorSpace);col.push(c.r,c.g,c.b)}
 let g=new T.BufferGeometry()
 for(let [k,a] of Object.entries({position:pos,normal:norm,color:col}))g.setAttribute(k,new T.Float32BufferAttribute(a,3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,count*18),1));g.center();g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);models[name]=g
}
async function main(){
await Promise.all(Object.entries(data).map(load))
let r=new T.WebGLRenderer({antialias:true,alpha:false});document.body.prepend(r.domElement);
r.setPixelRatio(Math.min(1.35,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xffddb7)
scene.add(new T.HemisphereLight(0xfff7f1,0xffc7ba,1.78))
let sun=new T.DirectionalLight(0xfff1d8,2.03);sun.position.set(-5,11,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10});sun.shadow.normalBias=.022;scene.add(sun)
let mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),targets=[],labels=[],cats=[],foods=[],effects=[]
function add(g,m,x,y,z,s=1,parent=scene){let a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.setScalar(s);a.castShadow=a.receiveShadow=true;parent.add(a);return a}
function obj(n,x,y,z,s,p){return add(models[n],mat,x,y,z,s,p)}
function box(x,y,z,w,h,d,c,b=.08){return add(b<.03?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,b),new T.MeshStandardMaterial({color:c}),x,y,z)}
let wood=0xa55a45,cream=0xffe2aa,rose=0xf28387,teal=0x409994
let tiles=box(0,-.13,4,30,.25,20,0xffdfae,.01);tiles.castShadow=false
box(0,3,-5.4,30,8,.4,0xffbc9d)
for(let i=-3;i<=3;i++){obj('window',i*2.55,1,-5,1.15);box(i*2.55,.48,-5,2.53,.95,.42,teal)}
let chairs=[],pots=[],bonusObjects=[]
for(let i=-11;i<=11;i++){box(.78*i,4.55,-4.48,.79,.35,1.7,i%2?rose:cream).rotation.x=.24;box(.78*i,4.17,-3.72,.79,.56,.28,i%2?rose:cream,.14)}
for(let k of [-1,1]){
 obj('shelf',k*5.6,1.38,-4.48,1.25);obj('plant',k*4.48,0,-3.7,1.2)
 obj('lamp',k*4.54,2.74,-3,.81);obj('cake_display',k*6.1,0,-2,1.1)
 obj('table',k*6.1,0,1,.7);let seat=obj('chair',k*6.1,0,2.3,.77);seat.rotation.y=Math.PI;chairs.push(seat)
 pots.push(obj('plant',k*4.74,0,3.6))
 obj('cat_bed',k*6,0,4.6);obj('cat_sleeping',k*6,.35,4.6,.8)
 obj('coffee_machine',k*4.5,.76,-1,.91);box(k*4.5,.38,-1,1.7,.76,1.32,wood)
}
function counter(z,w,h,c){box(0,h/2,z,w,h,1.25,c);box(0,h,z,w+.18,.16,1.43,cream);box(0,.14,z,w+.08,.16,1.32,wood);for(let i=-3;i<=3;i++)box(i*w/7,h*.54,z+.63,w/7-.12,h*.65,.07,c===rose?0xffada1:0x69c1ae)}
counter(-2.05,7.8,.68,teal);counter(2.7,8.4,.75,rose)
function prop(template,x,y,z,h,rot=0){
 let a=template.clone(true),b=new T.Box3().setFromObject(a),scale=h/(b.max.y-b.min.y),c=b.getCenter(new V())
 let root=new T.Group();root.add(a);a.position.sub(new V(c.x,b.min.y,c.z));root.scale.setScalar(scale);root.rotation.y=rot;root.position.set(x,y,z)
 root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(template===green){if(o.material.map)o.material.emissive.set(0x28592c);o.material.alphaTest=.48;o.material.transparent=false;o.material.side=T.DoubleSide}}});scene.add(root);return root
}
const loader=new GLTFLoader()
let [green,chair,cake]=await Promise.all(['green','chair','cake'].map(async k=>(await loader.parseAsync(Uint8Array.from(atob(tracks[k]),x=>x.charCodeAt(0)).buffer,'')).scene))
let floor=new T.TextureLoader().load(tracks.floor),woodMap=new T.TextureLoader().load(tracks.wood)
for(let tex of [floor,woodMap]){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace}
woodMap.repeat.set(3,1);floor.repeat.set(10,7)
for(let a of scene.children){
 if(a.isMesh&&a.position.y===-.13){a.material.map=floor;a.material.emissive.set(0x753e26);a.material.emissiveIntensity=.6}
 if(a.isMesh&&a.position.x===0&&a.position.y>.6&&a.position.y<.8&&a.material!==mat){a.material.map=woodMap;a.material.emissive.set(0xa55738);a.material.emissiveIntensity=.6}
}
for(let k of [-1,1]){
 bonusObjects.push(prop(chair,6.1*k,0,2.3,1.55,Math.PI),prop(green,k*4.74,0,3.6,1.95))
 prop(cake,k*5.79,.862,1.19,.33)
}
// The café meshes share a topology. Each disconnected facial island follows its own pivot.
const rigged=new Map()
function rigGeometry(name){
 if(rigged.has(name))return rigged.get(name)
 let g=models[name].clone(),ids=[],weights=[]
 for(let i=0;i<g.attributes.position.count;i++){
 let k=i<666?0:i<984?2:i<1206?0:i<1524?3:i<1746?1:i<2130?4:i<2262?6:i<2382?1:i<2766?5:i<2898?7:i<3462?1:i<3546?8:i>=3726&&name==='cat_barista'&&g.attributes.position.getY(i)<.7?0:1
 ids.push(k,0,0,0);weights.push(1,0,0,0)
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));rigged.set(name,g);return g
}
function rigCat(a,name){
 let mesh=new T.SkinnedMesh(rigGeometry(name),mat),bones=[]
 for(let [parent,x,y,z] of [[-1,0,0,0],[0,0,.64,0],[0,-.15,.16,.21],[0,.15,.16,.21],[1,-.32,1.22,0],[1,.32,1.22,0],[1,-.22,.98,.37],[1,.22,.98,.37],[1,0,.82,.46]]){
 let b=new T.Bone();(bones[parent]||mesh).add(b);b.position.set(x,y-(parent===1?.64:0),z);bones.push(b)
 }
 mesh.bind(new T.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;a.add(mesh);a.b=bones;a.skin=name
 let iris=new T.SphereGeometry(1,12,9),dark=new T.MeshStandardMaterial({color:0x32182a}),white=new T.MeshBasicMaterial({color:0xffffff})
 a.eyes=[-1,1].map(side=>{
 let eye=add(iris,dark,.215*side,.36,.37,1,bones[1]);eye.scale.set(.063,.09,.047)
 add(iris,white,-.23,.38,.88,.245,eye);return eye})
}
function change(a,name){if(a.skin!==name){a.skin=name;a.children[0].geometry=rigGeometry(name)}}
function pose(a,t,walk,stress=0,joy=false,focus=0){
 let b=a.b,wave=Math.sin(t*15),tilt=Math.sin(t*2.4),blink=t%3.7<.14,alert=stress>.6
 b[1].rotation.set(.055*tilt+(alert?.17:0)-(joy?.24:0),focus+.085*Math.sin(t*1.6),joy?.22:alert?.17*Math.sin(t*16):.05*tilt)
 b[1].position.y=.64+.016*tilt+.018*walk*Math.abs(wave)
 for(let i=0;i<2;i++){
 let sign=i*2-1,foot=b[2+i],ear=b[4+i],eye=b[6+i]
 foot.position.y=.16+Math.max(0,sign*wave)*(.11*walk+.05*stress)+(joy?.21:0)
 foot.position.z=.21+walk*.09*sign*Math.cos(t*15)
 ear.rotation.z=sign*(-.58*stress+.15*Math.pow(Math.max(0,Math.sin(t*3+i)),12))
 let open=!joy&&!blink
 a.eyes[i].visible=open;a.eyes[i].scale.y=alert?.055:.09
 eye.scale.setScalar(open?.001:1)
 }
 b[8].scale.y=alert?-1:joy?1.75:1
 a.tail.rotation.set(.3*Math.sin(t*4),.4*Math.cos(t*3),.22*Math.sin(t*4))
}
function cat(n,x,y,z,s){
 let root=new T.Group();scene.add(root);root.position.set(x,y,z);root.scale.setScalar(s)
 rigCat(root,n);root.tail=obj('cat_tail',.42,.08,-.36,.88,root);return root
}
let player=cat('cat_barista',0,0,.15,1),hat=obj('acc_chef_hat',0,1.44,0,1,player)
let names=['Latte','Donut','Cupcake','Matcha','Cake'],keys=['Latte','Donut','Cupcake','Matcha','Shortcake']
function target(a,type,i,y,z){
 let btn=document.createElement('button');layer.append(btn);btn.className=type;let t={a,type,i,btn,y,z};targets.push(t);btn.onclick=()=>{if(!blocked)walk(t)};a.traverse(m=>m.userData.hit=t);return t
}
const skins=['cat_pink','cat_gray','cat_green','cat_cream','cat_vip','cat'],lane=i=>-2.62+i*1.72
let exitTime=0,departure=null,serial=0,previous=-1
for(let i=0;i<4;i++){
 let x=lane(i),a=cat(skins[i],x,.77,-2.05,1.03)
 cats.push(target(a,'order',i,2.78,-.79))
}
for(let i=0;i<5;i++){
 let x=(i-2)*1.66;let plate=obj('spot',x,.83,2.7,.91)
 let a=obj(keys[i],x,1.14,2.7,.94),t=target(a,'food',i,.52,1.48);t.plate=plate;foods.push(t);t.btn.innerText=names[i]
}
let level=1,served=0,coins=0,time=90,goal=5,held=-1,carry=null,dest=null,active=true,angle=.08,want=.08,ac,muted=false,elapsed=0,tip=0,keysDown={},turn=0,combo=0,lastServe=-10
function beep(f){if(muted)return;try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.connect(g).connect(ac.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.6,ac.currentTime+.13);g.gain.value=.06;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.21);o.start();o.stop(ac.currentTime+.22)}catch{}}
function note(s){$('msg').textContent=s;tip=elapsed+2}
function front(){
 let c=cats[0]
 c.n=previous<0?(level-1)%5:(previous+1+Math.floor(Math.random()*4))%5
 previous=c.n;c.list=[c.n];special=!endless&&served%3===1?c:null;bonus=6
 for(let a of cats){a.btn.hidden=a!==c;a.btn.innerHTML=''}
 patience(c);label(c)
}
function next(ok){release();down=null;
 let c=cats.shift();c.btn.hidden=true;c.btn.innerHTML='';c.jump=elapsed;c.happy=ok;if(!ok){combo=chain=0;chirp(.8);note('Order expired')}
 cats.push(c);exitTime=1.18;dest=null;queue=null;handStart.copy(carry?.position||player.position)
 if(ok)departure=obj(keys[held],c.a.position.x,1.28,-1.41,.57)
 hold(-1)
}
function advance(dt){
 let c=cats[3];exitTime=Math.max(0,exitTime-dt);let u=1-exitTime/1.18, ease=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)},v=ease((u-.28)/.72)

 for(let i=0;i<3;i++)cats[i].a.position.x=lane(i+1)-1.72*v
 c.a.position.x=u<.66?lane(0)-1.49*ease((u-.28)/.38):lane(3)+1.54*(1-ease((u-.66)/.34))
 c.a.scale.setScalar(1.03*(u<.66?1-ease((u-.55)/.11):ease((u-.66)/.12)))
 if(departure){let f=ease(u/.28);departure.position.copy(handStart).lerp(new V(c.a.position.x-.29*ease((u-.26)/.22),1.21,-1.47),f);departure.position.y+=.5*Math.sin(Math.PI*f);departure.scale.setScalar(.57*(1-ease((u-.55)/.11)))}
 if(u>=.66)change(c.a,skins[(level+3+serial)%skins.length])
 if(!exitTime){serial++;if(departure)scene.remove(departure);departure=null
 if(!endless&&progress().done)finish(true);else front()}
}





function label(c){c.btn.innerHTML=c.list.map(i=>'<img alt="'+names[i]+'" src="'+icons[i]+'">').join('');c.btn.classList.toggle('vip',special===c);if(endless||special===c)c.btn.insertAdjacentHTML('beforeend','<i></i>');c.btn.title=c.list.map(i=>names[i]).join(' + ');meter(c)}
function hold(i){held=i;if(carry)scene.remove(carry);carry=i<0?null:obj(keys[i],0,0,0,.59);foods.forEach(f=>f.btn.style.background=f.i===held?'#ffd053':'#fff4d9')}
function walk(t){if(!active||exitTime)return;if(t.type==='order'&&t!==cats[0]){note('Serve the first cat in line');return}running=true;if(dest?.t?.type==='food'&&t.type==='order'){queue=t;note('Delivery queued');return}queue=null;dest={x:t.a.position.x,z:t.z,t};turn=0}
function interact(t){
 if(t.type==='food'){hold(t.i);beep(460);note('Holding '+names[held]+' · Tap the first cat');return}
 if(!t.list.includes(held)){t.wrong=elapsed+.65;combo=chain=0;beep(165);chirp(.85);note('Order  •  '+t.list.map(i=>names[i]).join(' + '));return}
fx(ding);if(served%3===0)chirp(1.12);spark(t)

 combo=chain>0?Math.min(5,combo+1):1;streak=Math.max(combo,streak);lastServe=elapsed;chain=5
 let tipGold=t===special,points=(4+combo+(tipGold?5:0)+(t.name==='VIP'?3:0))*(rush||peak?2:1);coins+=points;served++;if(!rush)charge=Math.min(3,charge+1)
 if(tipGold)stats.gold++;if(peak)stats.rush++;if(t.limit-t.wait<=4)stats.quick++
 let flash=$('flash');flash.textContent=(tipGold?'★ ':'')+'+'+points;flash.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-80px)'}],850).onfinish=()=>flash.textContent=''
 note(tipGold?'Golden order!  +'+points:'Served!  +'+points)
 for(let i=0;i<12;i++){let a=add(new T.OctahedronGeometry(.085),new T.MeshBasicMaterial({color:[0xffcc37,0xff617a,0xffffff][i%3]}),t.a.position.x,2,-2);effects.push({a,t:elapsed,v:new V(Math.random()*4-2,2+Math.random()*2,Math.random()*2)})}
if(!peak&&!--until&&(endless||!progress().done)){peak=10;bell();note('Rush hour! Double rewards')}next(true)
}
const iconsUI={
play:'M7 4L20 12 7 20Z',pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
store:'M3 10L5 4H19L21 10Q19 14 16 11Q12 15 8 11Q5 14 3 10M5 13V21H19V13M10 21V16H14V21',
home:'M2 11L12 3 22 11M5 10V21H10V15H14V21H19V10',
again:'M4 10A8 8 0 1 1 6 18M4 4V10H10',left:'M6 7L2 11 6 15M3 11H16A4 4 0 1 1 16 19',right:'M18 7L22 11 18 15M21 11H8A4 4 0 1 0 8 19',
audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
bolt:'M14 2L4 14H11L10 22 20 9H13Z',heart:'M12 20L3 11C-1 4 8 1 12 7C16 1 25 4 21 11Z',help:'M9 8Q10 3 15 6Q18 9 13 12L12 14M12 18V18.3M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',
paw:'M5 17Q12 4 19 17Q21 23 12 20Q3 23 5 17M3 9a1.4 2 0 1 0 .1 0M8 3a1.4 2 0 1 0 .1 0M15 3a1.4 2 0 1 0 .1 0M20 9a1.4 2 0 1 0 .1 0'}
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" fill="'+(['play','pause','paw','heart','bolt'].includes(k)?'currentColor':'none')+'"><path d="'+iconsUI[k]+'"/></svg>'}
for(let k of ['pause','left','right'])$(k).innerHTML=icon(k)
$('brand').innerHTML=icon('paw')+' CAT CAFE RUSH'
let save={stage:1,wallet:0,buy:[0,0,0],stars:{},record:0},persistent=true
try{Object.assign(save,JSON.parse(localStorage.meowchaRush||'{}'))}catch{persistent=false}
function write(){try{localStorage.meowchaRush=JSON.stringify(save)}catch{persistent=false}}
let screen='',showcase=true,running=false,charge=0,rush=0,bonus=0,special,streak=0,endless=false,lives=3,queue=null,sky=scene.children[0]
const panel=$('panel'),hero=cat('cat_barista',1.6,0,.32,2.3)
obj('acc_chef_hat',0,1.44,0,1,hero)
const cup=obj('Latte',2.35,.9,2.7,1.57)
const mew=new Audio(tracks.kitten)
mew.volume=.52
function chirp(speed){if(!muted){mew.currentTime=0;mew.playbackRate=speed;mew.play().catch(()=>{})}}
function bell(){if(muted)return;beep(770);setTimeout(()=>beep(1155),100)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){mew.pause()}})
const pal=[[rose,teal,0xf6bf91,0xffdfae,0xffbc9d,cream],[0xfe669c,0x9361cb,0xe9bdcd,0xffeddb,0xffcddd,0xffecf3],[0x289aa3,0x275b86,0x71bfbb,0xc8f2da,0x8de0dd,0xffeabe],[0x6256b9,0x362963,0x937aa6,0xffcfbf,0x564778,0xffbb4d]]
let colored=scene.children.filter(o=>o.isMesh&&o.material!==mat).map(o=>[o,pal[0].indexOf(o.material.color.getHex())]).filter(e=>e[1]>=0)
const outfits=[hat,obj('acc_crown',0,1.44,0,1.28,player),obj('acc_scarf',0,.44,0,1,player),obj('acc_glasses',0,.87,.38,1,player)]
let heroItems=[hero.children.at(-1),...outfits.slice(1).map(o=>{let n=o.clone();hero.add(n);return n})]
save.owned??=['c0','h0'];save.c??=0;save.h??=0
function styleCafe(c=save.c,h=save.h){for(let a of bonusObjects)a.visible=c!==0;for(let a of [...chairs,...pots])a.visible=c===0;
 for(let [a,k] of colored)a.material.color.set(pal[c][k])
 for(let arr of [outfits,heroItems])arr.forEach((o,i)=>o.visible=i===h)
 r.shadowMap.needsUpdate=true
}
styleCafe()
function boutique(back,tab='c',choice=save[tab],wasHome=showcase){
 display(true);styleCafe(tab==='c'?choice:save.c,tab==='h'?choice:save.h)
 let names=tab==='c'?['Honey House','Berry Blossom','Mint Coast','Moonlight']:['Chef hat','Royal crown','Cozy scarf','Glasses']
 let price=[0,90,180,280][choice],key=tab+choice,owned=save.owned.includes(key),equip=save[tab]===choice
 menu('home boutique',tab==='c'?'Café décor':'Barista',save.wallet+' coins',equip?'Equipped':owned?'Equip':'Buy • '+price,()=>{
 if(!owned){if(save.wallet<price)return;save.wallet-=price;save.owned.push(key)}
 save[tab]=choice;write();bell();boutique(back,tab,choice,wasHome)
 },[['help',tab==='c'?'Outfits':'Décor',()=>boutique(back,tab==='c'?'h':'c',undefined,wasHome)],['home','Back',()=>{styleCafe(wasHome?save.c:save.c||[0,1,3][region]);display(wasHome);back()}]],
 names.map((n,i)=>'<button class="'+(choice===i?'choice':'')+'"><span>'+n+'</span><span>'+(save[tab]===i?'✓':save.owned.includes(tab+i)?'Owned':[0,90,180,280][i]+' ◉')+'</span></button>').join(''))
 backAction=()=>$('actions').lastElementChild.click();$('go').disabled=equip||(!owned&&save.wallet<price)
 ;[...$('extra').children].forEach((b,i)=>b.onclick=()=>boutique(back,tab,i,wasHome))
}
let peak=0,until=3,chain=0,drag=null,blocked=false
const moods={cat_pink:['Peach',11],cat_gray:['Ash',8],cat_green:['Mint',10],cat_cream:['Mochi',12],cat_vip:['VIP',7],cat:['Sunny',9]}
function patience(c){
 let [name,n]=moods[c.a.skin];c.name=name;c.limit=c.wait=Math.max(4,n-(endless?served*.22:level*.26))*(peak?.75:1)
 c.wrong=0
}
function meter(c){
 c.btn.insertAdjacentHTML('beforeend','<span class="mood">'+c.name+'</span><span class="rail"><span></span></span>')
}
function status(dt){
 let c=cats[0],frac=Math.max(0,c.wait/c.limit),bar=c.btn.querySelector('.rail span')
 if(bar){bar.style.transform='scaleX('+frac+')';bar.style.background=frac<.28?'#ff4e57':frac<.52?'#ffad21':'#1bcba0'
 c.btn.classList.toggle('urgent',frac<.28)}
 $('chain').textContent=combo?'Combo ×'+combo:'Next rush in '+until
 $('peak').textContent=peak?'RUSH HOUR · '+Math.ceil(peak)+'s':'';let m=endless?'Survival':cafes[region],d=endless?'Keep all three hearts':progress().detail;if($('mission').dataset.v!==m+d){$('mission').dataset.v=m+d;$('mission').innerHTML='<b>'+m+'</b>'+d}
 $('peak').hidden=!peak;document.body.classList.toggle('hot',!!peak&&active)
}
function storm(dt){
 let c=cats[0]
 if(!exitTime&&c&&c.list){
 let k=c.list[0],v=c.name+' · '+names[k]
 if($('ticket').dataset.order!==v){$('ticket').dataset.order=v;$('ticket').innerHTML='<img src="'+icons[k]+'"><div><b>'+c.name+' wants '+names[k]+'</b><div class="timer"><span></span></div></div>'}
 $('ticket').querySelector('span').style.transform='scaleX('+Math.max(0,c.wait/c.limit)+')'
 }
 $('ticket').hidden=!!exitTime
 if(!running)return
 chain=Math.max(0,chain-dt);if(!chain)combo=0
 if(peak){peak=Math.max(0,peak-dt);if(!peak){until=3;note('Rush complete!')}}
}
function hitAt(e){
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
 return ray.intersectObjects(targets.map(t=>t.a),true)[0]?.object.userData.hit
}
function release(){
 drag=null;$('ghost').hidden=true;cats.forEach(c=>c.btn.classList.remove('aim'))
}
function over(e){
 let p=cats[0].btn.getBoundingClientRect()
 return Math.hypot(e.clientX-p.x-p.width/2,e.clientY-p.y-p.height/2)<Math.max(41,p.width*.87)||hitAt(e)===cats[0]
}
document.addEventListener('pointerdown',e=>{
 if(!active||exitTime||drag||!(e.target===r.domElement||e.target.closest('.food')))return
 let a=foods.find(f=>f.btn===e.target)||hitAt(e)
 if(a?.type!=='food')return
 blocked=false;drag={a,x:e.clientX,y:e.clientY,id:e.pointerId};e.target.setPointerCapture(e.pointerId)
 $('ghost').src=icons[a.i]
},true)
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
 drag.moved=true;down=null;let el=$('ghost');el.hidden=false;el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';cats[0].btn.classList.toggle('aim',over(e))
},true)
document.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(drag.moved){
 blocked=true;down=null;setTimeout(()=>blocked=false,250)
 if(active&&!exitTime&&over(e)){queue=dest=null;walk(drag.a);walk(cats[0])}
 else note('Drop on the first cat or its order')
 }
 release()
},true)
document.addEventListener('pointercancel',()=>{release();down=null})

let click=new Audio(tracks.click),ding=new Audio(tracks.ding)
function fx(a){if(!muted){a.currentTime=0;a.volume=.36;a.play().catch(()=>{})}}
document.addEventListener('click',e=>{if(e.target.closest('button'))fx(click)})
function spark(t){
 let b=t.btn.getBoundingClientRect()
 for(let i=0;i<7;i++){let a=document.createElement('img');a.src=tracks.star;a.style.cssText='pointer-events:none;position:fixed;width:34px;filter:drop-shadow(0 0 4px gold);left:'+(b.x+b.width/2-17)+'px;top:'+b.y+'px'
 $('hud').append(a);a.animate([{transform:'scale(.4)'},{opacity:0,transform:'translate('+Math.sin(i*6.28/7)*85+'px,'+Math.cos(i*6.28/7)*80+'px) rotate(120deg)'}],700).onfinish=()=>a.remove()}
}

const cafes=['Honey House','Berry Bakery','Moonlight Tea']
const missions=[
 [5,54,'orders',0],[6,51,'combo',3],[7,49,'gold',1],
 [7,49,'quick',3],[8,48,'rush',2],[9,48,'combo',4],
 [9,48,'gold',2],[10,47,'quick',5],[11,47,'rush',4]]
let stats={},region=0,handStart=new V(),walkPhase=0
function objective(n=level){
 let [count,,type,num]=missions[n-1]
 return type==='orders'?'Serve '+count+' cats':type==='combo'?'Reach a '+num+'× combo':type==='gold'?'Serve '+num+' golden':type==='quick'?num+' fast orders':num+' during rush'
}
function progress(){
 let [, ,kind,need]=missions[level-1],v=kind==='combo'?streak:stats[kind]||0
 return {done:served>=goal&&v>=need,detail:need?objective()+'  '+Math.min(v,need)+'/'+need:objective()}
}
save.claimed??=[];save.totals??={orders:0,gold:0,combo:0,perfect:0};save.days??=0
function today(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function stamp(){let now=today(),ready=!(save.last>=now),n=ready?(save.last===now-1?save.days%7+1:1):save.days;return {ready,n,now,gift:[0,15,20,25,30,35,40,60][n]}}
function badges(){
 return [['First shift',Object.keys(save.stars).length,1,25],['Full steam',save.totals.combo,5,35],['Gold collector',save.totals.gold,10,50],['Local favorite',save.totals.orders,50,65],['Three-star chef',save.totals.perfect,3,80],['Night owl',save.record,15,90],['Café champion',Object.keys(save.stars).length,9,150]]
}
function gifts(){
 let {ready,n,now,gift}=stamp()
 menu('gifts','Stamp book','Day '+n+' of 7  ·  '+save.wallet+' coins',ready?'Claim '+gift+' coins':'Back to café',()=>{
 let d=stamp();if(!ready||!d.ready)return home()
 save.last=d.now;save.days=d.n;save.wallet+=d.gift;write();bell();gifts()
 },[['home','Home',home]],'<div class="stamps">'+[1,2,3,4,5,6,7].map(i=>'<span class="'+(i<n||i===n&&!ready?'got':i===n?'today':'')+'">'+(i<n||i===n&&!ready?'✓':i)+'</span>').join('')+'</div>'+
 badges().map(([name,v,m,cost],i)=>'<button '+(v<m||save.claimed.includes(i)?'disabled':'')+'><span>'+name+'</span><strong>'+(save.claimed.includes(i)?'✓':v>=m?'+'+cost+' ◉':v+'/'+m)+'</strong></button>').join(''))
 $('extra').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{let [,v,m,amount]=badges()[i];if(v<m||save.claimed.includes(i))return;save.claimed.push(i);save.wallet+=amount;write();bell();gifts()})
}
function atlas(sel=save.stage){
 let [n,t]=missions[sel-1]
 menu('atlas','Café Trail','Day '+sel+'  ·  '+n+' orders  ·  '+t+'s'+'\n'+objective(sel)+(missions[sel-1][2]==='quick'?' under 4s':''),'Play Day '+sel,()=>start(sel),[['home','Home',home]],cafes.map((name,i)=>'<section><h3><img src="'+icons[[0,2,3][i]]+'">'+name+'</h3><div>'+[1,2,3].map(d=>{
 let k=i*3+d;return '<button data-day="'+k+'" class="'+(k===sel?'selected':'')+'" '+(k>save.stage?'disabled':'')+'>'+k+'<small>'+('★'.repeat(save.stars[k]||0)+'☆'.repeat(3-(save.stars[k]||0)))+'</small></button>'
 }).join('')+'</div></section>').join(''))
 $('extra').querySelectorAll('button').forEach(b=>b.onclick=()=>atlas(+b.dataset.day))
}
const scenery=[]
function setWorld(k){
 scenery.forEach(a=>{scene.remove(a);if(a.material!==mat){a.geometry.dispose();a.material.dispose()}});scenery.length=0
 styleCafe(save.c||[0,1,3][k])
 scene.background.set([0xffddb7,0xffccde,0x534473][k])
 if(k<0)return
 for(let j=-3;j<=3;j++){
 let a=obj([['Latte','Croissant'],['Shortcake','Macaron'],['Teapot','Matcha']][k][Math.abs(j)%2],j*.92,.93,-4.49,.58)
 scenery.push(a)
 }
 for(let j=-4;j<=4;j++){
 let a=add(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:[0xfff5ba,0xffbad4,0xaffff7][k]}),j*.88,3.85-.36*Math.cos(j*.7),-3.48)
 scenery.push(a)
 }
}
function portable(){return innerWidth/innerHeight<.82}
function layout(){
 let phone=portable()
 foods.forEach((f,i)=>{
 let x=(i-2)*(phone?1.46:1.66)
 f.a.position.x=f.plate.position.x=x
 })
}
document.addEventListener('gamepause',()=>{if(active)pause()})
let backAction=home
function resumeGame(){
 if(panel.open)panel.close()
 active=true;screen='playing';prev=performance.now();keysDown={};down=null
}
document.addEventListener('gameback',()=>{if(roundPending)return;if(active)pause();else if(screen!=='home')backAction()})

function menu(type,title,desc,primary,fn,actions=[],extra=''){
 $('go').disabled=false;backAction=type==='pause'?resumeGame:type==='store'||type==='guide'?fn:home;panel.scrollTop=0;active=false;release();document.body.classList.remove("hot");keysDown={};screen=type;panel.className=type
 $('head').innerText=title;$('info').innerText=desc;$('info').hidden=!desc
 $('extra').innerHTML=extra;$('go').innerHTML=icon('play')+primary;$('go').onclick=()=>{beep(440);fn()}
 $('actions').replaceChildren()
 for(let [ico,label,click] of actions){let b=document.createElement('button');b.className=ico==='paw'||ico==='heart'?'nav':ico;b.innerHTML=icon(ico)+label;b.onclick=()=>{beep(320);click()};$('actions').append(b)}
 $('actions').hidden=!actions.length
 if(!panel.open)panel.showModal()
}
function display(on){
 showcase=on;hero.visible=cup.visible=on;player.visible=!on;$('hud').hidden=on
 for(let t of targets)t.a.visible=!on
 if(carry)carry.visible=!on;if(departure)departure.visible=!on
 r.shadowMap.needsUpdate=true
}
function home(){
 display(true);styleCafe();sky.color.set(0xfff7f1);sun.color.set(0xfff1d8);for(let o of scenery)o.visible=false
 let stars=Object.values(save.stars).reduce((a,b)=>a+b,0)
 menu('home','Meowcha','',save.stage===1?'Start Shift':'Play Day '+save.stage,()=>start(save.stage),[['store','Shop',()=>shop(home)],['help','How to Play',()=>help(home)],['paw','Map',()=>atlas()],['heart',stamp().ready?'Gift!':'Rewards',gifts],['bolt','Survival  •  Best '+save.record,()=>start(1,true)]],
 '<div class=stat><span dir=ltr>★ '+stars+'&nbsp;/&nbsp;27</span><span>'+save.wallet+' coins</span></div>'+(persistent?'':'Progress saves for this session only'))
}
function help(back){
 menu('guide','How to Play','Drag the matching item to the first cat, or tap the item and then the cat. Beat the patience bar. Chain orders within 5s. Rush hour starts after 3 orders. Finish the order count and the goal on the map. Fast orders take 4 seconds or less.\n\nServe a golden order before its timer runs out for a bonus. Every three orders charge your boost. Tap for double speed and points. Rush and boost bonuses do not stack.\n\nIn Survival, you start with three hearts. Each missed order costs one heart.','Got it',back)
}
function shop(back){
 const prices=[600,900,1250]
 const perks=[['Winged Paws','Move 30% faster'],['Extra Time','+10s per shift'],['Power Brew','Boost lasts 4s longer']]
 const coin='<span aria-hidden="true" class="art coin"></span>'
 menu('store','Upgrade Shop','Balance','Back',back,[['store','Décor & outfits',()=>boutique(()=>shop(back))]],perks.map(([name,detail],i)=>{
 let owned=save.buy[i],short=prices[i]-save.wallet
 return '<button class="upgrade" '+(owned||short>0?'disabled':'')+'><span aria-hidden="true" class="art art'+i+'"></span><span><strong>'+name+'</strong><small>'+detail+'</small><small>'+(owned?'Active':short>0?short.toLocaleString('en-US')+' more coins':'Tap to unlock')+'</small></span>'+(owned?'<span class="price owned">✓ Owned</span>':'<span class="price">'+coin+prices[i].toLocaleString('en-US')+'</span>')+'</button>'
 }).join(''))
 $('info').innerHTML=coin+save.wallet.toLocaleString('en-US')+' coins'
 $('go').innerHTML=icon('left')+' Back'
 ;[...$('extra').children].forEach((b,i)=>b.onclick=()=>{if(save.buy[i]||save.wallet<prices[i])return;save.wallet-=prices[i];save.buy[i]=1;write();beep(780);shop(back)})
}
function pause(){menu('pause','Paused','Clock stopped'+(avg?' · '+avg+' FPS'+(quality<1?' · Lite':''):''),'Resume',resumeGame,[['store','Shop',()=>shop(pause)],['again','Retry',()=>start(level,endless)],['help','How to Play',()=>help(pause)],['home','Home',home]])}
let roundPending=false
function nextRound(play){
 if(roundPending)return
 if(!window.CafeAds)return play()
 roundPending=true
 panel.inert=true
 const proceed=()=>{
  if(!roundPending)return
  window.removeEventListener('roundready',proceed)
  roundPending=false
  panel.inert=false
  play()
 }
 window.addEventListener('roundready',proceed)
 try{window.CafeAds.betweenRounds()}catch{proceed()}
}
function finish(win){
 active=false;let reward=win||endless?coins:Math.floor(coins/4);save.totals.orders+=served;save.totals.gold+=stats.gold;save.totals.combo=Math.max(save.totals.combo,streak)
 save.wallet+=reward
 let stars=1+Number(time>=10)+Number(streak>=3);if(win&&stars===3)save.totals.perfect++
 if(endless)save.record=Math.max(save.record,served)
 else if(win){save.stage=Math.max(save.stage,Math.min(9,level+1));save.stars[level]=Math.max(stars,save.stars[level]||0)}
 write()
 function results(){
 let text=endless?'Best  •  '+save.record:win?'Shift complete ✓   ·   10s left '+(time>=10?'✓':'–')+'\n3 in a row '+(streak>=3?'✓':'–'):'Try using Boost to move faster'
 menu(win?'win':'end',endless?'Survival Over':win?level===9?'Café Champion!':'You beat Day '+level+'!':'Time’s Up!',text,win&&level<9?'Next Day':win?'Survival':'Try Again',()=>nextRound(()=>win?level===9?start(1,true):start(level+1):start(level,endless)),
 [['store','Shop',()=>shop(results)],['home','Home',home],...(win?[['again','Replay for more stars',()=>nextRound(()=>start(level))]]:[])],
 (win?'<div id=stars>'+[1,2,3].map(i=>'<span style="color:'+(stars>=i?'#ffbe32':'#d7cabc')+'">★</span>').join('')+'</div>':'')+'<div class=stat><span>'+served+(served===1?' order':' orders')+'</span><span>+'+reward+' coins</span></div>')
 }
 results();beep(win?980:190)
}




function start(n,survival=false){frames=[];avg=0;
peak=chain=0;until=3;blocked=false;bell(); panel.close();display(false);level=n;endless=survival;lives=3;queue=null;running=false;special=null;region=Math.floor((n-1)/3);stats={quick:0,rush:0,gold:0};setWorld(region);angle=want=0;zoom=1;player.rotation.y=turn=0
 served=coins=combo=charge=rush=streak=0;lastServe=-20;time=missions[n-1][1]+10*save.buy[1];goal=missions[n-1][0];active=true;dest=null;player.position.set(0,0,0);hold(-1)
 for(let e of effects){scene.remove(e.a);e.a.geometry.dispose();e.a.material.dispose()}effects=[]
 if(departure)scene.remove(departure);departure=null;exitTime=serial=0;previous=-1
 cats.forEach((c,i)=>{c.a.position.x=lane(i);c.a.scale.setScalar(1.03);change(c.a,skins[(i+n-1)%skins.length])})
 front()

 sky.color.set([0xfff7f1,0xffdae1,0xb4ceff][Math.floor((n-1)/3)])
 sun.color.set(n>6?0xffc686:0xfff1d8)
$('day').textContent=survival?'Survival':'Day '+n;note('Drag to the first cat or tap both')
}
$('pause').onclick=pause
panel.oncancel=e=>{e.preventDefault();document.dispatchEvent(new Event('gameback'))}
$('sound').innerHTML=icon('audio')
$('sound').onclick=()=>{$('sound').classList.toggle('silent');$('sound').innerHTML=icon((muted=!muted)?'mute':'audio');if(muted){mew.pause();ding.pause();click.pause()}beep(640)}
$('power').onclick=()=>{if(active&&charge>=3&&!rush){rush=7+4*save.buy[2];charge=0;beep(960);note('Boost active!')}}
function timers(dt){
 storm(dt); if(exitTime)advance(dt);else if(active&&running){
 rush=Math.max(0,rush-dt)
 if(endless){
 if((cats[0].wait-=dt)<=0){lives--;beep(160);if(!lives)finish(false);else next(false)}
 }else{
 if((cats[0].wait-=dt)<=0)next(false);else  if(special&&(bonus-=dt)<=0){special=null;label(cats[0])}
 if((time-=dt)<=0)finish(false)
 }}
 if(!exitTime){let el=cats[0].btn.querySelector('i');if(el)el.textContent=(endless?'♥ ':'★ ')+Math.ceil(endless?cats[0].wait:bonus)}
 status(dt); $('clock').textContent=endless?'♥'.repeat(lives):Math.max(0,Math.ceil(time))+'s'
 $('score').textContent=(endless?served:served+'/'+goal)+'  ★ '+coins
 let a=$('power');a.disabled=charge<3||rush>0;a.style.setProperty('--p',(rush?100:charge/3*100)+'%')
 let s=rush?'×2  '+Math.ceil(rush)+'s':charge>=3?'Boost!':'Boost '+charge+'/3'
 if(a.dataset.text!==s){a.innerHTML=icon('bolt')+s;a.dataset.text=s}
}











$('left').onclick=()=>want=Math.max(-.52,want-.22);$('right').onclick=()=>want=Math.min(.52,want+.22)
onkeydown=e=>{if(!active)return;if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return}if(e.code==='Space'){e.preventDefault();walk(targets.reduce((a,b)=>dist(a)<dist(b)?a:b))}keysDown[e.code]=1}
onkeyup=e=>delete keysDown[e.code]
onblur=()=>{keysDown={}}
document.onvisibilitychange=()=>{if(document.hidden&&active&&time<89.9)$('pause').click()}
function dist(t){return Math.hypot(t.a.position.x-player.position.x,t.z-player.position.z)}
let ray=new T.Raycaster(),down
r.domElement.onpointerdown=e=>{down=[e.clientX,e.clientY,want];r.domElement.setPointerCapture(e.pointerId)}
r.domElement.onpointermove=e=>{if(down)want=T.MathUtils.clamp(down[2]-(e.clientX-down[0])*.003,-.52,.52)}
r.domElement.onpointerup=e=>{
 if(!down)return;let d=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(d>7||!active||exitTime)return
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
 let hit=ray.intersectObjects(targets.map(t=>t.a),true)[0]
 if(hit)walk(hit.object.userData.hit);else{let p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V());if(p)dest={x:T.MathUtils.clamp(p.x,-3.6,3.6),z:T.MathUtils.clamp(p.z,-.79,1.48)}}
}
let zoom=1
r.domElement.onwheel=e=>zoom=T.MathUtils.clamp(zoom-e.deltaY*.0006,.85,1.35)
onresize=()=>{layout();r.setSize(innerWidth,innerHeight);let w=Math.max(portable()?8.35:10.3,9.8*innerWidth/innerHeight),h=w*innerHeight/innerWidth;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix()}
onresize()
function update(dt){
 elapsed+=dt;let p=player.position
 let dx=(keysDown.KeyD||keysDown.ArrowRight||0)-(keysDown.KeyA||keysDown.ArrowLeft||0),dz=(keysDown.KeyS||keysDown.ArrowDown||0)-(keysDown.KeyW||keysDown.ArrowUp||0)
 if(!exitTime&&(dx||dz)){queue=null;dest={x:T.MathUtils.clamp(p.x+dx,-3.6,3.6),z:T.MathUtils.clamp(p.z+dz,-.79,1.48)}}
 if(dest){
 let x=dest.x-p.x,z=dest.z-p.z,d=Math.hypot(x,z),step=Math.min(d,dt*8.6*(peak?1.24:1)*(1+.3*save.buy[0])*(rush?2:1))
 if(d>.001){walkPhase+=step*4.8;turn=Math.atan2(x,z);p.x+=x/d*step;p.z+=z/d*step}
 if(d<=step+.001){let t=dest.t;dest=null;turn=0;if(t)interact(t);if(queue&&active)walk(queue)}
 }
 player.rotation.y+=Math.atan2(Math.sin(turn-player.rotation.y),Math.cos(turn-player.rotation.y))*Math.min(1,dt*13)
 p.y=dest?.072*Math.abs(Math.sin(walkPhase)):0;player.rotation.z=dest?.055*Math.sin(walkPhase):0
 if(carry)carry.position.set(p.x+.53,p.y+1.15+.06*Math.sin(elapsed*6),p.z+.34)
 if(elapsed>tip)$('msg').innerText=held<0?'Match the first cat’s order':'Holding '+names[held]+' · Tap the first cat'
 timers(dt)

}
let frames=[],avg=0,slow=0,quality=1
function rate(now){
 if(!active||document.hidden){frames=[];return}
 frames.push(now);if(frames.length>121)frames.shift()
 if(frames.length>=22){
 avg=Math.round((frames.length-1)*1000/Math.max(1,now-frames[0]))
 if(avg<25)slow++;else slow=0
 if(slow>45&&quality===1){quality=.82;r.setPixelRatio(.82);frames=[];slow=0}
 }
}
let prev=performance.now();r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
function frame(now){rate(now);
 let dt=Math.min(.2,(now-prev)/1000);prev=now;if(active)update(dt)
 let t=now/1000
 if(portable()){want=T.MathUtils.clamp(want,-.15,.15);zoom=Math.min(zoom,1)}
 angle+=(want-angle)*Math.min(dt*9,1);cam.position.set(Math.sin(angle)*16,portable()?14:11,Math.cos(angle)*16);cam.lookAt(0,1.16,0);cam.zoom=zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(showcase){
 let mobile=innerWidth<=innerHeight
 hero.position.x=mobile?0:1.6;hero.rotation.y=-.18+.12*Math.sin(t*1.3);hero.rotation.z=.035*Math.sin(t*2);hero.tail.rotation.x=.6*Math.sin(t*3)
 cup.position.x=mobile?1.7:2.45
 let center=mobile?0:1.6-innerWidth/innerHeight*1.4
 cam.position.set(center,6.2,16);cam.lookAt(center,mobile?2.12-(cam.top*.48/(Math.min(cam.right/3.1,cam.top/5.25))):2.12,0);cam.zoom=mobile?Math.min(cam.right/3.1,cam.top/5.25):cam.top/3.2
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 
 player.tail.rotation.x=Math.sin(t*4)*.4
pose(player,elapsed,dest?1:0,0,false);pose(hero,t,0)
 if(!showcase){
 let f=exitTime?Math.min(1,(1.18-exitTime)*3.5):0,stretch=exitTime?Math.sin(f*Math.PI):0
 for(let i=0;i<2;i++){let paw=player.b[i+2],side=i*2-1; paw.position.y=.16+(dest?.115*Math.max(0,side*Math.sin(walkPhase)):0)+(carry?.16:0)+.32*stretch;paw.position.z=.21+(dest?.13*side*Math.cos(walkPhase):0)+.23*stretch}
 }
for(let [j,c] of cats.entries()){
 let a=c.a,now=elapsed,u=1-exitTime/1.18,walking=exitTime>0&&u>.28,joy=j===3&&exitTime>0&&u>.13&&u<.62&&c.happy,stress=c.wrong>now?1:!j&&!exitTime?Math.max(0,1-c.wait/c.limit):0
 pose(a,now+c.i,walking?1:0,stress,joy,j===0?player.position.x*.085:0)
 let yaw=j===0?.12:-1.08
 if(exitTime&&j===0)yaw=-1.08+1.20*T.MathUtils.smoothstep(u,.66,1)
 if(exitTime&&j===3&&u<.66)yaw=.12-1.45*T.MathUtils.smoothstep(u,.24,.54)
 a.rotation.y=yaw+.06*Math.sin(now+c.i)
 a.rotation.z=walking?.055*Math.sin(u*20+j):0
 if(joy)a.b[1].rotation.x+=.35*Math.sin(Math.PI*u*2)
 a.position.y=.77+(walking?.06*Math.abs(Math.sin(u*20+j)):0)+.019*Math.sin(3*now+c.i)+(joy?.14*Math.max(0,Math.sin((u-.12)*9)):0)
}
 for(let f of foods){f.a.rotation.y=.24*Math.sin(t+f.i);f.a.position.y=1.14+(held===f.i?.13:0)}
 for(let l of targets){
 let a=l.a.position,p=new V(a.x,l.y+(portable()&&l.type==="order"?.36:0),l.type==='food'?3.49:a.z).project(cam)
 l.btn.style.left=(p.x+1)*50+'%';l.btn.style.top=(1-p.y)*50+'%'
 }
 effects=effects.filter(e=>{let u=elapsed-e.t;e.a.position.addScaledVector(e.v,active?dt:0);e.a.scale.setScalar(1-u);if(u<1)return true;scene.remove(e.a);e.a.geometry.dispose();e.a.material.dispose();return false})
 if(exitTime||dest||now%200<dt*1000)r.shadowMap.needsUpdate=true;r.render(scene,cam);requestAnimationFrame(frame)
}
$('error').remove();home();requestAnimationFrame(frame)
}
main().catch(e=>{console.error(e);if($('error'))$('error').innerText='Use a browser that supports WebGL 2'})