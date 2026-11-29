const fs=require('fs');let js=fs.readFileSync('dist/cinema.js','utf8');
js=js.replace("'sharuk khan':'shah rukh khan'","'sharuk khan':'shah rukh khan','hrutik roshan':'hrithik roshan','hritik roshan':'hrithik roshan','randheer kapur':'randhir kapoor','randheer kapoor':'randhir kapoor','randhir kapur':'randhir kapoor','rishi kapur':'rishi kapoor','shridevi':'sridevi','श्रीदेवी':'sridevi','ऋषि कपूर':'rishi kapoor','ऋतिक रोशन':'hrithik roshan'")
.replace('Shah Rukh’s romance. Lata’s voice. A melody that takes you home.<br>Explore the films and people behind your favourite music.','Sridevi’s grace. Hrithik’s rhythm. Rishi’s romance. So many stars.<br>Explore the women and men who made Hindi cinema unforgettable.')
.replaceAll('srkCollection','allStarsCollection').replace('Explore Shah Rukh Khan ♡','Explore actors & actresses ↗')
.replace('Dilwale Dulhania Le Jayenge studio promotional artwork','Kaho Naa Pyaar Hai official music artwork').replace('Devdas official Eros Now music artwork','Chandni studio promotional artwork')
.replace('Search Devdas, Shah Rukh, Arijit…','Search Sridevi, Hrithik, Rishi, Randhir…')
.replace("cq('#allStarsCollection').onclick=()=>chooseCinemaStar('Shah Rukh Khan')","cq('#allStarsCollection').onclick=()=>document.querySelector('#artist-universe').scrollIntoView({behavior:'smooth'})")
.replace('Devdas uses official music artwork; other cards use studio promotional artwork.','Cards use studio promotional images or official label music-video artwork, as linked.')
.replace('credited people','credited artists');
js+="\n// The separate Artist Universe supersedes the original mixed mini-directory.\n[cq('.stars-heading'),cq('#starSearch').closest('.cinema-tools'),cq('#starsGrid'),cq('#moreStars')].forEach(el=>el.classList.add('legacy-star-directory'));\n";
fs.writeFileSync('dist/cinema.js',js);
fs.appendFileSync('dist/artists.css','\n.legacy-star-directory{display:none!important}\n');
let html=fs.readFileSync('dist/index.html','utf8');html=html.replace('</head>','<link rel="stylesheet" href="artists.css"></head>').replace('</body>','<script src="artist-data.js"></script><script src="artists.js"></script></body>');fs.writeFileSync('dist/index.html',html);
fs.appendFileSync('README.md','\nExpanded universe: 42 films, with an era/performer-balanced first view. Separate directories for actors, actresses, male singers, female singers, instrumentalists and composers. Profile portraits are used only where Commons metadata provides an accepted free license; source, creator and license are retained per photo. Profile catalogue links open music-service searches and are not claims of exhaustive discographies.\n');
