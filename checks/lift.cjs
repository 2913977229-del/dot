const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
const log=(...x)=>console.log(new Date().toISOString(),...x)
;(async()=>{
const input=path.resolve(__dirname,'../Qiuzhen_v6_2_11.html')
log('sha256',require('crypto').createHash('sha256').update(fs.readFileSync(input)).digest('hex'))
const b=await chromium.launch({executablePath:process.env.BROWSER||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-unsafe-swiftshader']})
try{
const page=await b.newPage({offline:true,hasTouch:true,viewport:{width:810,height:520},deviceScaleFactor:.38})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);log('error',e.message)})
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,450))})
page.on('request',e=>{if(/^https?:/.test(e.url()))errors.push(e.url())})
page.setDefaultTimeout(360000)
await page.goto(pathToFileURL(input).href,{waitUntil:'domcontentloaded'})
const proof=async name=>fs.writeFileSync(path.join(__dirname,name+".png"),Buffer.from(await page.evaluate(()=>{r.render(s,c);return r.domElement.toDataURL("image/png").split(",")[1]}),"base64"))
const state=()=>page.evaluate(()=>[...p.position.toArray(),qyStop(),onGateDeck,yaw,qyDialog.open,qyCall.hidden])
const tick=()=>page.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(()=>f(1)))))
const click=async (sel,touch=false)=>{
 let [x,y]=await page.evaluate(sel=>{const e=document.querySelector(sel),q=e.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;if(document.elementFromPoint(x,y)!==e)throw Error('covered '+sel);return [x,y]},sel)
 if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
}
const g=await page.evaluate(()=>[document.title,r.info.render.triangles,r.getContext().isContextLost(),plan.labels.map(v=>v[0])])
log('real offline WebGL',g);assert(g[1]>0&&!g[2]);assert.equal(new Set(g[3]).size,12)
const inspectName=()=>page.evaluate(()=>{
 const mat=gateFrontLamps.find(({mat})=>mat.name==='SouthGateName').mat
 return [evening,mat.color.getHex(),mat.emissive.getHex(),mat.emissiveIntensity]
})
const day=await inspectName()
await click('nav button:last-child');await tick()
const night=await inspectName()
await click('nav button:last-child');await tick()
const restored=await inspectName()
log('day night day',day,night,restored)
assert.deepEqual(day,restored);assert(!day[0]&&night[0]&&day[3]>0&&night[3]>day[3])
assert.deepEqual(day.slice(1,3),night.slice(1,3))
const travelled=await page.evaluate(()=>{
 const dt=clock.getDelta,raf=window.requestAnimationFrame,render=r.render,at=p.position.clone(),ori=yaw
 const result=[]
 try{
 clock.getDelta=()=>.04;window.requestAnimationFrame=()=>0;r.render=()=>{}
 const travel=way=>{
 p.position.set(way[0][0],0,way[0][1]);keys.KeyW=1
 for(const [x,z] of way.slice(1)){
 let n=0
 while(Math.hypot(x-p.position.x,z-p.position.z)>.13){
 if(++n>400)throw Error('blocked '+p.position.toArray())
 yaw=Math.atan2(x-p.position.x,p.position.z-z);frame()
 }
 result.push(p.position.toArray().map(v=>+v.toFixed(2)))
 }
 }
 travel([[128,42],[108,42],[108,27.12],[91,27.12],[91,42],[91,52.32],[108,52.32],[108,42],[128,42]])
 travel([[128,42],[82,42],[82,39.56],[91,39.56],[91,42],[128,42]])
 travel([[108,34.16],[106.7,34.16],[106.7,35.03],[106.7,36.46],[103.2,36.46],[103.2,34.16],[102.35,34.16],[103.2,34.16],[103.2,36.46],[108,36.46]])
 travel([[108,34.16],[105.06,34.16],[101.55,34.16],[100.5,34.16],[108,34.16]])
 const gateCount=result.length
 const footRoute=[[-115,158],[-141.9,162.65],[-145,162.65],[-145,170],[-148.5,170],[-148.5,149.98],[-153,149.98],[-153,168],[-175,168],[-175,173],[-175,168],[-194,168],[-216,168],[-216,163.25]]
const diningRoute=[[-49,112],[-53,119],[-63,120],[-70,128],[-80,130],[-110,135],[-135,139],[-141,141],[-150,142],[-159,142],[-162,142],[-162,168],[-175,168],[-175,173],[-175,168],[-195,168],[-216,168],[-216,163.25]]

 travel(footRoute.concat(footRoute.slice().reverse()))
 travel(diningRoute.concat(diningRoute.slice().reverse()))
 if(!hit(-150.5,162)||!hit(-146.5,158)||!hit(-225,176.2)||!hit(-223,183))throw Error('wall or shelter')
 if(campusNumbers.length!==12)throw Error('labels')
 return {result,gateCount}
 }finally{keys.KeyW=0;clock.getDelta=dt;window.requestAnimationFrame=raf;r.render=render;p.position.copy(at);yaw=ori;lastKey=''}
})
log('gate stairs and lane',travelled)
assert(travelled.result.slice(2,5).every(v=>v[1]>5.4&&v[1]<5.54))
assert(travelled.result.slice(5,travelled.gateCount).every(v=>v[1]<.1))
for(const x of [-175,-216])assert(travelled.result.some(q=>Math.abs(q[0]-x)<.2&&Math.abs(q[1]-2.45)<.06&&Math.abs(q[2]-(x===-175?173:163.25))<.2))
log('PASS court stairs and dining ramp to Q3 and Q2, return and barriers')
const speed=async expected=>{
 const v=await page.evaluate(()=>{
 const dt=clock.getDelta,raf=window.requestAnimationFrame,at=p.position.clone(),ori=yaw
 clock.getDelta=()=>.04;window.requestAnimationFrame=()=>0
 try{
 p.position.set(83,0,39.56);yaw=Math.PI/2
 keys.KeyW=1;frame();keys.KeyW=0
 return (p.position.x-83)/.04
 }finally{clock.getDelta=dt;window.requestAnimationFrame=raf;p.position.copy(at);yaw=ori}
 })
 log('speed',v);assert(Math.abs(v-expected)<.001)
}
await speed(5)
const pos=await state()
await page.keyboard.down('ShiftLeft')
await tick()
assert.deepEqual((await state()).slice(0,3),pos.slice(0,3))
await speed(9)
await page.keyboard.down('ShiftLeft');await speed(9)
await page.keyboard.up('ShiftLeft');await speed(9)
await page.keyboard.press('ShiftRight');await speed(5)
log('PASS idle, left toggle, repeated keydown, release, right toggle')
const dialogShift=async()=>{await page.keyboard.press('ShiftRight');assert(!await page.evaluate(()=>sprint));log('PASS dialog Shift ignored')}
await click('#map');assert(await page.evaluate(()=>mapDialog.open));await dialogShift()
fs.writeFileSync(path.join(__dirname,'map.png'),Buffer.from(await page.evaluate(()=>detailMap.toDataURL('image/png').split(',')[1]),'base64'))
await click('.map-pin[data-destination="0"]')
await tick()
assert(await page.evaluate(()=>p.position.x===-64&&p.position.z===165&&!hit(-64,165)))
log('PASS dorm map arrival')
await click('#map')
await click('.map-pin[data-destination="3"]')
assert.deepEqual((await state()).filter((x,i)=>i===0||i===2),[128,42])
// Seed the test at the bridge threshold. No change to rendering or input code.
await page.evaluate(()=>{p.position.set(69.2,8.545,40.54);yaw=1.67;pitch=.1;onGateDeck=false})
await tick();let a=await state();log('bridge threshold',a);assert.equal(a[3],2)
await proof("桥面电梯入口");
await click('#qy-call');assert((await state())[6]);await dialogShift();await click('#qy-cancel');await tick()
assert.deepEqual((await state()).slice(0,3),a.slice(0,3));log('cancel PASS')
await page.keyboard.press('e');assert((await state())[6])
await click('#qy-pick');await page.waitForFunction(()=>!qyBusy&&!qyDialog.open)
await tick();let d=await state();log('1F east',d)
assert.equal(d[3],1);assert(d[4]&&Math.abs(d[1]-5.485)<.02&&Math.abs(d[5]-Math.PI/2)<.001)
await proof("一层电梯出口");
await page.setViewportSize({width:390,height:844});await tick()
await click('#qy-call',true);assert((await state())[6])
await click('#qy-pick',true);await page.waitForFunction(()=>!qyBusy&&!qyDialog.open)
await tick();let u=await state();log('touch return',u)
assert.equal(u[3],2);assert(!u[4]&&Math.abs(u[1]-8.545)<.02&&u[5]<0)
await page.evaluate(()=>{p.position.set(83,0,39.56);onGateDeck=false})
await tick();let low=await state();log('underpass',low);assert(low[1]<.1&&low[3]===0&&low[7])
assert.deepEqual(errors,[]);assert(!await page.evaluate(()=>r.getContext().isContextLost()))
log('PASS map, bridge entry, cancel, E, 1F, touch return, lower lane')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
