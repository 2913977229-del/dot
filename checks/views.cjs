const {chromium}=require('playwright'), fs=require('fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../Qiuzhen_v6_2_11.html'))).digest('hex')
const views=[
 ['StairsUp6211',[-148.5,1.73,173.1,-148.5,2.31,155,57]],
 ['StairsTop6211',[-148.65,4.24,147.7,-153.7,9,175,74]],
 ['Recycle6211',[-219,5.6,165.4,-226,4.2,176.2,52]],
 ['Overview6211',[-128,146,215,-135,1,142,54]],
 ['Slope6211',[-136,1.73,139.7,-165,3,142.1,58]],
 ['RecycleFront6211',[-225,4.1,167,-225,3.98,176,46]],
 ['RecycleSide6211',[-236,6.9,165,-223,4.08,176,54]],
 ['Landing6211',[-149,5,149,-148.45,1.4,165,63]]
]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-gpu-watchdog']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:450,height:300},deviceScaleFactor:.5})
 p.setDefaultTimeout(480000)
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('error:',e.message)});p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 console.log('exact SHA',sha)
 await p.goto(pathToFileURL(path.resolve(__dirname,'../Qiuzhen_v6_2_11.html')).href+'?capture=1',{waitUntil:'domcontentloaded',timeout:480000})
 const g=await p.evaluate(()=>({triangles:r.info.render.triangles,lost:r.getContext().isContextLost(),title:document.title}))
 console.log('loaded',g);assert(g.triangles>0&&!g.lost)

 for(const [name,cam] of views){
   await p.evaluate(n=>campusCapture.setNight(n),name==="StairsTop6211")
   const result=await p.evaluate(cam=>({b64:campusCapture.shoot(cam,1280,800),n:r.info.render.triangles,lost:r.getContext().isContextLost()}),cam)
   assert(result.n>10000&&!result.lost)
   const data=Buffer.from(result.b64,'base64');assert(data.length>10000);fs.writeFileSync(path.join(__dirname,name+'.jpg'),data);console.log(name,data.length,result.n)
 }
 assert.deepEqual(errors,[]);console.log('PASS exact offline dorm renders')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
