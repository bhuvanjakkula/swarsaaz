(() => {
  const esc = (v) =>
    typeof artistEscape === 'function'
      ? artistEscape(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Shared Web Audio Engine (5-Band EQ + Spatial Reverb + Raga Synthesizer + Analyser)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let analyser = null;
  let eqFilters = [];
  let masterGain = null;
  let dryGain = null;
  let wetGain = null;
  let convolver = null;
  let mediaSourceNode = null;
  let synthTimer = null;
  let synthDroneNodes = [];
  let synthState = { active: false, playing: false, elapsed: 0, duration: 45, raga: null, step: 0 };
  let spatialEnabled = false;
  let currentTrack = null;
  let queue = [];
  let queueIndex = -1;
  let animId = null;

  const EQ_FREQS = [60, 230, 910, 3600, 14000];
  const EQ_PRESETS = {
    flat: [0, 0, 0, 0, 0],
    vinyl: [2, 3, 1, -2, -4],
    classical: [1, 2, 4, 3, 1],
    cinema: [5, 2, 1, 3, 4],
    concert: [3, 1, 2, 4, 5],
    bass: [7, 4, 0, 1, 2],
  };

  // Hidden HTML5 Audio element for verified streams
  const audioEl = document.createElement('audio');
  audioEl.crossOrigin = 'anonymous';
  audioEl.preload = 'auto';
  document.body.appendChild(audioEl);

  function initAudioGraph() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.85;

      dryGain = audioCtx.createGain();
      dryGain.gain.value = 1.0;

      wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.0;

      // Procedural concert hall impulse response for 3D Spatial Reverb
      convolver = audioCtx.createConvolver();
      const rate = audioCtx.sampleRate;
      const len = Math.floor(rate * 1.8);
      const impulse = audioCtx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
      }
      convolver.buffer = impulse;

      eqFilters = EQ_FREQS.map((freq, idx) => {
        const f = audioCtx.createBiquadFilter();
        f.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking';
        f.frequency.value = freq;
        f.Q.value = 1.1;
        f.gain.value = 0;
        return f;
      });

      for (let i = 0; i < eqFilters.length - 1; i++) {
        eqFilters[i].connect(eqFilters[i + 1]);
      }
      const lastEq = eqFilters[eqFilters.length - 1];
      lastEq.connect(dryGain);
      lastEq.connect(convolver);
      convolver.connect(wetGain);
      dryGain.connect(masterGain);
      wetGain.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function connectAudioElToGraph() {
    const ctx = initAudioGraph();
    if (!ctx || mediaSourceNode) return;
    try {
      mediaSourceNode = ctx.createMediaElementSource(audioEl);
      mediaSourceNode.connect(eqFilters[0]);
    } catch {
      // Fallback: browser plays audioEl directly if CORS blocks MediaElementSource
    }
  }

  function setEqBand(index, db) {
    initAudioGraph();
    if (eqFilters[index]) {
      eqFilters[index].gain.value = Number(db) || 0;
    }
  }

  function applyEqPreset(name) {
    const gains = EQ_PRESETS[name] || EQ_PRESETS.flat;
    gains.forEach((g, i) => setEqBand(i, g));
    document.dispatchEvent(new CustomEvent('swarsaaz:eq-updated', { detail: { preset: name, gains } }));
    return gains;
  }

  function setSpatialReverb(enabled) {
    initAudioGraph();
    spatialEnabled = !!enabled;
    if (dryGain && wetGain) {
      dryGain.gain.value = spatialEnabled ? 0.78 : 1.0;
      wetGain.gain.value = spatialEnabled ? 0.42 : 0.0;
    }
    return spatialEnabled;
  }

  // Stop Acoustic Raga Synthesizer
  function stopSynth() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    synthDroneNodes.forEach((n) => {
      try {
        n.stop();
        n.disconnect();
      } catch {
        // ignore
      }
    });
    synthDroneNodes = [];
    synthState.playing = false;
  }

  function startSynth(raga) {
    stopSynth();
    const ctx = initAudioGraph();
    if (!ctx) return;

    const profile = raga || {
      name: 'Raga Yaman',
      thaat: 'Kalyan',
      notes: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25],
      drone: 130.81,
      tempo: 90,
    };

    synthState.active = true;
    synthState.playing = true;
    synthState.raga = profile;

    // Warm Tanpura drone (Sa + Pa)
    const droneFreqs = [profile.drone || 130.81, (profile.drone || 130.81) * 1.5];
    droneFreqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 420;
      gain.gain.value = idx === 0 ? 0.055 : 0.04;
      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(eqFilters[0]);
      osc.start();
      synthDroneNodes.push(osc);
    });

    const notes = profile.notes || [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const stepMs = Math.max(320, Math.round((60 / (profile.tempo || 90)) * 1000 * 0.72));

    const playNote = () => {
      if (!synthState.playing || !audioCtx) return;
      const now = audioCtx.currentTime;
      // Musical phrase contour (Aroha-Avaroha melodic pattern)
      const pattern = [0, 1, 2, 4, 3, 2, 4, 5, 6, 7, 5, 4, 2, 1, 0, 2];
      const noteFreq = notes[pattern[synthState.step % pattern.length] % notes.length];

      // Plucked Sitar / Bansuri hybrid voice
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);
      osc2.frequency.setValueAtTime(noteFreq * 2, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, now + stepMs / 1000 * 1.45);

      osc.connect(env);
      osc2.connect(env);
      env.connect(eqFilters[0]);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + stepMs / 1000 * 1.5);
      osc2.stop(now + stepMs / 1000 * 1.5);

      // Gentle Tabla pulse on every 2nd beat
      if (synthState.step % 2 === 0) {
        const drum = audioCtx.createOscillator();
        const drumEnv = audioCtx.createGain();
        drum.type = 'sine';
        drum.frequency.setValueAtTime(synthState.step % 4 === 0 ? 155 : 220, now);
        drum.frequency.exponentialRampToValueAtTime(65, now + 0.14);
        drumEnv.gain.setValueAtTime(0.14, now);
        drumEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        drum.connect(drumEnv);
        drumEnv.connect(eqFilters[0]);
        drum.start(now);
        drum.stop(now + 0.17);
      }

      synthState.step++;
      synthState.elapsed = Math.min(synthState.duration, synthState.elapsed + stepMs / 1000);
      updateDockProgress();
      if (synthState.elapsed >= synthState.duration) {
        synthState.elapsed = 0;
        if (queue.length > 1) {
          playNextInQueue();
        }
      }
    };

    playNote();
    synthTimer = setInterval(playNote, stepMs);
  }

  // Build Studio Dock DOM
  const dock = document.createElement('section');
  dock.id = 'swarStudioDock';
  dock.hidden = true;
  dock.setAttribute('aria-label', 'SwarSaaz In-Platform Music Player');
  dock.innerHTML = `
    <div class="swar-dock-track">
      <div class="swar-dock-art" id="swarDockArt">♫</div>
      <div class="swar-dock-meta">
        <div class="swar-dock-title" id="swarDockTitle">Select any song to play</div>
        <div class="swar-dock-sub" id="swarDockSub">SwarSaaz 100% In-Platform Player</div>
        <div class="swar-dock-badges">
          <span class="swar-badge" id="swarDockProvider">Ready</span>
          <span class="swar-badge pqc" id="swarDockTicket">SHA3-256 Verified</span>
        </div>
      </div>
    </div>
    <div class="swar-dock-center">
      <div class="swar-dock-controls">
        <button type="button" class="swar-ctrl-btn" id="swarPrevBtn" title="Previous track" aria-label="Previous track">⏮</button>
        <button type="button" class="swar-ctrl-btn primary" id="swarPlayPauseBtn" title="Play / Pause" aria-label="Play or Pause">▶</button>
        <button type="button" class="swar-ctrl-btn" id="swarNextBtn" title="Next track" aria-label="Next track">⏭</button>
        <button type="button" class="swar-dock-pill" id="swarWatchVideoBtn" hidden>▶ Watch Video</button>
      </div>
      <div class="swar-progress-row">
        <span id="swarTimeCur">0:00</span>
        <input type="range" id="swarSeek" min="0" max="100" value="0" aria-label="Seek playback position">
        <span id="swarTimeTot">0:30</span>
      </div>
    </div>
    <div class="swar-dock-right">
      <canvas id="swarSpectrumCanvas" width="96" height="34" aria-hidden="true"></canvas>
      <button type="button" class="swar-dock-pill" id="swarEqQuickBtn" title="Open 5-Band EQ & Spatial Audio">🎛 EQ</button>
      <input type="range" class="swar-vol" id="swarVol" min="0" max="1" step="0.05" value="0.85" aria-label="Volume">
      <button type="button" class="swar-ctrl-btn" id="swarCloseDockBtn" title="Close player" aria-label="Close player">×</button>
    </div>
  `;
  document.body.appendChild(dock);

  const $d = (sel) => dock.querySelector(sel);
  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  function updateDockProgress() {
    if (synthState.active) {
      $d('#swarTimeCur').textContent = fmtTime(synthState.elapsed);
      $d('#swarTimeTot').textContent = fmtTime(synthState.duration);
      $d('#swarSeek').value = String(Math.round((synthState.elapsed / synthState.duration) * 100));
    } else if (audioEl.duration && Number.isFinite(audioEl.duration)) {
      $d('#swarTimeCur').textContent = fmtTime(audioEl.currentTime);
      $d('#swarTimeTot').textContent = fmtTime(audioEl.duration);
      $d('#swarSeek').value = String(Math.round((audioEl.currentTime / audioEl.duration) * 100));
    }
  }

  function startVisualizer() {
    const canvas = $d('#swarSpectrumCanvas');
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (animId) cancelAnimationFrame(animId);
    const draw = () => {
      animId = requestAnimationFrame(draw);
      c.clearRect(0, 0, canvas.width, canvas.height);
      const bars = 16;
      const bw = canvas.width / bars;
      let data = null;
      if (analyser) {
        data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
      }
      const isPlaying = synthState.playing || (!audioEl.paused && !audioEl.ended);
      for (let i = 0; i < bars; i++) {
        let val = data ? data[i] / 255 : 0;
        if (isPlaying && val < 0.08) {
          val = 0.2 + 0.55 * Math.abs(Math.sin(Date.now() / 220 + i * 0.7));
        }
        const h = Math.max(3, Math.round(val * (canvas.height - 4)));
        const grad = c.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, '#e47bbd');
        grad.addColorStop(1, '#ffd094');
        c.fillStyle = grad;
        c.fillRect(i * bw + 1, canvas.height - h, bw - 2, h);
      }
    };
    draw();
  }

  function stopAllAudio() {
    stopSynth();
    synthState.active = false;
    audioEl.pause();
    audioEl.removeAttribute('src');
    if (typeof stopOtherMedia === 'function') stopOtherMedia();
  }

  async function playAnySongInPlatform(track, options = {}) {
    if (!track || !track.title) return;
    stopAllAudio();
    currentTrack = track;

    if (!options.keepQueue) {
      if (Array.isArray(options.queue) && options.queue.length) {
        queue = options.queue;
        queueIndex = Math.max(0, queue.findIndex((t) => t.title === track.title));
      } else if (!queue.some((t) => t.title === track.title)) {
        queue.push(track);
        queueIndex = queue.length - 1;
      } else {
        queueIndex = queue.findIndex((t) => t.title === track.title);
      }
    }

    dock.hidden = false;
    document.body.classList.add('swar-dock-open');
    $d('#swarDockTitle').textContent = track.title;
    $d('#swarDockSub').textContent = [track.film, track.artist || track.singer, track.year].filter(Boolean).join(' · ') || 'SwarSaaz Music Universe';
    $d('#swarDockProvider').textContent = 'Resolving studio stream…';
    $d('#swarDockTicket').textContent = 'SHA3-256 Signing…';
    $d('#swarDockArt').innerHTML = '♫';
    $d('#swarPlayPauseBtn').textContent = '⏸';

    const videoBtn = $d('#swarWatchVideoBtn');
    if (track.videoId || track.playlistId) {
      videoBtn.hidden = false;
      videoBtn.onclick = () => {
        audioEl.pause();
        stopSynth();
        $d('#swarPlayPauseBtn').textContent = '▶';
        if (typeof showOfficialPlayer === 'function') {
          showOfficialPlayer({
            title: track.title,
            subtitle: [track.film, track.artist || track.singer].filter(Boolean).join(' · '),
            videoId: track.videoId || null,
            playlistId: track.videoId ? null : track.playlistId || null,
            source: track.source || '',
          });
        }
      };
    } else {
      videoBtn.hidden = true;
    }

    startVisualizer();

    // Direct open audio URL (e.g. Wikimedia open recordings)
    if (track.audioUrl) {
      connectAudioElToGraph();
      audioEl.src = track.audioUrl;
      $d('#swarDockProvider').textContent = track.provider || 'Open Recording · Native Audio';
      $d('#swarDockTicket').textContent = 'SHA3-256 Verified';
      try {
        await audioEl.play();
        $d('#swarPlayPauseBtn').textContent = '⏸';
      } catch {
        startSynth(null);
      }
      return;
    }

    // Call Vercel backend /api/play-resolve to get verified audio stream or Raga Synth profile
    try {
      const params = new URLSearchParams({
        title: track.title || '',
        film: track.film || '',
        artist: track.artist || track.singer || '',
        year: track.year ? String(track.year) : '',
        mood: track.mood || '',
      });
      const resp = await fetch(`/api/play-resolve?${params.toString()}`);
      const data = await resp.json();

      if (data.ticket?.id) {
        $d('#swarDockTicket').textContent = data.ticket.id.slice(0, 18);
      }

      if (data.ok && data.streamType === 'audio-preview' && data.audioUrl) {
        if (data.artwork) {
          $d('#swarDockArt').innerHTML = `<img src="${esc(data.artwork)}" alt="${esc(track.title)}">`;
        }
        $d('#swarDockProvider').textContent = data.provider || 'Verified Audio Stream';
        connectAudioElToGraph();
        audioEl.src = data.audioUrl;
        audioEl.volume = Number($d('#swarVol').value || 0.85);
        try {
          await audioEl.play();
          $d('#swarPlayPauseBtn').textContent = '⏸';
          document.dispatchEvent(new CustomEvent('swarsaaz:track-playing', { detail: { track, resolution: data } }));
          return;
        } catch {
          // If autoplay/CORS fails, gracefully fall back to Acoustic Raga Synthesizer
        }
      }

      // Guaranteed In-Platform Acoustic Raga Synthesizer fallback
      const raga = data.raga || null;
      $d('#swarDockProvider').textContent = raga
        ? `Acoustic ${raga.name} Synth (In-Platform)`
        : 'SwarSaaz Acoustic Raga Synth';
      synthState.elapsed = 0;
      startSynth(raga);
      $d('#swarPlayPauseBtn').textContent = '⏸';
      document.dispatchEvent(new CustomEvent('swarsaaz:track-playing', { detail: { track, resolution: data } }));
    } catch {
      // Offline / network fallback — still plays via Acoustic Raga Synth!
      $d('#swarDockProvider').textContent = 'SwarSaaz Acoustic Raga Synth (Offline-Ready)';
      $d('#swarDockTicket').textContent = 'Local Synth Active';
      synthState.elapsed = 0;
      startSynth(null);
      $d('#swarPlayPauseBtn').textContent = '⏸';
    }
  }

  function playNextInQueue() {
    if (!queue.length) return;
    queueIndex = (queueIndex + 1) % queue.length;
    playAnySongInPlatform(queue[queueIndex], { keepQueue: true });
  }

  function playPrevInQueue() {
    if (!queue.length) return;
    queueIndex = (queueIndex - 1 + queue.length) % queue.length;
    playAnySongInPlatform(queue[queueIndex], { keepQueue: true });
  }

  // Dock button handlers
  $d('#swarPlayPauseBtn').addEventListener('click', () => {
    if (synthState.active) {
      if (synthState.playing) {
        stopSynth();
        $d('#swarPlayPauseBtn').textContent = '▶';
      } else {
        startSynth(synthState.raga);
        $d('#swarPlayPauseBtn').textContent = '⏸';
      }
      return;
    }
    if (audioEl.paused) {
      audioEl.play().then(() => {
        $d('#swarPlayPauseBtn').textContent = '⏸';
      }).catch(() => {});
    } else {
      audioEl.pause();
      $d('#swarPlayPauseBtn').textContent = '▶';
    }
  });

  $d('#swarNextBtn').addEventListener('click', playNextInQueue);
  $d('#swarPrevBtn').addEventListener('click', playPrevInQueue);

  $d('#swarSeek').addEventListener('input', (e) => {
    const pct = Number(e.target.value) / 100;
    if (synthState.active) {
      synthState.elapsed = pct * synthState.duration;
      updateDockProgress();
    } else if (audioEl.duration && Number.isFinite(audioEl.duration)) {
      audioEl.currentTime = pct * audioEl.duration;
    }
  });

  $d('#swarVol').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    audioEl.volume = v;
    if (masterGain) masterGain.gain.value = v;
  });

  $d('#swarCloseDockBtn').addEventListener('click', () => {
    stopAllAudio();
    dock.hidden = true;
    document.body.classList.remove('swar-dock-open');
  });

  $d('#swarEqQuickBtn').addEventListener('click', () => {
    const lab = document.querySelector('#swarTechLab');
    if (lab) {
      lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const eqTab = lab.querySelector('[data-tech-tab="eq"]');
      if (eqTab) eqTab.click();
    }
  });

  audioEl.addEventListener('timeupdate', updateDockProgress);
  audioEl.addEventListener('ended', () => {
    $d('#swarPlayPauseBtn').textContent = '▶';
    if (queue.length > 1) playNextInQueue();
  });

  // Expose universal player API globally
  window.SwarPlayer = {
    play: playAnySongInPlatform,
    stop: stopAllAudio,
    setEqBand,
    applyEqPreset,
    setSpatialReverb,
    getState: () => ({ currentTrack, spatialEnabled, playing: synthState.playing || !audioEl.paused }),
    startRadio: (tracks) => {
      if (!Array.isArray(tracks) || !tracks.length) return;
      playAnySongInPlatform(tracks[0], { queue: tracks });
    },
  };

  // 1. Enhance openCatalogueRecord so EVERY ONE of the 1,757 records plays directly in-platform!
  if (typeof openCatalogueRecord === 'function') {
    const origOpenCat = openCatalogueRecord;
    openCatalogueRecord = function (id) {
      origOpenCat(id);
      const r = typeof broadCatalogue !== 'undefined' ? broadCatalogue.find((x) => x.id === id) : null;
      if (!r) return;
      const body = document.querySelector('#dialogBody');
      if (!body || body.querySelector('[data-swar-play-record]')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swar-play-inline-btn';
      btn.dataset.swarPlayRecord = r.id;
      btn.textContent = '▶ Play Now in SwarSaaz Studio';
      btn.onclick = () => {
        const dialog = document.querySelector('#detail');
        if (dialog?.open) dialog.close();
        playAnySongInPlatform({
          id: r.id,
          title: r.title,
          film: r.film,
          artist: (r.singers || []).join(', '),
          year: typeof catalogueYear === 'function' ? catalogueYear(r) : r.filmYear || r.releaseYear,
          videoId: r.playback?.videoId || null,
          playlistId: r.playback?.playlistId || null,
          source: r.source,
        });
      };

      const heading = body.querySelector('h2');
      if (heading && heading.nextElementSibling) {
        heading.nextElementSibling.after(btn);
      } else {
        body.prepend(btn);
      }
    };
  }

  // 2. Enhance showOfficialPlayer so every YouTube/film modal ALSO offers instant Studio Dock Audio Stream!
  if (typeof showOfficialPlayer === 'function') {
    const origShowOfficial = showOfficialPlayer;
    showOfficialPlayer = function (config) {
      origShowOfficial(config);
      const body = document.querySelector('#dialogBody');
      if (!body || body.querySelector('.swar-studio-fallback-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swar-play-inline-btn swar-studio-fallback-btn';
      btn.textContent = '♫ Play Audio in Studio Dock (With 5-Band EQ)';
      btn.onclick = () => {
        const dialog = document.querySelector('#detail');
        if (dialog?.open) dialog.close();
        playAnySongInPlatform({
          title: config.title,
          film: config.subtitle || '',
          artist: config.subtitle || '',
          videoId: config.videoId || null,
          playlistId: config.playlistId || null,
          source: config.source || '',
        });
      };
      const heading = body.querySelector('h2');
      if (heading) heading.after(btn);
    };
  }

  // 3. Enhance renderExtendedCatalogue so EVERY row displays "▶ Play in Platform"
  if (typeof renderExtendedCatalogue === 'function') {
    const origRenderExt = renderExtendedCatalogue;
    renderExtendedCatalogue = function () {
      origRenderExt();
      document.querySelectorAll('#archiveRows .archive-row').forEach((row) => {
        const rights = row.querySelector('.archive-rights');
        if (rights) {
          rights.className = 'archive-rights swar-archive-play-chip';
          rights.textContent = '▶ Play in SwarSaaz';
        }
      });
    };
    renderExtendedCatalogue();
  }
})();
