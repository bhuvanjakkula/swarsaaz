const fs=require('node:fs');let s=fs.readFileSync('dist/journey.js','utf8');
s=s.replace('let journeyQueue=[],journeyPosition=-1;','let journeyQueue=[],journeyPosition=-1,journeyRequest=0;');
const start=s.indexOf('async function playJourney('),end=s.indexOf("jq('#journeyForm').onsubmit",start);
s=s.slice(0,start)+`async function playJourney(position){if(position<0||position>=journeyQueue.length)return;players.forEach(p=>p.pause());const request=++journeyRequest;journeyPosition=position;const id=journeyQueue[position],player=players[id],record=openRecordings[id];jq('#journeyStatus').textContent=\`Loading \$\{record.title\}…\`;refreshJourney();try{await player.play();if(request!==journeyRequest||journeyQueue[journeyPosition]!==id)return;jq('#journeyStatus').textContent=player.paused?'Paused. Your journey will be here.':\`Now playing · \$\{record.title\}\`}catch(error){if(request!==journeyRequest||journeyQueue[journeyPosition]!==id)return;jq('#journeyStatus').textContent=error.name==='AbortError'&&player.paused?'Paused. Your journey will be here.':\`Could not start \$\{record.title\}. Try Play, Next, or its original source below.\`}refreshJourney()}\n`+s.slice(end);
s=s.replace("onsubmit=e=>{e.preventDefault();players.forEach", "onsubmit=e=>{e.preventDefault();journeyRequest++;players.forEach");
s=s.replace("else{player.pause();refreshJourney();", "else{journeyRequest++;player.pause();refreshJourney();");
s=s.replace("const j=journeyHistory[+load.dataset.loadJourney];players.forEach", "const j=journeyHistory[+load.dataset.loadJourney];journeyRequest++;players.forEach");
s=s.replace("else{jq('#journeyStatus').textContent='Journey complete.", "else{journeyRequest++;jq('#journeyStatus').textContent='Journey complete.");
s=s.replace("if(journeyQueue.length&&journeyQueue[journeyPosition]!==id){journeyQueue=[]", "if(journeyQueue.length&&journeyQueue[journeyPosition]!==id){journeyRequest++;journeyQueue=[]");
s=s.replace("if(journeyQueue[journeyPosition]===id){jq('#journeyStatus').textContent='This recording", "if(journeyQueue[journeyPosition]===id){journeyRequest++;jq('#journeyStatus').textContent='This recording");
fs.writeFileSync('dist/journey.js',s);

