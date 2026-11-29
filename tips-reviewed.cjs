// Factual credits reviewed on the official Tips album pages, 6 November 2026.
const fs=require('node:fs'),crypto=require('node:crypto');
const file='dist/tips-catalogue.js';const records=JSON.parse(fs.readFileSync(file,'utf8').split('=').slice(1).join('=').trim().replace(/;$/,''));
const input=[
 ['Aayi Aayi Bhoot Police','Bhoot Police',2021,['Sunidhi Chauhan','Vishal Dadlani','Mellow D'],['Sachin-Jigar'],[],'BhootPolice','film'],
 ['Mujhe Pyaar Pyaar Hai','Bhoot Police',2021,['Shreya Ghoshal','Armaan Malik'],['Sachin-Jigar'],[],'BhootPolice','film'],
 ['Raat Gayi So Baat Gayi','Bhoot Police',2021,['Vishal Dadlani','Asees Kaur'],['Sachin-Jigar'],[],'BhootPolice','film'],
 ['Jo Haal Dil Ka','Jo Haal Dil Ka',2023,['Priya Saraiya','Dev Negi'],['Chirantan Bhatt'],['Manoj Yadav'],'JoHaalDilKaNew','independent'],
 ['Anjanadri Theme Song (Hindi)','Anjanadri Theme Song',2024,['Shankar Mahadevan'],['GowraHari'],['Riya Mukherjee'],'AnjanadriTheme-SongHindi','unclassified'],
 ['Avakaya Anjaneya Hindi','Avakaya Anjaneya',2023,['Sunidhi Chauhan'],['Anudeep Dev'],['Riya Mukherjee'],'AvakayaAnjaneya','unclassified']
];
for(const [title,film,year,singers,composers,lyricists,slug,category] of input){const id='tips-reviewed-'+crypto.createHash('sha256').update(slug+'|'+title).digest('hex').slice(0,16);if(records.some(r=>r.id===id))continue;records.push({id,title,film,filmYear:null,releaseYear:year,recordingYear:null,singers,composers,lyricists,category,variant:'Label-listed track',source:'https://wp-v1.tips.in/album-details/'+slug+'/',sourceLabel:'Tips Music · official album page',reviewed:'2026-11-06',verification:'source-listed',language:'Hindi · editorial classification',playback:{kind:'source-only',videoId:null,playlistId:null},notes:'Official album page supplies the release year and track singers. Composer credits are album-level. The Bhoot Police page lists Kumaar and Priya Saraiya as album lyricists without assigning each song; individual lyricist fields remain pending. Theme song film association remains unclassified.'})}
fs.writeFileSync(file,'const tipsCatalogue='+JSON.stringify(records,null,2)+';\n');console.log(records.length+' Tips records');
