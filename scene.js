
const T=THREE,s=new T.Scene,c=new T.PerspectiveCamera(61,1,.32,1600),r=new T.WebGLRenderer({antialias:true}),V=T.Vector3;
// Keep full lighting for normal GPUs and the supplied camera export.
const gpu=r.getContext(),gpuInfo=gpu.getExtension('WEBGL_debug_renderer_info')
const driverName=gpuInfo&&gpu.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL)
const launch=new URLSearchParams(location.search)
const softwareGL=typeof driverName==='string'&&/swiftshader|llvmpipe|software rasterizer/i.test(driverName)
const economy=softwareGL&&!launch.has('capture')&&!launch.has('full')
document.body.append(r.domElement);onresize=()=>{c.aspect=innerWidth/innerHeight;c.fov=c.aspect<.8?78:61;c.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,economy?.75:1.6));r.setSize(innerWidth,innerHeight)};onresize()
r.shadowMap.type=economy?T.PCFShadowMap:T.PCFSoftShadowMap;s.background=new T.Color(0x9dd8fa);s.fog=new T.FogExp2(0xcde8ef,.004)
s.add(new T.HemisphereLight(0xf1f7ff,0xe5dac7,1.25));let sun=new T.DirectionalLight(0xffead2,2.54);sun.position.set(-35,85,-89);s.add(sun);sun.castShadow=true;r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;Object.assign(sun.shadow.camera,{left:-246,right:246,top:290,bottom:-290,far:850,near:-480});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(economy?768:2048);sun.shadow.normalBias=.08
let cube=new T.BoxGeometry,ball=new T.IcosahedronGeometry(1,1),batch={},walls=[],D=new T.Object3D,seed=59,R=()=> (seed=seed*16807%2147483647)/2147483647
function B(x,y,z,w,h,d,col,a=0,g=cube){D.position.set(x,y+baseY,z);D.rotation.y=a;D.scale.set(w,h,d);D.updateMatrix();(batch[col+g.uuid]??={col,g,m:[]}).m.push(D.matrix.clone())}
function sign(t,x,y,z,w,h,col='#fff',bg='#164451',a=0){let l=document.createElement('canvas');l.width=1024;l.height=1024*h/w;let k=l.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,1024,l.height);k.fillStyle=col;k.textAlign='center';k.textBaseline='middle';k.font='bold '+l.height*.76+'px sans-serif';k.fillText(t,512,l.height/2,980);let m=new T.CanvasTexture(l);m.anisotropy=4;m.colorSpace=T.SRGBColorSpace;let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,alphaTest:.32}));o.position.set(x,y+baseY,z);o.rotation.y=a;s.add(o)}
// 游戏导览标签，位置取自模型外墙，并非实地铭牌记录。
const campusNumbers=[]
function campusNumber(name,x,z,a){
 const tex=document.createElement('canvas')
 tex.width=512;tex.height=176
 const g=tex.getContext('2d')
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.font='900 132px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
 g.strokeStyle='#fff9e8';g.lineWidth=11
 g.fillStyle='#ad2025'
 Array.from(name).forEach((t,i)=>{
  const u=100+156*i
  g.strokeText(t,u,91);g.fillText(t,u,91)
 })
 const map=new T.CanvasTexture(tex)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,alphaTest:.38,toneMapped:false})
 const geo=new T.PlaneGeometry(4.55,1.56)
 const faces=[]
 campusNumbers.push({name,x,z,faces})
 return (px,y,pz,angle=a)=>{
  const face=new T.Mesh(geo,mat)
  face.name='campusNumber/'+name
  face.position.set(px,baseY+y,pz);face.rotation.y=angle
  faces.push(face);s.add(face)
 }
}
const gateFrontLamps=[],gateSpill=[]
let white='#f1eee5',glass='#365871',metal='#9db2bd'

const clamp01=v=>Math.max(0,Math.min(1,v))
const soft01=v=>{let u=clamp01(v);return u*u*(3-2*u)}
// Keep both original grade datums. Only extend the descent on the west road,
// before the dining hall. Other roads, the east slope and the gate keep their old grade.
function groundY(x,z){
 const span=18+15*soft01((-48-x)/11)
 return 8.5*Math.min(clamp01(1-(z-29)/span),clamp01((42-x)/12))
}
const terrainDZ=980/326
function renderGrade(x,z){
 const ax=(x+515)/3,az=(z+430)/terrainDZ,i=Math.floor(ax),j=Math.floor(az)
 const fx=ax-i,fz=az-j,X=i*3-515,Z=j*terrainDZ-430
 const nw=groundY(X,Z),ne=groundY(X+3,Z),sw=groundY(X,Z+terrainDZ),se=groundY(X+3,Z+terrainDZ)
 return fx+fz<=1?nw+fx*(ne-nw)+fz*(sw-nw):se+(1-fx)*(sw-se)+(1-fz)*(ne-se)
}
// This sampler follows the actual indexed turf triangles. It is used only
// by local render overlays, not by navigation or the game height API.
function localTurf(x,z){
 const ax=(x+515)/3,az=(z+430)/terrainDZ,i=Math.floor(ax),j=Math.floor(az)
 const u=ax-i,v=az-j
 const p=turfTiles[0].getAttribute('position'),k=j*311+i
 const a=p.getY(k),b=p.getY(k+1),c=p.getY(k+311),d=p.getY(k+312)
 return u+v<=1?a+u*(b-a)+v*(c-a):d+(1-u)*(c-d)+(1-v)*(b-d)
}
const turfTiles=[]
function hillRise(x,z){
 const top=Math.max(0,Math.min((-x-60)/110,(z-1)/60,(89-z)/36),(-x-275)/46,(-z-162)/60)
 return Math.min(1,top)*(54+9*Math.cos(z/18)+6*Math.sin(x/21))
}
// Schematic local court-bank levels, not surveyed. Absolute game-world heights.
// Keep both dorms at the existing stair head datum. The court stays below.
// Photo-derived orientation. Increasing z heads down toward the low court gate.
const bankTop=2.4, stairX=-148.5, stairTop=151, stairFoot=168
const stairRuns=[]
for(let i=0;i<8;i++)stairRuns.push([164+(7-i)*.5,164+(8-i)*.5,(i+1)*bankTop/16])
stairRuns.push([155,164,bankTop/2])
for(let i=0;i<8;i++)stairRuns.push([151+(7-i)*.5,151+(8-i)*.5,(i+9)*bankTop/16])
function dormY(x,z,head=z<=stairTop){
 if(x< -270||x> -140||z<119||z>204)return 0
 const end=189+11*clamp01((-x-155)/21)
 const apron=soft01((z-146)/4)
 if(!head&&x> -150.5)return 0
 // The approach rises for 18 horizontal units and eases onto a common plateau.
 const u=clamp01((-140-x)/18),ramp=u<.66666667?1.2*u:1-1.8*(1-u)**2
 const lip=clamp01((-144.5-x)/2)
 const rise=head?ramp*(1-apron)+lip*apron:1
 return bankTop*Math.min(clamp01((x+270)/12),clamp01((z-119)/15),clamp01((end+3-z)/3),rise)
}
function courtBankY(x,z){
 if(Math.abs(x-stairX)>2||z<stairTop||z>=stairFoot)return 0
 for(const [a,b,y] of stairRuns)if(z>=a&&z<b)return y
 return 0
}
let gateProfile=[]
// Photographic fit only. The street-side flights end outside the curved deck;
// share their exact limits between geometry, guard rails and walk solver.
const gateFoot=107.04,gateHead=z=>z<42?99.84:97.80
const gatePitch=z=>(gateFoot-gateHead(z))/20
function gateDeck(x,z){
 if(x>79.44&&x<=86.84&&Math.abs(z-39.56)<1.32)return 5.45
 if(z<17.76||z>66.24)return 0
 for(const center of [27.12,52.32]){
  if(Math.abs(z-center)<3.1&&x>=gateHead(center)&&x<=gateFoot)
    return Math.min(5.45,Math.max(1,Math.ceil((gateFoot-x)/gatePitch(center)))*5.45/20)
 }
 if(!gateProfile.length)return 0
 function edge(arr){
  let f=Math.max(0,Math.min(24,(z-arr[0][1])/(arr[24][1]-arr[0][1])*24)),j=Math.min(23,Math.floor(f))
  return arr[j][0]+(arr[j+1][0]-arr[j][0])*(f-j)
 }
 if([27.12,52.32].some(k=>Math.abs(z-k)<3.1)&&x>=93.65&&x<gateHead(z))return 5.45
 if(x>=edge(gateProfile[1])&&x<=edge(gateProfile[0]))return 5.45
 return 0
}
// Keep the through lane underneath independent of stair access.
let onGateDeck=false
function gateGrade(x,z){
 const d=gateDeck(x,z)
 return onGateDeck||d<=.56||d<5.45&&x>=gateHead(z)?d:0
}
function qyStair(x,z){
 const dx=x-75.84,dz=z-41.28,r=Math.hypot(dx,dz)
 if(r<2.74||r>5.63)return 0
 let a=Math.atan2(-dz,dx);if(a<0)a+=2*Math.PI
 if(x>=70.43&&x<73.2&&Math.abs(z-40.84)<1.435)return 8.51
 if(x>=78.51&&x<81.26&&Math.abs(z-39.56)<1.31)return 5.45
 if(r>4.74||a<.08||a>3.51)return 0
 if(a<.85)return 5.45
 return 5.45+.17*Math.min(18,1+Math.floor((a-.85)*10+1e-7))
}
function floorAt(x,z){return Math.max((!qyBelow||onGateDeck)?qyStair(x,z):0,gateGrade(x,z),groundY(x,z),dormY(x,z),!qyBelow&&onWalk(x,z)?8.51:0,courtBankY(x,z))}
let qyRing=[],qyBelow=false
function qyInside(x,z,margin=0){
 if(x< -60||x>71||z<12||z>68)return false
 let inside=false
 for(let i=0,j=qyRing.length-1;i<qyRing.length;j=i++){
  const a=qyRing[j],b=qyRing[i],u=b[0]-a[0],v=b[1]-a[1]
  if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*u/v)inside=!inside
  if(margin>0&&i!==0&&Math.abs(z-a[1])<Math.abs(v)+margin&&Math.abs(x-a[0])<Math.abs(u)+margin){
   const dx=x-a[0],dz=z-a[1],t=clamp01((dx*u+dz*v)/(u*u+v*v||1))
   if((dx-t*u)**2+(dz-t*v)**2<margin*margin)return false
  }
 }
 return inside
}
let walk=[]
function onWalk(x,z){return qyInside(x,z,.205)}
let baseY=0
{
let geo=new T.PlaneGeometry(930,980,310,326);geo.rotateX(-Math.PI/2)
let vs=geo.attributes.position,cs=[]
for(let i=0;i<vs.count;i++){
let x=vs.getX(i)-50,z=vs.getZ(i)+60
let top=Math.max(0,Math.min((-x-60)/110,(z-1)/60,(89-z)/36),(-x-275)/46,(-z-162)/60)
let y=groundY(x,z)-.105+Math.min(1,top)* (54+9*Math.cos(z/18)+6*Math.sin(x/21))
vs.setXYZ(i,x,y,z)
let col=new T.Color('#799450').lerp(new T.Color('#355c3c'),Math.min(1,top*5)).multiplyScalar(.873+R()*.23+.049*Math.sin(x*.34+z*.21));cs.push(col.r,col.g,col.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals()
const turfMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,envMapIntensity:.09})
turfMaterial.onBeforeCompile=o=>{
 o.vertexShader='varying vec3 turfP;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nturfP=position;')
 o.fragmentShader='varying vec3 turfP; float turfN(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+31.32);return fract((v.x+v.y)*v.z);}\n'+o.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 turfUV=turfP.xz;float res=length(fwidth(turfUV));float tone=1.+.29*(turfN(floor(turfUV*17.))-.5)*exp(-res*9.)+.129*(turfN(floor(turfUV*2.9))-.5)*exp(-res*2.);diffuseColor.rgb*=tone;')
}
for(let i=0;i<310;i+=50)for(let j=0;j<326;j+=50){
 let bounds=new T.Box3(),patch=new T.BufferGeometry(),idx=[]
 for(let k of ['position','normal','color'])patch.setAttribute(k,geo.getAttribute(k))
 for(let v=j;v<Math.min(j+50,326);v++)for(let u=i;u<Math.min(i+50,310);u++){
  let t=(v*310+u)*6
  for(let l=0;l<6;l++)idx.push(geo.index.array[t+l])
 }
 let vec=new V()
 for(let a of idx)bounds.expandByPoint(vec.fromBufferAttribute(vs,a))
 patch.setIndex(idx);patch.boundingBox=bounds;patch.boundingSphere=bounds.getBoundingSphere(new T.Sphere());turfTiles.push(patch)
 let lawn=new T.Mesh(patch,turfMaterial);lawn.receiveShadow=true;s.add(lawn)
}
}

const slate='#465565',roof='#7996b1',stone='#cec7bb',dark='#293949',pine='#225648',warm='#ffe4a1',steel='#8596a3',light='#f9f6ec',oak='#a76a43'
const pane=['#43627e','#344b60','#7396ae','#6084a3','#496582']
const baochenStill=['#405761','#687d82','#51666f'],baochenLive=['#415862','#697e83','#526770']
const baochenRib='#d8d9d3',baochenRibEdge='#e4e4df',baochenLouverBody='#2f3a3e',baochenLouver='#454642',baochenLouverEdge='#96958a',baochenAmber='#d9ae73'
const baochenLeaves=['#607c42','#7f9252','#95a362','#4d6740']
const baochenWindows=[...baochenStill,...baochenLive]
const plan={buildings:[],courts:[],gateLane:null,links:[],labels:[]}
const planRect=(x,z,w,d,a=0)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)])
function block(x,z,w,d,h,col){walls.push([x,z,w/2+.38,d/2+.38]);B(x,h/2,z,w,h,d,col);B(x,h,z,w+.45,.3,d+.45,roof)
for(let a of [-1,1]){B(x+a*w/2,h+.26,z,.22,.63,d,white);B(x,h+.26,z+a*d/2,w,.63,.22,white)}
for(let j=-w/2+1;j<w/2;j+=2)B(x+j,h+.18,z,.04,.07,d,steel)}
function gallery(x,z,w,d,n,dorm=false){
let h=n*3.35;block(x,z,w,d,h,dorm?'#b5bbbd':white)
for(let j=0;j<n;j++){
let y=j*3.35+1.68
for(let a=0;a<4;a++){
let ang=a*Math.PI/2,l=a%2?d:w,f=(a%2?w:d)/2
function unit(t,r,Y,W,H,D,C){B(x+t*Math.cos(ang)+r*Math.sin(ang),Y,z+r*Math.cos(ang)-t*Math.sin(ang),W,H,D,C,ang)}
unit(0,f,y+1.46,l+.5,.34,.52,white)
let N=Math.floor(l/3.25),b=(l-.9)/N
for(let q=0;q<N;q++){
let t=(q-(N-1)/2)*b
unit(t,f+.06,y,b-.59,2,.16,slate);unit(t,f+.16,y,b-.76,1.84,.06,pane[~~(R()*5)])
unit(t,f+.22,y+.49,b-.73,.065,.07,metal);unit(t,f+.22,y,.08,1.9,.08,metal);unit(t,f+.23,y-1,b-.44,.1,.35,stone)
if(dorm&&a%2===0){unit(t,f+.58,y-1.38,b,.2,1.32,white);unit(t,f+1.18,y-.4,b,.09,.1,slate)
for(let k=-4;k<=4;k++)unit(t+k*b/9,f+1.17,y-.86,.04,.95,.04,slate)
unit(t-b/2,f+.62,y,.19,3,1.28,white)
if(R()<.45)unit(t+.72,f+.61,y-.9,.64,.66,.57,steel)}
}}}
B(x,h+1,z,5,2,4,stone);B(x,h+2,z,5.3,.2,4.3,white)}
function entry(x,z,name,a=0){
let d=Math.cos(a)
B(x,1.65,z,6,3.3,.45,glass);B(x,3.42,z+1.3*d,8.4,.29,3.5,slate)
for(let j=-3;j<=3;j++)B(x+j,1.62,z+d*.27,.08,3.24,.1,metal)
for(let i of [-1,1]){B(x+i*3.7,1.65,z+d*2.6,.24,3.3,.24,stone);B(x+i*.14,1.27,z+d*.36,.045,.76,.08,white)}
sign(name,x,4.28,z+d*.49,7.8,1.26,'#fff',pine,a)}
let title='福建技术师范学院'
const obstacles=[];const crown=new T.IcosahedronGeometry(1,0);const cyl=new T.CylinderGeometry(1,1,1,10),leaves=new T.PlaneGeometry(1,1)
let lc=document.createElement('canvas');lc.width=lc.height=256
let brush=lc.getContext('2d')
for(let i=0;i<1350;i++){
let t=R()*6.28,d=108*Math.sqrt(R()),x=128+Math.cos(t)*d,y=128+Math.sin(t)*d
let tone=Math.round(136+R()*72+(128-y)*.35)
brush.fillStyle='rgb('+tone+','+tone+','+tone+')'
brush.beginPath();brush.ellipse(x,y,4+R()*8,2+R()*3,t+R(),0,Math.PI*2);brush.fill()}
let leaftex=new T.CanvasTexture(lc)
function tree(x,z){
 // Two procedural roadside trees stood inside the canopy deck in the first review.
 if(x>81&&x<110&&z>16&&z<67){
  // Keep the full deck and both approaches clear even when a moved support
  // changes procedural placement. Do not discard random draws for later trees.
  x=114.25+(z%3)*.68
  z=z>41?66+(z-41)*1.7:18-(41-z)*1.36
 }
 obstacles.push([x,z,.42,.42]);
let h=4.4+R()*2
B(x,h/2,z,.16,h,.16,'#65503e',0,cyl)
for(let j=0;j<6;j++){
let a=j*2.4,r=j===0?0:1.5,Y=h+(j===0?1.8:R()-.35),X=x+r*Math.cos(a),Z=z+r*Math.sin(a)
let q=new V(X-x,Y-h*.54,Z-z);D.position.set((x+X)/2,baseY+(Y+h*.54)/2,(z+Z)/2);D.scale.set(.084,q.length(),.084);D.quaternion.setFromUnitVectors(new V(0,1,0),q.normalize());D.updateMatrix()
batch['#65503e'+cyl.uuid].m.push(D.matrix.clone())
D.rotation.set(0,0,0)
let col=['#61803d','#4b7039','#4b7339','#325c39','#80984a','#58863e'][j]
B(X,Y,Z,.77,.65,.78,col,a,crown)
for(let k=0;k<6;k++){let b=a+k*1.047;B(X+.72*Math.sin(b),Y+.24*Math.sin(j+k*2.4),Z+.72*Math.cos(b),3.14+R()*.9,3.05+R()*.74,1,col,b,leaves)}}
}
function bench(x,z){obstacles.push([x,z,1.54,.59]);
for(let a of [-1,1])B(x+a, .24,z,.18,.48,.62,slate)
for(let j=0;j<5;j++)B(x,.49,z-.28+j*.144,2.72,.09,.125,oak)
for(let j=0;j<3;j++)B(x,.71+j*.15,z-.3,2.72,.12,.08,oak)
for(let a of [-1,1])B(x+a,.73,z-.33,.07,.6,.1,slate)}
// Procedural world-space surface detail
function grain(col){
let mat=new T.MeshStandardMaterial({color:col,roughness:pane.includes(col)||col===glass?.31:.84})
let style=['#959691','#93948f','#979895'].includes(col)?5:['#c4c2b7','#c2c1b8'].includes(col)?6:baochenWindows.includes(col)?7:['#d5c6ab','#c6c3b7','#cec7bb','#c4c2b7','#c2c1b8',baochenRib,baochenRibEdge].includes(col)?5:col==='#82af58'?1:['#d2cfc4','#d5cfc2','#c8c3b6','#d4d2ca','#d5d2c7'].includes(col)?2:col==='#56606a'?3:pane.includes(col)||col===glass?4:0
mat.customProgramCacheKey=()=>''+style
mat.onBeforeCompile=o=>{
o.vertexShader='varying vec3 wp;\n'+o.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
o.fragmentShader='varying vec3 wp;float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);} \n'+o.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+[
'diffuseColor.rgb*=.97+.055*hash(floor((wp.xz+wp.y*1.34)*29.));',
'diffuseColor.rgb*=.64+.37*hash(floor(wp.xz*25.))+.14*sin(wp.x*.5+cos(wp.z*.25));',
'vec2 uvv=wp.xz*vec2(.94,1.8);uvv.x+=.5*mod(floor(uvv.y),2.);vec2 l=abs(fract(uvv)-.5);vec2 fw=max(vec2(.0001),fwidth(wp.xz)*vec2(.94,1.8)*1.65);vec2 ed=smoothstep(.49-fw,.49+fw,l);diffuseColor.rgb*=(.92+.09*hash(floor(uvv)))*(1.-.42*max(ed.x,ed.y)*exp(-length(fw)*4.));',
'diffuseColor.rgb*=.73+.45*hash(floor(wp.xz*34.));',
'diffuseColor.rgb*=.76+.7*smoothstep(0.,18.,wp.y)+.13*sin(wp.x*.66+wp.z*.3);',
'vec2 face=vec2(wp.x*.84+wp.z*.6,wp.y-8.5);float grad=max(.001,length(fwidth(face)));float detail=1.-smoothstep(.02,.13,grad);float grit=hash(floor(face*36.));float vein=sin(face.x*3.+sin(face.y*7.))*sin(face.y*11.+face.x);diffuseColor.rgb*=.98+detail*(.085*(grit-.5)+.023*vein)+.032*hash(floor(face*vec2(.8,.66)));',
'vec2 uv=vec2((wp.x*.84+wp.z*.57)*.78,(wp.y-8.5)*.66);vec2 pix=max(fwidth(uv),vec2(.0001));vec2 dist=abs(fract(uv+.5)-.5);vec2 joint=(1.-smoothstep(vec2(.0012),.003+pix,dist))*min(vec2(1.),.008/pix);float grit=hash(floor(uv*93.))-.5;diffuseColor.rgb*=(.957+.081*hash(floor(uv))+.08*grit*exp(-length(pix)*65.))*(1.-.21*max(joint.x,joint.y));',
'float bay=floor((wp.x*.52+wp.z*.62)*.77);float variation=hash(vec2(bay,floor(wp.y/4.8)));float fres=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));float sky=smoothstep(9.,31.,wp.y);diffuseColor.rgb*=.69+.24*variation+.29*sky+.19*fres;'

][style])}
return mat}
let dome=new T.Mesh(new T.SphereGeometry(1200,48,24),new T.ShaderMaterial({uniforms:{tint:{value:new V(1,1,1)}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;varying vec3 dir;float rn(vec2 q){vec3 p=fract(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float cloud(vec2 q){vec2 f=fract(q),b=floor(q);f=f*f*(3.-2.*f);return mix(mix(rn(b),rn(b+vec2(1.,0.)),f.x),mix(rn(b+vec2(0.,1.)),rn(b+vec2(1.)),f.x),f.y);}void main(){vec3 n=normalize(dir);float t=pow(max(n.y,0.),.62);vec3 sky=mix(vec3(.88,.95,1.),vec3(.14,.55,.94),min(1.,t*1.32));vec2 q=3.*n.xz/max(.04,n.y);float h=.57*cloud(q)+.26*cloud(q*2.6)+.12*cloud(q*6.)+.05*cloud(q*15.);sky=mix(sky,vec3(1.),smoothstep(.53,.8,h)*smoothstep(.04,.24,n.y)*.82);gl_FragColor=vec4(tint*sky+pow(max(0.,dot(n,normalize(vec3(-.7,.48,-.6)))),12.)*.29,1.);}' }));s.add(dome)
function surface(x,z,w,d,draw){
let cv=document.createElement('canvas');cv.width=1024;cv.height=2048;let b=cv.getContext('2d');draw(b)
let mt=new T.CanvasTexture(cv);mt.colorSpace=T.SRGBColorSpace;mt.anisotropy=4
let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:mt,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3}));o.rotation.x=-Math.PI/2;o.position.set(x,.085,z);o.receiveShadow=true;s.add(o)}
function strip(x,z,X,Z,w,y,h,color){
B((x+X)/2,y,(z+Z)/2,w,h,Math.hypot(X-x,Z-z)+.18,color,Math.atan2(X-x,Z-z))}

const scale=.24*1770/1140,pt=(u,v)=>[(u-721.35593)*scale,(v-360.678)*scale]
let roads=[],localRoadMeshes=[]
function path(co,w=7.4,foot=false){
let curve=new T.CatmullRomCurve3(co.map(([u,v])=>{let [x,z]=pt(u,v);
if(foot&&[209,221,567,199].includes(co[0][0])){
 let weight=Math.max(0,Math.min(1,(-z-17)/28))
 x-=11.04*weight;z-=12.48*weight
}return new V(x,0,z)}))
let pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/1.15))
if(co[0][0]===23)for(const p of pts)if(p.z>180)p.z+=3.7*soft01(1-Math.abs(p.x+150)/16)
if(co[0][0]===555){
 for(const p of pts){
  const t=soft01(Math.min((p.x+165)/23,(-67-p.x)/18))
  p.z+=t*(158-(p.x+115)*Math.tan(.17)-21.95/Math.cos(.17)-p.z)
 }
}
if(co[0][0]===572){walk=pts;return}roads.push([pts.flatMap(p=>[p.x,p.z]),w,foot])
function rib(width,y,colour,offset=0){
const local=co[0][0]===23||co[0][0]===554||[555,347,538].includes(co[0][0])
let vs=[],indices=[],n=Math.ceil(width/(local?.52:1.15))
let draw=pts
if(local){
 draw=[pts[0]]
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i]
  const seam=[555,347,538].includes(co[0][0])||Math.max(a.x,b.x)>=-84&&Math.min(a.x,b.x)<=10&&Math.max(a.z,b.z)>=19&&Math.min(a.z,b.z)<=85
  const count=seam?Math.max(1,Math.ceil(b.distanceTo(a)/.34)):1
  for(let j=1;j<=count;j++)draw.push(pts[i-1].clone().lerp(pts[i],j/count))
 }
}
draw.forEach((p,i)=>{let N=draw[Math.min(i+1,draw.length-1)].clone().sub(draw[Math.max(0,i-1)]).normalize()
for(let l=0;l<=n;l++){let r=width*(l/n-.5)+offset;
if(co[0][0]===555)r*=1-.18*soft01(Math.min((p.x+165)/23,(-67-p.x)/18));{
let x=p.x+r*N.z,z=p.z-r*N.x
vs.push(x,y+Math.max(dormY(x,z),groundY(x,z),renderGrade(x,z)),z)}
}if(i)for(let l=0;l<n;l++){let j=i*(n+1)+l; indices.push(j-n-1,j,j-n,j-n,j,j+1)}})
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(indices);geo.computeVertexNormals()
let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:colour,side:T.DoubleSide,polygonOffset:y>.043,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));s.add(o);o.receiveShadow=true;if(local)localRoadMeshes.push([geo,co[0][0],y])}
rib(w+(foot?.25:2.7),foot?.012:.003,stone);rib(w,foot?.022:.028,foot?'#ada896':'#515c62')
if(!foot){rib(.1,.048,'#f3c76a');for(let u of [-1,1])rib(.09,.049,white,u*(w/2-.37))}}
path([[23,94],[109,147],[201,184],[331,201],[472,240],[552,315],[571,364],[558,560],[550,718],[536,811],[437,838],[289,906],[275,982],[369,1097],[544,1009],[694,974],[708,907],[708,701],[678,651],[676,588]])
path([[555,682],[528,708],[294,741],[174,720]])
path([[538,710],[552,661],[518,647],[274,686],[92,697]])
path([[706,682],[839,721],[1049,763],[1054,713],[992,497],[997,364]])
path([[209,7],[206,105],[196,181]],4,true)
path([[221,115],[328,105],[415,123],[501,138],[557,181],[622,230],[645,259]],4,true)
path([[567,340],[623,299],[693,246],[743,214],[712,139],[663,100]],4,true)
path([[199,155],[194,60],[324,58],[347,179]],3,true)
path([[369,1099],[520,1158],[591,1160],[700,1043],[708,937]],4,true)
path([[554,481],[636,509],[710,559]],3,true)
path([[572,404],[574,438],[587,449],[680,471],[773,450],[729,485],[741,511],[830,474]],3.3,true)
// The old ground path to the dining hall is now the guarded spur on the deck.
path([[347,848],[336,800],[341,756],[386,728],[497,718]],2.35,true)
path([[314,1052],[392,985],[508,925],[504,848]],3,true)
// Trim only the decorative hill overlay within modeled lanes. Keep a margin
// larger than the turf triangle diagonal, then feather it back into the slope.
const hillCorridor=new Map(),hillCell=8
function registerHillLane(ax,az,bx,bz,half){
 const margin=half+20,k=(i,j)=>i+4096*j,edge=[ax,az,bx,bz,half]
 for(let j=Math.floor((Math.min(az,bz)-margin)/hillCell);j<=Math.floor((Math.max(az,bz)+margin)/hillCell);j++)
 for(let i=Math.floor((Math.min(ax,bx)-margin)/hillCell);i<=Math.floor((Math.max(ax,bx)+margin)/hillCell);i++){
  const id=k(i,j);if(!hillCorridor.has(id))hillCorridor.set(id,[]);hillCorridor.get(id).push(edge)
 }
}
for(const [pts,w,foot] of roads)for(let i=2;i<pts.length;i+=2)registerHillLane(pts[i-2],pts[i-1],pts[i],pts[i+1],(w+(foot?.25:2.7))/2)
for(let i=1;i<walk.length;i++)registerHillLane(walk[i-1].x,walk[i-1].z,walk[i].x,walk[i].z,1.8)
function hillFade(x,z){
 let gap=Infinity
 const key=Math.floor(x/hillCell)+4096*Math.floor(z/hillCell)
 for(const [ax,az,bx,bz,w] of hillCorridor.get(key)||[]){
  const u=bx-ax,v=bz-az,t=clamp01(((x-ax)*u+(z-az)*v)/(u*u+v*v||1))
  gap=Math.min(gap,Math.hypot(x-ax-u*t,z-az-v*t)-w)
 }
 return soft01((gap-6)/13)
}
{
 const pos=turfTiles[0].getAttribute('position'),normal=turfTiles[0].getAttribute('normal')
 const changed=new Set()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=hillRise(x,z)
  if(h<=0)continue
  const f=hillFade(x,z);if(f===1)continue
  pos.setY(i,groundY(x,z)-.105+h*f);changed.add(i)
 }
 if(changed.size){
  // Normals are shared by all patches. Recompute once with the full grid index.
  const full=new T.PlaneGeometry(930,980,310,326)
  full.setAttribute('position',pos);full.setAttribute('normal',normal);full.computeVertexNormals()
  const probe=new V()
  for(const tile of turfTiles){
   const box=tile.boundingBox.makeEmpty()
   for(const i of tile.index.array)box.expandByPoint(probe.fromBufferAttribute(pos,i))
   tile.boundingSphere=box.getBoundingSphere(tile.boundingSphere)
  }
  pos.needsUpdate=true;normal.needsUpdate=true
 }
}
// Follow the common ground surface for all layers at the visible slope seam.
// Only raise where required for contact; navigation and centerlines stay unchanged.
for(const [geo,tag,offset] of localRoadMeshes){
 const pos=geo.getAttribute('position')
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  if(x< -79||x>5||z<24||z>80)continue
  pos.setY(i,Math.max(pos.getY(i),localTurf(x,z)+.038+offset))
 }
 pos.needsUpdate=true;geo.computeVertexNormals()
}
const westAnchorSegments=[]
// Short schematic run of the modelled west slope, based on the repeated
// open grid seen across the road. It does not define the surveyed slope.
{
 const x0=-102,x1=-83,z0=42,z1=65
 const support=new T.BoxGeometry(1,1,1), stoneGrid='#a39a82'
 function seg(x,z,X,Z){
  const D=Math.hypot(X-x,Z-z),n=Math.ceil(D/.84)
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n,px=x+(X-x)*a,pz=z+(Z-z)*a,qx=x+(X-x)*b,qz=z+(Z-z)*b
   if(Math.min(hillFade(px,pz),hillFade(qx,qz))<.58)continue
   const py=localTurf(px,pz),qy=localTurf(qx,qz)
   if(Math.min(hillRise(px,pz),hillRise(qx,qz))<4)continue
   westAnchorSegments.push([px,pz,qx,qz,py,qy])
   const P=new V(px,py+.03,pz),Q=new V(qx,qy+.03,qz),d=Q.clone().sub(P),obj=new T.Object3D()
   obj.position.copy(P).lerp(Q,.5);obj.quaternion.setFromUnitVectors(new V(0,1,0),d.clone().normalize())
   obj.scale.set(.26,d.length()+.08,.26);obj.updateMatrix()
   ;(batch[stoneGrid+support.uuid]??={col:stoneGrid,g:support,m:[]}).m.push(obj.matrix.clone())
  }
 }
 for(let i=0;i<=5;i++){let z=z0+i*(z1-z0)/5;seg(x0,z,x1,z)}
 for(let i=0;i<=4;i++){let x=x0+i*(x1-x0)/4;seg(x,z0,x,z1)}
}
baseY=8.5;B(-26,-.022,-11,72,.106,54,'#d5cfc2')
B(-25,-.022,22,67,.106,12,'#d5cfc2')
B(-21,-.022,-45.5,53,.106,15,'#d5cfc2')
baseY=0;B(-37,-.013,88,37,.058,86,'#d5d2c7')
B(-115,-.003,158,61,.065,39,'#d5cfc2',.17)

baseY=8.5;
// Plan coordinates about the second-floor arc centre, metres

// Young courtyard trees with bent leaders, tapered limbs and three inclined props.
// Separate seed so tree design never moves the wider campus planting.
let treeSeed=83621
const randomLeaf=()=> (treeSeed=treeSeed*16807%2147483647)/2147483647
const branchGeo=new T.CylinderGeometry(.60,1,1,7)
const tuft=new T.PlaneGeometry(1,1)
let sprig=document.createElement('canvas');sprig.width=sprig.height=256
{
 const g=sprig.getContext('2d')
 for(let i=0;i<24;i++){
  let theta=randomLeaf()*6.28,len=48+randomLeaf()*65
  const a=Math.cos(theta),b=Math.sin(theta)
  g.strokeStyle='#898983';g.lineWidth=1.5;g.beginPath();g.moveTo(128,128);g.lineTo(128+a*len,128+b*len);g.stroke()
  for(let q=0;q<16;q++){
   let along=len*(.27+randomLeaf()*.77),cross=(q%2?-1:1)*(3+randomLeaf()*14)
   let t=142+Math.floor(randomLeaf()*113)
   g.fillStyle='rgb('+t+','+t+','+(t*.91)+')'
   g.beginPath();g.ellipse(128+a*along-b*cross,128+b*along+a*cross,5+randomLeaf()*6,2.1+randomLeaf()*2.9,theta+Math.sign(cross)*.72,0,6.284);g.fill()
  }
 }
}
const sprigTex=new T.CanvasTexture(sprig);sprigTex.anisotropy=4
function oriented(g,col,start,end,radius){
 const q=end.clone().sub(start)
 D.position.copy(start).lerp(end,.5);D.position.y+=baseY
 D.quaternion.setFromUnitVectors(new V(0,1,0),q.clone().normalize())
 D.scale.set(radius,q.length(),radius);D.updateMatrix()
 ;(batch[col+g.uuid]??={col,g,m:[]}).m.push(D.matrix.clone())
 D.rotation.set(0,0,0)
}
function sapling(x,z,i){
 const rng=randomLeaf,phase=i*2.3999,H=6.15+2.35*rng(),bark='#80654e'
 let root=new V(x,.29,z),middle=new V(x+.12*Math.sin(phase),3.42,z+.15*Math.cos(phase))
 let head=new V(x+.49*Math.sin(phase+.35),H,z+.52*Math.cos(phase))
 oriented(branchGeo,bark,root,middle,.1);oriented(branchGeo,bark,middle,head,.064)
 const colors=baochenLeaves
 for(let j=0;j<8;j++){
  let a=phase+j*2.4,r=(1.06+rng()*.68)*(1-j*.065)
  let node=middle.clone().lerp(head,j/9),elbow=node.clone().add(new V(Math.sin(a)*r*.52,.48+rng()*.7,Math.cos(a)*r*.52))
  oriented(branchGeo,bark,node,elbow,.041-j*.0028)
  for(let h of [-1,1]){
   let q=a+h*.6,tip=elbow.clone().add(new V(r*.55*Math.sin(q),.59+rng()*.59,r*.55*Math.cos(q)))
   oriented(branchGeo,bark,elbow,tip,.024)
   for(let k=0;k<3;k++){
    let u=tip.clone().add(new V(rng()*.73-.365,rng()*.66-.18,rng()*.73-.365))
    let size=1.04+rng()*.74
    D.position.copy(u);D.position.y+=baseY;D.rotation.set(k===2?1.1:rng()*.54,q+k*1.67,rng()-.5,'YXZ')
    D.scale.set(size,size*.91,1);D.updateMatrix()
    let col=colors[(i+j+k)%4];(batch[col+tuft.uuid]??={col,g:tuft,m:[]}).m.push(D.matrix.clone())
    D.rotation.set(0,0,0)
   }
  }
 }
 for(let j=0;j<3;j++){
  let a=phase+j*2.094395
  oriented(cyl,'#266856',new V(x+1.43*Math.sin(a),.04,z+1.43*Math.cos(a)),middle,.039)
 }
 B(middle.x,3.4,middle.z,.126,.151,.126,'#27654b',0,cyl)
 obstacles.push([x,z,.98,.98])
}
const shadeMap=document.createElement('canvas');shadeMap.width=shadeMap.height=64
{
 let k=shadeMap.getContext('2d'),g=k.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(33,35,29,.49)');g.addColorStop(.55,'rgba(33,35,29,.19)');g.addColorStop(1,'rgba(33,35,29,0)')
 k.fillStyle=g;k.fillRect(0,0,64,64)
}
const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeMap),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
function contact(x,z,w,d){
 let o=new T.Mesh(new T.PlaneGeometry(w,d),shadeMat);o.position.set(x,baseY+.052,z);o.rotation.x=-Math.PI/2;s.add(o)
}

const libStart=Object.fromEntries(Object.entries(batch).map(([key,b])=>[key,b.m.length])),startChild=s.children.length; const libX=-7,libZ=-10,tilt=.064
const XY=(u,v)=>[libX+u*Math.cos(tilt)+v*Math.sin(tilt),libZ+v*Math.cos(tilt)-u*Math.sin(tilt)]
const inverse=(x,z)=>[(x-libX)*Math.cos(tilt)-(z-libZ)*Math.sin(tilt),(z-libZ)*Math.cos(tilt)+(x-libX)*Math.sin(tilt)]
// A-07 +20.400 and A-08 +23.600 are roof references only.
// Local visual bands use the V6 podium datum, without surveyed world registration.
const levels=[0,6,10.8,15.6,20.4,23.6],sweep=Math.PI*2/3
function polar(t,r,a){return XY(t*Math.cos(a)+r*Math.sin(a),r*Math.cos(a)-t*Math.sin(a))}
function piece(t,r,a,y,w,h,d,col,g=cube){let [x,z]=polar(t,r,a);B(x,y,z,w,h,d,col,a+tilt,g)}
function footprint(t,r,a,w,d){
let n=Math.ceil(w/1.35),m=Math.ceil(d/1.35)
for(let i=0;i<n;i++)for(let j=0;j<m;j++)walls.push([...polar(t-w/2+w*(i+.5)/n,r-d/2+d*(j+.5)/m,a),w/n*.5+.28,d/m*.5+.28])}
{
const base='#c4c2b7',glass2='#405057'
// Outside structural references, independent edge lines and curtain wall extents (DWG).
const frameR=[36.570,35.970,35.490,35.010,34.530]
const edgeR=[36.762,36.168,35.692,35.217,34.749]
const edgePoints=(r)=>Array.from({length:61},(_,i)=>polar(0,r,sweep*i/60))
plan.buildings.push([[...edgePoints(edgeR[0]),...edgePoints(12.45).reverse()]])
const breaks=[[46.710,73.336],[46.664,73.290],[46.434,73.336],[46.710,73.290],[120,120]]
const angle=Math.PI/180
for(let k=0;k<5;k++){
 const y=levels[k],h=levels[k+1]-y,R0=frameR[k],edge=edgeR[k]
 for(let j=0;j<60;j++){
  const a=(j+.5)*2*angle
  const A=(r,Y,H,D,C)=>piece(0,r,a,Y,2*r*Math.tan(angle)+.014,H,D,C)
  // One radial wedge per bay. The original fill used six overlapping boxes,
  // each at its outer width. Tapered indexed returns stop behind the glass.
  const ri=12.585,ro=R0-.165,rc=(ro+ri)/2
  if(!j){
   const wedge=new T.BoxGeometry(1,1,1),p=wedge.getAttribute('position')
   for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*2*(rc+p.getZ(i)*(ro-ri))*Math.tan(angle))
   p.needsUpdate=true;wedge.computeVertexNormals()
   for(let l=0;l<60;l++)piece(0,rc,(l+.5)*2*angle,y+h/2,1,h,ro-ri,glass2,wedge)
  }
  {
   const p=(Math.floor(j/5)+k)%3, lit=(j+3*k)%11<2;
   A(R0-.085,y+h/2,h,.21,(lit?baochenLive:baochenStill)[p])
  }
  A(edge-.25,y+.45,.9,.5,baochenRib)
  if(k>0){
   // Retain the measured arc references, close the exposed horizontal return.
   const ledge=edgeR[k-1]-edge
   A(edge+ledge/2-.015,y+.041,.082,ledge+.05,'#a4afb1')
   A(edge+ledge-.044,y+.077,.135,.106,baochenRibEdge)
   A(edge-.006,y+.181,.069,.082,'#6d7c82')
  }
  A(edge-.20,y+.98,.078,.43,steel)
  A(R0+.05,y+h*.77,.08,.14,metal)
  piece(0,R0+.04,j*2*angle,y+h/2,.075,h,.14,slate)
  // Fin pairs track each floor. Roof lip has its own radial control.
  if(j%2===0){
   piece(0,edge-.075,j*2*angle,y+h/2,.55,h,.72,baochenRib)
   for(let t of [-.221,.221])piece(t,edge+.288,j*2*angle,y+h/2,.074,h-.026,.047,baochenRibEdge)
   if(k)piece(0,edge+.12,j*2*angle,y+.10,.55,.20,.88,baochenRib)
   piece(0,edge+.289,j*2*angle,y+h/2,.03,h-.026,.015,'#aab4b4')
  }
  if(k===4){
   piece(0,23.43,a,23.64,1.21,.18,21.96,roof)
   A(34.32,23.81,.42,.58,white)
   A(34.34,24.04,.08,.65,metal)
  }
  if(!k&&j%2===0)for(let r=13;r<=36.8;r+=1.12)walls.push([...polar(0,r,a+angle),r*.037+.32,r*.037+.32])
 }
 let [lo,hi]=breaks[k]
 for(let [start,end,isGlass] of [[0,lo,true],[lo,hi,false],[hi,120,true]]){
  let n=Math.round((end-start)/6)
  for(let j=0;j<n;j++){
   let da=(end-start)*angle/n,a=start*angle+(j+.5)*da,w=2*12.46*Math.tan(da/2)+.016
   piece(0,12.45,a,y+h/2,w,h,.17,isGlass?((j+3*k+Math.round(start))%9<2?baochenLive[0]:baochenStill[0]):base)
   if(isGlass){
    piece(0,12.335,a-da/2,y+h/2,.085,h-.012,.16,dark)
    piece(0,12.304,a,y+h*.79,w-.086,.078,.11,dark)
    if(k!==4){
     piece(0,12.32,a,y+.91,w,1.81,.27,white)
     piece(0,12.168,a,y+1.824,w-.036,.065,.17,steel)
     piece(0,12.166,a,y+.048,w-.035,.075,.104,baochenRibEdge)
    }
    if(j===n-1)piece(0,12.319,a+da/2,y+h/2,.09,h-.018,.18,dark)
    if(k===0)piece(0,12.22,a,3.72,w,1.92,.39,white)
   }
  }
 }
}
for(let j=0;j<8;j++){let a=sweep/2+(j-3.5)*.094,[x,z]=polar(0,33.58,a)
sign(title[j],x,26.05,z,3,3.3,'#b42126','transparent',a+tilt)
piece(0,33.45,a,25.16,.09,3,.1,steel)
piece(0,33.39,a,24.76,3.22,.075,.09,slate)
piece(0,33.39,a,27.13,3.22,.075,.09,slate)}
function hall(t,r,a,w,d,h,louver){
footprint(t,r,a,w,d)
const [hx,hz]=polar(t,r,a)
plan.buildings.push([planRect(hx,hz,w,d,a+tilt)])
piece(t,r,a,h/2,w,h,d,louver?baochenLouverBody:base)
piece(t,r,a,h+.12,w+.24,.32,d+.25,louver?baochenLouver:roof)
for(let side of [-1,1]){
piece(t+side*w/2,r,a,h+.26,.2,.52,d,louver?baochenLouver:base)
piece(t,r+side*d/2,a,h+.26,w,.52,.2,louver?baochenLouver:base)}
for(let i=-w/2;i<=w/2;i+=3)piece(t+i,r,a,h+.32,.055,.06,d,steel)
for(let i=-d/2;i<=d/2;i+=3)piece(t,r+i,a,h+.32,w,.06,.055,steel)
if(louver){
if(t>0){
 // Recessed vertical glazing behind the blades above the stair (off0).
 for(let i=0;i<9;i++)piece(t+(i-4)*1.14,r-d/2-.031,a,9.65,1.068,5.86,.045,i%3===0?baochenLive[2]:baochenStill[1])
}
for(let y=t>0?6.3:4.8;y<h+.52;y+=.246){
piece(t,r,a,y,w+.41,.095,d+.48,baochenLouver)
piece(t,r,a,y+.056,w+.46,.024,d+.57,baochenLouverEdge)}
for(let j=-w/2+.33;j<w/2;j+=1.55)
 piece(t+j,r-d/2-.118,a,(h+4.75)/2,.058,h-4.75,.121,baochenLouverBody)
for(let j=-w/2;j<w/2;j+=1.45)piece(t+j,r-d/2-.13,a,1.84,.085,3.66,.15,metal)}}
hall(-32.2,21.4,0,30,25.9,14.9,true)
hall(-8.7,21.4,0,17.4,25.9,18.25,false)
hall(16,24,sweep,32,20.8,23.8,false)
hall(28,9.4,sweep,10.4,15,13.75,true)
hall(15.2,8,sweep,9.8,9.6,21.9,false)
for(let y=0;y<22;y+=1.52)piece(15.2,3.14,sweep,y,9.8,.016,.05,'#807d72')
for(let x=11;x<20;x+=1.49)piece(x,3.14,sweep,11,.021,21.8,.06,steel)
for(let x of [16.2,18.4]){
piece(x,3.12,sweep,10.93,.74,18.98,.16,baochenStill[0])
for(let y=2;y<21;y+=3.08)piece(x,3,sweep,y,.8,.46,.12,stone)}
Array.from('宝琛图书馆').forEach((v,i)=>{const [x,z]=polar(12.46,2.88,sweep);sign(v,x,18.55-i*1.47,z,1.44,1.55,'#292621','transparent',sweep+tilt+Math.PI)})
for(let k=0;k<5;k++)for(let t=0;t<32;t+=1.6){
let y=levels[k],h=levels[k+1]-y
piece(t+.8,34.54,sweep,y+h*.6,1.53,h-.99,.28,baochenStill[0])
if(!k)piece(t,34.76,sweep,12,.28,24,.48,white)
if(t<10.3){piece(t+.8,13.41,sweep,y+h*.59,1.54,h-1.29,.47,baochenStill[0]);if(!k)piece(t,13.04,sweep,12,.12,24,.14,slate)}}
// Continuous recessed grid leading into the inner arc, retaining the original end wall.
for(let n=0;n<12;n++)for(let k=0;k<4;k++){
 let t=-16.675+n*1.45,y=levels[k]
 piece(t,8.33,0,y+2.8,1.42,3,.29,(n+2*k)%7===0?baochenLive[1]:baochenStill[n%5===0?2:0])
 piece(t-.713,8.144,0,y+2.8,.078,3.07,.158,dark)
 piece(t,8.115,0,y+3.54,1.409,.069,.105,dark)
 piece(t,8.152,0,y+1.29,1.445,.083,.239,baochenRib)
 piece(t,34.55,0,y+2.8,1.31,3,.33,baochenStill[0])
}
// Short return under the dark louvered wing.
for(let n=0;n<6;n++){
 const t=-23.72+n*1.085
 piece(t,6.37,0,2.14,1.05,4.14,.114,n%3===1?baochenStill[2]:baochenStill[0])
 piece(t-.54,6.243,0,2.14,.099,4.14,.145,dark)
 piece(t,6.245,0,3.17,1.074,.095,.10,dark)
}
piece(-2.2,10.3,0,10.7,2,21.4,2,stone,cyl)
for(let y=0;y<21;y+=1.1)piece(-2.2,10.3,0,y,2.01,.026,2.01,steel,cyl)
// Two flights abreast, split handrail, entrance landing. Approximate photo scale.
const baochenRail='#89918e',baochenNosing='#d8d1c3'
const stairA=sweep+tilt
for(let i=0;i<16;i++){
 let h=(i+1)*.2,r=-5.2+(i+.5)*.39
 for(let t of [25.4,30.6]){
  piece(t,r,sweep,h/2,5.18,h,.39,stone)
  piece(t,r-.188,sweep,h-.025,5.18,.039,.03,baochenNosing)
 }
 for(let t of [22.95,27.94,28.06,33.05])if(i%3===0)piece(t,r,sweep,h+.45,.052,.9,.052,baochenRail)
}
for(let t of [22.95,27.94,28.06,33.05]){
 let [x,z]=polar(t,-2.08,sweep),rail=new T.Mesh(cube,new T.MeshStandardMaterial({color:baochenRail,metalness:.52,roughness:.28,envMapIntensity:.94}))
 rail.scale.set(.072,.082,Math.hypot(6.24,3.2));rail.rotation.set(-Math.atan2(3.2,6.24),stairA,0,'YXZ')
 rail.position.set(x,baseY+2.6,z);rail.castShadow=true;s.add(rail)
 piece(t,1.45,sweep,4.19,.072,.082,1,baochenRail)
}
piece(28,1.48,sweep,1.6,10.4,3.2,.9,stone)
for(let j=0;j<8;j++){
 let t=23.45+j*1.3
 piece(t,1.76,sweep,4.77,1.29,3.12,.19,j%4===1?'#1e292e':baochenStill[0])
 piece(t-.65,1.63,sweep,4.77,.09,3.12,.16,dark)
 piece(t,1.6,sweep,5.65,1.3,.082,.14,steel)
 piece(t+(j%2?-.5:.5),1.54,sweep,4.37,.042,.74,.073,light)
}
piece(28,1.08,sweep,6.28,10.8,.22,1.7,white)
piece(28,.20,sweep,6.26,10.86,.187,.109,steel)
for(let t of [22.95,27.94,28.06,33.05]){
 piece(t,1.55,sweep,3.68,.062,.96,.062,baochenRail)
 for(let i=0;i<16;i+=3)piece(t,-5.005+i*.39,sweep,(i+1)*.2+.028,.115,.057,.115,steel,cyl)
}
for(let t of [25.4,30.6]){
 for(let j=-1;j<=1;j++)for(let k=0;k<16;k++)piece(t+j*1.29,-5.005+k*.39,sweep,(k+1)*.2+.002,.012,.005,.36,'#939491')
}
// Dark return, lintel and deep portal under the right screen
piece(-21,7.61,0,2.23,6.4,4.46,1.56,dark)
for(let t of [-24,-18])piece(t,6.74,0,2.28,.53,4.56,3.15,base)
piece(-21,6.74,0,4.55,6.6,.4,3.18,slate)
for(let i=0;i<4;i++)piece(-23.1+i*1.4,6.74,0,2,1.32,3.94,.16,baochenStill[0])
footprint(-21,6.76,0,6.4,3.1)
let planted=0
for(let [u,v] of [[-26,-3],[-17,-3],[-8,-3],[-15,-15],[-7,-14],[-25,-17.8]]){
 let [x,z]=XY(u,v)
 contact(x,z,4.6,4)
 B(x,.172,z,2.15,.32,2.15,stone,tilt)
 B(x,.337,z,1.94,.038,1.94,'#574330',tilt)
 for(let side of [-1,1]){
  B(x+side*1.035*Math.cos(tilt),.348,z-side*1.035*Math.sin(tilt),.117,.074,2.19,baochenRib,tilt)
  B(x+side*1.035*Math.sin(tilt),.348,z+side*1.035*Math.cos(tilt),1.956,.074,.117,baochenRib,tilt)
 }
 for(let j=0;j<13;j++){
  let a=j*2.4,r=.45+.4*randomLeaf()
  B(x+r*Math.sin(a),.41,z+r*Math.cos(a),.26,.147,.24,j%3?'#587634':'#89974a',a,ball)
 }
 sapling(x,z,planted++)
}
// Ball bollards, road and curb share the main entrance stair edge's axis.
{
 const rowR=-30.82,t0=8.1,spacing=Math.hypot(.58,1.83)
 const row=(t,d=0)=>polar(t,rowR-d,sweep)
 const balls=[]
 for(let i=0;i<14;i++){
  const [x,z]=row(t0+i*spacing);balls.push([x,z])
  contact(x,z,1.17,1.18)
  B(x,.132,z,.185,.205,.185,'#afa896',0,cyl)
  B(x,.351,z,.283,.283,.283,stone,0,ball)
 }
 const ribbon=(d,w,y,h,color)=>{
  const a=row(1.65,d),b=row(39.2,d)
  strip(...a,...b,w,y,h,color)
  return [a,b,w]
 }
 const lane=ribbon(4.46,6.78,.044,.012,'#323739')
 ribbon(1.05,.24,.067,.064,'#c4beb3')
 ribbon(1.18,.056,.046,.016,'#888884')
 plan.forecourt={lane,balls,reference:[polar(22.8,-5.2,sweep),polar(33.2,-5.2,sweep)]}
}
// Recessed joints around the stairs, canopy and wall returns
for(let t of [22.65,33.35]){
 for(let i=0;i<16;i++)piece(t,-5.005+i*.39,sweep,(i+1)*.10+.12,.29,(i+1)*.2+.24,.387,white)
}
for(let j=0;j<7;j++){
 let t=23.45+j*1.48
 piece(t,1.31,sweep,6.08,.74,.066,.29,baochenAmber)
}
for(let t of [-23.8,-22.4,-21,-19.6,-18.2])piece(t,6.56,0,2.12,.064,4.21,.117,dark)
piece(-21,6.54,0,3.23,5.66,.086,.117,dark)
}
function stepHeight(x,z){let [u,v]=inverse(x,z),t=u*Math.cos(sweep)-v*Math.sin(sweep),r=u*Math.sin(sweep)+v*Math.cos(sweep);return t>22.8&&t<33.2&&r>=-5.2&&r<=1.92?Math.min(16,1+Math.floor((r+5.2)/.39))*.2:0}
{
for(let x of [-45,-40,-35,-30,-25,-20,-15]) {
piece(x,8.24,0,1.72,4.91,3.39,.24,baochenStill[0])
piece(x-2.4,8,0,1.84,.38,3.68,.53,stone)
for(let b of [-1.6,-.5,.5,1.6])piece(x+b,8.07,0,1.84,.066,3.68,.11,metal)
piece(x,8,0,2.84,4.9,.094,.22,metal)}
for(let j=0;j<60;j++){
let a=(j+.5)*sweep/60
piece(0,37.8,a,-4.24,1.39,8.5,2.6,slate)
piece(0,38.1,a,.09,1.44,.24,2.2,white)
piece(0,39.1,a,.66,1.46,.96,.11,slate)
piece(0,39.1,a,1.21,1.46,.125,.18,metal)
piece(0,36.83,a,1.8,1.34,1.7,.35,baochenStill[0])
piece(0,37.1,a,3.5,1.38,.18,1.1,metal)
piece(0,36.9,a,1.7,.2,3.4,.3,white)}
for(let t=10.9;t<20;t+=1.15){
piece(t,2.94,sweep,1.57,1.14,3.12,.24,baochenStill[0])
piece(t-.55,2.77,sweep,1.59,.085,3.18,.16,steel)
piece(t,2.76,sweep,2.56,1.16,.08,.16,metal)}
piece(15.4,2.98,sweep,3.5,9.88,.79,.78,white)
piece(15.4,2.54,sweep,3.185,9.91,.09,.129,slate)
for(let t of [10.36,20.04])piece(t,3.066,sweep,12.65,.135,17.66,.158,baochenRibEdge)
}
// Curved stair core and glazed ground-floor vestibule, exterior photograph.
{
const smoothColumn=new T.CylinderGeometry(1,1,1,48)
piece(0,11.6,1.02,10.96,2.11,21.92,2.11,'#c2c1b8',smoothColumn)
for(let j=1;j<17;j++)piece(0,11.6,1.02,1.29*j,2.128,.024,2.128,'#898a80',smoothColumn)
footprint(0,11.6,1.02,3.8,3.8)
for(let i=0;i<20;i++){
 let a=(i+.5)*sweep/20
 piece(0,12.13,a,1.74,1.29,3.48,.14,baochenStill[0])
 piece(-.63,12.02,a,1.74,.078,3.5,.18,dark)
 piece(0,12,a,2.85,1.29,.09,.16,dark)
 piece(0,11.7,a,3.62,1.31,.3,1.21,white)
 piece(0,11.89,a,4.36,1.25,1.24,.35,white)
 piece(0,11.061,a,3.56,1.16,.09,.106,steel)
 piece(0,12.014,a,.18,1.27,.29,.156,slate)
 if(i%4===1&&i!==9){
  for(let q of [-1,1]){
   piece(q*.079,11.914,a,1.25,.032,.72,.052,metal)
   piece(q*.079,11.947,a,1.56,.035,.041,.13,metal)
   piece(q*.079,11.947,a,.95,.035,.041,.13,metal)
  }
  piece(0,12.008,a,1.41,.038,2.82,.142,dark)
 }
}
}

const libEnd=Object.fromEntries(Object.entries(batch).map(([key,b])=>[key,b.m.length])),endChild=s.children.length;
// 笃行片区，依据校方五马山全景 off2 的屋面折线描摹。下方局部坐标的原点位于原图 (400,830)。
// 使用各楼临街面可见高度估计透视偏移；楼号暂不在立面上标注。
{
 const k=.24, X=u=>(u-866)*k, Z=v=>(v-622)*k
 const frame='#8b9b9d', plaster='#eceae2', tint='#416071', tint2='#526f7d', concrete='#ccd0ce', sill='#e1e2dd'
 function space(ax,az,bx,bz){
  const a=Math.atan2(az-bz,bx-ax), L=Math.hypot(bx-ax,bz-az)*k
  const cs=Math.cos(a),sn=Math.sin(a),px=X(ax),pz=Z(az)
  const place=(u,v)=>[px+cs*u+sn*v,pz-sn*u+cs*v]
  const add=(u,y,v,w,h,d,col)=>{let [x,z]=place(u,v);B(x,y,z,w,h,d,col,a)}
  // stair-step approximation for rotated facades; keep central courtyards walkable
  function hit(width){
    const n=Math.ceil(L/.92), w=L/n
    for(let j=0;j<n;j++){let [x,z]=place(w*(j+.5),0)
      const m=Math.ceil(width/1.35),d=width/m
      for(let i=0;i<m;i++){let v=d*(i+.5)-width/2;walls.push([x+sn*v,z+cs*v,w/2+.25,d/2+.25])}
    }
  }
  return {place,add,hit,L,a,cs,sn}
 }
 function bar(ax,az,bx,bz,d,n,door=0,open=0){
   let {add,hit,L,place,a}=space(ax,az,bx,bz),w=d*k,h=n*3.54
   plan.buildings.push([planRect(...place(L/2,0),L,w,a)])
   add(L/2,h*.5,0,L,h,w,plaster);hit(w)
   add(L/2,h+.05,0,L+.2,.18,w+.2,'#a9bac5')
   for(const side of [-1,1]){
     add(L/2,h+.37,side*w/2,L+.25,.53,.2,plaster)
     add(side<0?0:L,h+.37,0,.19,.53,w,plaster)
     add(L/2,.23,side*(w/2+.035),L,.46,.1,concrete)
     let count=Math.max(2,Math.round(L/4.2)),W=(L-.9)/count
     let edge=w/2
     for(let f=0;f<n;f++){
       let y=1.94+f*3.54
       let depth=open===side?.53:.15
       add(L*.5,y+1.25,side*(edge+depth/2),L+.11,.13,depth+.18,sill)
       for(let j=0;j<count;j++){
         let u=.45+(j+.5)*W
         if(f===0&&side===door&&j===Math.floor(count/2)){
           add(u,1.46,side*(edge+.05),W-.22,2.92,.13,tint)
           add(u,3.12,side*(edge+1),W+.72,.19,2.16,plaster)
           for(let dx of [-1,0,1])add(u+dx*(W/2-.23),1.39,side*(edge+.16),.06,2.78,.08,frame)
           for(let dx of [-1,1])add(u+dx*.13,1.35,side*(edge+.21),.035,.69,.05,steel)
           continue
         }
         const bare=open===side
         let width=bare?W-.18:W-.72
         add(u,y,side*(edge+.043),width,1.99,.106,((f+2*j)%4)?tint:tint2)
         add(u,y+.43,side*(edge+.118),width,.055,.075,frame)
         add(u,y,side*(edge+.117),.059,1.98,.073,frame)
         if(bare){
           add(u-W*.5,y-.19,side*(edge+.34),.27,3.48,.76,white)
           add(u,y-.92,side*(edge+.56),W,.57,.12,concrete)
           add(u,y-.45,side*(edge+.64),W,.055,.065,steel)
           for(let t of [-1,1])add(u+t*W*.29,y-.68,side*(edge+.64),.046,.47,.05,frame)
         }else add(u,y-1,side*(edge+.133),width+.08,.09,.28,sill)
       }
     }
   }
   for(let v=-w*.5+2;v<w*.5;v+=2.45)add(L/2,h+.163,v,L-.12,.04,.038,steel)
   for(let t=2.5;t<L;t+=3.85)add(t,h+.164,0,.036,.038,w-.16,steel)
 }
 function bridge(x,z,X1,Z1,truss=false){
   let {add,place,L,a,cs,sn}=space(x,z,X1,Z1)
   // Ground pavement follows the same transformed line as its elevated gallery.
   add(L*.5,.005,0,L+.18,.052,3.38,'#d5d2c7')
   const depth=truss?4.7:3.46
   plan.links.push([place(0,0),place(L,0),depth])
   for(let y of [4.16,7.68,11.19])add(L*.5,y,0,L,.28,depth+.42,y===11.19?metal:plaster)
   const n=Math.ceil(L/1.28)
   for(let side of [-1,1]){
    const v=side*depth*.5
    for(let y of [4.76,8.27])add(L*.5,y,v,L,1,.12,tint)
    for(let y of [5.38,8.9,10.94])add(L*.5,y,v,L,.08,.125,frame)
    for(let j=0;j<=n;j++)add(j*L/n,7.67,v,.078,6.92,.095,frame)
    if(truss){
      let m=10,b=L/m
      for(let j=0;j<m;j++){
        let [xx,zz]=place((j+.5)*b,v-.24*side)
        const mesh=new T.Mesh(cube,new T.MeshStandardMaterial({color:plaster}))
        mesh.scale.set(.19,Math.hypot(4.6,b),.18);mesh.position.set(xx,baseY+7.6,zz)
        mesh.rotation.order='YXZ';mesh.rotation.y=a;mesh.rotation.z=(j%2?-1:1)*Math.atan2(b,4.6)
        mesh.castShadow=mesh.receiveShadow=true;s.add(mesh)
      }
    }
   }
   if(!truss){
     for(let t of [L*.2,L*.8])for(let v of [-1.24,1.24]){
        add(t,2,v,.34,4,.34,plaster);let [x,z]=place(t,v);walls.push([x,z,.39,.39])
     }
   }
 }
 // Centre lines of individual roof strips; apply a single displacement per roof.
 const groups=[
 [13,49,4,[[55,53,55,108,35],[40,111,164,108,28,1,-1],[47,54,144,50,28,-1,1]]],
 [8,48,4,[[332,33,334,109,30],[230,100,346,98,34,1,-1],[260,54,335,51,28,-1,1]]],
 [5,46,4,[[401,108,442,39,34],[387,96,502,119,30,1,-1],[427,46,505,66,30,-1,1]]],
 [9,48,4,[[34,210,159,207,49,1]]],
 [8,48,4,[[226,251,246,182,33],[213,236,332,241,31,1,-1],[233,177,342,184,31,-1,1]]],
 [5,48,4,[[384,260,473,312,33],[462,310,528,254,34,1,-1],[441,215,517,261,34,-1,1]]],
 [1,48,4,[[569,157,637,225,33],[626,223,713,180,33,1,-1],[655,145,698,187,33]]],
 [1,47,4,[[515,341,578,411,34],[566,411,656,364,35,1,-1],[590,302,642,369,32,-1,1]]],
 [0,48,4,[[671,253,734,310,30],[720,309,808,265,34,1,-1],[740,214,797,271,31,-1,1]]]
 ]
 // 楼号按 2026 迎新总平面图核对；组编号不是楼号。
 const numbered={2:['笃行1',2,-25],5:['笃行5',-35,11],6:['笃行2',28,-16],7:['笃行4',-24,20],8:['笃行3',34,-5]}
 for(const [index,[dx,dz,n,parts]] of groups.entries()){
  for(const [ax,az,bx,bz,w,door,open] of parts)bar(ax+dx,az+dz,bx+dx,bz+dz,w,n,door,open)
  if(numbered[index]){
   const avg=(axis)=>parts.reduce((sum,v)=>sum+(v[axis]+v[axis+2])/2,0)/parts.length
   const [name,tx,ty]=numbered[index]
   const put=campusNumber(name,X(avg(0)+dx),Z(avg(1)+dz))
   for(const [ax,az,bx,bz,w,door] of [parts[1],parts[2]]){
    const side=door||-1
    const {place,L,a}=space(ax+dx,az+dz,bx+dx,bz+dz)
    const [x,z]=place(L/2,side*(w*k/2+.26))
    put(x,n*3.54-.10,z,a+(side<0?Math.PI:0))
   }
   plan.labels.push([name,X(avg(0)+dx),Z(avg(1)+dz),tx,ty,'du'])
  }
 }
 bridge(147,112,278,110,true)
 bridge(344,142,407,145)
 bridge(499,174,575,211)
 bridge(161,268,239,266)
 bridge(327,299,399,318)
 bridge(654,415,731,364)
 bridge(694,243,710,324)
}

baseY=0;
// South gate complex. Roof edges traced in off2.jpg, with crop origin 1300,1180.
// Parapet profiles, floor levels and column spacings estimated from off6.jpg.
{
const X=u=>(u+80)*.24,Z=v=>(v-220)*.24, xy=([u,v])=>[X(u),Z(v)]
const W='#f7f6f2', L='#dbe2e8', M='#97a8b7', Dk='#536778', Gl='#284159', P='#e2e8ea'
const tube=new T.CylinderGeometry(1,1,1,24)
const mats={}
function finish(geo,color){
 const mat=mats[color]??=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:color===Gl?.23:.8,metalness:color===Gl?.32:.08})
 const obj=new T.Mesh(geo,mat);obj.castShadow=obj.receiveShadow=true;s.add(obj)
}
function slab(poly,y,h,col,holes=[]){
 function path(p,ctor){let a=new ctor();p.forEach(([x,z],i)=>i?a.lineTo(X(x),-Z(z)):a.moveTo(X(x),-Z(z)));a.closePath();return a}
 let sh=path(poly,T.Shape);for(let hole of holes)sh.holes.push(path(hole,T.Path))
 const geo=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);geo.translate(0,y,0);finish(geo,col)
}
function bar(a,b,y,width,height,col){
 let x=X(a[0]),z=Z(a[1]),dx=X(b[0])-x,dz=Z(b[1])-z
 B(x+dx*.5,y,z+dz*.5,Math.hypot(dx,dz)+.04,height,width,col,-Math.atan2(dz,dx))
}
function scale(poly,c,k){return poly.map(([x,z])=>[c[0]+k*(x-c[0]),c[1]+k*(z-c[1])])}
function flatEdge(poly,y,w,h,col){poly.forEach((p,i)=>bar(p,poly[(i+1)%poly.length],y,w,h,col))}
function lineAt(p,q,f){return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]}
// Thin transverse collision strips keep the diagonal faces open to walking.
function solid(poly){
 let low=Math.min(...poly.map(p=>p[1])),high=Math.max(...poly.map(p=>p[1]))
 for(let z=low+2;z<high;z+=5){
  let hits=[]
  poly.forEach(([a,b],i)=>{let [c,d]=poly[(i+1)%poly.length];if((b<z)!==(d<z))hits.push(a+(z-b)*(c-a)/(d-b))})
  hits.sort((a,b)=>a-b)
  for(let j=0;j+1<hits.length;j+=2)walls.push([X((hits[j]+hits[j+1])/2),Z(z),.12*(hits[j+1]-hits[j])+.22,.79])
 }
}
const north=[[225,94],[325,85],[399,134],[345,295],[246,307],[169,239]]
const south=[[241,470],[339,495],[391,628],[434,681],[348,771],[145,725],[102,581]]
const courts=[[[252,117],[304,111],[350,148],[340,187],[240,158]],[[235,184],[328,211],[313,266],[254,274],[215,237]]]
for(const [poly,c,holes] of [[north,[284,194],courts],[south,[262,625],[]]]){
 let base=scale(poly,c,.918)
 solid(base)
 slab(base,0,15.45,Gl,holes)
 // Ribbon windows, recessed mullions and stone floor bands.
 for(let i=0;i<base.length;i++){
  let p=base[i],q=base[(i+1)%base.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*.24/1.65)
  for(let j=0;j<n;j++){
   let [x,z]=xy(lineAt(p,q,j/n))
   B(x,7.6,z,j%4===0?.15:.073,15.2,j%4===0?.15:.073,j%4===0?M:Dk)
  }
 }
 for(let [y,h] of [[.05,.44],[4.46,2.21],[7.99,2.21],[11.47,2.67]]){
  slab(scale(poly,c,.934),y,h,L,holes)
  flatEdge(scale(poly,c,.937),y+h-.07,.17,.15,W)
  flatEdge(scale(poly,c,.936),y+.18,.12,.07,M)
 }
 slab(scale(poly,c,.961),14.4,.43,W,holes)
 slab(scale(poly,c,.956),14.83,2.1,M,holes)
 for(let ring of [scale(poly,c,.957),...holes]){
  flatEdge(ring,16.94,.46,.3,W)
  ring.forEach((p,i)=>{
   let q=ring[(i+1)%ring.length]
   let n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])*.36)
   for(let j=0;j<n;j++){let [x,z]=xy(lineAt(p,q,j/n));B(x,15.83,z,.084,2.05,.084,L)}
  })
 }
 slab(poly,16.95,.37,W,holes)
 plan.buildings.push([poly,...holes].map(ring=>ring.map(xy)))
 flatEdge(poly,17.37,.35,.19,W)
}
slab(scale(south,[262,625],.93),17.32,.12,'#bccbd8')
for(let [start,end] of [[[200,509],[367,557]],[[232,472],[344,502]],[[278,746],[391,632]],[[119,588],[391,632]],[[155,710],[350,534]]])bar(start,end,17.46,.082,.05,M)
for(let j=0;j<5;j++)for(let k=0;k<2;k++){
 let px=227+j*14+k*17,pz=566+j*3+k*67
 for(let m=0;m<8;m++)bar([px-m*.85,pz+m*4],[px-m*.85+2.3,pz+m*4+.55],17.55,.58,.19,Dk)
}
// Roof screens and atrium edge trim on the academic wing.
for(let ring of courts){flatEdge(ring,17.58,.4,.59,W);flatEdge(scale(ring,[285,190],1.06),17.43,.18,.28,M)}
for(let i=0;i<north.length;i++){
 const p=north[i],q=north[(i+1)%north.length],c=[284,194]
 let count=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/13)
 for(let j=0;j<count;j++){let a=lineAt(p,q,j/count);bar(a,lineAt(a,c,.14),17.35,.06,.06,M)}
}
slab([[280,142],[333,157],[326,185],[273,170]],17.32,1.75,L)
for(let i=0;i<4;i++)bar([281+i*13,142+i*3.7],[273+i*13,170+i*3.7],19.12,.12,.12,M)
slab([[228,189],[320,215],[309,259],[252,265],[222,237]],8.17,.14,M)
// Concave white canopy and double-height colonnade connecting the two volumes.
let outer=[],inner=[]
for(let j=0;j<=24;j++){
 let t=j/24,u=Math.sin(t*Math.PI)
 outer.push([345-26*u-6*t,294+t*202])
 inner.push([246+37*u-5*t,305+t*166])
}
gateProfile=[outer.map(xy),inner.map(xy)]
const canopy=outer.concat(inner.slice().reverse())
slab(canopy,16.87,.45,P);slab(canopy,5.07,.38,L)
slab(canopy,16.799,.065,'#b7a89a')
{
 const mat=mats['#b7a89a'];mat.emissive.set(0xffb870)
 gateFrontLamps.push({mat,night:.23,day:0})
 for(let i=1;i<24;i++){
  if(i%2)bar(inner[i],outer[i],16.777,.038,.017,'#827769')
  else bar(lineAt(inner[i],outer[i],.10),lineAt(inner[i],outer[i],.89),16.765,.047,.022,'#b4a18c')
 }
}

for(let arr of [inner,outer]){
 for(let j=0;j<24;j++){
  bar(arr[j],arr[j+1],17.3,.62,.42,W)
  if(arr!==inner||j<10||j>12)bar(arr[j],arr[j+1],5.47,.35,.37,W)
  if(j%3===1){
   // Retain the supports. Shift the two unmeasured front posts along the curved
   // edge, clear of the stair lanes, with their ground footprints attached.
   let anchor=arr===outer&&j===4?lineAt(arr[2],arr[3],.72):
    arr===outer&&j===16?lineAt(arr[15],arr[16],.16):arr[j]
   let [x,z]=xy(anchor);B(x,11.13,z,.35,11.5,.35,W,0,tube)
   if(j<9||j>15){B(x,2.58,z,.46,5.18,.46,W,0,tube);walls.push([x,z,.63,.63])}
  }
 }
}
// South gate | 校方 03 全景。挑檐曲率、板缝、踏步数和铺装为照片估计。
const edgePanels=new Map()
function ribbon(a,b,c,d,color){
 if(!edgePanels.has(color))edgePanels.set(color,[])
 edgePanels.get(color).push(...a,...b,...c,...a,...c,...d)
}
const pearl='#e5e9e8',shade='#77868f',cyan='#325467', porcelain='#f8faf9'
function edgePoint(p,h){return [X(p[0]),h,Z(p[1])]}
for(let [poly,axis,tip] of [[south,[262,625],3],[north,[284,194],2]]){
 // Two unequal eaves rise toward the outer street corners.
 const end=poly[tip]
 for(const [adj,reach] of [[tip-1,1],[tip+1,.92]]){
  let next=poly[adj], profile=t=>lineAt(end,next,t*reach)
  const top=t=>17.54+3.38*Math.pow(1-t,2.35)
  for(let j=0;j<16;j++){
   let t=j/16,u=t+1/16,a=profile(t),b=profile(u),ai=lineAt(a,axis,.29),bi=lineAt(b,axis,.29)
   ribbon(edgePoint(a,top(t)),edgePoint(b,top(u)),edgePoint(bi,17.38),edgePoint(ai,17.38),pearl)
   ribbon(edgePoint(a,top(t)),edgePoint(b,top(u)),edgePoint(b,top(u)-.3),edgePoint(a,top(t)-.3),porcelain)
   let aa=lineAt(a,axis,.037),bb=lineAt(b,axis,.037)
   ribbon(edgePoint(aa,16.86),edgePoint(bb,16.86),edgePoint(bb,top(u)-.06),edgePoint(aa,top(t)-.06),'#b6bfc4')
   if(top(t)>17.9){let [x,z]=xy(aa);B(x,(16.88+top(t))/2,z,.058,top(t)-16.88,.058,L)}
  }
 }
 // Facade cassette seams, lower glazed entrance returns and recessed spandrels.
 let ring=scale(poly,axis,.934)
 for(let i=0;i<ring.length;i++){
  let a=ring[i],b=ring[(i+1)%ring.length]
  if((a[0]+b[0])/2<275)continue
  let len=Math.hypot(a[0]-b[0],a[1]-b[1])*.24,n=Math.ceil(len/4.2)
  for(let y of [5.55,9.08,12.77]){
   bar(a,b,y,.028,.023,'#939da2')
   for(let k=0;k<n;k++){
    let [x,z]=xy(lineAt(a,b,k/n))
    B(x,y,z,.035,2.09,.035,'#a3adb0')
   }
  }
  for(let y of [4.28,7.81,11.29,14.24])bar(a,b,y,.19,.17,Dk)
 }
}
for(let [color,coords] of edgePanels){
 const v=new T.BufferGeometry()
 v.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 v.computeVertexNormals();finish(v,color)
}
// Glazed end bays at the inner ends of the two street fronts.
for(const [poly,center,idx,lo,hi,h] of [[south,[262,625],1,0,.32,14.36],[north,[284,194],2,.52,.95,4.26]]){
 let pts=scale(poly,center,.971)
 let a=lineAt(pts[idx],pts[idx+1],lo),b=lineAt(pts[idx],pts[idx+1],hi)
 let n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*.24/1.36)
 for(let i=0;i<n;i++){
  let u=lineAt(a,b,i/n),v=lineAt(a,b,(i+1)/n)
  bar(u,v,h/2,.16,h,[cyan,Gl,'#3c5d6d',Gl][i%4])
  let [x,z]=xy(u);B(x,h/2,z,.205,h,.205,i%4===0?M:Dk)
 }
 for(let y=.5;y<h;y+=1.72)bar(a,b,y,.26,.078,M)
 for(let u of [a,b])bar(u,lineAt(u,center,.067),h/2,.21,h,Dk)
 bar(a,b,4.32,2.1,.17,L)
 for(let h of [.07,.93]){
  let [x,z]=xy(lineAt(a,b,h))
  B(x+.68,2.09,z,.115,4.18,.115,steel)
  walls.push([x+.68,z,.329,.329])
 }
 bar(a,b,4.18,2.14,.084,shade)
}
// Thin canopy underside ribs, balustrade with clear open slots.
for(let arr of [inner,outer]){
 for(let j=0;j<24;j++){
  let a=arr[j],b=arr[j+1],z=Z((a[1]+b[1])/2)
  bar(a,b,16.69,.42,.19,L)
  if(arr===inner&&j>=10&&j<=12)continue
  if(arr===outer&&[27.12,52.32].some(v=>Math.abs(z-v)<4.16))continue
  for(let y of [5.85,6.17,6.57])bar(a,b,y,.065,y>6.5?.078:.039,y>6.5?W:M)
  let [x,k]=xy(a);B(x,6.07,k,.065,1.02,.065,M)
 }
}
for(let j=1;j<24;j+=2)bar(inner[j],outer[j],16.79,.19,.19,pearl)
// Street-facing stairs, elevated landing and narrow stepped beds.
for(let z of [27.12,52.32]){
 const head=gateHead(z),run=gateFoot-head,tread=gatePitch(z),mid=(head+gateFoot)/2
 B((head+93.65)/2,5.205,z,head-93.65,.47,6.58,L)
 for(let j=0;j<20;j++){
  let h=(20-j)*5.45/20,x=head+(j+.5)*tread
  B(x,h/2,z,tread,h,6.43,'#b6babb')
  B(x+tread*.5-.016,h-.03,z,.043,.047,6.41,porcelain)
  for(let side of [-1,1]){
   B(x,h/2+.09,z+side*3.28,tread,h+.18,.21,W)
   if(j%4===0)B(x,h+.48,z+side*3.14,.054,.96,.054,Dk)
   if(j%2===0){
    B(x+tread*.5,h/2,z+side*3.96,tread*2-.002,h,1.12,shade)
    B(x+tread*.5,h+.08,z+side*3.96,tread*2-.011,.23,1.06,j%4?'#456835':'#64833e')
   }
  }
 }
 for(let side of [-1,1]){
  let zz=z+side*3.14
  let rail=new T.Mesh(cube,new T.MeshStandardMaterial({color:Dk}))
  rail.scale.set(Math.hypot(run,5.45),.073,.08);rail.rotation.z=-Math.atan2(5.45,run)
  rail.position.set(mid,3.82,zz);rail.castShadow=true;s.add(rail)
  walls.push([mid,z+side*3.8,run/2+.08,.77])
 }
}
// Road surround and gateway apron. Keep the centre lane clear.
for(let side of [-1,1]){
 const zz=42+side*5.25
 B(111,.019,zz,45,.063,.34,'#868f94')
 B(110,.019,42+side*9.64,47,.054,8.36,'#d4d2ca')
 for(let j=0;j<11;j++)B(90+j*4,.051,42+side*8.7,.095,.012,6.28,'#919998')
 for(let j=0;j<5;j++)B(108+j*1.05,.055,42+side*2.53,.48,.011,4.28,'#ecece8')
 for(let j=0;j<3;j++){
  let x=112+3.3*j,k=42+side*5.97
  B(x,.31,k,.156,.56,.156,steel,0,tube)
  B(x,.51,k,.164,.085,.164,L,0,tube)
  obstacles.push([x,k,.38,.38])
 }
}
B(104,.003,42,58,.071,10.12,'#56606a')
plan.gateLane=planRect(104,42,58,10.12)
for(let j=0;j<14;j++)B(79+j*4,.045,42,2,.012,.12,'#f4e6b9')
for(let z of [18.7,67.5]){
 B(109,9.42,z,.123,18.84,.123,pearl,0,tube)
 B(109,18.9,z,.62,.15,1.37,pearl)
 B(109,18.77,z,.54,.12,1.24,light)
 obstacles.push([109,z,.37,.37])
}
// South entrance street side, three visitor photos. No move to the existing
// column grid, steps, lift, or doors. Dimensions are visual game-space estimates.
{
 const ax=125.4,az=18.9,dx=3.8,dz=9.3,fx=ax+dx/2
 const asphalt='#393d40',paving='#c2c2b6',darkStone='#41494c',plinth='#aeb1ac'
 const graphite='#272d32',frame='#30393a',trim='#87a0a3'
 const glow=0xffe3c5
 // Continue the crossing to the approach street; shoulder and strip are coplanar.
 B(142.5,-.006,42,13.6,.09,86,asphalt);B(134.4,.016,42,4.3,.09,73,paving)
 B(132.3,.001,42,8.4,.084,10.12,'#535a60')
 B(135.96,.054,21.375,.17,.09,30.75,'#deded5');B(135.96,.054,62.625,.17,.09,30.75,'#deded5')
 B(142.3,.049,42,.095,.018,75,'#bd9b53')
 // Bright, thin hatch on the asphalt, with geometrically clipped crossing strokes.
 const x0=136.1,x1=142.0,z0=25.8,z1=58.5
 function paint(x,z,X1,Z1,w=.13){
  const v=X1-x,u=Z1-z
  B((x+X1)/2,.053,(z+Z1)/2,w,.012,Math.hypot(v,u),'#c5a459',Math.atan2(v,u))
 }
 paint(x0,z0,x0,z1);paint(x1,z0,x1,z1);paint(x0,z0,x1,z0);paint(x0,z1,x1,z1)
 for(let dir of [-1,1])for(let q=z0-6;q<=z1+6;q+=4){
  const xa=dir>0?x0+Math.max(0,z0-q):x0+Math.max(0,q-z1),xb=dir>0?x0+Math.min(x1-x0,z1-q):x0+Math.min(x1-x0,q-z0)
  if(xb>xa+.04)paint(xa,q+dir*(xa-x0),xb,q+dir*(xb-x0),.12)
 }
 // North side grey guard kiosk; lit interior behind recessed panes.
 B(ax,.045,az,dx+.42,.12,dz+.52,plinth)
 B(ax,.40,az,dx,.69,dz,graphite);B(ax,2.84,az,dx+.23,.62,dz+.2,'#53595b')
 B(ax,3.17,az,dx+.52,.12,dz+.43,'#373c3f')
 B(ax,1.57,az-dz/2+.11,dx,2.35,.20,'#444c4f')
 B(ax,1.61,az+dz/2-.11,dx,2.38,.20,'#444c4f')
 B(ax-dx/2+.10,1.59,az,.19,2.38,dz,'#4d5455')
 // Open reveal and recessed, independently shaded panes.
 const mull='#202932',bronze='#465155'
 const pane628=new T.MeshPhongMaterial({color:0x82aebf,specular:0xc0dce4,shininess:50,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide})
 const face=(x,y,z,w,h,mat)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.rotation.y=Math.PI/2;m.position.set(x,y,z);s.add(m);return m
 }
 function lit(col,em,night){
  const mat=new T.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:0,roughness:.88})
  gateFrontLamps.push({mat,night,day:0});return mat
 }
 const warmWall=lit(0xe9dfc9,0xffe2be,.74),coolWall=lit(0xd6e2e0,0xe6f0ff,.52)
 face(ax-1.65,1.635,az+2.21,4.5,1.86,warmWall)
 face(ax-1.65,1.635,az-2.22,4.35,1.86,coolWall)
 B(ax-.91,1.63,az+.25,1.53,1.91,.13,'#b9bab5')
 B(ax+.84,.89,az,1.16,.24,dz-.32,'#836d58')
 B(ax+1.44,.99,az,.08,.064,dz-.27,'#b5a88c')
 for(const q of [-2.75,1.68]){
  B(ax+.72,1.34,az+q,.094,.45,.75,mull)
  B(ax+.72,1.10,az+q,.12,.18,.09,mull)
  B(ax-.35,1.17,az+q+.29,.15,.78,.5,'#4a5554')
 }
 for(let i=0;i<7;i++)B(ax+.71,1.2,az+3.35+i*.094,.29,.38+.05*Math.cos(i),.082,[bronze,'#94634e','#bda077'][i%3])
 for(const q of [-3.22,1.5]){
  B(ax-1.56,1.87,az+q,.047,.61,.98,'#556267')
  face(ax-1.529,1.87,az+q,.88,.51,lit(0xccc4af,0xffead0,.32))
 }
 const breaks=[-4.46,-3.16,-1.97,-.56,.71,2.02,3.32,4.46]
 for(let i=1;i<breaks.length;i++){
  const w=breaks[i]-breaks[i-1],z=az+(breaks[i]+breaks[i-1])*.5
  face(fx-.085,1.635,z,w-.032,1.80,pane628)
  if(i===2||i===5)for(let k=0;k<(i===2?9:4);k++)
    B(fx-.19,2.48-k*.055,z,.064,.039,w-.05,'#9ca6a2')
  if(i!==4)B(fx-.024,1.25,z,.094,.071,w,mull)
 }
 for(const q of breaks)B(fx-.019,1.64,az+q,.134,1.86,.103,mull)
 for(const y of [.777,2.48])B(fx-.013,y,az,.156,.095,dz-.28,mull)
 B(fx+.044,.786,az,.26,.064,dz-.16,trim)
 B(fx+.133,2.58,az,.17,.044,dz-.11,graphite)
 for(let i=0;i<4;i++)sign('南门岗亭'[i],fx+.138,2.87,az+(1.5-i)*1.25,.61,.58,'#111820','transparent',Math.PI/2)
 for(let j=0;j<7;j++)B(fx+.012,.408,az-3.9+1.3*j,.035,.65,1.282,'#4b5051')
 for(let j=0;j<4;j++){
  const z=az+(j-1.5)*2.27
  B(129.38,.10,z,.43,.19,.43,plinth,0,tube)
  B(129.38,.35,z,.284,.284,.284,'#888b84',0,ball)
  obstacles.push([129.38,z,.30,.30])
 }
 walls.push([ax,az,dx/2+.15,dz/2+.16])
 plan.buildings.push([planRect(ax,az,dx,dz)])
 // Low school name wall opposite the kiosk. A generic round inset, not a copied seal.
 const sx=124.8,sz=67.2,sw=14.9
 B(sx,.12,sz,1.62,.24,sw+.36,'#a6a9a6')
 // Dressed stone and separately mounted, unlit lettering.
 B(sx,1.36,sz,1.09,2.67,sw,'#626469')
 for(let k=0;k<8;k++)for(let j=0;j<2;j++){
  B(sx+.56,.851+j*1.192,sz+(k-3.5)*sw/8,.058,1.184,sw/8-.012,['#959691','#93948f','#979895'][(k+j)%3])
 }
 B(sx,2.683,sz,1.24,.112,sw+.15,'#a6a9a6')
 B(sx,1.36,sz-7.29,1.30,2.75,.39,'#bdbeb9')
 B(sx+.58,.196,sz,.14,.24,sw,'#353738')
 const inkCanvas=document.createElement('canvas');inkCanvas.width=2048;inkCanvas.height=288
 const pen=inkCanvas.getContext('2d')
 pen.fillStyle='#fff';pen.font='bold 226px KaiTi, STKaiti, "Noto Serif CJK SC", serif';pen.textAlign='center';pen.textBaseline='middle'
 Array.from('福建技术师范学院').forEach((ch,i)=>{
  pen.save();pen.translate(128+256*i,148);pen.transform(.94,0,-.063,1,0,0);pen.fillText(ch,0,0,237);pen.restore()
 })
 const lettering=new T.CanvasTexture(inkCanvas);lettering.anisotropy=8
 for(let i=0;i<5;i++){
  const mat=new T.MeshStandardMaterial({map:lettering,alphaTest:.39,color:i===4?0xb51920:0x510d12,roughness:.62})
  if(i===4){
   mat.name='SouthGateName';mat.emissive.setHex(0xff1720);mat.emissiveIntensity=.32
   gateFrontLamps.push({mat,day:.32,night:1.12})
  }
  face(sx+.594+i*.016,1.415+i*.012,sz-.96+i*.008,10.62,1.46,mat)
 }
 const badge=(rad,x,col)=>{
  const m=new T.Mesh(new T.CircleGeometry(rad,64),new T.MeshStandardMaterial({color:col,roughness:.55}))
  m.rotation.y=Math.PI/2;m.position.set(sx+x,1.46,sz+5.30);s.add(m)
 }
 badge(.795,.605,0x626765);badge(.758,.625,0xc6c6bf);badge(.568,.643,0x878989)
 walls.push([sx,sz,.64,sw/2+.11]);plan.buildings.push([planRect(sx,sz,1.09,sw)])
 // Folded/retracted screen sections on the sides: preserve the main walk-through.
 function fence(x,a,b){
  for(let i=0;i<=Math.ceil((b-a)/.78);i++){
   const z=a+i*.78
   if(z>b+.06)break
   B(x,.52,z,.085,1.04,.08,'#727d7b');B(x,.075,z,.14,.15,.14,graphite,0,ball)
   if(z+.78>b+.06)continue
   for(const rev of [-1,1])oriented(tube,'#747d79',new V(x+rev*.032,.16,z+(rev<0?.78:0)),new V(x+rev*.032,.92,z+(rev<0?0:.78)),.038)
  }
  obstacles.push([x,(a+b)/2,.21,(b-a)/2])
 }
 fence(127.05,24.5,33.8);fence(127.05,50.2,59.6)
 for(const z of [33.9,50.1]){
  B(127.05,.62,z,.58,1.24,.61,graphite);B(127.37,.97,z,.12,.115,.29,'#92735d')
 }
 // Irregular planting on the existing pairs of treads.
 let shrubSeed=628
 const rnd=()=> (shrubSeed=shrubSeed*16807%2147483647)/2147483647
 for(const c of [27.12,52.32])for(const side of [-1,1]){
  const pitch=gatePitch(c)
  for(let j=0;j<20;j+=2){
   const x=gateHead(c)+(j+1)*pitch,z=c+side*3.96,h=(20-j)*5.45/20
   B(x,h+.103,z,2*pitch-.015,.206,1.13,'#515644')
   B(x,h+.14,z+side*.567,2*pitch,.27,.062,'#deded7')
   const top=.19+.16*rnd()+.065*Math.sin(j+c)
   for(let i=0;i<8;i++){
    const px=x+(rnd()-.5)*pitch*1.35,pz=z+(rnd()-.5)*.76
    const size=.17+rnd()*.14
    B(px,h+.19+top*.42,pz,size,top*(.54+.36*rnd()),size*1.17,['#446431','#5e7536','#364e28'][i%3],rnd()*3,ball)
    B(px,h+.20+top*.91,pz,.54+rnd()*.21,.45+rnd()*.19,1,['#759347','#607f40','#4f6835'][i%3],rnd()*6.28,tuft)
   }
  }
 }
 // Local spill is confined by distance, no changes to ambient light.
 for(const [x,y,z,power,reach,color] of [[127.7,3.4,66.9,31,10,0xffebcf],[126,2.36,20.7,4,4,0xffe5c5],[126,2.36,16.5,3,4,0xddecff],[104,7,29,73,13,0xffdfba],[104,7,51,73,13,0xffdfba]]){
  const lamp=new T.PointLight(color,0,reach,2)
  lamp.position.set(x,y,z);s.add(lamp);gateSpill.push([lamp,power])
 }
}

// User observation: stair around lift, with 1F on stair head. Only the
// circulation relationship is confirmed; angles, count and dimensions are illustrative.
let cx=X(236),cz=Z(392)

// Two passes on a single convex shell keep the rear surface behind the front.
const shaft=3.28,half=shaft/2,qySteel='#567e86',qyTrim='#c4dadc'
const shaftBottom=5.45,shaftTop=11.61,shaftHeight=shaftTop-shaftBottom,shaftCenter=(shaftTop+shaftBottom)/2
const shellGeo=new T.BoxGeometry(shaft,shaftHeight,shaft)
for(const side of [T.BackSide,T.FrontSide]){
 const pane=new T.Mesh(shellGeo,new T.MeshPhongMaterial({color:0x73d9dc,specular:0xcafaff,shininess:42,opacity:side===T.BackSide?.14:.27,transparent:true,depthWrite:false,side}))
 pane.position.set(cx,shaftCenter,cz);pane.renderOrder=side===T.BackSide?1:2;s.add(pane)
}
for(let i of [-1,1]){
 for(let j of [-1,1]){
  B(cx+i*half,shaftCenter,cz+j*half,.115,shaftHeight,.115,qySteel)
  B(cx+i*1.10,shaftCenter,cz+j*.83,.047,shaftHeight,.047,Dk)
  B(cx+i*3.04,2.67,cz+j*3.04,.37,5.34,.37,W)
 }
 B(cx,shaftCenter,cz+i*1.28,.15,shaftHeight,.12,Dk)
 B(cx,shaftCenter,cz+i*1.36,.23,shaftHeight,.048,qyTrim)
 B(cx,shaftCenter,cz+i*half,.054,shaftHeight,.06,qySteel)
 for(let y of [5.51,8.42,11.54]){
  B(cx,y,cz+i*half,shaft,.115,.10,qySteel)
  B(cx+i*half,y,cz,.10,.115,shaft,qySteel)
  B(cx,y,cz+i*1.47,.24,.14,.31,qySteel)
 }
}
B(cx,11.68,cz,3.77,.14,3.77,W)
B(cx,11.78,cz,3.48,.06,3.48,qyTrim)
plan.buildings.push([Array.from({length:24},(_,i)=>[cx+5.04*Math.cos(i*Math.PI/12),cz+5.04*Math.sin(i*Math.PI/12)])])
const ringPoint=(a,r)=>[cx+r*Math.cos(a),cz-r*Math.sin(a)]
sector(0,Math.PI*2,5.45,.25,W,1.65,4.96)
// Discrete arc treads within the tower. No extension to the ground lane or roof.
function sector(a,b,y,h,col,ri=2.34,ro=5.04){
 const path=new T.Shape(),n=Math.max(1,Math.ceil((b-a)/.085))
 for(let i=0;i<=n;i++){
  const [x,z]=ringPoint(a+(b-a)*i/n,ro)
  if(i)path.lineTo(x,-z);else path.moveTo(x,-z)
 }
 for(let i=n;i>=0;i--){const [x,z]=ringPoint(a+(b-a)*i/n,ri);path.lineTo(x,-z)}
 path.closePath()
 const g=new T.ExtrudeGeometry(path,{steps:1,depth:h,bevelEnabled:false})
 g.rotateX(-Math.PI/2);g.translate(0,y-h,0);finish(g,col)
}
function railArc(r,a,b,start,end){
 const n=Math.max(1,Math.ceil((b-a)*r/.52))
 for(let k=0;k<n;k++){
  const t=k/n,u=(k+1)/n,[x,z]=ringPoint(a+t*(b-a),r),[X,Z]=ringPoint(a+u*(b-a),r),h=start+t*(end-start),H=start+u*(end-start)
  B(x,h+.54,z,.064,1.08,.064,M,0,tube)
  for(let off of [.39,.73,1.045])oriented(tube,off>1?W:M,new V(x,h+off,z),new V(X,H+off,Z),off>1?.056:.034)
 }
}
for(let i=0;i<18;i++){
 let a=.85+i*.1,b=a+.1,y=5.45+(i+1)*.17
 sector(a,b,y,y-5.45,'#b9c1c1')
 const [x,z]=ringPoint(a+.004,3.68)
 B(x,y+.004,z,2.56,.009,.038,W,a+.004)
}
sector(2.65,3.59,8.51,3.06,L)
railArc(4.96,.85,2.65,5.54,8.60);railArc(2.57,.85,2.65,5.54,8.60)
railArc(4.96,.73,.85,5.45,5.45)
railArc(4.96,2.65,2.71,8.51,8.51)
railArc(4.96,3.416,3.59,8.51,8.51)
for(let [a,h] of [[3.59,8.51],[.018,5.45]]){
 let [x,z]=ringPoint(a,3.72)
 B(x,h+.51,z,2.63,1.03,.09,M,a)
 B(x,h+1.05,z,2.68,.083,.15,W,a)
}
for(let i=0;i<14;i++){
 const a=3.61+i*.19,[x,z]=ringPoint(a,4.64)
 B(x,6.87,z,.141,3.02,.14,M,a)
 B(x,8.35,z,.94,.24,.36,W,a-Math.PI/2)
}
function liftFront(x,y,z,side,label){
 const h=(u,v,t,d,w,k,col)=>B(x+side*u,y+v,z+t,d,k,w,col)
 for(let i of [-1,1])h(-.37,1.49,i*1.25,.84,.095,2.98,qyTrim)
 h(.044,1.18,0,.065,2.13,2.36,qySteel)
 for(let s of [-1,1]){
  h(.102,1.16,s*.471,.064,.92,2.27,'#acc7c9')
  h(.119,1.21,s*1.059,.126,.105,2.42,'#d6e0e1')
  h(.136,1.15,s*1.38,.061,.211,.44,'#233b45')
  h(.177,1.162,s*1.38,.035,.083,.083,warm)
 }
 h(.129,2.363,0,.135,2.22,.084,'#e1e3dd')
 h(.29,.021,0,.491,2.22,.045,'#596c75')
 h(.146,2.99,0,.32,3.72,.102,'#d9dedc')
 sign(label,x+.126*side,y+2.682,z,2.64,.443,'#f9f8ee','#154249',side*Math.PI/2)
}
liftFront(73.45,8.51,40.84,-1,'青云梯  ·  桥面层')
liftFront(78.21,5.45,40.25,1,'青云梯  ·  1F')
// Close the short gap between the east outlet and the existing stair landing.
// No connection directly to the grade-separated drive beneath.
B(83.02,5.247,39.56,7.50,.39,3.32,L)
for(let v of [-1,1]){
 B(83.27,5.987,39.56+v*1.61,6.83,.99,.108,M)
 B(83.27,6.51,39.56+v*1.61,6.83,.078,.163,W)
}
plan.links.push([[43.2,40.8],[46.8,38.4],3.16],[[46.8,38.4],[70.55,40.84],3.16])
for(let a of [[106,386],[165,385]]){let [x,z]=xy(a);B(x,4,z,.49,8,.49,W,0,tube);walls.push([x,z,.65,.65,8])}
}



{
// Roof segments picked on reference projection, adjusted to visible bases.
function build(u,v,U,V,d,n,dorm=true,number=0){
let [x,z]=pt((u+U)/2,(v+V)/2),ang=Math.atan2(v-V,U-u),w=Math.hypot(u-U,v-V)*scale
let old=B,C=Math.cos(ang),S=Math.sin(ang)
let start=walls.length
B=(a,y,b,l,h,f,col,r=0,geo=cube)=>old(x+C*a+S*b,y,z-S*a+C*b,l,h,f,col,ang+r,geo)
gallery(0,0,w,d,n,dorm)
plan.buildings.push([planRect(x,z,w,d,ang)])
if(number){
 const offsets={1:[0,-18],2:[-4,-17],3:[-4,18],4:[-10,10],5:[-17,14],6:[-26,-1],7:[25,8]}
 const put=campusNumber('求真'+number,x,z,ang)
 for(const side of [-1,1]){
  const b=side*(d/2+1.39),u=w*.17
  put(x+C*u+S*b,n*3.35-1.67,z-S*u+C*b,ang+(side<0?Math.PI:0))
  const end=side*(w/2+.29)
  put(x+C*end,(n-1)*3.35-.06,z-S*end,ang+side*Math.PI/2)
 }
 plan.labels.push(['求真'+number,x,z,...offsets[number],'qiu'])
}
if(dorm){
B(w*.17,n*1.69,0,4.8,n*3.38,d+2.7,'#8995a1')
for(let j=0;j<=n;j++)B(w*.17,j*3.35,0,4.94,.24,d+2.86,white)
for(let side of [-1,1])Array.from('求真园').forEach((t,i)=>{let a=w*.17,b=side*(d/2+1.47);sign(t,x+a*C+b*S,n*2.65-i*1.7,z-a*S+b*C,1.4,1.5,white,'transparent',ang+(side<0?Math.PI:0))})}
walls.splice(start)
if(number===2||number===3){
 const dir=number===2?1:-1,t=w*.17,face=d/2+1.53
 B(t,1.47,dir*face,4.4,2.93,.159,'#294451')
 B(t,2.96,dir*(face+.55),4.96,.133,1.45,slate)
 for(const side of [-1,1]){
  B(t+side*.86,1.33,dir*(face+.09),1.65,2.51,.06,'#517483')
  B(t+side*.12,1.26,dir*(face+.15),.045,.68,.056,light)
 }
 walls.push([x+C*t+S*dir*face,z-S*t+C*dir*face,2.23,.27])
}
if(number===3){
 const t=w/2-2.4,b=-d/2-1.58
 B(t,16.47,b,3.28,9.35,.19,'#63737d')
 Array.from('求真园③').forEach((ch,i)=>sign(ch,x+C*t+S*(b-.12),19.5-i*2.04,z-S*t+C*(b-.12),1.87,1.96,'#ffffff','transparent',ang+Math.PI))
}
B=old
for(let i=0;i<w;i+=1.6)for(let j=0;j<d;j+=1.6){
let a=i-w/2+.8,b=j-d/2+.8;walls.push([x+a*C+b*S,z-a*S+b*C,1.18,1.18])}}
baseY=bankTop
build(41,745,200,787,14,8,true,2);build(143,853,307,846,13,8,true,3);baseY=0;build(317,927,489,895,13,8,true,4)
build(391,1036,552,969,13,8,true,5);build(407,1180,570,1079,13,8,true,6);build(570,1210,685,1036,13,8,true,7)
build(350,699,502,677,13,7,true,1)
build(650,492,631,566,25,3,false);build(629,565,629,639,17,3,false);build(629,628,637,705,28,3,false)
// Dining side, schematic exterior entry at the existing low road datum.
{
 const fx=-47.47,fz=112
 B(fx,2.77,fz,.60,5.54,7.6,'#515969')
 B(fx-.38,1.96,fz,.23,3.86,5.6,'#293b44')
 B(fx-.91,5.51,fz,2.42,.155,8.1,slate)
 B(fx-1.1,5.41,fz,1.84,.04,7.72,light)
 for(const side of [-1,1]){
  B(fx-.56,1.8,fz+side*1.11,.05,3.57,2.16,'#54798b')
  B(fx-.635,1.48,fz+side*.15,.056,.99,.047,steel)
  B(fx-.53,1.84,fz+side*2.58,.068,3.71,.11,warm)
 }
 B(fx-.53,3.74,fz,.08,.12,5.25,warm)
 sign('求 真 园',fx-.337,4.75,fz,4.92,1.01,white,'transparent',-Math.PI/2)
 sign('食 堂',fx-.55,4.10,fz,2.19,.56,white,'transparent',-Math.PI/2)
 walls.push([fx-.21,fz,.54,3.8])
}

plan.track=[-34,181,46,92];
surface(...plan.track,b=>{
for(let i=0;i<=5;i++){let q=i*28+6;b.beginPath();b.roundRect(q,q,1024-2*q,2048-2*q,512-q);b.fillStyle=i===5?'#8c9a58':'#199edf';b.fill();b.strokeStyle='white';b.lineWidth=3;b.stroke()}
for(let i=0;i<55000;i++){b.fillStyle=i%2?'#aab665':'#83904c';b.fillRect(172+R()*680,431+R()*1175,2,4)}})
for(let n=-1;n<=1;n++){
let x=-115+n*17.42,z=158-n*2.95
plan.courts.push(planRect(x,z,17.3,31,.17))
surface(x,z,17.3,31,b=>{b.fillStyle='#269dce';b.fillRect(0,0,1024,2048);b.strokeStyle='white';b.lineWidth=6;b.strokeRect(40,80,944,1888);b.strokeRect(40,1023,944,2)
for(let a of [80,1968]){b.fillStyle='#aadce1';b.fillRect(355,a,314,a===80?372:-372);b.strokeRect(355,a,314,a===80?372:-372);b.beginPath();b.arc(512,a,426,0,7);b.stroke()}b.beginPath();b.arc(512,1024,136,0,7);b.stroke()})
s.children.at(-1).rotateZ(.17)
for(let f of [-1,1]){
 const az=.17,g='#246550'
 const frame=(t,r,y,w,h,d,color)=>B(x+t*Math.cos(az)+f*r*Math.sin(az),y,z-t*Math.sin(az)+f*r*Math.cos(az),w,h,d,color,az)
 frame(0,14.76,1.61,.22,3.18,.23,g)
 frame(0,14.74,.33,.44,.64,.51,g)
 frame(0,14.06,3.26,.19,.19,1.47,g)
 frame(0,13.45,3.48,1.84,1.073,.076,'#aac8c1')
 for(let side of [-1,1]){
  frame(.913*side,13.384,3.48,.053,1.098,.067,g)
  frame(0,13.384,3.48+side*.529,1.855,.056,.067,g)
  frame(.29*side,13.352,3.305,.036,.47,.021,white)
  frame(0,13.352,3.305+side*.225,.596,.033,.021,white)
 }
 const rim=new T.Mesh(new T.TorusGeometry(.229,.019,6,22),new T.MeshStandardMaterial({color:'#cb552c'}))
 rim.rotation.x=Math.PI/2;rim.position.set(x+f*13.061*Math.sin(az),3.074,z+f*13.061*Math.cos(az))
 s.add(rim)
 const cords=new T.Mesh(new T.CylinderGeometry(.214,.133,.38,10,2,true),new T.MeshBasicMaterial({color:0xf2eadb,wireframe:true,transparent:true,opacity:.61}))
 cords.position.copy(rim.position);cords.position.y-=.202;s.add(cords)
 obstacles.push([x+f*14.76*Math.sin(az),z+f*14.76*Math.cos(az),.36,.36])
}}
{
 const az=.17,green='#214e40'
 const court=(u,v)=>[-115+u*Math.cos(az)+v*Math.sin(az),158-u*Math.sin(az)+v*Math.cos(az)]
 const mesh=document.createElement('canvas');mesh.width=mesh.height=256
 let k=mesh.getContext('2d');k.strokeStyle='#254e44';k.lineWidth=1.7;k.beginPath()
 for(let i=-256;i<=512;i+=24){k.moveTo(i,0);k.lineTo(i+256,256);k.moveTo(i,0);k.lineTo(i-256,256)}
 k.stroke()
 const wire=new T.CanvasTexture(mesh);wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.colorSpace=T.SRGBColorSpace
 function fence(a,b){
  const [x,z]=court(...a),[X,Z]=court(...b),ang=-Math.atan2(Z-z,X-x),w=Math.hypot(X-x,Z-z),n=Math.ceil(w/3.1)
  let tex=wire.clone();tex.repeat.set(w/2.18,1.68);tex.needsUpdate=true
  const panel=new T.Mesh(new T.PlaneGeometry(w,3.57),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide}))
  panel.position.set((x+X)/2,1.9,(z+Z)/2);panel.rotation.y=ang;s.add(panel)
  for(let y of [.15,2.61,3.7])B((x+X)/2,y,(z+Z)/2,w,.069,.078,green,ang)
  for(let i=0;i<=n;i++)B(x+(X-x)*i/n,1.86,z+(Z-z)*i/n,.097,3.78,.097,green,ang)
  let m=Math.ceil(w/.55)
  for(let i=0;i<m;i++)obstacles.push([x+(X-x)*(i+.5)/m,z+(Z-z)*(i+.5)/m,.435,.435])
 }
 for(let f of [-1,1]){
  fence([-27.4,16.72*f],[27.4,16.72*f])
  for(let u of [-24,0,24]){
   let [x,z]=court(u,f*17.22)
   B(x,5.33,z,.099,10.66,.099,'#e6e8e3',0,cyl)
   B(x,10.6,z,1.82,.102,.26,slate,az)
   for(let a of [-.64,0,.64])B(x+a*Math.cos(az),10.58,z-a*Math.sin(az)-f*.163,.55,.42,.156,light,az)
   obstacles.push([x,z,.35,.35])
  }
  for(let b of [-1,1])fence([f*27.4,b*3.15],[f*27.4,b*16.68])
 }
}
}

for(let [x,z] of [[-55,-27],[-55,-6],[-49,21],[19,25],[-64,35],[-73,97],[-53,96],[9,165],[-61,195],[-69,191],[-201,147],[-169,171.7],[-132,203],[-170,221],[-28,238],[-12,253],[28,21],[30,3],[28,-26]]){
baseY=Math.max(groundY(x,z),dormY(x,z));tree(x,z)}
for(let [coords,w] of roads){
if(w<6)continue
for(let i=2;i<coords.length;i+=8){
let x=coords[i],z=coords[i+1],a=Math.atan2(x-coords[i-2],z-coords[i-1]);x+=Math.cos(a)*(w*.5+2.1);z-=Math.sin(a)*(w*.5+2.1)
if(walls.some(([u,v,W,H])=>Math.abs(x-u)<W+2&&Math.abs(z-v)<H+2))continue
baseY=Math.max(groundY(x,z),dormY(x,z))
if(i%32===2){if(x>81&&x<110&&z>16&&z<67)continue;B(x,3.1,z,.076,6.2,.076,slate,0,cyl);B(x,6.2,z,1.4,.14,.39,light,a)}
else if(R()<.68)tree(x,z)}}
baseY=0
for(let j=0;j<540;j++){
let x=-83-R()*182,z=R()*64+8
let y=Math.min((-x-60)/110,(z-1)/60,(89-z)/36,1)*(54+9*Math.cos(z/18)+6*Math.sin(x/21))
B(x,groundY(x,z)+y,z,4.6,3+R()*4,5.2,['#416b35','#3b7948','#567339','#385d3b'][j%4],R(),ball)}

// Two adjoining grade patches. The stair uses the same intervals as the walk solver.
{
 const stone='#b7b4a8',cap='#d4d0c2',rail='#43525b'
 function groundPatch(x0,x1,z0,z1,head,step){
  const g=new T.PlaneGeometry(x1-x0,z1-z0,Math.ceil((x1-x0)/step),Math.ceil((z1-z0)/step))
  g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,dormY(pos.getX(i),pos.getZ(i),head)-.054)
  g.computeVertexNormals()
  const grass=new T.Mesh(g,new T.MeshStandardMaterial({color:'#799450'}))
  grass.receiveShadow=true;s.add(grass)
 }
 groundPatch(-270,-163,119,151,true,1)
 groundPatch(-163,-140,119,151,true,.25)
 groundPatch(-270,-150.5,151,204,false,1)
 function pave(x0,x1,z0,z1,y=bankTop,col='#cec7bb'){
  B((x0+x1)/2,y-.066,(z0+z1)/2,x1-x0,.132,z1-z0,col)
 }
 pave(-235,-150.5,166,170)
 pave(-155,-150.5,151,166)
 pave(-155,-146.5,149.9,151)
 pave(-156,-150.5,170,174)
 pave(-218.5,-213.5,161.8,166)
 pave(-177,-172,170,174.4)
 pave(-231,-219,170,175)
 // Solid parapet between the high walk and the low court lane.
 function wall(x,a,b,h,extra){
  const y=h+extra
  B(x,(y-.12)/2,(a+b)/2,.20,y+.12,b-a,stone)
  B(x,y+.033,(a+b)/2,.25,.066,b-a,cap)
  obstacles.push([x,(a+b)/2,.36,(b-a)/2+.05])
 }
 wall(-150.5,151,189,bankTop,.51)
 wall(-146.5,151,155,1.2,.67)
 wall(-146.5,155,164,1.2,.20)
 wall(-146.5,164,168,1.2,.02)
 for(let i=0;i<12;i++)B(-150.58,(2.4-i*.2)/2,189.125+i*.25,.16,2.4-i*.2,.25,stone)
 for(let i=0;i<8;i++){
  const x=-146.375+i*.25,h=dormY(x,151)
  B(x,h/2,150.97,.25,h+.05,.06,stone)
 }
 for(const [a,b,y] of stairRuns){
  const len=b-a
  B(stairX,(y-.166)/2,(a+b)/2,4,y+.074,len,stone)
  B(stairX,y-.026,(a+b)/2,3.98,.052,len-.007,cap)
  if(len<1)B(stairX,y+.001,b-.059,3.8,.005,.04,'#776f63')
 }
 for(let i=0;i<8;i++){
  const z=151.25+i*.5,y=courtBankY(stairX,z)
  B(-146.5,y/2+.24,z,.204,y+.48,.5,stone)
 }
 for(const [x,a,b] of [[-150.5,151,174],[-146.5,151,155]]){
  for(let z=a;z<b;z++){
   const level=q=>x===-150.5?3.53:3.39-(q-151)*.3
   B(x,level(z)-.265,z,.052,.53,.052,rail)
   oriented(branchGeo,rail,new V(x,level(z),z),new V(x,level(z+1),z+1),.052)
  }
 }
 // The court gate remains reachable from the bottom landing.
 pave(-150.5,-145,168,172,0)
 for(let i=0;i<7;i++)B(-152.6,2.401,151.7+i*2.06,4.05,.005,.026,'#a19989')
 // Pedestrian branch off the dining-side road, level all the way to both entrances.
 pave(-165,-160,145,166)
 pave(-160,-155,151,155)
 for(let x=-233;x<-151;x+=3)B(x,2.401,168,.028,.005,3.9,'#a29b88')
 // Road-facing red-brown collection shelter and the non-walkable concrete lattice bank.
 const hx=-225,hz=176.2,roof='#424c57',brick='#954737'
 const H=(x,y,z,w,h,d,c)=>B(hx+x,bankTop+y,hz+z,w,h,d,c)
 H(0,.055,0,7.24,.11,3.28,stone)
 H(0,1.39,1.28,6.53,2.6,.17,brick)
 for(let side of [-1,1]){
  H(3.16*side,1.39,0,.18,2.60,2.7,brick)
  H(side*3.09,1.42,-1.35,.19,2.72,.17,cap)
  const roofPanel=new T.Mesh(new T.BoxGeometry(7.06,.127,1.95),new T.MeshStandardMaterial({color:roof}))
  roofPanel.position.set(hx,bankTop+2.99,hz+side*.89);roofPanel.rotation.x=side*.405
  roofPanel.castShadow=roofPanel.receiveShadow=true;s.add(roofPanel)
  for(let i=-14;i<=14;i++)oriented(branchGeo,'#69747b',new V(hx+i*.244,5.86,hz),new V(hx+i*.244,5.1,hz+1.79*side),.03)
  for(let i=0;i<17;i++){
   const z=(i-8)*.15,h=.71-Math.abs(z)*.43
   H(side*3.15,2.66+h/2,z,.17,h,.152,brick)
  }
 }
 H(0,3.414,0,7.2,.13,.15,roof)
 // From across the road: open bay and exterior bins on the viewer’s left.
 const F=(x,...args)=>H(-x,...args)
 F(1.35,.70,-1.32,3.43,1.30,.15,brick)
 F(1.35,2.19,-1.33,3.42,.94,.17,brick)
 F(-.362,1.4,-1.34,.13,2.7,.19,cap)
 F(-1.72,2.49,-1.35,2.68,.36,.16,cap)
 for(let i=0;i<4;i++){
  F(.09+i*.82,1.52,-1.31,.74,.41,.14,'#273f42')
  F(.09+i*.82,1.72,-1.43,.75,.06,.26,roof)
 }
 sign('生活垃圾分类收集屋',hx-1.35,4.53,hz-1.43,3.14,.44,'#fff4d4','transparent',Math.PI)
 F(-1.69,2.268,-1.19,2.45,.057,.17,light)
 for(let i=0;i<6;i++){
  const x=i<3?-2.66+i*.77:-4.08-(i-3)*.81
  F(x,.58,-.67,.67,.92,.69,['#295346','#34576c','#4a4e51'][i%3])
  F(x,1.06,-.67,.73,.11,.77,'#263939')
  F(x,.68,-1.02,.30,.18,.018,'#d5d6c8')
 }
 obstacles.push([hx,hz,3.57,1.75],[hx+4.85,hz-.67,1.34,.62])
 const gridX=-230,run=8,rise=5.7
 const bank=new T.Mesh(new T.BoxGeometry(25,.28,Math.hypot(run,rise)),new T.MeshStandardMaterial({color:'#637b43'}))
 bank.rotation.x=-Math.atan2(rise,run);bank.position.set(gridX,2.4+rise/2-.13,183)
 bank.receiveShadow=true;s.add(bank)
 for(let i=-5;i<=5;i++)oriented(branchGeo,stone,new V(gridX+i*2.5,2.44,179),new V(gridX+i*2.5,8.14,187),.118)
 for(let j=0;j<=4;j++)B(gridX,2.47+j*rise/4,179+2*j,25,.148,.15,cap)
 const sideShape=new T.Shape()
 sideShape.moveTo(0,0);sideShape.lineTo(-run,0);sideShape.lineTo(-run,rise);sideShape.closePath()
 const bankCore=new T.ExtrudeGeometry(sideShape,{depth:24.95,bevelEnabled:false})
 bankCore.rotateY(Math.PI/2);bankCore.translate(gridX-12.475,2.32,179)
 s.add(new T.Mesh(bankCore,new T.MeshStandardMaterial({color:'#607443'})))
 obstacles.push([gridX,183,12.85,4.27])
}
//沧浪水：dry channel cue only, following local existing ground, never changing floorAt.
{
 // Registered by the white bridge crossing and arena-side round tower in the aerial.
 // Finish on either side of the confirmed crossing; not a surveyed waterline.
 const way=[[51.2,17],[54.1,23],[57.8,32],[59.7,40],[59.1,47],[55.8,55],[50.6,62],[44.7,68],[37,74]]
 const curve=new T.CatmullRomCurve3(way.map(([x,z])=>new V(x,0,z)))
 const pts=curve.getSpacedPoints(310)
 function ribbon(l,r,d,col,start=0,end=pts.length){
  const a=[],ind=[],widthSteps=Math.max(1,Math.ceil((r-l)/.13)),row=widthSteps+1
  for(let i=start;i<end;i++){
   const p=pts[i],t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
   for(let k=0;k<=widthSteps;k++){
    const off=l+(r-l)*k/widthSteps,x=p.x+t.z*off,z=p.z-t.x*off
    a.push(x,localTurf(x,z)+d,z)
    if(i>start&&k>0){
     const q=(i-start)*row+k
     // Leave the existing under-bridge column footing visible, not painted over.
     if(Math.hypot(x-58.8,z-39.6)>.80)ind.push(q-row-1,q-1,q-row,q-row,q-1,q)
    }
   }
  }
  const geo=new T.BufferGeometry;geo.setIndex(ind);geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals()
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.93,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));o.receiveShadow=true;s.add(o)
 }
 ribbon(-1.75,1.75,.054,'#b9b5a7')
 ribbon(-1.91,-1.69,.076,'#d7d2c4')
 ribbon(1.69,1.91,.076,'#d7d2c4')
 // Patchy darker inset, not blue or a physical water level.
 ribbon(-.48,.64,.059,'#999e90',130,181)
 ribbon(-.58,.49,.059,'#9fa197',215,266)
}
const bridgePiers=[]
for(let i=0;i<walk.length;i++){
let v=walk[i];if(i%10===0){
 let grade=groundY(v.x,v.z),soffit=8.115,gap=soffit-grade
 if(gap>.29){
  let bottom=grade-.24
  B(v.x,(soffit+bottom)/2,v.z,.32,soffit-bottom,.32,steel)
  B(v.x,soffit-.125,v.z,.78,.25,.78,stone)
  B(v.x,grade-.055,v.z,.73,.34,.73,stone)
  bridgePiers.push([v.x,v.z,grade,soffit,gap])
 }
}
// surveyed extent unavailable. Keep original 141 centre samples. Both edges use
// shared miters; at the fold close the inside at the measured model intersection.
if(i%10===0&&groundY(v.x,v.z)<6.0)walls.push([v.x,v.z,.43,.43,8.10])
}
walk.push(new V(43.2,0,40.8),new V(46.8,0,38.4),new V(70.55,0,40.84))
const qySpur=[[8.22,56.18],[-1.93,60.12],[-4.12,66.34]]
const qySides=[]
function qyEdge(i,side){
 const q=walk[i]
 function perp(a,b){
  const u=b.x-a.x,v=b.z-a.z,d=Math.hypot(u,v)
  return [v/d,-u/d]
 }
 const l=perp(walk[Math.max(0,i-1)],walk[Math.max(1,i)])
 const r=perp(walk[Math.min(i,walk.length-2)],walk[Math.min(i+1,walk.length-1)])
 const f=side*1.66/(1+l[0]*r[0]+l[1]*r[1])
 return [q.x+(l[0]+r[0])*f,q.z+(l[1]+r[1])*f]
}
function qyRail(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),ang=Math.atan2(dx,dz)
 const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
 B(x,9.021,z,.113,1.03,d+.018,'#acb7b8',ang)
 B(x,9.565,z,.177,.092,d+.026,'#eef0ed',ang)
 B(x,8.36,z,.15,.225,d+.018,'#e3e5df',ang)
}
for(let side of [1,-1]){
 let edge=[]
 for(let i=0;i<walk.length;i++){
  if(side===-1&&i>=74&&i<=85){
   // Intersection of the two kept 1.66 m mitered edges, not the old segmented rail.
   if(i===74)edge.push([13.174720922096094,35.90307815788019])
   continue
  }
  if(i>=75&&i<=84){
   if(i===75)edge.push([19.45,30.72],[21.65,34.77])
   continue
  }
  // Original overhead reference shows an elevated restaurant spur, not a ground staircase.
  if(side===-1&&i>=107&&i<=110){
   if(i===107)edge.push([-3.19,58.83],[-5.7,65.85],[-2.61,66.97],[-.59,61.4])
   continue
  }
  if(i===141)edge.push(side===1?[42.44,39.32]:[43.99,42.27])
  else if(i===142)edge.push(side===1?[46.44,36.68]:[47.25,40.12])
  else if(i===143)edge.push([70.86,40.84-side*1.66])
  else edge.push(qyEdge(i,side))
 }
 for(let i=1;i<edge.length;i++)qyRail(edge[i-1],edge[i])
 qySides.push(edge)
}
qyRing=qySides[0].concat(qySides[1].slice().reverse())
{
 const sh=new T.Shape(qyRing.map(([x,z])=>new T.Vector2(x,-z)))
 const g=new T.ExtrudeGeometry(sh,{depth:.395,bevelEnabled:false,steps:1})
 g.rotateX(-Math.PI/2);g.translate(0,8.115,0)
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:'#d3c8b7',roughness:.89}))
 o.castShadow=o.receiveShadow=true;s.add(o)
}
for(let [x,z] of [[-1.93,60.12],[-4.12,66.34]]){
 B(x,4.02,z,.48,8.19,.48,steel);walls.push([x,z,.52,.52,8.11])
 B(x,7.99,z,1.02,.25,1.02,stone)
}
sign('食堂方向 · 接口待核',-4.13,9.19,66.12,2.41,.43,'#ffffff','#225658',Math.PI+.345)
roads.push([walk.flatMap(q=>[q.x,q.z]),3.32,true])
// peripheral silhouettes and vegetation, for context only
for(let i=0;i<38;i++){
let x=200*Math.sin(i*2.4)-30,z=i%3? -208-R()*85:399+R()*44
B(x,-17,z,91,42+R()*62,94,'#466f64',R(),ball)}
for(let [x,z] of [[-91,-163],[-56,-168],[-22,-150],[4,-118],[22,-149],[54,-103]]){
let h=61+R()*23
B(x,h/2,z,20,h,18,'#bcb6af')
for(let k=3;k<h-1;k+=3.25){
 B(x,k,z,20.19,1.86,18.146,'#6b7c84')
 B(x,k-.97,z,20.31,.18,18.37,white)
}
for(let k=-8;k<10;k+=3)B(x+k,h/2,z,1.12,h,18.32,stone)
for(let k=-8;k<9;k+=3)B(x,h/2,z+k,20.33,h,1.31,stone)}
for(let j=0;j<3;j++)for(let i=0;i<7;i++){
let x=61+j*30-i*5,z=171+i*20+j*3
B(x,4,z,15,8,17,stone,.67)
B(x,8.2,z,16,.5,18,'#835e53',.67)}
for(let [x,z] of [[-79,-71],[-128,-93],[-141,-98],[-90,-120],[-166,-87],[-153,-73],[-118,-93],[-37,-53],[-63,-65],[-63,-78],[-107,-92],[-43,-87],[-98,-108],[-85,-88]]){
baseY=Math.max(groundY(x,z),dormY(x,z))
if(!walls.some(([a,b,w,h])=>Math.abs(a-x)<w+2&&Math.abs(b-z)<h+2)){
tree(x,z);bench(x,z+1.8);B(x,.19,z,3,.38,2.2,stone);B(x,.4,z,2.8,.12,2,pine)}}
baseY=0
B(126,.006,42,19,.049,20,'#d5d2c7')
B(102,.006,42,47,.05,29,'#d5d2c7')
for(let v of [-1,1])for(let n=0;n<6;n++){let x=111+4*n,z=42+v*10.5;obstacles.push([x,z,1.52,1.52])
B(x,.22,z,2.6,.44,2.6,stone);B(x,.68,z,1.17,.64,1.17,'#569339',0,ball)}
// Gate frontage inferred from school panorama off6. Beyond the campus is only visual context.
{
 const pavement='#d2cfc4',stoneEdge='#c9ccc4',road='#56606a',pathEdge='#a6a9a4'
 // Two apron halves follow the unequal wings; retain existing solid / hole asymmetry.
 B(111.6,-.043,91,36.6,.126,70,pavement)
 B(109.4,-.044,1.36,39.9,.126,53.38,pavement)
 B(129.32,-.027,42,11.1,.082,160,'#c8c3b6')
 B(141.25,-.013,42,14.65,.084,264,road)
 B(151.36,-.015,42,5.68,.084,264,pavement)
 B(132.87,.024,42,2.45,.025,10.2,road)
 roads.push([[141.25,-90,141.25,174],14.65],[[78,42,141.25,42],10.12])
 for(let j=-21;j<=21;j++){
  let z=42+j*5.96
  if(j!==0)B(141.25,.036,z,.157,.012,3.09,'#f1e2a8')
  for(let v of [-1,1])if(v>0||Math.abs(j)>1)B(141.25+v*6.71,.039,z,.106,.011,5.93,white)
 }
 for(let [a,b] of [[-26,29],[55,126]]){
  // Narrow hedge beds, parapet and alternating fence bays.
  const count=Math.ceil((b-a)/4.1)
  for(let j=0;j<count;j++){
   const h=(b-a)/count,z=a+h*(j+.5)
   B(132.93,.081,z,.239,.147,h-.018,stoneEdge)
   B(122.64,.128,z,3.31,.236,h-.012,pathEdge)
   B(122.64,.265,z,3.076,.061,h-.032,'#627b43')
   for(let n=0;n<3;n++){
    B(121.74+n*.9,.43+.096*Math.sin(j+n),z,.54,.306,h*.49,n%2?'#64873b':'#446935',0,crown)
   }
   B(124.62,.22,z,.39,.46,h-.006,stoneEdge)
   B(124.62,.916,z,.072,.076,h,slate)
   B(124.62,1.414,z,.072,.061,h,slate)
   B(124.62,.76,z-h*.5,.33,1.53,.43,stoneEdge)
   for(let k=0;k<10;k++)B(124.62,.925,z+h*(k/10-.465),.047,.987,.043,'#65716f')
   obstacles.push([124.62,z,.45,h/2+.17])
   B(118.48,.031,z,7.18,.014,.075,pathEdge)
   if(j%3===0){
    let x=122.45
    B(x,1.88,z,.145,3.54,.145,'#6b5340',0,cyl)
    for(let k=0;k<4;k++){
     let a=k*2.4
     B(x+.92*Math.sin(a),3.4+.51*k,z+.82*Math.cos(a),1.42,1.19,1.38,['#436739','#557b3c','#638447','#6e944b'][k],a,ball)
    }
    obstacles.push([x,z,.5,.5])
   }
  }
 }
 for(let z of [29.38,54.62]){
  B(124.6,1.03,z,.88,2.11,1.52,stoneEdge)
  B(124.6,2.11,z,1.03,.126,1.65,white)
  B(124.62,.86,z,.92,.19,1.58,slate)
  obstacles.push([124.6,z,.65,.924])
 }
// The outer gate asphalt has the photo-backed yellow hatch, not an overlapping old crossing sketch.
}
baseY=8.5
for(let [x,z,x2,z2,w]of [[-146,-112,-81,-95,7],[-183,-121,-149,-121,5],[-112,-111,-112,-62,4],[-172,-86,-85,-86,4],[-65,-75,-15,-37,6],[-98,-100,-64,-76,5],[-61,-83,-37,-55,6],[-186,-88,-186,-117,6]]){
strip(x,z,x2,z2,w,.004,.054,'#d5d2c7')}
for(let i=0;i<7;i++)for(let a of [-1,1]){
let x=-125+i*5,z=-106+(x+125)*.258+a*5
if(!walls.some(([u,v,w,h])=>Math.abs(x-u)<w+1&&Math.abs(z-v)<h+1)){
B(x,.24,z,3.4,.4,1.3,stone,-.25)
for(let j=-1;j<2;j++)B(x+j,.68,z+j*.25,.71,.58,.55,'#518735',0,ball)}}
baseY=0
for(let j=0;j<16;j++){let u=j/15,z=79+u*63,x=-64.8-u*1.9
for(let a of [-1,1]){
let X=x+a*6.7
if(j%3===0)tree(X,z)
B(X,.36,z,1,.63,4.35,'#4b803e')}}
for(let a of [-1,1])for(let j=0;j<10;j++){
B(-34+a*24,1.1,157+j*5,.084,2.2,.084,pine)
for(let y of [.4,1.2,2.1])B(-34+a*24,y,157+j*5,.04,.056,5,pine)}


// Synthetic, low-resolution sky panoramas. Three r160 derives filtered reflection maps.
function campusSky(night){
 let buf=document.createElement('canvas');buf.width=256;buf.height=128
 let k=buf.getContext('2d'),grad=k.createLinearGradient(0,0,0,128)
 let stops=night?['#101730','#2d4679','#a57864','#26313b','#171e26']:['#497eae','#97bad2','#fff5da','#838b71','#b3ab90']
 ;[0,.345,.5,.57,1].forEach((v,i)=>grad.addColorStop(v,stops[i]))
 k.fillStyle=grad;k.fillRect(0,0,256,128)
 for(let j=0;j<32;j++){
  let h=2+Math.abs(10*Math.cos(j*.65))
  k.fillStyle=night?'#1e2634':j%2?'#7b8586':'#92a4af';k.fillRect(j*8,68-h,8.2,h)
  if(night)for(let a=0;a<h-1;a+=3){k.fillStyle=j%2?'#c69052':'#577799';k.fillRect(j*8+1,69-h+a,4,1)}
 }
 const env=new T.CanvasTexture(buf)
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 return env
}
const daylight=campusSky(false),twilight=campusSky(true)
s.environment=economy?null:daylight
s.add(sun.target)
let shadowRegion=''
function setSun(x,z,wide){
 let cx=wide?-50:Math.round(x/64)*64,cz=wide?84:Math.round(z/64)*64
 let zoom=wide?338:92,key=[cx,cz,zoom].join('/')
 if(shadowRegion===key)return
 shadowRegion=key
 sun.target.position.set(cx,0,cz);sun.position.set(cx-241,388,cz-107)
 Object.assign(sun.shadow.camera,{left:-zoom,right:zoom,top:zoom,bottom:-zoom,near:1,far:960})
 sun.shadow.normalBias=wide?.13:.038;sun.shadow.bias=wide?-.000075:-.000028
 sun.shadow.camera.updateProjectionMatrix()
 r.shadowMap.needsUpdate=true
}
function lens(overview){
 for(const group of campusNumbers)for(const face of group.faces){
  face.visible=c.position.distanceToSquared(face.position)<=3600
 }
 let near=overview?4:.24
 if(c.near!==near){c.near=near;c.updateProjectionMatrix()}
}
function skinMaterial(col){
 let mat=grain(col)
 mat.envMapIntensity=.13
 if(baochenWindows.includes(col)){
  mat.roughness=.175;mat.metalness=.33;mat.envMapIntensity=1.02
 }else if([baochenLouver,baochenLouverEdge].includes(col)){
  mat.roughness=.36;mat.metalness=.50;mat.envMapIntensity=.78
 }else if(pane.includes(col)||col===glass||col==='#476275'){
  mat.roughness=.078;mat.metalness=.49;mat.envMapIntensity=1.85
 }else if([metal,steel,slate,'#414c4d','#9d9f95'].includes(col)){
  mat.roughness=.235;mat.metalness=.61;mat.envMapIntensity=1.25
 }
 return mat
}

let windowsLit=[],foliage=[],baochenLighting=[],baochenFoliage=[]
for(let {col,g,m} of Object.values(batch)){let mat=skinMaterial(col);if(g===tuft)mat=new T.MeshLambertMaterial({map:sprigTex,color:col,side:T.DoubleSide,alphaTest:.42});if(g===crown){mat=new T.MeshLambertMaterial({color:col})}if(g===leaves){mat=new T.MeshLambertMaterial({map:leaftex,color:col,side:T.DoubleSide,alphaTest:.44,emissive:0x0c1205})}
if(g===tuft&&baochenLeaves.includes(col))baochenFoliage.push({mat,col});
else if(g===leaves||g===crown||g===tuft)foliage.push(mat);
if(baochenLive.includes(col)||col===baochenAmber)baochenLighting.push({mat,strip:col===baochenAmber});
if(pane.includes(col)||col===glass||col===warm||col===light)windowsLit.push(mat);
let zones={};for(let v of m){let z=m.length<140?0:Math.floor(v.elements[14]/78)+'_'+Math.floor(v.elements[12]/90);(zones[z]??=[]).push(v)}for(let group of Object.values(zones)){let m=group;let o=new T.InstancedMesh(g,mat,m.length);m.forEach((v,i)=>o.setMatrixAt(i,v));o.receiveShadow=true;o.castShadow=g!==leaves;s.add(o)}}
let evening=false
const amb=s.children[0]
function lightMode(){
evening=!evening;s.environment=economy?null:evening?twilight:daylight;amb.intensity=evening?.61:1.25;sun.intensity=evening?.26:2.54
amb.color.set(evening?0x90acff:0xf1f7ff)
s.fog.color.set(evening?0x637397:0xcde8ef)
dome.material.uniforms.tint.value.set(evening?.34:1,evening?.42:1,evening?.64:1)
foliage.forEach(v=>v.color.multiplyScalar(evening?.26:1/.26));windowsLit.forEach((v,i)=>{v.emissive.set(evening?(i%3===0?0x426795:0xffc77a):0);v.emissiveIntensity=evening?.8:0})
baochenFoliage.forEach(({mat,col})=>mat.color.set(col).multiplyScalar(evening?.49:1));
baochenLighting.forEach(({mat,strip})=>{mat.emissive.set(evening?(strip?0xffb66a:0xffca90):0);mat.emissiveIntensity=evening?(strip?.56:.24):0});
gateSpill.forEach(([lamp,n])=>lamp.intensity=evening?n:0)
gateFrontLamps.forEach(({mat,night,day})=>mat.emissiveIntensity=evening?night:day);
timeBtn.textContent=evening?'白天':'傍晚'}
let p=new T.Group;s.add(p)
function part(x,y,z,w,h,d,col,g=cube){let o=new T.Mesh(g,new T.MeshStandardMaterial({color:col}));o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o}
function shape(x,y,z,w,h,d,col){
let o=part(x,y,z,w,h,d,col,new T.SphereGeometry(1,16,12));return o}

let ink='#182e47',skin='#f0ba90';
shape(0,1.18,0,.274,.39,.165,white);part(0,1.045,0,.45,.34,.264,white);shape(0,1.52,0,.104,.15,.1,skin)
shape(0,1.706,0,.171,.201,.185,skin);shape(0,1.79,.031,.19,.161,.189,'#251f20');shape(0,1.721,.101,.18,.148,.123,'#251f20')
for(let j=0;j<24;j++)shape(.157*Math.sin(j*1.4),1.79+R()*.065,.04+.136*Math.cos(j*1.4),.052,.07,.058,'#2f2622')
let limbs=[]
for(let a of [-1,1]){
shape(a*.168,1.69,.012,.036,.052,.028,skin);shape(a*.066,1.71,-.166,.012,.016,.011,ink)
shape(.162*a,1.369,.056,.037,.166,.122,ink)
let l=new T.Group;p.add(l);l.position.set(.11*a,.91,0)
function attach(parent,x,y,z,w,h,d,col){let o=shape(x,y,z,w,h,d,col);parent.add(o);return o}
attach(l,0,-.226,0,.114,.307,.132,'#354961');attach(l,0,-.607,.013,.084,.235,.083,'#405774')
attach(l,0,-.8,-.056,.1,.072,.162,white);attach(l,0,-.84,-.056,.101,.04,.166,'#ebe4d4')
let arm=new T.Group;p.add(arm);arm.position.set(a*.253,1.387,0);attach(arm,.042*a,-.312,0,.062,.296,.073,skin);attach(arm,.042*a,-.57,-.03,.059,.083,.064,skin);attach(arm,.021*a,-.106,0,.099,.174,.116,white);limbs.push([a,l,arm])}
shape(0,1.22,.2,.225,.301,.13,ink);part(0,1.15,.224,.387,.334,.152,ink);shape(0,1.11,.298,.189,.125,.06,'#374f62');part(0,1.16,.354,.295,.015,.01,'#9daeba');part(0,1.32,.33,.094,.065,.012,'#c39353')
let shadow=shape(0,-.048,0,.41,.013,.26,'#21212a');shadow.material.transparent=true;shadow.material.opacity=.34

let camDistance=5.3;let yaw=0,pitch=.045,keys={},dx=0,dy=0,drag,stick,phase=0,seen=new Set,points=[['求真园',-64,165,-1.4],['宝琛图书馆',-44,-23,1.963],['笃行楼群',-115,-104,1.83],['南门',128,42,-1.57]],air=false
function button(t,f){let b=document.createElement('button');b.textContent=t;b.onclick=f;document.querySelector('nav').append(b);return b}

function go(i){clearGameInput();qyBelow=false;onGateDeck=false;let [t,x,z,a]=points[i];p.position.set(x,floorAt(x,z)+stepHeight(x,z)+.035,z);yaw=a;pitch=i===1?-.055:.06;air=false;sky.textContent="俯瞰";camDistance=5.3}
points.forEach(([t],i)=>button(t,()=>go(i)));let sky=button('俯瞰',()=>{air=!air;sky.textContent=air?'步行':'俯瞰'});const timeBtn=button("傍晚",lightMode);go(1)
function clearGameInput(){keys={};dx=dy=0;drag=stick=null;knob.style.transform=""}
let sprint=false
onkeydown=e=>{if(mapDialog.open||qyDialog.open||e.repeat)return;if(e.code==='ShiftLeft'||e.code==='ShiftRight'){sprint=!sprint;document.getElementById('pace').textContent=sprint?'冲刺':'步行';return}if(e.code==='KeyE'){liftOpen();return}keys[e.code]=1;if(e.code==='Digit1')go(0);if(e.code==='Digit2')go(1);if(e.code==='Digit3')go(2)};onkeyup=e=>keys[e.code]=0;onblur=clearGameInput
r.domElement.onpointerdown=e=>{if(!mapDialog.open)drag=[e.pointerId,e.clientX,e.clientY]};pad.onpointerdown=e=>{if(mapDialog.open)return;stick=e.pointerId;onpointermove(e)}
onpointermove=e=>{if(mapDialog.open)return;if(e.pointerId===drag?.[0]){yaw+=(e.clientX-drag[1])*.006;pitch=Math.max(-.08,Math.min(.98,pitch+(e.clientY-drag[2])*.005));drag=[e.pointerId,e.clientX,e.clientY]}
if(e.pointerId===stick){let q=pad.getBoundingClientRect(),u=e.clientX-q.x-q.width/2,v=e.clientY-q.y-q.height/2,k=Math.max(27,Math.hypot(u,v));dx=u/k;dy=-v/k;knob.style.transform='translate('+dx*27+'px,'+-dy*27+'px)'}}
onpointerup=onpointercancel=e=>{if(e.pointerId===drag?.[0])drag=null;if(e.pointerId===stick){stick=null;dx=dy=0;knob.style.transform=''}}
let ctx=map.getContext('2d'),clock=new T.Clock
// Match the traversable scene extents; X to right, Z down (not surveyed north).
const mapBounds={left:-273,right:153,top:-160,bottom:328}, padWorld=13
function projectFor(canvas){
 const dx=mapBounds.right-mapBounds.left,dz=mapBounds.bottom-mapBounds.top
 const scale=Math.min(canvas.width/(dx+2*padWorld),canvas.height/(dz+2*padWorld))
 return {scale,x:(canvas.width-dx*scale)/2-mapBounds.left*scale,y:(canvas.height-dz*scale)/2-mapBounds.top*scale}
}
const mapLayers=new WeakMap()
function mapRing(k,pts){pts.forEach(([x,z],i)=>i?k.lineTo(x,z):k.moveTo(x,z));k.closePath()}
function mapFill(k,rings,fill,border,w=1){
 k.beginPath();for(const ring of rings)mapRing(k,ring);k.fillStyle=fill;k.fill('evenodd')
 if(border){k.strokeStyle=border;k.lineWidth=w;k.stroke()}
}
function mapLine(k,pts,w,color,dash=[]){
 if(!pts.length)return;k.beginPath();k.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)k.lineTo(...pts[i])
 k.lineWidth=w;k.strokeStyle=color;k.lineCap='round';k.lineJoin='round';k.setLineDash(dash);k.stroke();k.setLineDash([])
}
function mapBase(canvas,detail){
 const k=canvas.getContext('2d'),q=projectFor(canvas)
 k.fillStyle='#244742';k.fillRect(0,0,canvas.width,canvas.height)
 k.save();k.translate(q.x,q.y);k.scale(q.scale,q.scale)
 k.fillStyle='#345c4f';k.fillRect(mapBounds.left,mapBounds.top,mapBounds.right-mapBounds.left,mapBounds.bottom-mapBounds.top)
 for(const [flat,w,foot] of roads){
  const pts=[];for(let i=0;i<flat.length;i+=2)pts.push([flat[i],flat[i+1]])
  mapLine(k,pts,w+(foot?1:2),foot?'#456558':'#152f33')
  mapLine(k,pts,w,foot?'#acbb9e':'#a0b2af')
 }
 if(plan.gateLane) mapFill(k,[plan.gateLane],'#a0b2af','#182f34',.6)
 if(plan.forecourt){
  const [a,b,w]=plan.forecourt.lane
  mapLine(k,[a,b],w,'#899e9b')
  if(detail)for(const [x,z] of plan.forecourt.balls){k.beginPath();k.arc(x,z,.65,0,Math.PI*2);k.fillStyle='#e5dbc1';k.fill()}
 }
 const [x,z,w,d]=plan.track
 for(const [inset,color] of [[0,'#338aaa'],[6,'#55775d']]){
  k.fillStyle=color;k.beginPath();k.roundRect(x-w/2+inset,z-d/2+inset,w-2*inset,d-2*inset,w/2-inset);k.fill()
 }
 for(const court of plan.courts)mapFill(k,[court],'#338aaa','#bbdce1',.58)
 for(const rings of plan.buildings)mapFill(k,rings,'#e5dbc1','#6d7973',.9)
 for(const [a,b,w] of plan.links)mapLine(k,[a,b],w,'#bfcad0')
 mapLine(k,qySpur,3.16,'#9bdfd5')
 mapLine(k,walk.map(v=>[v.x,v.z]),4.4,'#22444c')
 mapLine(k,walk.map(v=>[v.x,v.z]),2.8,'#9bdfd5',[4,2.3])
 k.restore()
 if(!detail)return
 const fs=17
 k.font='600 '+fs+'px system-ui,sans-serif';k.textAlign='center';k.textBaseline='middle';k.lineWidth=3.8;k.strokeStyle='#244742';k.fillStyle='#eaf7ef'
 for(const [label,x,z] of [['篮球场',-115,134],['田径场',-35,234],['青云栈道',8,73],['青云梯',74,21],['南门双馆',53,-39],['求真园食堂',-21,133]]){
  const u=q.x+q.scale*x,v=q.y+q.scale*z
  k.strokeText(label,u,v);k.fillText(label,u,v)
 }
 const labelPos=(x,z,dx,dy)=>[q.x+q.scale*x,q.y+q.scale*z,q.x+q.scale*x+dx,q.y+q.scale*z+dy]
 for(const [name,x,z,dx,dy,kind] of plan.labels){
  const [a,b,u,v]=labelPos(x,z,dx,dy),color=kind==='du'?'#ffcd7b':'#ffc5de'
  mapLine(k,[[a,b],[u,v]],1.8,color)
  k.beginPath();k.arc(a,b,2.7,0,Math.PI*2);k.fillStyle=color;k.fill()
 }
 for(const [name,x,z,dx,dy,kind] of plan.labels){
  const [,,u,v]=labelPos(x,z,dx,dy),color=kind==='du'?'#ffcd7b':'#ffc5de'
  k.font='700 16px system-ui,sans-serif';const width=Math.max(47,k.measureText(name).width+10)
  k.beginPath();k.roundRect(u-width/2,v-11,width,22,6);k.fillStyle='#193535';k.fill()
  k.lineWidth=1.15;k.strokeStyle=color;k.stroke()
  k.fillStyle=color;k.fillText(name,u,v+.5)
 }
}
function paintMap(target,detail){
 let cache=mapLayers.get(target)
 if(!cache){
  cache=document.createElement('canvas');cache.width=target.width;cache.height=target.height
  mapBase(cache,detail);mapLayers.set(target,cache)
 }
 const k=target.getContext('2d'),q=projectFor(target),P=p.position
 k.drawImage(cache,0,0)
 k.save();k.translate(q.x+P.x*q.scale,q.y+P.z*q.scale);k.rotate(yaw)
 let a=detail?10:6
 k.fillStyle='#ffcc62';k.strokeStyle='#193638';k.lineWidth=2
 k.beginPath();k.moveTo(0,-a);k.lineTo(-a*.7,a*.7);k.lineTo(0,a*.4);k.lineTo(a*.7,a*.7);k.closePath();k.fill();k.stroke();k.restore()
}
const mapDialog=document.querySelector('#detail-map-dialog')
const detailMap=document.querySelector('#detail-map')
const mapActions=document.querySelector('#detail-map-actions')
const mapPlot=document.querySelector('#detail-map-plot')
const mapDestinations=[2,1,3,0]
for(const [order,i] of mapDestinations.entries()){
 const [name,x,z]=points[i],number=String(order+1)
 const pin=document.createElement('button'),action=document.createElement('button')
 pin.type=action.type='button'
 pin.className='map-pin';action.className='map-action'
 pin.dataset.destination=action.dataset.destination=String(i)
 pin.setAttribute('aria-label','地图传送：'+name);pin.title=name
 pin.textContent=number
 const proj=projectFor(detailMap)
 pin.style.left=(proj.x+proj.scale*x)/detailMap.width*100+'%'
 pin.style.top=(proj.y+proj.scale*z)/detailMap.height*100+'%'
 action.textContent=number+' · '+name
 const teleport=()=>{go(i);mapDialog.close()}
 pin.addEventListener('click',teleport);action.addEventListener('click',teleport)
 mapPlot.append(pin);mapActions.append(action)
}
r.domElement.onwheel=e=>{if(mapDialog.open)return;e.preventDefault();camDistance=Math.max(1.45,Math.min(11,camDistance+e.deltaY*.008))}
map.style.cursor='pointer'
const openMap=()=>{if(!mapDialog.open&&!qyDialog.open){drawMap();clearGameInput();mapDialog.showModal()}}
map.onclick=openMap
// A second touch may not synthesize a browser click.
map.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.isPrimary){e.preventDefault();openMap()}})
map.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openMap()}})
mapDialog.addEventListener('keydown',e=>{e.stopPropagation()})
mapDialog.addEventListener('close',()=>map.focus({preventScroll:true}))
document.querySelector('#detail-map-close').onclick=()=>mapDialog.close()
function drawMap(){paintMap(detailMap,true)}
// One explicit floor selection, no invisible teleports at the edge of the deck.
const qyCall=document.getElementById('qy-call'),qyDialog=document.getElementById('qy-dialog')
const qyPick=document.getElementById('qy-pick'),qyStatus=document.getElementById('qy-status')
let qyBusy=false
function qyStop(){
 const {x,y,z}=p.position
 if(air||mapDialog.open)return 0
 if(y>8.4&&y<8.8&&x>=67.25&&x<=73.22&&Math.abs(z-40.84)<1.49)return 2
 if(onGateDeck&&y>5.3&&y<5.8&&x>78.35&&x<84.82&&Math.abs(z-39.56)<1.46)return 1
 return 0
}
function liftPrompt(){
 const at=qyStop()
 qyCall.hidden=!at||qyDialog.open
 if(at&&!qyDialog.open&&qyCall.dataset.at!==String(at)){
  qyCall.dataset.at=String(at);qyCall.textContent=at===2?'青云梯  ·  乘电梯下楼':'青云梯  ·  乘电梯上桥'
 }
}
function liftOpen(){
 const at=qyStop()
 if(!at||qyBusy||qyDialog.open)return
 clearGameInput()
 qyStatus.textContent=at===2?'当前在桥面层':'当前在一层'
 qyPick.textContent=at===2?'1F   一层 · 大门台阶':'桥面层 · 青云栈道'
 qyDialog.showModal()
}
qyCall.onclick=liftOpen
qyDialog.addEventListener('keydown',e=>e.stopPropagation())
qyDialog.addEventListener('cancel',e=>{if(qyBusy)e.preventDefault()})
const qyCancel=document.getElementById('qy-cancel')
qyCancel.onclick=()=>{if(!qyBusy)qyDialog.close()}
qyPick.onclick=()=>{
 const at=qyStop()
 if(!at||qyBusy||!qyDialog.open)return
 qyBusy=qyPick.disabled=qyCancel.disabled=true;clearGameInput()
 qyStatus.textContent=at===2?'正在下行  ↓  1F':'正在上行  ↑  桥面层'
 setTimeout(()=>{
  clearGameInput();onGateDeck=at===2;qyBelow=onGateDeck
  if(onGateDeck){p.position.set(82.84,5.485,39.56);yaw=Math.PI/2;pitch=.105}
  else{p.position.set(69.35,8.545,40.52);yaw=-Math.PI/2+.102;pitch=.093}
  camDistance=2.52;lastKey='';qyDialog.close();qyBusy=qyPick.disabled=qyCancel.disabled=false
 },720)
}

let grid=new Map,cell=(x,z)=>Math.floor(x/6)+256*Math.floor(z/6)
for(let v of walls.concat(obstacles)){
let [x,z,w,d]=v
for(let a=Math.floor((x-w)/6);a<=Math.floor((x+w)/6);a++)for(let b=Math.floor((z-d)/6);b<=Math.floor((z+d)/6);b++){
let i=a+256*b;if(!grid.has(i))grid.set(i,[]);grid.get(i).push(v)}}
function hit(x,z,eye){
 if(eye!==undefined&&eye<Math.max(courtBankY(x,z),dormY(x,z)))return true
 if(x>70.6&&x<81.14){
  const d=Math.hypot(x-75.84,z-41.28)
  if(d<2.74||d<5.10&&(eye!==undefined?eye<5.42:qyBelow&&!onGateDeck))return true
  if(eye!==undefined&&d<5.05&&eye<qyStair(x,z)+.03)return true
 }
 if(eye!==undefined&&((eye>=8.08&&eye<=8.56&&qyInside(x,z))||(eye>=5.04&&eye<=5.58&&gateDeck(x,z)===5.45)))return true
 return (grid.get(cell(x,z))||[]).some(([i,j,w,d,top])=>Math.abs(i-x)<w&&Math.abs(j-z)<d&&(top===undefined||(eye??floorAt(x,z))<top))}
let lastKey='';function frame(){let dt=Math.min(.07,clock.getDelta()),u=dx+(keys.KeyD||0)-(keys.KeyA||0),v=dy+(keys.KeyW||0)-(keys.KeyS||0),m=Math.hypot(u,v),a=yaw+Math.atan2(u,v),step=dt*Math.min(1,m)*(sprint&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)||Math.abs(dy)>.88?9:5),P=p.position
qyBelow=P.y<7.8&&groundY(P.x,P.z)<7.75
function blocked(x,z){return (qyBelow&&!onGateDeck&&qyInside(x,z)&&groundY(x,z)>6.12)||onGateDeck&&!qyStair(x,z)&&gateDeck(x,z)<.01&&gateDeck(P.x,P.z)>.55||x< -273||x>153||z< -160||z>328||hit(x,z)||Math.abs(floorAt(x,z)+stepHeight(x,z)-floorAt(P.x,P.z)-stepHeight(P.x,P.z))>.75}
let x=P.x+Math.sin(a)*step,z=P.z-Math.cos(a)*step;if(!blocked(x,P.z))P.x=x;if(!blocked(P.x,z))P.z=z
const qyLevel=qyStair(P.x,P.z)
if(qyLevel&&(!qyBelow||onGateDeck))onGateDeck=qyLevel<8.48
else if(gateGrade(P.x,P.z)>.56)onGateDeck=true
else if(gateDeck(P.x,P.z)<.56)onGateDeck=false
p.rotation.y=-a;let ground=.041+floorAt(P.x,P.z)+stepHeight(P.x,P.z)
let lift=.024*Math.abs(Math.sin(phase))*Math.min(m,1);P.y=ground-.006+lift;shadow.position.y=.038-lift;phase+=step*2.6;for(let [i,l,h] of limbs){l.rotation.x=i*Math.sin(phase)*Math.min(m,.75);h.rotation.x=-l.rotation.x*.8}
liftPrompt()
let L=camDistance;for(let u=.35;u<L;u+=.24)if(hit(P.x-u*Math.sin(yaw),P.z+u*Math.cos(yaw),ground+1.6+u*Math.tan(pitch))){L=u;break}
p.visible=L>1.3;
c.position.set(P.x-L*Math.sin(yaw),ground+1.6+L*Math.tan(pitch),P.z+L*Math.cos(yaw));c.lookAt(P.x,ground+1.3+L*.17,P.z)
s.fog.density=air?.00054:.0036
if(air){let d=Math.max(409,305/c.aspect),u=yaw-1.963;c.position.set(-64+d*.33*Math.sin(u),d,82+d*.33*Math.cos(u));c.lookAt(-64,0,82)}
sky.textContent=air?'返回':'俯瞰'

let i=P.x>38?3:P.z>46?0:P.z< -50||P.z< -28&&P.x< -69?2:1;seen.add(i);loc.textContent=P.x< -84&&P.x> -145&&Math.abs(P.z-158)<19?'求真园篮球场':Math.abs(P.x+34)<24&&Math.abs(P.z-181)<46?'求真园运动场':Math.abs(P.x+32)<21&&P.z>47&&P.z<132?'求真园食堂':points[i][0];count.textContent='探索区域  '+seen.size+' / 4'
if(!qyBelow&&onWalk(P.x,P.z))loc.textContent=qyStop()===2?'青云梯 · 桥面层':'青云栈道'
if(qyLevel&&onGateDeck)loc.textContent='青云梯'
if(qyStop()===1)loc.textContent='青云梯 · 一层'
document.querySelectorAll('nav button').forEach((el,j)=>{let flag=String(j<4?j===i:j===4?air:evening);if(el.getAttribute('aria-pressed')!==flag)el.setAttribute('aria-pressed',flag)})
const mapKey=[P.x,P.z,yaw].join('|')
if(ctx.lastState!==mapKey){
ctx.lastState=mapKey
paintMap(map,false);if(mapDialog.open)drawMap()}dome.position.copy(c.position);requestAnimationFrame(frame);let key=[P.x,P.z,yaw,pitch,a,air,evening,innerWidth,innerHeight,m,camDistance].join('|');if(key!==lastKey){lens(air);setSun(P.x,P.z,air);r.render(s,c);lastKey=key}}

if(new URLSearchParams(location.search).has('capture')){
 window.campusCapture={setNight(value){if(value!==evening)lightMode()},
  shoot(q,width=1920,height=1080){
   let wide=q[1]>100
   r.setPixelRatio(1);r.setSize(width,height);c.aspect=width/height
   p.visible=false;c.position.set(...q.slice(0,3));c.lookAt(...q.slice(3,6));c.fov=q[6];c.updateProjectionMatrix()
   lens(wide);setSun(q[3],q[5],wide)
   dome.position.copy(c.position);s.fog.density=wide?.00049:q[1]>45?.00185:.00275
   r.render(s,c);return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
  }}
}
frame()
