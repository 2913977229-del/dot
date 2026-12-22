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
let checks=`
const check=(label,arr)=>{
 let last,issues=[]
 for(let [x,z] of arr){
   let h=floorAt(x,z)+stepHeight(x,z)
   if(hit(x,z)||last!==undefined&&Math.abs(h-last)>.75)issues.push([x,z,h,(grid.get(cell(x,z))||[]).filter(([i,j,w,d,top])=>Math.abs(i-x)<w&&Math.abs(j-z)<d&&(top===undefined||h<top))])
   if(gateGrade(x,z)>.56)onGateDeck=true
   else if(gateDeck(x,z)<.56)onGateDeck=false
   last=h
 }
 console.log(label, arr.length,issues.length,JSON.stringify(issues.slice(0,2)),last);assert.equal(issues.length,0)
 onGateDeck=false
}
function seq(x,z,u,v){let n=Math.ceil(Math.hypot(x-u,z-v)/.1);return Array.from({length:n+1},(_,i)=>[x+(u-x)*i/n,z+(v-z)*i/n])}
for(let z of [27.12,52.32]){
 let path=seq(108,z,91,z).concat(seq(91,z,91,42))
 check('gate stairs '+z,path.concat(path.slice().reverse()))
}
for(let z of [26,27.12,52.32,50.08])check('stair edge '+z,seq(108,z,91,z))
for(let center of [27.12,52.32]){
 let blockedCount=0
 for(let j=-28;j<=28;j++){
  onGateDeck=false
  let z=center+j/10,last=0
  for(let [x,v] of seq(108,z,91,z)){
   let h=floorAt(x,v)
   if(hit(x,v)||Math.abs(h-last)>.75)blockedCount++
   if(gateGrade(x,v)>.56)onGateDeck=true
   last=h
  }
 }
 console.log('57 stair lines at 10cm spacing',center,blockedCount)
 assert.equal(blockedCount,0)
}
onGateDeck=false
check('gate ground',seq(128,42,82,42))
for(let t of [25.4,30.6])check('entry '+t,seq(...polar(t,-7,sweep),...polar(t,1,sweep)))
check('court',seq(-148.5,170,-148.5,150))
check('bridge',walk.slice(1).flatMap(({x,z},i)=>seq(walk[i].x,walk[i].z,x,z)))
console.log('arrival',points.map(([n,x,z])=>[n,x,z,hit(x,z),floorAt(x,z)]))
console.log('meshes',s.children.length)
for(let [,x,z] of points)assert(!hit(x,z))
console.log('Movement via frame(), dt=.04, mocked WebGL in this geometric test only')
clock.getDelta=()=>.04
function route(name,way){
 clearGameInput();onGateDeck=false
 p.position.set(way[0][0],0,way[0][1]);let min=Infinity,max=-Infinity
 let keysHeld=0
 for(let [tx,tz] of way.slice(1)){
  let failed=false
  for(let i=0;i<350;i++){
   let x=tx-p.position.x,z=tz-p.position.z,d=Math.hypot(x,z)
   if(d<.13)break
   let before=p.position.clone();yaw=Math.atan2(x,-z)
   keys.KeyW=1;frame();keysHeld++
   min=Math.min(min,p.position.y);max=Math.max(max,p.position.y)
   if(Math.hypot(p.position.x-before.x,p.position.z-before.z)<.003||i===349){
    console.log('blocked',name,[p.position.x,p.position.y,p.position.z],[tx,tz]);failed=true;break
   }
  }
  if(failed){console.log('FAIL',name);return false}
 }
 console.log('finished',name,keysHeld,min.toFixed(2),max.toFixed(2));return true
}
let complete=[]
for(const z of [27.12,52.32]){
 complete.push(route('gate up and down '+z,[[128,42],[108,42],[108,z],[91,z],[91,42],[91,z],[108,z],[108,42],[128,42]]))
}
complete.push(route('gate at z26',[[108,26],[91,26],[108,26]]))
complete.push(route('gate at z50.08',[[108,50.08],[91,50.08],[108,50.08]]))
complete.push(route('gate underpass',[[128,42],[82,42],[128,42]]))
for(const t of [25.4,30.6])complete.push(route('library '+t,[polar(t,-6,sweep),polar(t,.75,sweep),polar(t,-6,sweep)]))
const footRoute=[[-115,158],[-141.9,162.65],[-145,162.65],[-145,170],[-148.5,170],[-148.5,149.98],[-153,149.98],[-153,168],[-175,168],[-175,173],[-175,168],[-194,168],[-216,168],[-216,163.25]]
const diningRoute=[[-49,112],[-53,119],[-63,120],[-70,128],[-80,130],[-110,135],[-135,139],[-141,141],[-150,142],[-159,142],[-162,142],[-162,168],[-175,168],[-175,173],[-175,168],[-195,168],[-216,168],[-216,163.25]]

for(const [name,w] of [['court stairs Q3 Q2',footRoute],['dining to Q3 Q2',diningRoute]]){
 complete.push(route(name,w.concat(w.slice().reverse())))
}
assert(hit(-150.5,162)&&hit(-146.5,158)&&hit(-225,176.2)&&hit(-223,183))
assert(hit(-115+16.72*Math.sin(.17),158+16.72*Math.cos(.17)))
for(let x=-212;x<=-152;x+=.2)assert(Math.abs(floorAt(x,168)-2.4)<.001)
for(const z of [142,140,144]){
 let last=0
 for(let i=0;i<=320;i++){
  let x=-140-i*.1,h=floorAt(x,z);assert(h>=last-.0001&&h-last<.03)
  if(x<=-158)assert.equal(h,2.4)
  last=h
 }
}
for(const [a,b,y] of stairRuns)assert.equal(floorAt(stairX,(a+b)/2),y)
console.log('PASS monotone ramp, upper level, stair heights, fence, retaining walls and recycling shelter')
const road=roads[1][0]
for(let offset of [-2.9,0,2.9]){
 let way=[]
 for(let i=0;i<road.length;i+=2)if(road[i]>=-146&&road[i]<=-78)way.push([road[i],road[i+1]+offset])
 check('court lane '+offset,way)
 complete.push(route('Q1 lane '+offset,way.concat(way.slice().reverse())))
}
const bend=[]
for(let i=0;i<roads[0][0].length;i+=2){
 const x=roads[0][0][i],z=roads[0][0][i+1]
 if(z>175&&z<210&&x< -110){
  bend.push([x,z])
  assert.equal(dormY(x,z),0)
 }
}
complete.push(route('south bend clear',bend.concat(bend.slice().reverse())))
let via=walk.filter((q,i)=>!(i%3)||i>=walk.length-5).map(q=>[q.x,q.z])
complete.push(route('bridge two ways',via.concat(via.slice().reverse())))
const arc=Array.from({length:46},(_,i)=>{
 let a=.5+i*2.75/45;return [75.84+3.82*Math.cos(a),41.28-3.82*Math.sin(a)]
})
const fromGate=[[128,42],[108,42],[108,27.12],[91,27.12],[91,39.56],[83,39.56],[79.48,39.56],...arc,[71.37,40.84],[69.3,40.52]]
const ringPath=fromGate.concat(fromGate.slice().reverse())
complete.push(route('gate via 1F and ring stair to upper bridge then return',ringPath))
complete.push(route('ground below lift platform',[[128,42],[82,42],[82,39.56],[91,39.56],[91,42],[128,42]]))
// Scans only the broad central approaches; compare against baseline, not a guessed width.
go(3)
assert.equal(p.position.x,128)
assert.equal(p.position.z,42)
assert.equal(floorAt(128,42),0)
assert.equal(hit(128,42),false)
assert.equal(onGateDeck,false)
const frontWide={ground:[],apron:[],stairCross:[]}
function gateSample(a,b){
 return seq(...a,...b).flatMap(([x,z])=>{
  const h=floorAt(x,z)+stepHeight(x,z)
  return hit(x,z)||Math.abs(h)>.001?[[+x.toFixed(3),+z.toFixed(3),h,hit(x,z)]]:[];
 })
}
for(let i=0;i<=20;i++){
 const z=39.5+.25*i
 frontWide.ground.push([z,gateSample([128,z],[82,z])])
}
for(let i=0;i<=28;i++){
 const z=38.5+.25*i
 frontWide.apron.push([z,gateSample([132,z],[108,z])])
}
for(let i=0;i<=10;i++){
 const x=107.1+.25*i
 frontWide.stairCross.push([x,gateSample([x,27.12],[x,52.32])])
}
for(let i=0;i<=50;i++)for(let j=0;j<=38;j++){
 const x=101+i*.1,z=32.26+j*.1
 assert(!hit(x,z)&&floorAt(x,z)===0,'apron '+x+' '+z)
}
console.log('PASS clear ground 1989 samples')
complete.push(route('straight through cleared pavement',[[108,34.16],[105.06,34.16],[101.55,34.16],[100.5,34.16],[108,34.16]]))
assert(frontWide.ground.every(([,v])=>!v.length)&&frontWide.apron.every(([,v])=>!v.length))
const approach=[[108,34.16],[106.7,34.16],[106.7,36.46],[103.2,36.46],[103.2,34.16],[102.35,34.16]]
complete.push(route('previous path and back',approach.concat(approach.slice().reverse())))
console.log('GATE6211GRID '+JSON.stringify(frontWide))
console.log('ring counts',qyRing.length,qySides.map(a=>a.length))
function orient(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
for(let i=0;i<qyRing.length;i++)for(let j=0;j<i-1;j++){
 let a=qyRing[i],b=qyRing[(i+1)%qyRing.length],c=qyRing[j],d=qyRing[j+1]
 assert(!(orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0),'crossing '+i+' '+j)
}
let misses=0,n=0
for(let i=1;i<walk.length;i++){
 let a=walk[i-1],b=walk[i],t=b.clone().sub(a).normalize()
 for(let [x,z] of seq(a.x,a.z,b.x,b.z))for(let u of [-1.2,-.45,0,.45,1.2]){
  const xP=x+t.z*u,zP=z-t.x*u
  // Terminal cap boundaries belong to the adjoining floor, not the open bridge polygon.
  // Verify the immediately adjacent interior point for width; the route test crosses both caps.
  const cap=i===1&&Math.hypot(x-a.x,z-a.z)<1e-8?1:i===walk.length-1&&Math.hypot(x-b.x,z-b.z)<1e-8?-1:0
  n++;if(!onWalk(xP+cap*.2*t.x,zP+cap*.2*t.z)){if(misses<6)console.log('lateral',i,x,z,u);misses++}
 }
}
console.log('lateral samples',n,'outside',misses)
console.log('branch',qySpur.map(([x,z])=>[x,z,onWalk(x,z)]))
assert(complete.every(Boolean))
assert.equal(misses,0)
console.log('PASS simulation')
`
vm.runInNewContext(js+'\n'+checks+'\n'+fs.readFileSync(path.join(__dirname,'terrain_append.js'),'utf8'),sandbox,{filename:'scene.js'})
