const fs=require('fs');let html=fs.readFileSync('dist/index.html','utf8');
html=html.replace('</head>','<meta name="theme-color" content="#18131d"><meta name="description" content="SwarKhoj: a romantic journey through Hindi music. Explore new releases, rediscover timeless voices, and build your own listening journey."><link rel="stylesheet" href="romance.css"></head>')
.replace('THE MUSIC MEMORY PROJECT','DIL SE. HAR ZAMAANE TAK.')
.replace('Hindi music. Infinite connections.','A little music. A little magic. बहुत सारा प्यार।')
.replace('EXPLORER PILOT','THE ROMANCE EDIT · NOV 2026')
.replace('PAST MEETS POSSIBILITY','FOR EVERY KIND OF LOVE')
.replace('<h1>Some songs end.<br><em>Their stories don’t.</em></h1>','<div class="hindi-kicker" lang="hi">हर धुन में, थोड़ा सा इश्क़।</div><h1>Fall in love.<br><em>One song at a time.</em></h1>')
.replace('Find a forgotten melody. Revisit a beautiful decade.<br>Follow your curiosity through Hindi music.','From this week’s new voices to melodies that never leave.<br>Find the song that feels like you.')
.replace('<div class="record"','<span class="hero-caption">THE ROMANCE EDIT / SWARKHOJ</span><div class="record"')
.replace('</body>','<script src="latest.js"></script></body>');
fs.writeFileSync('dist/index.html',html);
fs.appendFileSync('README.md','\nRomance Edit: midnight-plum and rose-gold visual design, original SVG landscape, Hindi mood shortcuts and four recent-release cards. Tanha Main (3 November 2026) verified against YRF; Sahare (30 October audio / 3 November video 2026) against artist website; Saiyaara and Dhun are explicitly 2025 favourites. Official video links open externally; artwork thumbnails load from YouTube. Sources are linked on each card.\n');
