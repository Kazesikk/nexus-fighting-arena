import newcomers from './champions.json'
import venues from './venues.json'
import release from './release.json'
export type Fighter=[string,string,string,string,string,string,number,number,number,string]
export const factions=['Elemental Guardians','Cybernetic Division','Shadow Realm','Cosmic Order','Ancient Champions','Rift Legends']
const traits=['Dash restores guard','Critical strikes below half health','Specials delay recovery','Reinforced guard','Longer evasive window','Heavy attacks draw in opponents','Faster stamina recovery','Extra energy on parry']
export const roster:Fighter[]=[
  ['Kaizen','Arc runner','Elemental Guardians','cyan','The last courier through the storm gate. Every dash brings him closer to the brother he lost in the blackout.','Dashing charges energy',1.18,.92,1,'Thunder'],
  ['Ember','Kiln dancer','Elemental Guardians','#ff612b','She carried a living coal from the ruins of the city. The longer she stays in the fight, the hotter it burns.','Strikes ignite below half health',1.04,1.04,.98,'Cinder'],
  ['Cryon','Glacier sentinel','Elemental Guardians','#7ddcff','An archivist of frozen memories, he hunts for a way to restore a single summer.','Specials slow recovery',.91,1,1.08,'Glacier'],
  ['Onyx','Fault line','Elemental Guardians','#ffba39','He holds the eastern pass for a city that has forgotten his name. The gate is his last promise.','Heavy guard takes less damage',.82,1.12,1.15,'Granite'],
  ['Nyx','Veil walker','Shadow Realm','#ff4098','She mapped the secret paths across the Rift in dreams. Now her shadow walks them without her.','Longer invulnerable backstep',1.16,.94,.92,'Veil'],
  ['Atlas','Gravity anchor','Cosmic Order','#38ffd2','His last constellation fell into the sea. He carries its weight into every bout.','Heavy blows pull rivals closer',.87,1.14,1.1,'Orbit'],
  ['Volt','Pulse striker','Cybernetic Division','#cafd47','Built to run the maglev line, Volt broke free at midnight and has never stopped moving.','Stamina regenerates twice as fast',1.23,.86,.93,'Static'],
  ['Nexus','Rift sovereign','Rift Legends','#ba79ff','Every time a gate opens, Nexus remembers another future. Only one future keeps the city standing.','Parries return extra energy',.96,1.02,1.02,'Rift'],
 ...newcomers.slice(0,release.fighters-8).map(([name,style,faction,bio,element,,,light,,speed,power,defense],i):Fighter=>[
 String(name),String(style),factions[+faction],'#'+light,String(bio),traits[i%8],+speed,+power,+defense,String(element)
 ])
]
export const stages:[string,string,string,string,string][]= [
 ['Neon District','The last train cuts through the skyline at sundown.','#ff4226','#2b1d58','#080c24'],
 ['Ancient Sanctuary','A solar gate waits above the old mountain pass.','#ff9a32','#853946','#270e33'],
 ['Arctic Caverns','Ice spires glow under a polar sky.','#39cbff','#1a506d','#061331'],
 ['Moonlight Palace','Lanterns hang over a silent pagoda.','#f85699','#483158','#120c29'],
 ['The Rift','Broken fragments orbit an eclipsed sun.','#8a61ff','#251449','#04071b'],
 ['Orbital Station','The last observation deck above the planet.','#4c8ddf','#172b52','#050613'],
 ...venues.slice(0,release.arenas-6).map(([name,desc,warm,mid,top]):[string,string,string,string,string]=>[name,desc,'#'+warm,'#'+mid,'#'+top])
]
export const regions=['Future','Ancient','Natural','Cosmic']
export const region=(i:number)=>i<6?[0,1,2,1,3,0][i]:i<14?0:i<22?1:i<31?2:3
export const modes=[
 ['Single Player','Choose a rival and duel the CPU.'],
 ['Two Player','Local versus on keyboard or controllers.'],
 ['Training','Try every move with unlimited energy.'],
 ['AI vs AI','Watch two challengers face off.'],
 ['Arcade','Climb five fights to face the Rift sovereign.'],
 ['Story','Decide who controls the last gate.'],
 ['Survival','One health bar against a rising tide.'],
 ['Tournament','Build a four or eight player local bracket.'],
 ['Challenges','Complete a combat objective before time expires.'],
 ['Boss Rush','Face three elite guardians in sequence.'],
 ['Time Attack','Beat the clock in a single sprint.'],
 ['Randomizer','Roll a new lineup, arena and match rule.'],
 ['Tag Team','Choose two fighters per side. Swap with Tag.'],
 ['Custom Match','Adjust time, wins, damage and regeneration.']
]
export const difficulty=['Beginner','Easy','Normal','Hard','Expert','Master','Legendary']
export const presets=['Potato','Low','Medium','High','Ultra','Cinematic','Competitive','Custom']
export const caps=[30,60,120,144,165,240,360,0]
export const paint=['Original','#f4f4e9','#ffab29','#0cd8b2','#ce295a','#312c68','#4ab2ff','#36394e','#bbed38','#dd73ff']
export const costumes=['Standard','Nightfall','Alloy','Solar','Spectral']
export const commands=['Left','Right','Jump','Crouch','Light','Medium','Heavy','Guard','Special','Super','Ultimate','Dash','Tag']
export const defaults=[['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyI','KeyU','KeyO','KeyP','ShiftLeft','KeyH'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Numpad1','Numpad2','Numpad3','Numpad5','Numpad4','Numpad6','Numpad9','Numpad0','Numpad7']]
export const artNames=['Bolt','Ascension','Rush','Sweep','Flare','Break','Overdrive','Spiral','Echo','Collapse','Eclipse']
export const motions=['Neutral','Forward','Back','Down','Air','+ Light','Neutral','Forward','Down','Neutral','Down']
declare global {const __VERSION__:string;const __BUILD__:string}
export const file=(id:string)=>'./assets/'+id+'?v='+__BUILD__
