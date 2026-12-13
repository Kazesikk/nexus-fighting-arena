import {settings as S} from './settings'
let ac:AudioContext|undefined,beat=0,next=0
export let theme=-1
export function track(id:number){theme=id;beat=0}
export function audio(){
 if(!ac){ac=new AudioContext();next=ac.currentTime;setInterval(sequence,60)}
 if(ac.state==='suspended')void ac.resume()
}
function tone(hz:number,to:number,d:number,level:number,type:OscillatorType='sine',bus=S.sound,delay=0){
 if(!ac||!bus||!S.master)return
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(level*S.master*bus/10000,t+.006)
 g.gain.exponentialRampToValueAtTime(.00001,t+d)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)
}
function sequence(){
 if(!ac||ac.state!=='running')return
 if(next<ac.currentTime-.3)next=ac.currentTime
 while(next<ac.currentTime+.12){
   const b=beat++,t=Math.max(0,next-ac.currentTime),base=[55,49,61.74,46.25,65.41,41.2,51.9][(theme+1)%7]*Math.pow(2,Math.floor((theme+1)/7)/12)
   const root=base*[1,1,.7937,.891,1,1,1.189,.891][(b>>4)%8]
   const s=S.music
   if(b%4===0)tone(133,29,.26,.56,'sine',s,t)
   if(b%16===0){tone(root*2,root*2,.99,.14,'triangle',s,t);tone(root*3,root*3.012,1.85,.115,'sine',S.ambient,t)}
   if([0,3,6,8,11,14].includes(b%16))tone(root,root*.974,.288,.38,'triangle',s,t)
   if(b%4===2||b%16===15)tone(8000,2000,.047,.045,'triangle',s,t)
   if(b%2||theme>=0&&b%8===0){
    const f=root*[4,6,8,9,12,8,6,9,4,6,8,12,16,12,9,6][(b+(theme+1)*3)%16]
    tone(f,f*1.003,.39,.069,'triangle',s,t)
    tone(f*2,f*2.002,.35,.035,'sine',s,t+.125)
   }
   next+=theme<0?.153:.132-(theme%10)*.0027
 }
}
export function speak(line:string,voice=false,id=0){
 const volume=(voice?S.voices:S.announcer)*S.master/10000
 if(!volume||!window.speechSynthesis)return
 const u=new SpeechSynthesisUtterance(line);u.lang='en-US';u.volume=volume;u.pitch=voice?.82+id%4*.13:.65;u.rate=.99
 speechSynthesis.cancel();speechSynthesis.speak(u)
}
export function sound(event='click',id=0){
 if(event==='hit'||event==='break'){tone(166,28,.32,.89);tone(791+id*57,48,.129,.19,'sawtooth');tone(330,43,.23,.26,'triangle')}
 else if(event==='start')tone(165+id*33,43,.19,.157,'triangle')
 else if(event==='end')for(let j=0;j<4;j++)tone([147,220,294,370][j],146,.85,.19,'triangle',S.sound,.112*j)
 else if(event==='block'||event==='parry'){tone(1260,310,.16,.17,'square');tone(352,73,.23,.3)}
 else if(event==='go'){tone(55,244,.32,.3,'triangle');tone(660,1140,.23,.12)}
 else tone(630,345,.084,.093,'triangle')
}
