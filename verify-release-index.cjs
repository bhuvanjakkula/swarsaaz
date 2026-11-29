const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const c=vm.createContext({});vm.runInContext(fs.readFileSync('dist/modern-release-index.js','utf8'),c);const rows=JSON.parse(vm.runInContext('JSON.stringify(modernReleaseIndex)',c));const report=JSON.parse(fs.readFileSync('modern-index-report.json','utf8'));
assert(rows.length>=2500);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);assert.equal(report.records,rows.length);
assert(rows.every(r=>r.source==='https://musicbrainz.org/release/'+r.id));
assert(rows.every(r=>Array.isArray(r.years)&&r.years.length&&r.years.every(y=>y>=2020&&y<=2026)));
assert(rows.every(r=>['tracklist imported','track import pending','older album excluded'].includes(r.status)));
for(const year of report.years){assert.equal(rows.filter(r=>r.years.includes(year.year)).length,year.retrieved);assert(year.retrieved<=year.totalSearchMatches);assert.equal(year.completeAgainstReportedCount,year.retrieved===year.totalSearchMatches&&!year.failures.length)}
assert(rows.every(r=>!('lyrics' in r)&&!('audioUrl' in r)&&!('tracks' in r)));
console.log('Release index checks passed: unique IDs, cross-year membership, source links, truthful coverage gaps and release/song separation.');
