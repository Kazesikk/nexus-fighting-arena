import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const dir=process.argv.includes('--dist')?'dist/assets/':'public/assets/'
const keys=fs.readdirSync(dir).filter(p=>/^[fa]\d+\.glb$/.test(p)).sort()
const clips=['idle','select','enter','walk','dash','back','jump','duck','block','shield','low','hit','win','down','evade','jab','cross','kick',...Array.from({length:11},(_,i)=>'art'+i)]
const manifest={}
for(const key of keys){
 const b=fs.readFileSync(dir+key)
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length)
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 assert(j.extensionsRequired.includes('EXT_meshopt_compression'))
 assert(j.meshes.length&&j.materials.length>=5)
 assert(b.length<3000000,'asset budget exceeded')
 const preview=fs.readFileSync(dir+key.replace('glb','png'))
 assert.equal(preview.toString('ascii',1,4),'PNG')
 assert(preview.readUInt32BE(16)<=1024)
 assert(fs.statSync('blender/'+key.replace('glb','blend')).size>10000)
 for(const mesh of j.meshes)for(const p of mesh.primitives){
  assert(j.materials[p.material]);const pos=j.accessors[p.attributes.POSITION]
  assert(pos.count>0&&[...pos.max,...pos.min].every(Number.isFinite))
  if(key.startsWith('f')){assert(p.attributes.WEIGHTS_0!==undefined);assert(pos.max.every(n=>n<3))}
 }
 if(key.startsWith('f')){
  assert.equal(j.skins[0].joints.length,14)
  assert(j.images.every(x=>typeof x.bufferView==='number'))
  assert.deepEqual(j.animations.map(a=>a.name).sort(),[...clips].sort())
  for(const a of j.animations)for(const s of a.samplers){assert(j.accessors[s.input].count>0);assert(j.accessors[s.output].count>0)}
 }
 manifest[key]={bytes:b.length,hash:createHash('sha256').update(b).digest('hex'),clips:j.animations?.map(a=>a.name)??[]}
}
assert.equal(keys.filter(p=>p.startsWith('f')).length,8)
assert.equal(keys.filter(p=>p.startsWith('a')).length,6)
if(process.argv.includes('--write'))fs.writeFileSync('public/manifest.json',JSON.stringify(manifest,null,2))
else assert.deepEqual(manifest,JSON.parse(fs.readFileSync(dir+'../manifest.json')))
if(process.argv.includes('--dist')){assert(fs.existsSync('dist/version.json'));assert(fs.readFileSync('dist/index.html','utf-8').includes('./assets/'))}
console.log(keys.length+' Meshopt GLBs and previews verified • '+Object.values(manifest).reduce((a,b)=>a+b.clips.length,0)+' action entries')
