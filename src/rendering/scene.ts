import * as T from 'three/webgpu'
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {paint,file,roster,stages} from '../content'
import {settings as S,save} from '../settings'
import {attacks,clamp,type Match} from '../combat/match'
import {backdrop} from './sky'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const assets=new Map<string,Promise<GLTF>>()
function asset(key:string){
 if(!assets.has(key))assets.set(key,loader.loadAsync(file(key+'.glb')).catch(e=>{assets.delete(key);throw e}))
 return assets.get(key)!
}
class Actor{
 root=new T.Group();mixer:T.AnimationMixer;actions=new Map<string,T.AnimationAction>();last='';current?:T.AnimationAction
 owned:T.Material[]=[]
 constructor(public id:number,g:GLTF,alt=false){
  const skin=clone(g.scene)
  this.root.add(skin)
  skin.traverse(obj=>{
   if(obj instanceof T.Mesh){
    obj.frustumCulled=false
    const m=obj.material=obj.material.clone() as T.MeshStandardMaterial;this.owned.push(m)
    const kit=save.kit[id]
    if(m.name.startsWith('Ceramic')){
      if(save.paint[id]||alt)m.color.set(paint[alt?(save.paint[id]+4)%10||1:save.paint[id]])
      if(kit===1)m.color.multiplyScalar(.23)
      if(kit===2){m.metalness=.78;m.roughness=.21}
      if(kit===3)m.color.set('#feb641')
      if(kit===4)m.emissive.copy(m.color).multiplyScalar(.4)
    }
    if(kit&&m.name.startsWith('Signal'))m.color.set(['','#233455','#a3acb0','#831520','#38f1ed'][kit])
   }
  })
  this.mixer=new T.AnimationMixer(skin)
  for(const clip of g.animations)this.actions.set(clip.name,this.mixer.clipAction(clip))
 }
 pose(name:string,dt:number,age?:number,duration?:number){
  const action=this.actions.get(name)!
  if(this.last!==name){
   const repeat=['idle','walk','select'].includes(name)
   action.reset().setLoop(repeat?T.LoopRepeat:T.LoopOnce,Infinity)
   action.clampWhenFinished=true;action.play()
   if(this.current)action.crossFadeFrom(this.current,name==='hit'?.028:.073,false)
   this.last=name;this.current=action
  }
  if(age!==undefined&&duration){action.paused=true;action.time=Math.min(1,age/duration)*action.getClip().duration}
  this.mixer.update(dt)
 }
 dispose(){this.mixer.stopAllAction();this.mixer.uncacheRoot(this.mixer.getRoot());this.owned.forEach(m=>m.dispose());this.root.removeFromParent()}
}
const v=new T.Object3D()
export class Stage{
 scene=new T.Scene();cam=new T.PerspectiveCamera(33,1,.05,95)
 renderer=new T.WebGPURenderer({canvas:document.querySelector('canvas')!,antialias:true,forceWebGL:location.search.includes('webgl')})
 sky?:T.Texture;arena?:T.Group;orbit?:T.Object3D;idx=0;mode='menu';actors:Actor[]=[];loading=0;time=0;shake=0;adaptive=1;token=0;key='';target=0;flash=new T.PointLight(0xff8833,0,4)
 sparks=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),310)
 parts=Array.from({length:110},()=>({x:0,y:0,dx:0,dy:0,l:0,c:'#ffffff'}));cursor=0
 constructor(){
  const light=(color:number,intensity:number,x:number,y:number,z:number)=>{const a=new T.DirectionalLight(color,intensity);a.position.set(x,y,z);this.scene.add(a)}
  this.scene.add(new T.HemisphereLight(0xfffaff,0x8497ee,1.39),this.flash)
  light(0xfff1e4,2.38,-3,6,3); light(0xff5929,5,3,2,-3);light(0x5caeff,3.8,-4,2,-2)
  this.sparks.frustumCulled=false;this.scene.add(this.sparks)
 }
 async init(){await this.renderer.init();this.resize();window.addEventListener('resize',()=>this.resize())}
 resize(){
  const scale=S.res/100*this.adaptive
  this.resolution=scale
  this.cam.aspect=innerWidth/innerHeight;this.cam.updateProjectionMatrix();this.skyKey=''
 }
 skyKey=''
 resolution=1
 async set(mode:string,idx:number,ids:number[]){
  const n=++this.token
  const menu=mode==='menu'
  const [arena,...players]=await Promise.all([menu?null:asset('a'+idx),...ids.map(id=>asset('f'+id))])
  if(n!==this.token)return
  this.mode=mode;this.idx=idx;this.target=0
  this.arena?.removeFromParent()
  this.arena=arena?.scene;this.orbit=this.arena?.getObjectByName('Orbit')
  if(this.arena)this.scene.add(this.arena)
  this.actors.forEach(a=>a.dispose())
  this.actors=players.map((g,i)=>new Actor(ids[i],g!,!!i&&ids[0]===ids[1]))
  this.actors.forEach(a=>this.scene.add(a.root))
  this.scene.fog=menu?null:new T.FogExp2(stages[idx][3],.057)
  this.parts.forEach(p=>p.l=0)
  this.draw(.001)
 }
 burst(x:number,y:number,c:string,power:number){
  this.shake=.045*power
  if(!S.flash){this.flash.intensity=3*power;this.flash.color.set(c);this.flash.position.set(x,y,.61)}
  for(let i=0;i<22*power*S.fx/100;i++){
   const a=Math.random()*6.28,s=.8+Math.random()*5
   Object.assign(this.parts[this.cursor++%110],{x,y,dx:Math.cos(a)*s,dy:Math.sin(a)*s,l:.13+Math.random()*.23,c:i%3===0?'#fff5cd':c})
  }
 }
 particles(dt:number,menu:boolean){
  let ix=0
  const col=new T.Color()
  const put=(x:number,y:number,z:number,w:number,h:number,angle:number,c:string)=>{
    v.position.set(x,y,z);v.scale.set(w,h,1);v.rotation.set(0,0,angle);v.updateMatrix()
    this.sparks.setMatrixAt(ix,v.matrix);this.sparks.setColorAt(ix++,col.set(c))
  }
  const time=this.time
  for(let i=0;i<(menu?185:98)*S.fx/100;i++){
   const m=menu?1:3.3,dy=(i*.137+time*(.05+(i%7)*.011))%1
   put(m*((i*1.3721+dy*.61)%4-2),menu?.73+dy*1.8:dy*4,(i%7)*.15-(i%3===0?0:1.04),(.003+i%5*.0025)*m,.00145*m,.64,i%4===0?'#ffe9b0':stages[this.idx][2])
  }
  for(const p of this.parts)if(p.l>0){
    p.l-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy-=dt*7
    put(p.x,p.y,.48,p.l*.67,.016,Math.atan2(p.dy,p.dx),p.c)
  }
  this.sparks.count=ix;this.sparks.instanceMatrix.needsUpdate=true
  if(this.sparks.instanceColor)this.sparks.instanceColor.needsUpdate=true
 }
 draw(dt:number,match?:Match,alpha=1,intro=0){
  const menu=this.mode==='menu',cam=this.cam,a=cam.aspect,tm=this.time+=S.reduce?0:dt
  const skyKey=String(menu)+this.idx+a
  if(skyKey!==this.skyKey){
    this.sky?.dispose();this.scene.background=this.sky=backdrop(this.idx,menu,a);this.skyKey=skyKey
  }
  if(this.orbit){if(!this.idx)this.orbit.position.x=tm*1.9%26-13;else this.orbit.rotation.z=tm*.15}
  this.shake*=Math.exp(-dt*17);this.flash.intensity*=Math.exp(-dt*18)
  const movement=S.reduce?0:S.shake/100*this.shake*(Math.random()-.5)
  this.particles(dt,menu)
  const film=!S.reduce&&match?.cinema?Math.sin(match.cinema*Math.PI/42):0
  const [one,two]=match?.p??[]
  const span=one?Math.abs(one.x-two.x):3
  const d=menu?2.36:Math.max(this.mode==='preview'?6.68:5.72,(span+2.55)/(.58*a))*(1-film*.11)
  const target=one?(one.x+two.x)/2:0
  this.target+=(target-this.target)*(1-Math.exp(-dt*13))
  cam.position.set(this.target+movement,menu?1.54:1.57+film*.44,d+(menu?Math.sin(tm*.31)*.045:Math.max(0,intro-.5)*.8))
  cam.lookAt(this.target,menu?1.54:1.22+movement+(one?Math.max(one.y,two.y)*.25:0),0)
  for(let i=0;i<this.actors.length;i++){
    const actor=this.actors[i],p=match?.p[i]
    if(p&&p.id!==actor.id)continue
    const root=actor.root
    if(menu){root.position.set(a*.267+(a<1?.22:0),0,0);root.rotation.y=.83+Math.sin(tm*.46)*.08;root.scale.x=-1;actor.pose('select',dt)}
    else{
      root.position.set(p?p.px+(p.x-p.px)*alpha:i?1.46:-1.46,p?p.py+(p.y-p.py)*alpha:0,0)
      root.rotation.y=-(p?.dir??(i?-1:1))*.24
      root.scale.x=p?.dir??(i?-1:1)
      const move=p&&attacks[p.id][p.attack]
      actor.pose(intro>0?'enter':p?.clip??'idle',dt,p?.age,move?move.start+move.active+move.end:undefined)
    }
  }
  const canvas=this.renderer.domElement
  const w=Math.round(innerWidth*this.resolution),h=Math.round(innerHeight*this.resolution)
  if(canvas.width!==w||canvas.height!==h)this.renderer.setSize(w,h,false)
  this.renderer.render(this.scene,this.cam)
 }
}

