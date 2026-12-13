import {defaults} from './content'
export const settings={level:2,quality:3,limit:0,res:100,shake:55,fx:100,master:65,music:36,sound:72,voices:0,announcer:0,ambient:28,stats:false,skip:false,reduce:false,flash:false,contrast:false,scale:100,vibrate:true,dead:25,subtitles:true,colors:false,bindings:defaults.map(r=>[...r]),auto:true}
export const save={schema:1,xp:0,wins:0,losses:0,mastery:Array(48).fill(0) as number[],history:[] as string[],paint:Array(48).fill(0) as number[],kit:Array(48).fill(0) as number[],hero:0,stage:0,combo:0,training:0,challenges:[] as number[],cups:0,fastest:0,settings}
let db:IDBDatabase|undefined
export function apply(data:typeof save){
 if(data.schema!==1||!Array.isArray(data.settings?.bindings)||!Array.isArray(data.history))throw Error('Unknown save')
 const config={...settings,...data.settings}
 Object.assign(save,data,{settings});Object.assign(settings,config)
}
export async function restore(){
 try{await new Promise<void>((done,fail)=>{
 const req=indexedDB.open('nexus-arena',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('progress')
 req.onerror=fail
 req.onsuccess=()=>{db=req.result;const read=db.transaction('progress').objectStore('progress').get('profile')
 read.onsuccess=()=>{try{if(read.result)apply(read.result);done()}catch(e){fail(e)}}
 read.onerror=fail}
 })}catch{console.warn('Storage unavailable or invalid save. Using session data.');db=undefined}
}
export function persist(){db?.transaction('progress','readwrite').objectStore('progress').put(save,'profile')}
