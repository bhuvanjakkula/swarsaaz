const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const c=vm.createContext({URL});
for(const [file,marker] of [['app','let saved;'],['listen','const listening=document.createElement'],['latest','const latestSection=document.createElement'],['catalogue-data'],['early-catalogue'],['modern-catalogue'],['tips-catalogue'],['search-core'],['catalogue-core'],['playback','cinemaFilms.find'],['catalogue','let catalogueState='],['song-search-core']]){let text=fs.readFileSync('dist/'+file+'.js','utf8');if(marker)text=text.slice(0,text.indexOf(marker));vm.runInContext(text,c)}
vm.runInContext('const index=buildSongSearchIndex(broadCatalogue,openRecordings,songs,recentReleases)',c);
const get=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',c));
for(const q of ['Tum Hi Ho','Tum Hi','तुम ही हो','tumhiho','तुमहीहो']){const rows=get('searchSongMatches(index,'+JSON.stringify(q)+')');assert.equal(rows[0].title,'Tum Hi Ho');assert.equal(rows[0].listening,'video');assert.equal(rows[0].videoId,'81qmmlsIE3k')}
assert(get("searchSongMatches(index,'Lata Mangeshkar').some(r=>r.listening==='video')"));assert.equal(get("searchSongMatches(index,'Chandramukhi Ki Shaadi')[0].listening"),'none');assert.equal(get("searchSongMatches(index,'noexistentzzzz').length"),0);assert.equal(get("searchSongMatches(index,'').length"),0);
const variants=get("searchSongMatches(index,'Jag Ghoomeya')");assert(variants.some(r=>r.title.includes('Female')));assert(variants.some(r=>!r.title.includes('Female')));assert.equal(get("searchSongMatches(index,'Lata').length"),8);
assert.equal(get("songSearchListening({playback:{videoId:'abcdefghijk'},auditStatus:'provider-error'})"),'blocked');assert.equal(get("songSearchListening({playback:{videoId:'abcdefghijk'},auditStatus:'provider-error',spotifyVerified:true})"),'spotify');assert.equal(get("songSearchListening({playback:{playlistId:'list'}})"),'playlist');assert.equal(get("searchSongMatches(index,'Carnatic Flute')[0].listening"),'native');
const dedup=get("searchSongMatches(index,'Awara Hoon')");assert.equal(new Set(dedup.map(r=>r.normalizedTitle+'|'+r.film)).size,dedup.length);
console.log('Live song-search checks passed: partial/English/Hindi titles, real video IDs, artist matches, versions, deduplication, native routing, metadata-only and provider-blocked states.');



assert(get("searchDiscovery(index,'Jag Ghoomeya','song').some(r=>r.type==='catalogue')"));


assert(get("searchSongMatches(index,'Hai').length")>0);assert(get("searchSongMatches(index,'ArijitSingh').some(r=>r.singers.includes('Arijit Singh'))"));

