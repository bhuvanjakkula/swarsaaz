// Rights metadata reviewed against the linked Wikimedia file pages, 2026-11-05.
const openRecordings=[
 {title:'Krishna Madho Ram Narayan',artist:'Gauhar Jaan',year:'1904',kind:'Hindustani vocal · archival recording',description:'A voice from the early gramophone era. Surface noise is part of the historical recording.',file:'Krishna_Madho_Ram_Narayan.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/2/28/Krishna_Madho_Ram_Narayan.ogg',license:'Public domain (source designation)',licenseUrl:'https://creativecommons.org/publicdomain/mark/1.0/',color:'#526b60',video:false},
 {title:'Vivah Geet · विवाह गीत',artist:'Gayatri2612 (contributor)',year:'2025',kind:'Regional wedding folk · Magahi collection',description:'A wedding-song field performance from the Enhancing Indic Oral Culture collection. Presented as regional heritage, not a Hindi film recording.',file:'विवाह_गीत.webm',url:'https://upload.wikimedia.org/wikipedia/commons/5/58/%E0%A4%B5%E0%A4%BF%E0%A4%B5%E0%A4%BE%E0%A4%B9_%E0%A4%97%E0%A5%80%E0%A4%A4.webm',license:'CC0 1.0 · public-domain dedication',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',color:'#9b6b58',video:true},
 {title:'Carnatic Flute · Mayamalavagowla',artist:'Bansuri.arvind',year:'2011',kind:'Instrumental · 39-second raga excerpt',description:'An eight-hole Carnatic flute performance: a short listening detour into the wider Indian music tradition.',file:'Carnatic_flute.ogg',url:'https://upload.wikimedia.org/wikipedia/commons/0/0f/Carnatic_flute.ogg',license:'CC BY-SA 3.0 · attribution / share alike',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',color:'#a07748',video:false}
];
openRecordings[0].moods=['devotional'];openRecordings[1].moods=['folk'];openRecordings[2].moods=['instrumental','reflective'];
openRecordings.push(...[
  {
    "title": "Aan Baan Jiya Mein Lago",
    "artist": "Gauhar Jaan",
    "year": "1904",
    "kind": "Urdu / Hindustani thumri · 2 min 47 s",
    "description": "An early thumri for the romantic listening shelf, preserved in the Gallica collection. Expect the texture and surface noise of a historical disc.",
    "file": "Aan_Baan_Jiya_Mein_Lago.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/7e/Aan_Baan_Jiya_Mein_Lago.ogg",
    "license": "Public domain (source designation)",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "color": "#95676f",
    "video": false,
    "moods": [
      "romantic",
      "reflective"
    ]
  },
  {
    "title": "Thumri · Gauhar Jaan, 1905",
    "artist": "Gauhar Jaan",
    "year": "1905",
    "kind": "Hindustani thumri · 3 min 36 s",
    "description": "A vintage thumri selected for a romantic, nostalgic listening mood. The source names the genre and recording year, without a verified song title.",
    "file": "Thumari_By_Gauhar_Jaan_Recorded_in_1905.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/0f/Thumari_By_Gauhar_Jaan_Recorded_in_1905.ogg",
    "license": "Public domain (source designation)",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "color": "#806477",
    "video": false,
    "moods": [
      "romantic",
      "reflective"
    ]
  },
  {
    "title": "Hai Gokul Ghar Ke Chora",
    "artist": "Gauhar Jaan",
    "year": "1904",
    "kind": "Khyal Multani · 2 min 55 s",
    "description": "An archival Hindustani vocal from the Gallica collection, added to the devotional listening shelf. Presented in its original recording form.",
    "file": "Hai_Gokul_Ghar_Ke_Chora_-_Khyal_Multani.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/86/Hai_Gokul_Ghar_Ke_Chora_-_Khyal_Multani.ogg",
    "license": "Public domain (source designation)",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "color": "#9a8050",
    "video": false,
    "moods": [
      "devotional"
    ]
  },
  {
    "title": "Jangala Kakhano Posh Meneng",
    "artist": "Gauhar Jaan",
    "year": "1904",
    "kind": "Bengali song · 3 min 9 s",
    "description": "A Bengali recording from the early gramophone era. An archival detour beyond Hindi, selected for reflective listening.",
    "file": "Jangala_Kakhano_Posh_Meneng.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/d/d9/Jangala_Kakhano_Posh_Meneng.ogg",
    "license": "Public domain (source designation)",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "color": "#657a70",
    "video": false,
    "moods": [
      "reflective"
    ]
  },
  {
    "title": "Sitar · Raga Yaman",
    "artist": "Tito Dutta (source credit); Santosh Biswas (embedded metadata)",
    "year": "2011",
    "kind": "Instrumental excerpt · 1 min 43 s",
    "description": "A short Yaman sitar performance for a mellow listening break. Both source-page and embedded creator credits are retained.",
    "file": "Sitar_sample_yaman.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/14/Sitar_sample_yaman.ogg",
    "license": "CC BY-SA 3.0 · attribution / share alike",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "color": "#6c758c",
    "video": false,
    "moods": [
      "instrumental",
      "reflective"
    ]
  }
]);
const listening=document.createElement('section');listening.id='listen-here';listening.className='listen-section';
listening.innerHTML=`<div class="sectionhead"><div><span class="eyebrow">OPEN RECORDINGS · REAL SOUND</span><h2>History you can hear.</h2></div><span>${openRecordings.length} recordings · play here</span></div><p class="listen-intro">A small listening room for public-domain and openly licensed Indian music. Press play and stay a while.</p><div class="filters listen-filters" role="group" aria-label="Listening mood">${["all","romantic","reflective","devotional","folk","instrumental"].map(m=>`<button type="button" data-listen-mood="${m}" aria-pressed="${m==='all'}" class="${m==='all'?'selected':''}">${m==='all'?'All recordings':m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div><p class="listen-note">Mood selections are editorial listening suggestions. Archival, regional and instrumental recordings are labeled individually.</p><div class="listen-grid">${openRecordings.map((r,i)=>`<article class="listen-card" data-listen-index="${i}" data-listen-moods="${r.moods.join(' ')}"><div class="listen-top" style="background:${r.color}"><span>0${i+1} / THE LISTENING ROOM</span><strong>${r.video?'❋':'◉'}</strong><span>${r.year} · ${r.video?'FILM DOCUMENT':'SOUND RECORDING'}</span></div><div class="listen-body"><span class="rights-badge">${r.licenseUrl.includes('/licenses/')?'OPEN LICENSE':'PUBLIC DOMAIN'}</span><h3>${r.title}</h3><p class="listen-artist">${r.artist} · ${r.year}</p><p>${r.kind}</p><p>${r.description}</p><${r.video?'video':'audio'} controls preload="none" aria-label="Play ${r.title}" ${r.video?'playsinline':''}><source src="${r.url}" type="${r.video?'video/webm':'audio/ogg'}">Your browser cannot play this format. Use the source link below.</${r.video?'video':'audio'}><p class="media-error" hidden role="status">This recording could not load. Try again or open the original source below.</p><div class="recording-credit"><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(r.file)}" target="_blank" rel="noopener noreferrer">Source & attribution ↗</a><a href="${r.licenseUrl}" target="_blank" rel="noopener noreferrer">${r.license} ↗</a><span>Original recording presented without edits. Hosted by Wikimedia Commons.</span></div></div></article>`).join('')}</div><p class="listen-note">Rights labels follow the individual source pages, reviewed 5 November 2026. Open licenses have conditions; “free to listen” does not mean every recording is free of copyright. Playback contacts Wikimedia only when you load a recording.</p>`;
document.querySelector('.timeline').before(listening);
const listenNav=document.createElement('button');listenNav.textContent='▷   Listen here';listenNav.onclick=()=>listening.scrollIntoView({behavior:'smooth'});document.querySelector('nav').append(listenNav);
const players=[...listening.querySelectorAll('audio,video')];players.forEach(player=>{player.addEventListener('play',()=>players.forEach(other=>{if(other!==player)other.pause()}));player.addEventListener('error',()=>{player.parentElement.querySelector('.media-error').hidden=false});player.querySelector('source').addEventListener('error',()=>{player.parentElement.querySelector('.media-error').hidden=false})});
document.querySelector('footer span:last-child').textContent='Curated sample · Open recordings + external listening';

listening.querySelectorAll('[data-listen-mood]').forEach(button=>button.addEventListener('click',()=>{const mood=button.dataset.listenMood;listening.querySelectorAll('[data-listen-mood]').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});listening.querySelectorAll('[data-listen-index]').forEach(card=>{const visible=mood==='all'||card.dataset.listenMoods.split(' ').includes(mood);card.hidden=!visible;if(!visible)card.querySelector('audio,video').pause()})}));
