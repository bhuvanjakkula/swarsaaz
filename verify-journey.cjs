const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map();const el=()=>({value:'romantic',checked:false,addEventListener(){},prepend(){},setAttribute(){},scrollIntoView(){}});const node=s=>{if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)};
const records=[{file:'a.ogg',title:'A',year:'1905',moods:['romantic']},{file:'b.ogg',title:'B',year:'1904',moods:['romantic','reflective']},{file:'c.ogg',title:'C',year:'2011',moods:['instrumental']}];
const players=records.map(()=>({paused:true,events:{},addEventListener(n,f){this.events[n]=f},pause(){this.paused=true},async play(){this.paused=false}}));const storage={};const panel={querySelector:node};const cards=records.map(()=>({querySelector(){return {prepend(){}}}}));
const context=vm.createContext({openRecordings:records,players,listening:{before(){},querySelectorAll(){return cards}},localStorage:{getItem(k){return storage[k]??null},setItem(k,v){storage[k]=v}},document:{createElement(t){return t==='section'?panel:el()},querySelector(){return {append(){}}}}});
vm.runInContext(fs.readFileSync('dist/journey.js','utf8'),context);
const get=s=>JSON.parse(JSON.stringify(vm.runInContext(s,context)));
assert.deepEqual(get("buildJourney('romantic','oldest')"),[1,0]);assert.deepEqual(get("buildJourney('all','oldest')"),[1,0,2]);assert.deepEqual(get("buildJourney('folk','oldest')"),[]);assert.deepEqual(get("buildJourney('romantic','oldest',true)"),[]);vm.runInContext("listeningHearts=['a.ogg']",context);assert.deepEqual(get("buildJourney('romantic','oldest',true)"),[0]);assert.equal(new Set(get("buildJourney('all','shuffle')")).size,3);
node('#journeyMood').value='romantic';node('#journeyOrder').value='oldest';node('#journeyForm').onsubmit({preventDefault(){}});assert.deepEqual(get('journeyQueue'),[1,0]);assert.equal(get('journeyPosition'),0);node('#journeySave').onclick();assert.equal(JSON.parse(storage['swarkhoj.journeys']).length,1);
(async()=>{
 await vm.runInContext('playJourney(0)',context);assert.equal(players[1].paused,false);assert.equal(node('#journeyStatus').textContent,'Now playing · B');
 players[1].play=async()=>{throw Error('blocked')};await vm.runInContext('playJourney(0)',context);assert(node('#journeyStatus').textContent.includes('Could not start'));
 let finish;players[1].play=function(){this.paused=false;return new Promise(resolve=>{finish=resolve})};
 let pending=vm.runInContext('playJourney(0)',context);node('#journeyToggle').onclick();finish();await pending;
 assert.equal(node('#journeyStatus').textContent,'Paused. Your journey will be here.','A late play completion must not undo Pause.');
 players[1].play=function(){this.paused=false;return new Promise(resolve=>{finish=resolve})};
 pending=vm.runInContext('playJourney(0)',context);await vm.runInContext('playJourney(1)',context);finish();await pending;
 assert.equal(node('#journeyStatus').textContent,'Now playing · A','An earlier track must not overwrite the new track status.');
 players[1].play=function(){this.paused=false;return new Promise(resolve=>{finish=resolve})};
 pending=vm.runInContext('playJourney(0)',context);node('#journeyForm').onsubmit({preventDefault(){}});finish();await pending;
 assert(node('#journeyStatus').textContent.includes('recordings selected'),'Rebuilding the queue must cancel stale playback status.');
 let rejectOld;players[1].play=function(){this.paused=false;return new Promise((resolve,reject)=>{rejectOld=reject})};
 pending=vm.runInContext('playJourney(0)',context);node('#journeyToggle').onclick();players[1].play=async function(){this.paused=false};
 await vm.runInContext('playJourney(0)',context);rejectOld(Error('old request failed'));await pending;
 assert.equal(node('#journeyStatus').textContent,'Now playing · B','A rejected old request must not overwrite a later successful request.');
 console.log('16 journey checks passed: moods, queues, saved journeys, playback/failures, and cancellation during Pause, Next, rebuild and rapid replay.');
})().catch(error=>{console.error(error);process.exitCode=1});

