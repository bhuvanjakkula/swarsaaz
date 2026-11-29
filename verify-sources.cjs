const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const inserted=[],nav=[];const c=vm.createContext({soundtrackCatalogue:Array(277),earlyCatalogue:Array(452),modernCatalogue:Array(200),tipsCatalogue:Array(102),artistEscape:s=>String(s).replaceAll('<','&lt;'),archivePanel:{after:e=>inserted.push(e)},document:{createElement:()=>({}),querySelector:()=>({append:e=>nav.push(e)})}});
vm.runInContext(fs.readFileSync('dist/sources.js','utf8'),c);
assert.equal(inserted.length,1);assert.equal(nav.length,1);
assert(inserted[0].innerHTML.includes('452 historical and 200 modern recording IDs'));
assert.equal(vm.runInContext('musicSources.filter(s=>s.status==="Imported").length',c),3);
c.URL=URL;assert(vm.runInContext('musicSources.every(s=>new URL(s.url).protocol==="https:")',c));
assert(inserted[0].innerHTML.includes('No claim of complete Hindi film or song coverage'));
console.log('6 source directory checks passed: rendering, live data counts, safe links and access distinctions.');
