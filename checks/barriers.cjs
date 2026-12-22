// Geometry-only isolated probe. Uses Three math and geometry, no WebGL or pixel claims.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const path=require('node:path')
const candidate=path.resolve(process.argv[2]||path.join(__dirname,'../scene.js'))
const T=require(path.join(path.dirname(candidate),'three.min.js'))
const noop=()=>{}, box=new Proxy(function(){return box},{get:(f,k)=>k==='length'?0:k==='open'?false:k==='style'?{}:k==='dataset'?{}:k==='appendChild'?noop:k==='width'?256:k==='height'?180:k==='querySelectorAll'?()=>[]:box,set:()=>true,construct:()=>box})
const sandbox={THREE:{...T,WebGLRenderer:box},document:box,console,location:{search:''},assert,innerWidth:960,innerHeight:540,devicePixelRatio:1,URLSearchParams,requestAnimationFrame:noop}
for(const name of ['map','window','pad','knob','count','loc','Image','navigator','performance','screen','footer'])sandbox[name]=box
sandbox.performance={now:()=>0}
let js=fs.readFileSync(candidate,'utf8')
vm.runInNewContext(js+`
clock.getDelta=()=>.07
function push(x,z,yaw0,tx,tz,allowed){
 clearGameInput();sprint=true;onGateDeck=false;p.position.set(x,floorAt(x,z),z);yaw=yaw0;keys.KeyW=1
 for(let n=0;n<12;n++)frame()
 const a=p.position
 console.log('sprint',x,z,'to',a.x,a.z)
 assert(Math.hypot(a.x-x,a.z-z)>.3)
 assert(allowed(a))
}
push(-148.5,161,-Math.PI/2,0,0,a=>a.x>-150.5)
push(-153,162,Math.PI/2,0,0,a=>a.x<-150.5)
push(-148.5,161,Math.PI/2,0,0,a=>a.x<-146.5)
push(-115,145,0,0,0,a=>a.z>141)
push(-225,169,Math.PI,0,0,a=>a.z<174.5)
push(-220,173,Math.PI,0,0,a=>a.z<174.91)
push(-235,175,Math.PI,0,0,a=>a.z<179)
const risePath=roads[1][0],samples=[]
for(let i=0;i<risePath.length;i+=2){
 const x=risePath[i],z=risePath[i+1]
 if(x<-138&&x>-176){
  const h=floorAt(x,z)
  if(samples.length)assert(h>=samples.at(-1)[2]&&h-samples.at(-1)[2]<.25)
  samples.push([x,z,h])
 }
}
assert(samples[0][2]===0&&samples.at(-1)[2]===2.4)
console.log('PASS running wall, fence, shed, bank and road center',samples.length)
`,sandbox,{filename:'scene.js'})
