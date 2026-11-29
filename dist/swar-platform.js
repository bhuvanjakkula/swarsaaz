(() => {
  const SUPPORT_EMAIL = 'contact@apolloaiglobalcompany.com';
  const esc = (v) =>
    typeof artistEscape === 'function'
      ? artistEscape(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // =========================================================================
  // 1. HEADER & SIDEBAR CONTROLS (Account + Customer Support + Innovation Lab)
  // =========================================================================
  const header = document.querySelector('main > header');
  const headerActions = document.createElement('div');
  headerActions.className = 'swar-header-actions';
  headerActions.innerHTML = `
    <button type="button" class="swar-hdr-btn" id="swarOpenSupportHdr">🎧 Customer Support</button>
    <button type="button" class="swar-hdr-btn primary" id="swarOpenAuthHdr">👤 Sign In / Account</button>
  `;
  if (header) header.appendChild(headerActions);

  const nav = document.querySelector('aside nav');
  if (nav) {
    const labBtn = document.createElement('button');
    labBtn.type = 'button';
    labBtn.id = 'swarNavLab';
    labBtn.textContent = '✦   Innovation Lab';
    labBtn.onclick = () => document.querySelector('#swarTechLab')?.scrollIntoView({ behavior: 'smooth' });
    nav.appendChild(labBtn);

    const supBtn = document.createElement('button');
    supBtn.type = 'button';
    supBtn.id = 'swarNavSupport';
    supBtn.textContent = '🎧  Customer Support';
    supBtn.onclick = () => openSupportModal();
    nav.appendChild(supBtn);

    const authBtn = document.createElement('button');
    authBtn.type = 'button';
    authBtn.id = 'swarNavAuth';
    authBtn.textContent = '👤  Account & Security';
    authBtn.onclick = () => openAuthModal('login');
    nav.appendChild(authBtn);
  }

  // Update footer with Customer Support email & link
  const footer = document.querySelector('footer');
  if (footer) {
    const supSpan = document.createElement('span');
    supSpan.innerHTML = `Customer Support: <a href="mailto:${SUPPORT_EMAIL}" style="color:var(--accent-main,#ffd094)">${SUPPORT_EMAIL}</a> · <button type="button" class="swar-support-footer-link" id="swarFooterSupportBtn">Open Support Desk ↗</button>`;
    footer.appendChild(supSpan);
  }

  // =========================================================================
  // 2. SWARSAAZ INNOVATION & ADVANCED TECHNOLOGY LAB
  // =========================================================================
  const RAGAS = [
    { name: 'Raga Yaman', thaat: 'Kalyan', prahar: 'Evening (6 PM – 9 PM)', mood: 'Romantic & Serene', query: 'romantic', notes: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25], drone: 130.81, tempo: 92 },
    { name: 'Raga Bhairavi', thaat: 'Bhairavi', prahar: 'Dawn / Farewell', mood: 'Reflective & Soulful', query: 'reflective', notes: [261.63, 277.18, 311.13, 349.23, 392.0, 415.3, 466.16, 523.25], drone: 130.81, tempo: 78 },
    { name: 'Raga Desh', thaat: 'Khamaj', prahar: 'Monsoon / Rain', mood: 'Monsoon & Nostalgic', query: 'rain', notes: [261.63, 293.66, 349.23, 392.0, 493.88, 523.25, 466.16, 440.0], drone: 130.81, tempo: 96 },
    { name: 'Raga Pahadi', thaat: 'Bilawal', prahar: 'Twilight / Hills', mood: 'Golden Romance', query: 'Lag Ja Gale', notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0], drone: 130.81, tempo: 88 },
    { name: 'Raga Khamaj', thaat: 'Khamaj', prahar: 'Night Celebration', mood: 'Joyful & Radiant', query: 'joyful', notes: [261.63, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 466.16], drone: 130.81, tempo: 108 },
    { name: 'Raga Shivaranjani', thaat: 'Kafi', prahar: 'Midnight', mood: 'Deep Longing', query: 'Kishore', notes: [261.63, 293.66, 311.13, 392.0, 440.0, 523.25, 440.0, 392.0], drone: 130.81, tempo: 76 },
  ];

  const RADIO_STATIONS = [
    { id: 'golden', title: 'Golden Era Radio (1940s–1960s)', desc: 'Lata, Rafi, Mukesh, Madan Mohan & S.D. Burman classics.', filter: (s) => s.year >= 1940 && s.year <= 1969 },
    { id: 'pancham', title: 'Pancham & 70s–90s Wave', desc: 'Kishore Kumar, R.D. Burman, Kumar Sanu & timeless romance.', filter: (s) => s.year >= 1970 && s.year <= 1999 },
    { id: 'modern', title: 'Modern & Neo-Heritage (2000s–2026)', desc: 'Arijit Singh, Sonu Nigam, Amit Trivedi & latest releases.', filter: (s) => s.year >= 2000 },
    { id: 'monsoon', title: 'Monsoon & Midnight Raag', desc: 'Rain songs, reflective melodies, and late-night favourites.', filter: (s) => s.mood === 'rain' || s.mood === 'reflective' },
  ];

  const techLab = document.createElement('section');
  techLab.id = 'swarTechLab';
  techLab.className = 'swar-tech-lab';
  techLab.innerHTML = `
    <div class="sectionhead">
      <div>
        <span class="eyebrow">ADVANCED MUSICOLOGY & AI STUDIO</span>
        <h2>SwarSaaz Innovation Lab</h2>
      </div>
      <span>100% In-Platform Playback · Web Audio DSP · Indic AI</span>
    </div>
    <div class="swar-tech-tabs" role="tablist" aria-label="Advanced technologies">
      <button type="button" role="tab" class="active" data-tech-tab="ai">🎙 AI Voice & Lyric Detective</button>
      <button type="button" role="tab" data-tech-tab="eq">🎛 5-Band Studio EQ & 3D Spatial</button>
      <button type="button" role="tab" data-tech-tab="raga">🪕 Raga Intelligence & Tanpura</button>
      <button type="button" role="tab" data-tech-tab="graph">✨ Musical Constellation Graph</button>
      <button type="button" role="tab" data-tech-tab="radio">📻 AI Era & Mood Radio</button>
    </div>

    <!-- TAB 1: AI VOICE & LYRIC DETECTIVE -->
    <div class="swar-tech-panel active" data-tech-panel="ai">
      <form class="swar-ai-form" id="swarAiDetectiveForm">
        <input id="swarAiInput" type="text" placeholder="Describe a memory, Hinglish clue, or mood (e.g. 'baarish umbrella 1950s' or 'jindagi kisor')…" required>
        <button type="button" class="swar-hdr-btn" id="swarVoiceMicBtn">🎙 Speak Clue</button>
        <button type="submit" class="swar-submit-btn">Analyze & Play ↗</button>
      </form>
      <div class="swar-ai-result" id="swarAiOutput">
        Enter or speak any Hindi, Hinglish, or English memory clue. Our Indic Phonetic Engine normalizes spelling variations, predicts the matching Classical Raga & Prahar, and surfaces instantly playable songs.
      </div>
    </div>

    <!-- TAB 2: 5-BAND STUDIO EQ & 3D SPATIAL AUDIO -->
    <div class="swar-tech-panel" data-tech-panel="eq">
      <div class="swar-eq-grid">
        <label class="swar-eq-band"><strong>60 Hz</strong><span>Sub Bass</span><input type="range" min="-12" max="12" value="0" data-eq-band="0"><small data-eq-val="0">0 dB</small></label>
        <label class="swar-eq-band"><strong>230 Hz</strong><span>Warmth</span><input type="range" min="-12" max="12" value="0" data-eq-band="1"><small data-eq-val="1">0 dB</small></label>
        <label class="swar-eq-band"><strong>910 Hz</strong><span>Vocals</span><input type="range" min="-12" max="12" value="0" data-eq-band="2"><small data-eq-val="2">0 dB</small></label>
        <label class="swar-eq-band"><strong>3.6 kHz</strong><span>Presence</span><input type="range" min="-12" max="12" value="0" data-eq-band="3"><small data-eq-val="3">0 dB</small></label>
        <label class="swar-eq-band"><strong>14 kHz</strong><span>Air / Shimmer</span><input type="range" min="-12" max="12" value="0" data-eq-band="4"><small data-eq-val="4">0 dB</small></label>
      </div>
      <div class="swar-eq-presets">
        <button type="button" class="swar-hdr-btn" data-eq-preset="flat">Flat Studio</button>
        <button type="button" class="swar-hdr-btn" data-eq-preset="vinyl">1950s Vinyl Warmth</button>
        <button type="button" class="swar-hdr-btn" data-eq-preset="classical">Classical Raga</button>
        <button type="button" class="swar-hdr-btn" data-eq-preset="cinema">Bollywood Cinema</button>
        <button type="button" class="swar-hdr-btn" data-eq-preset="concert">Concert Hall</button>
        <button type="button" class="swar-hdr-btn" data-eq-preset="bass">Deep Bass</button>
        <button type="button" class="swar-hdr-btn primary" id="swarSpatialToggle" aria-pressed="false">🌐 3D Spatial Reverb: OFF</button>
      </div>
    </div>

    <!-- TAB 3: RAGA INTELLIGENCE LAB -->
    <div class="swar-tech-panel" data-tech-panel="raga">
      <div class="swar-card-grid">
        ${RAGAS.map(
          (r, idx) => `
          <article class="swar-feature-card">
            <span class="eyebrow">${esc(r.thaat)} THAAT · ${esc(r.prahar)}</span>
            <h3>${esc(r.name)}</h3>
            <p>Mood: ${esc(r.mood)}. Click below to hear a live synthesized Tanpura & Raga scale rendition directly inside SwarSaaz.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto">
              <button type="button" class="swar-play-inline-btn" style="margin:0;padding:8px 12px" data-play-raga="${idx}">▶ Play Live Raga</button>
              <button type="button" class="swar-hdr-btn" data-raga-search="${esc(r.query)}">Explore Songs ↗</button>
            </div>
          </article>`
        ).join('')}
      </div>
    </div>

    <!-- TAB 4: MUSICAL CONSTELLATION GRAPH -->
    <div class="swar-tech-panel" data-tech-panel="graph">
      <p style="font-size:12px;color:#c3aebc;margin:0 0 10px">Click any glowing star in the Hindi Cinema Constellation to play a signature song and explore its connected legend.</p>
      <canvas id="swarConstellationCanvas" width="840" height="320" aria-label="Interactive Musical Constellation Graph"></canvas>
      <p id="swarGraphStatus" style="font-size:11px;color:var(--accent-main,#ffd094);margin:10px 0 0">Constellation ready · Click any singer, composer, or film node.</p>
    </div>

    <!-- TAB 5: AI ERA & MOOD RADIO -->
    <div class="swar-tech-panel" data-tech-panel="radio">
      <div class="swar-card-grid">
        ${RADIO_STATIONS.map(
          (st) => `
          <article class="swar-feature-card">
            <span class="eyebrow">CONTINUOUS STREAMING STATION</span>
            <h3>${esc(st.title)}</h3>
            <p>${esc(st.desc)}</p>
            <button type="button" class="swar-play-inline-btn" style="margin:auto 0 0;padding:9px 14px" data-start-radio="${st.id}">▶ Tune In Now</button>
          </article>`
        ).join('')}
      </div>
    </div>
  `;

  const timelineEl = document.querySelector('.timeline');
  if (timelineEl) timelineEl.before(techLab);
  else document.querySelector('main')?.appendChild(techLab);

  // Tech Lab Tabs
  techLab.querySelectorAll('[data-tech-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.techTab;
      techLab.querySelectorAll('[data-tech-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      techLab.querySelectorAll('[data-tech-panel]').forEach((p) => p.classList.toggle('active', p.dataset.techPanel === target));
      if (target === 'graph') drawConstellation();
    });
  });

  // Tab 1: AI Voice & Lyric Detective
  const aiForm = techLab.querySelector('#swarAiDetectiveForm');
  const aiInput = techLab.querySelector('#swarAiInput');
  const aiOutput = techLab.querySelector('#swarAiOutput');
  const voiceBtn = techLab.querySelector('#swarVoiceMicBtn');

  voiceBtn.addEventListener('click', () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      aiOutput.innerHTML = 'Voice recognition is not supported in this browser — type any Hindi, Hinglish, or English clue above and click <strong>Analyze & Play</strong>.';
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    voiceBtn.textContent = '🔴 Listening…';
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      aiInput.value = text;
      voiceBtn.textContent = '🎙 Speak Clue';
      aiForm.requestSubmit();
    };
    rec.onerror = () => {
      voiceBtn.textContent = '🎙 Speak Clue';
    };
    rec.onend = () => {
      voiceBtn.textContent = '🎙 Speak Clue';
    };
    rec.start();
  });

  aiForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = aiInput.value.trim();
    if (!q) return;
    aiOutput.textContent = 'Running Indic Phonetic & Raga Musicology Analysis…';
    try {
      const resp = await fetch('/api/ai-detective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await resp.json();
      const normQ = (data.normalizedQuery || q).toLowerCase();
      const pool = typeof broadCatalogue !== 'undefined' ? broadCatalogue : [];
      const terms = normQ.split(/\s+/).filter((t) => t.length > 1);
      const matches = pool
        .map((r) => {
          const hay = [r.title, r.film, ...(r.singers || []), ...(r.composers || []), r.filmYear || r.releaseYear || ''].join(' ').toLowerCase();
          const sc = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
          return { r, sc };
        })
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 6);

      const fallbackSongs = (typeof songs !== 'undefined' ? songs : []).slice(0, 4);
      const cardsHtml = matches.length
        ? matches
            .map(
              ({ r }) => `
            <button type="button" class="swar-ai-match-card" data-ai-play-id="${esc(r.id)}">
              <strong>▶ ${esc(r.title)}</strong>
              <small>${esc(r.film)} · ${esc((r.singers || []).join(', ') || 'Hindi Classic')}</small>
            </button>`
            )
            .join('')
        : fallbackSongs
            .map(
              (s) => `
            <button type="button" class="swar-ai-match-card" data-ai-play-seed="${s.id}">
              <strong>▶ ${esc(s.title)}</strong>
              <small>${esc(s.film)} · ${esc(s.singer)} (${s.year})</small>
            </button>`
            )
            .join('');

      aiOutput.innerHTML = `
        <div><strong>Indic Phonetic Analysis:</strong> ${esc(data.musicologyNote || 'Analysis complete.')}</div>
        <div style="margin-top:6px;color:var(--accent-main,#ffd094)">Suggested Raga: <strong>${esc(data.suggestedRaga?.name || 'Raga Yaman')}</strong> (${esc(data.suggestedRaga?.prahar || 'Evening')}) · Era: ${esc(data.era || 'All Eras')}</div>
        <div class="swar-ai-matches">${cardsHtml}</div>
      `;
    } catch {
      aiOutput.textContent = 'Could not reach AI Detective backend. Please try again.';
    }
  });

  aiOutput.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ai-play-id]');
    if (btn && typeof broadCatalogue !== 'undefined') {
      const r = broadCatalogue.find((x) => x.id === btn.dataset.aiPlayId);
      if (r && window.SwarPlayer) {
        window.SwarPlayer.play({
          id: r.id,
          title: r.title,
          film: r.film,
          artist: (r.singers || []).join(', '),
          year: r.filmYear || r.releaseYear,
          videoId: r.playback?.videoId || null,
          source: r.source,
        });
      }
      return;
    }
    const seedBtn = e.target.closest('[data-ai-play-seed]');
    if (seedBtn && typeof songs !== 'undefined') {
      const s = songs[Number(seedBtn.dataset.aiPlaySeed)];
      if (s && window.SwarPlayer) {
        window.SwarPlayer.play({
          title: s.title,
          film: s.film,
          artist: s.singer,
          year: s.year,
          mood: s.mood,
        });
      }
    }
  });

  // Tab 2: 5-Band EQ & Spatial Reverb
  techLab.querySelectorAll('[data-eq-band]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const idx = Number(slider.dataset.eqBand);
      const val = Number(slider.value);
      const label = techLab.querySelector(`[data-eq-val="${idx}"]`);
      if (label) label.textContent = `${val > 0 ? '+' : ''}${val} dB`;
      window.SwarPlayer?.setEqBand(idx, val);
    });
  });

  techLab.querySelectorAll('[data-eq-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gains = window.SwarPlayer?.applyEqPreset(btn.dataset.eqPreset) || [0, 0, 0, 0, 0];
      gains.forEach((g, idx) => {
        const slider = techLab.querySelector(`[data-eq-band="${idx}"]`);
        const label = techLab.querySelector(`[data-eq-val="${idx}"]`);
        if (slider) slider.value = String(g);
        if (label) label.textContent = `${g > 0 ? '+' : ''}${g} dB`;
      });
    });
  });

  const spatialBtn = techLab.querySelector('#swarSpatialToggle');
  spatialBtn.addEventListener('click', () => {
    const next = spatialBtn.getAttribute('aria-pressed') !== 'true';
    window.SwarPlayer?.setSpatialReverb(next);
    spatialBtn.setAttribute('aria-pressed', String(next));
    spatialBtn.textContent = next ? '🌐 3D Spatial Reverb: ON' : '🌐 3D Spatial Reverb: OFF';
  });

  // Tab 3: Raga Intelligence
  techLab.addEventListener('click', (e) => {
    const playRaga = e.target.closest('[data-play-raga]');
    if (playRaga) {
      const raga = RAGAS[Number(playRaga.dataset.playRaga)];
      if (raga && window.SwarPlayer) {
        window.SwarPlayer.play({
          title: `${raga.name} — Live Acoustic Rendition`,
          film: `${raga.thaat} Thaat · ${raga.prahar}`,
          artist: 'SwarSaaz Classical Synthesizer',
          mood: raga.mood,
        });
      }
      return;
    }
    const ragaSearch = e.target.closest('[data-raga-search]');
    if (ragaSearch) {
      const searchEl = document.querySelector('#search');
      if (searchEl) {
        searchEl.value = ragaSearch.dataset.ragaSearch;
        searchEl.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('.hero')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    const radioBtn = e.target.closest('[data-start-radio]');
    if (radioBtn && typeof songs !== 'undefined' && window.SwarPlayer) {
      const st = RADIO_STATIONS.find((x) => x.id === radioBtn.dataset.startRadio);
      const list = songs.filter((s) => (st ? st.filter(s) : true)).map((s, idx) => ({
        title: s.title,
        film: s.film,
        artist: s.singer,
        year: s.year,
        mood: s.mood,
        videoId: typeof catalogueVideos !== 'undefined' ? catalogueVideos[s.id] : null,
      }));
      window.SwarPlayer.startRadio(list.length ? list : songs.map((s) => ({ title: s.title, film: s.film, artist: s.singer, year: s.year })));
    }
  });

  // Tab 4: Interactive Musical Constellation Graph
  const CONSTELLATION_NODES = [
    { label: 'Lata Mangeshkar', song: 'Lag Ja Gale', film: 'Woh Kaun Thi?', year: 1964, x: 0.22, y: 0.28, r: 22, color: '#ffd094' },
    { label: 'Kishore Kumar', song: 'Yeh Shaam Mastani', film: 'Kati Patang', year: 1971, x: 0.48, y: 0.22, r: 22, color: '#f29ac2' },
    { label: 'R. D. Burman', song: 'Rimjhim Gire Sawan', film: 'Manzil', year: 1979, x: 0.52, y: 0.55, r: 20, color: '#a4c9ff' },
    { label: 'Mohammed Rafi', song: 'Abhi Na Jao Chhod Kar', film: 'Hum Dono', year: 1961, x: 0.25, y: 0.72, r: 21, color: '#80d8d0' },
    { label: 'Mukesh', song: 'Awara Hoon', film: 'Awaara', year: 1951, x: 0.12, y: 0.5, r: 18, color: '#e6b89c' },
    { label: 'Arijit Singh', song: 'Tum Hi Ho', film: 'Aashiqui 2', year: 2013, x: 0.78, y: 0.3, r: 22, color: '#ffd094' },
    { label: 'Sonu Nigam', song: 'Kal Ho Naa Ho', film: 'Kal Ho Naa Ho', year: 2003, x: 0.76, y: 0.7, r: 20, color: '#f29ac2' },
    { label: 'S. D. Burman', song: 'Aaj Phir Jeene Ki Tamanna Hai', film: 'Guide', year: 1965, x: 0.36, y: 0.46, r: 18, color: '#c7b5fa' },
  ];
  const CONSTELLATION_EDGES = [
    [0, 7], [0, 3], [0, 4], [1, 2], [1, 7], [2, 0], [2, 6], [5, 6], [5, 2], [3, 4],
  ];

  const graphCanvas = techLab.querySelector('#swarConstellationCanvas');
  function drawConstellation() {
    if (!graphCanvas) return;
    const ctx = graphCanvas.getContext('2d');
    const w = graphCanvas.width;
    const h = graphCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw edges
    ctx.strokeStyle = 'rgba(255, 208, 148, 0.24)';
    ctx.lineWidth = 1.4;
    CONSTELLATION_EDGES.forEach(([a, b]) => {
      const na = CONSTELLATION_NODES[a];
      const nb = CONSTELLATION_NODES[b];
      ctx.beginPath();
      ctx.moveTo(na.x * w, na.y * h);
      ctx.lineTo(nb.x * w, nb.y * h);
      ctx.stroke();
    });

    // Draw nodes
    CONSTELLATION_NODES.forEach((n) => {
      const cx = n.x * w;
      const cy = n.y * h;
      ctx.beginPath();
      ctx.arc(cx, cy, n.r + 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 208, 148, 0.08)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();

      ctx.fillStyle = '#fff5ee';
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, cx, cy + n.r + 16);
    });
  }

  graphCanvas?.addEventListener('click', (e) => {
    const rect = graphCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * graphCanvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * graphCanvas.height;
    const hit = CONSTELLATION_NODES.find((n) => Math.hypot(x - n.x * graphCanvas.width, y - n.y * graphCanvas.height) <= n.r + 10);
    if (hit) {
      techLab.querySelector('#swarGraphStatus').textContent = `▶ Playing ${hit.song} (${hit.film}, ${hit.year}) — Legend: ${hit.label}`;
      window.SwarPlayer?.play({ title: hit.song, film: hit.film, artist: hit.label, year: hit.year });
    }
  });

  // =========================================================================
  // 3. AUTHENTICATION + FORGOT PASSWORD + UPDATE PASSWORD LINK MODAL
  // =========================================================================
  const authDialog = document.createElement('dialog');
  authDialog.id = 'swarAuthDialog';
  authDialog.className = 'swar-modal';
  authDialog.innerHTML = `
    <div class="swar-modal-head">
      <div>
        <span class="eyebrow">SWARSAAZ ACCOUNT & PQC SECURITY</span>
        <h2 id="swarAuthHeading">Sign In to SwarSaaz</h2>
      </div>
      <button type="button" class="swar-modal-close" id="swarAuthClose" aria-label="Close account modal">×</button>
    </div>

    <div class="swar-auth-tabs" id="swarAuthTabs">
      <button type="button" data-auth-mode="login" class="active">Sign In</button>
      <button type="button" data-auth-mode="register">Create Account</button>
      <button type="button" data-auth-mode="forgot">Forgot Password</button>
    </div>

    <!-- VIEW: SIGN IN -->
    <form class="swar-form" id="swarLoginForm">
      <label class="swar-field">Registered Email
        <input type="email" name="email" required placeholder="you@example.com" autocomplete="email">
      </label>
      <label class="swar-field">Password
        <div class="swar-pw-wrap">
          <input type="password" name="password" required placeholder="Enter your password" autocomplete="current-password">
          <button type="button" class="swar-pw-toggle" data-toggle-pw>Show</button>
        </div>
      </label>
      <button type="button" class="swar-link-btn" id="swarForgotTrigger">Forgot Password? Get Update Password Link</button>
      <button type="submit" class="swar-submit-btn">Sign In ↗</button>
    </form>

    <!-- VIEW: REGISTER -->
    <form class="swar-form" id="swarRegisterForm" hidden>
      <label class="swar-field">Full Name
        <input type="text" name="name" required minlength="2" placeholder="Your full name" autocomplete="name">
      </label>
      <label class="swar-field">Registered Email
        <input type="email" name="email" required placeholder="you@example.com" autocomplete="email">
      </label>
      <label class="swar-field">Password (min 8 characters)
        <div class="swar-pw-wrap">
          <input type="password" name="password" required minlength="8" placeholder="Create a strong password" autocomplete="new-password">
          <button type="button" class="swar-pw-toggle" data-toggle-pw>Show</button>
        </div>
      </label>
      <label class="swar-field">Confirm Password
        <div class="swar-pw-wrap">
          <input type="password" name="confirmPassword" required minlength="8" placeholder="Re-enter your password" autocomplete="new-password">
          <button type="button" class="swar-pw-toggle" data-toggle-pw>Show</button>
        </div>
      </label>
      <button type="submit" class="swar-submit-btn">Create Account ↗</button>
    </form>

    <!-- VIEW: FORGOT PASSWORD -->
    <form class="swar-form" id="swarForgotForm" hidden>
      <p style="font-size:12px;color:#cbb8c8;margin:0">Enter your <strong>registered email address</strong>. We will verify your account and generate a secure, time-bound <strong>Update Password Link</strong>.</p>
      <label class="swar-field">Registered Email Address
        <input type="email" name="email" required placeholder="Enter your registered email" autocomplete="email">
      </label>
      <button type="submit" class="swar-submit-btn">Send Update Password Link ↗</button>
      <button type="button" class="swar-link-btn" id="swarBackToLogin">← Back to Sign In</button>
    </form>

    <!-- VIEW: UPDATE PASSWORD (FROM RESET LINK) -->
    <form class="swar-form" id="swarResetForm" hidden>
      <p id="swarResetEmailBanner" style="font-size:12px;color:var(--accent-main,#ffd094);margin:0"></p>
      <input type="hidden" name="token" id="swarResetTokenInput">
      <label class="swar-field">New Password (min 8 characters)
        <div class="swar-pw-wrap">
          <input type="password" name="newPassword" id="swarNewPw" required minlength="8" placeholder="Enter new password" autocomplete="new-password">
          <button type="button" class="swar-pw-toggle" data-toggle-pw>Show</button>
        </div>
        <div class="swar-strength-bar"><div id="swarPwStrengthFill"></div></div>
        <small id="swarPwStrengthText" style="font-size:10px;color:#b9a5b6">Use at least 8 characters with letters & numbers.</small>
      </label>
      <label class="swar-field">Confirmation Password
        <div class="swar-pw-wrap">
          <input type="password" name="confirmPassword" id="swarConfirmPw" required minlength="8" placeholder="Re-enter new password" autocomplete="new-password">
          <button type="button" class="swar-pw-toggle" data-toggle-pw>Show</button>
        </div>
        <small id="swarPwMatchText" style="font-size:10px;color:#b9a5b6"></small>
      </label>
      <button type="submit" class="swar-submit-btn">Update Password ✓</button>
    </form>

    <!-- VIEW: SIGNED IN PROFILE -->
    <div id="swarProfileView" hidden>
      <div class="swar-status-box ok" id="swarProfileInfo"></div>
      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
        <button type="button" class="swar-hdr-btn" id="swarProfileResetPwBtn">🔑 Change / Reset Password</button>
        <button type="button" class="swar-hdr-btn" id="swarLogoutBtn">Sign Out</button>
      </div>
    </div>

    <div id="swarAuthStatus"></div>
  `;
  document.body.appendChild(authDialog);

  const authStatus = authDialog.querySelector('#swarAuthStatus');
  const setAuthStatus = (html, type = 'ok') => {
    authStatus.innerHTML = html ? `<div class="swar-status-box ${type}">${html}</div>` : '';
  };

  function getSavedSession() {
    try {
      return JSON.parse(localStorage.getItem('swarsaaz.session') || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    try {
      if (session) localStorage.setItem('swarsaaz.session', JSON.stringify(session));
      else localStorage.removeItem('swarsaaz.session');
    } catch {
      // ignore
    }
    refreshAuthHeader();
  }

  function getCredProof(email) {
    try {
      const map = JSON.parse(localStorage.getItem('swarsaaz.credProofs') || '{}');
      return map[String(email || '').trim().toLowerCase()] || null;
    } catch {
      return null;
    }
  }

  function saveCredProof(email, proof) {
    if (!email || !proof) return;
    try {
      const map = JSON.parse(localStorage.getItem('swarsaaz.credProofs') || '{}');
      map[String(email).trim().toLowerCase()] = proof;
      localStorage.setItem('swarsaaz.credProofs', JSON.stringify(map));
    } catch {
      // ignore
    }
  }

  function refreshAuthHeader() {
    const s = getSavedSession();
    const hdrBtn = document.querySelector('#swarOpenAuthHdr');
    if (hdrBtn) {
      hdrBtn.textContent = s?.user?.name ? `👤 ${s.user.name}` : '👤 Sign In / Account';
    }
  }

  function switchAuthMode(mode) {
    setAuthStatus('');
    const tabs = authDialog.querySelector('#swarAuthTabs');
    const heading = authDialog.querySelector('#swarAuthHeading');
    const forms = {
      login: authDialog.querySelector('#swarLoginForm'),
      register: authDialog.querySelector('#swarRegisterForm'),
      forgot: authDialog.querySelector('#swarForgotForm'),
      reset: authDialog.querySelector('#swarResetForm'),
      profile: authDialog.querySelector('#swarProfileView'),
    };
    Object.entries(forms).forEach(([k, el]) => {
      el.hidden = k !== mode;
    });
    tabs.hidden = mode === 'reset' || mode === 'profile';
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
    const titles = {
      login: 'Sign In to SwarSaaz',
      register: 'Create Your SwarSaaz Account',
      forgot: 'Forgot Password',
      reset: 'Update Your Password',
      profile: 'Your SwarSaaz Account',
    };
    heading.textContent = titles[mode] || 'SwarSaaz Account';
    if (mode === 'profile') {
      const s = getSavedSession();
      authDialog.querySelector('#swarProfileInfo').innerHTML = `
        <strong>${esc(s?.user?.name || 'Listener')}</strong><br>
        Registered Email: <strong>${esc(s?.user?.email || '')}</strong><br>
        Status: Signed in with SHA3-256 / HMAC-HS256 session token.
      `;
    }
  }

  function openAuthModal(mode = 'login') {
    const s = getSavedSession();
    if (s?.user && mode === 'login') switchAuthMode('profile');
    else switchAuthMode(mode);
    if (!authDialog.open) authDialog.showModal();
  }

  // Toggle password visibility
  authDialog.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-toggle-pw]');
    if (toggle) {
      const inp = toggle.previousElementSibling;
      if (inp) {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        toggle.textContent = show ? 'Hide' : 'Show';
      }
      return;
    }
    const tab = e.target.closest('[data-auth-mode]');
    if (tab) switchAuthMode(tab.dataset.authMode);
  });

  authDialog.querySelector('#swarAuthClose').onclick = () => authDialog.close();
  authDialog.onclick = (e) => {
    if (e.target === authDialog) authDialog.close();
  };
  authDialog.querySelector('#swarForgotTrigger').onclick = () => switchAuthMode('forgot');
  authDialog.querySelector('#swarBackToLogin').onclick = () => switchAuthMode('login');
  authDialog.querySelector('#swarLogoutBtn').onclick = () => {
    saveSession(null);
    switchAuthMode('login');
    setAuthStatus('You have been signed out safely.', 'ok');
  };
  authDialog.querySelector('#swarProfileResetPwBtn').onclick = () => {
    const s = getSavedSession();
    switchAuthMode('forgot');
    if (s?.user?.email) {
      authDialog.querySelector('#swarForgotForm input[name="email"]').value = s.user.email;
    }
  };

  // Password strength & live confirmation check
  const newPwInput = authDialog.querySelector('#swarNewPw');
  const confirmPwInput = authDialog.querySelector('#swarConfirmPw');
  function updatePwFeedback() {
    const pw = newPwInput.value;
    const cf = confirmPwInput.value;
    let score = 0;
    if (pw.length >= 8) score += 35;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 25;
    if (/\d/.test(pw)) score += 20;
    if (/[^A-Za-z0-9]/.test(pw)) score += 20;
    const fill = authDialog.querySelector('#swarPwStrengthFill');
    const txt = authDialog.querySelector('#swarPwStrengthText');
    fill.style.width = `${score}%`;
    fill.style.background = score >= 80 ? '#57d49c' : score >= 50 ? '#ffd094' : '#ef6c7c';
    txt.textContent = score >= 80 ? 'Strong password' : score >= 50 ? 'Medium strength — add numbers or symbols' : 'Minimum 8 characters required';

    const matchEl = authDialog.querySelector('#swarPwMatchText');
    if (!cf) matchEl.textContent = '';
    else if (pw === cf) {
      matchEl.textContent = '✓ Passwords match';
      matchEl.style.color = '#7ae4b6';
    } else {
      matchEl.textContent = '✗ Confirmation password does not match';
      matchEl.style.color = '#ff9aa7';
    }
  }
  newPwInput.addEventListener('input', updatePwFeedback);
  confirmPwInput.addEventListener('input', updatePwFeedback);

  // Submit: Register
  authDialog.querySelector('#swarRegisterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    setAuthStatus('Creating account…', 'ok');
    try {
      const resp = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...data }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setAuthStatus(esc(json.error || 'Registration failed.'), 'err');
        return;
      }
      saveCredProof(json.user.email, json.credentialProof);
      saveSession({ token: json.token, user: json.user });
      switchAuthMode('profile');
      setAuthStatus(esc(json.message), 'ok');
      e.target.reset();
    } catch {
      setAuthStatus('Network error while creating account. Please try again.', 'err');
    }
  });

  // Submit: Login
  authDialog.querySelector('#swarLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    setAuthStatus('Signing in…', 'ok');
    try {
      const resp = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          ...data,
          credentialProof: getCredProof(data.email),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setAuthStatus(esc(json.error || 'Sign in failed.'), 'err');
        return;
      }
      saveCredProof(json.user.email, json.credentialProof);
      saveSession({ token: json.token, user: json.user });
      switchAuthMode('profile');
      setAuthStatus(esc(json.message), 'ok');
      e.target.reset();
    } catch {
      setAuthStatus('Network error while signing in. Please try again.', 'err');
    }
  });

  // Submit: Forgot Password -> Generates Update Password Link
  authDialog.querySelector('#swarForgotForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    setAuthStatus('Verifying registered email & generating Update Password Link…', 'ok');
    try {
      const resp = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'forgot-password',
          email: data.email,
          credentialProof: getCredProof(data.email),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setAuthStatus(esc(json.error || 'Could not verify email.'), 'err');
        return;
      }
      setAuthStatus(
        `${esc(json.message)}
        <div class="swar-reset-link-card">
          <strong>Update Password Link (expires in ${json.expiresInMinutes} min):</strong><br>
          <a href="${esc(json.resetLink)}" style="color:var(--accent-main,#ffd094);background:none;padding:0;margin:4px 0">${esc(json.resetLink)}</a>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="swar-submit-btn" style="padding:8px 14px;font-size:12px" id="swarOpenResetNow">Open Update Password Page ↗</button>
            <button type="button" class="swar-hdr-btn" id="swarCopyResetLink">Copy Link</button>
          </div>
        </div>`,
        'ok'
      );
      authDialog.querySelector('#swarOpenResetNow')?.addEventListener('click', () => {
        openUpdatePasswordWithToken(json.resetToken, json.email);
      });
      authDialog.querySelector('#swarCopyResetLink')?.addEventListener('click', (ev) => {
        navigator.clipboard?.writeText(json.resetLink).catch(() => {});
        ev.target.textContent = 'Copied ✓';
      });
    } catch {
      setAuthStatus('Network error while requesting password reset link.', 'err');
    }
  });

  async function openUpdatePasswordWithToken(token, knownEmail = '') {
    switchAuthMode('reset');
    if (!authDialog.open) authDialog.showModal();
    authDialog.querySelector('#swarResetTokenInput').value = token;
    authDialog.querySelector('#swarResetEmailBanner').textContent = knownEmail
      ? `Verified registered email: ${knownEmail}`
      : 'Verifying your Update Password Link…';
    try {
      const resp = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify-reset-token', token }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setAuthStatus(esc(json.error || 'Invalid or expired reset link.'), 'err');
        return;
      }
      authDialog.querySelector('#swarResetEmailBanner').textContent = `Updating password for registered email: ${json.email}`;
    } catch {
      setAuthStatus('Could not verify reset token. Please try again.', 'err');
    }
  }

  // Submit: Reset / Update Password (New Password + Confirmation Password)
  authDialog.querySelector('#swarResetForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (data.newPassword !== data.confirmPassword) {
      setAuthStatus('New password and confirmation password must match exactly.', 'err');
      return;
    }
    setAuthStatus('Updating your password…', 'ok');
    try {
      const resp = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset-password',
          token: data.token,
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setAuthStatus(esc(json.error || 'Password update failed.'), 'err');
        return;
      }
      saveCredProof(json.email, json.credentialProof);
      // Clean ?reset_token from URL bar
      if (location.search.includes('reset_token=')) {
        const cleanUrl = new URL(location.href);
        cleanUrl.searchParams.delete('reset_token');
        history.replaceState({}, '', cleanUrl.toString());
      }
      e.target.reset();
      switchAuthMode('login');
      authDialog.querySelector('#swarLoginForm input[name="email"]').value = json.email;
      setAuthStatus(esc(json.message), 'ok');
    } catch {
      setAuthStatus('Network error while updating password.', 'err');
    }
  });

  // Auto-detect ?reset_token=... in URL on page load!
  const urlResetToken = new URLSearchParams(location.search).get('reset_token');
  if (urlResetToken) {
    setTimeout(() => openUpdatePasswordWithToken(urlResetToken), 150);
  }

  // =========================================================================
  // 4. CUSTOMER SUPPORT MODAL (contact@apolloaiglobalcompany.com)
  // =========================================================================
  const supportDialog = document.createElement('dialog');
  supportDialog.id = 'swarSupportDialog';
  supportDialog.className = 'swar-modal';
  supportDialog.innerHTML = `
    <div class="swar-modal-head">
      <div>
        <span class="eyebrow">APOLLO AI GLOBAL COMPANY · LISTENER CARE</span>
        <h2>SwarSaaz Customer Support</h2>
      </div>
      <button type="button" class="swar-modal-close" id="swarSupportClose" aria-label="Close support modal">×</button>
    </div>

    <div class="swar-support-banner">
      <div>
        <strong>Direct Support Email</strong>
        <a href="mailto:${SUPPORT_EMAIL}" style="color:#fff4ec;background:none;padding:0;margin:2px 0;font-size:13px">${SUPPORT_EMAIL}</a>
        <div style="font-size:10px;color:#cbb8c8;margin-top:2px">Response SLA: Within 24 business hours</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="swar-hdr-btn" id="swarCopySupportEmail">Copy Email</button>
        <a href="mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('SwarSaaz Support Request')}" class="swar-hdr-btn primary" style="text-decoration:none">Email Us ↗</a>
      </div>
    </div>

    <form class="swar-form" id="swarSupportForm">
      <label class="swar-field">Your Name
        <input type="text" name="name" required minlength="2" placeholder="Your full name">
      </label>
      <label class="swar-field">Your Email Address
        <input type="email" name="email" required placeholder="you@example.com">
      </label>
      <label class="swar-field">Support Category
        <select name="category">
          <option>Song Playback & Audio Quality</option>
          <option>Missing Song or Film Request</option>
          <option>Account & Password Recovery</option>
          <option>Artist / Copyright Attribution</option>
          <option>Technical Issue / Bug Report</option>
          <option>General Feedback & Partnership</option>
        </select>
      </label>
      <label class="swar-field">Subject
        <input type="text" name="subject" required minlength="3" placeholder="Brief summary of your inquiry">
      </label>
      <label class="swar-field">Message
        <textarea name="message" required minlength="10" placeholder="Tell us how we can help…"></textarea>
      </label>
      <button type="submit" class="swar-submit-btn">Submit Support Ticket ↗</button>
    </form>
    <div id="swarSupportStatus"></div>
  `;
  document.body.appendChild(supportDialog);

  function openSupportModal() {
    const s = getSavedSession();
    if (s?.user) {
      const nameEl = supportDialog.querySelector('input[name="name"]');
      const emailEl = supportDialog.querySelector('input[name="email"]');
      if (nameEl && !nameEl.value) nameEl.value = s.user.name;
      if (emailEl && !emailEl.value) emailEl.value = s.user.email;
    }
    if (!supportDialog.open) supportDialog.showModal();
  }

  supportDialog.querySelector('#swarSupportClose').onclick = () => supportDialog.close();
  supportDialog.onclick = (e) => {
    if (e.target === supportDialog) supportDialog.close();
  };
  supportDialog.querySelector('#swarCopySupportEmail').addEventListener('click', (e) => {
    navigator.clipboard?.writeText(SUPPORT_EMAIL).catch(() => {});
    e.target.textContent = 'Copied ✓';
    setTimeout(() => {
      e.target.textContent = 'Copy Email';
    }, 2000);
  });

  supportDialog.querySelector('#swarSupportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusBox = supportDialog.querySelector('#swarSupportStatus');
    const data = Object.fromEntries(new FormData(e.target));
    statusBox.innerHTML = '<div class="swar-status-box ok">Submitting your support ticket…</div>';
    try {
      const resp = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        statusBox.innerHTML = `<div class="swar-status-box err">${esc(json.error || 'Could not submit ticket.')}</div>`;
        return;
      }
      statusBox.innerHTML = `<div class="swar-status-box ok">
        <strong>Ticket Logged: ${esc(json.ticketId)}</strong><br>
        ${esc(json.message)}<br>
        <a href="${esc(json.mailtoUrl)}" style="color:var(--accent-main,#ffd094);background:none;padding:0;margin-top:6px">Open copy in your email app (${SUPPORT_EMAIL}) ↗</a>
      </div>`;
      e.target.reset();
    } catch {
      statusBox.innerHTML = `<div class="swar-status-box err">Network error. You can also email us directly at <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</div>`;
    }
  });

  // Wire header & footer buttons
  document.querySelector('#swarOpenAuthHdr')?.addEventListener('click', () => openAuthModal('login'));
  document.querySelector('#swarOpenSupportHdr')?.addEventListener('click', () => openSupportModal());
  document.querySelector('#swarFooterSupportBtn')?.addEventListener('click', () => openSupportModal());

  refreshAuthHeader();
  window.SwarPlatform = { openAuthModal, openSupportModal, openUpdatePasswordWithToken };
})();
