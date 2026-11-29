function coverageStatus(r){return r.playback?.videoId?(r.auditStatus==='playing'?'played':r.auditStatus==='provider-error'?'error':'unverified'):r.playback?.playlistId?'playlist':'missing'}
function coverageRows(records,year,status,query){const q=discoveryNormalize(query||'');return records.filter(r=>(!year||(year==='unknown'?catalogueYear(r)==null:catalogueYear(r)===Number(year)))&&(!status||coverageStatus(r)===status)&&(!q||discoveryNormalize([r.title,r.film,...r.singers].join(' ')).includes(q)))}
function coverageSummary(records){const counts={played:0,error:0,unverified:0,playlist:0,missing:0};for(const r of records)counts[coverageStatus(r)]++;return {records:records.length,...counts}}

