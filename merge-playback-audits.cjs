const fs=require('node:fs'),assert=require('node:assert/strict');
const files=process.argv.slice(2);assert(files.length>=2,'Pass at least two production audit JSON files.');
const origin='https://swarkhoj-music-universe.bhuvanjakkula.chatgpt.site';
const input=JSON.parse(fs.readFileSync('playback-audit-input.json','utf8'));
const active=new Set([...input.videos.map(r=>'video:'+r.id),...input.playlists.map(r=>'playlist:'+r.id),...input.native.map(r=>'native:'+r.file)]);
const latest=new Map(),sessions=[];
for(const file of files){const report=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(report.origin,origin,'Only production-origin reports belong in the production summary.');assert(Array.isArray(report.results));sessions.push({file,checks:report.results.length});for(const row of report.results){assert(['playing','provider-error','media-error','inconclusive'].includes(row.status));assert(!Number.isNaN(Date.parse(row.checkedAt)));const key=row.kind+':'+row.id;if(!active.has(key))continue;const old=latest.get(key);if(!old||Date.parse(row.checkedAt)>Date.parse(old.checkedAt))latest.set(key,row)}}
const result={origin,compiledAt:new Date().toISOString(),method:'Latest recorded attempt per active reference; metadata responses are not playback evidence.',sessions,results:[...latest.values()]};fs.writeFileSync('production-combined-playback-audit.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({activeReferences:active.size,checked:latest.size,pending:[...active].filter(k=>!latest.has(k)).length,counts:result.results.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),{})}));

