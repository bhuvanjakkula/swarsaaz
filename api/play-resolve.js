import { createPlaybackTicket, getOrigin, sendJson } from './_lib/store.js';

const RAGA_PROFILES = [
  { name: 'Raga Yaman', thaat: 'Kalyan', prahar: 'Evening (6 PM – 9 PM)', mood: 'Romantic & Serene', notes: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25], drone: 130.81, tempo: 92 },
  { name: 'Raga Bhairavi', thaat: 'Bhairavi', prahar: 'Morning / Farewell', mood: 'Reflective & Soulful', notes: [261.63, 277.18, 311.13, 349.23, 392.0, 415.3, 466.16, 523.25], drone: 130.81, tempo: 78 },
  { name: 'Raga Desh', thaat: 'Khamaj', prahar: 'Monsoon / Late Evening', mood: 'Monsoon & Nostalgic', notes: [261.63, 293.66, 349.23, 392.0, 493.88, 523.25, 466.16, 440.0], drone: 130.81, tempo: 96 },
  { name: 'Raga Pahadi', thaat: 'Bilawal', prahar: 'Twilight / Golden Hour', mood: 'Romantic & Melodic', notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0], drone: 130.81, tempo: 88 },
  { name: 'Raga Khamaj', thaat: 'Khamaj', prahar: 'Night (9 PM – 12 AM)', mood: 'Joyful & Celebratory', notes: [261.63, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 466.16], drone: 130.81, tempo: 108 },
  { name: 'Raga Shivaranjani', thaat: 'Kafi', prahar: 'Midnight', mood: 'Deep Longing', notes: [261.63, 293.66, 311.13, 392.0, 440.0, 523.25, 440.0, 392.0], drone: 130.81, tempo: 76 },
];

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickRaga(title, mood, year) {
  const hay = norm(`${title} ${mood}`);
  if (/rain|sawan|barish|baarish|rimjhim|monsoon|megh|badal/.test(hay)) return RAGA_PROFILES[2];
  if (/sad|dard|tanha|yaad|reflect|gam|bichad|judai/.test(hay)) return RAGA_PROFILES[5];
  if (/joy|nach|dance|holi|jashn|masti|ilahi|happy/.test(hay)) return RAGA_PROFILES[4];
  if (/pyar|pyaar|ishq|dil|mohabbat|roman|sanam|jaan/.test(hay)) return RAGA_PROFILES[0];
  let hash = Number(year) || 1970;
  for (let i = 0; i < hay.length; i++) hash = (hash * 31 + hay.charCodeAt(i)) >>> 0;
  return RAGA_PROFILES[hash % RAGA_PROFILES.length];
}

async function queryItunes(term) {
  const endpoint = `https://itunes.apple.com/search?media=music&entity=song&country=IN&limit=6&term=${encodeURIComponent(term)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const resp = await fetch(endpoint, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SwarSaaz-Music-Universe/2.0' },
    });
    if (!resp.ok) return [];
    const data = await resp.json();
    return Array.isArray(data.results) ? data.results.filter((r) => r.previewUrl) : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function scoreMatch(item, title, film, artist) {
  const t = norm(title);
  const f = norm(film);
  const a = norm(artist);
  const track = norm(item.trackName);
  const album = norm(item.collectionName);
  const art = norm(item.artistName);
  let score = 0;
  if (track === t) score += 100;
  else if (t && (track.includes(t) || t.includes(track))) score += 60;
  else {
    const words = t.split(' ').filter((w) => w.length > 2);
    for (const w of words) if (track.includes(w)) score += 18;
  }
  if (f && (album.includes(f) || track.includes(f))) score += 35;
  if (a) {
    const firstArtist = a.split(' ')[0];
    if (art.includes(a)) score += 30;
    else if (firstArtist && firstArtist.length > 2 && art.includes(firstArtist)) score += 15;
  }
  return score;
}

export default async function handler(req, res) {
  const url = new URL(req.url || '/api/play-resolve', getOrigin(req));
  const title = (url.searchParams.get('title') || '').trim();
  const film = (url.searchParams.get('film') || '').trim();
  const artist = (url.searchParams.get('artist') || '').trim();
  const year = (url.searchParams.get('year') || '').trim();
  const mood = (url.searchParams.get('mood') || '').trim();

  if (!title) {
    return sendJson(res, 400, { ok: false, error: 'Song title is required.' });
  }

  const raga = pickRaga(title, mood, year);

  const queries = [];
  if (film && !/independent|unspecified|unknown/i.test(film)) {
    queries.push(`${title} ${film}`);
  }
  if (artist && !/pending|unknown/i.test(artist)) {
    queries.push(`${title} ${artist.split(',')[0].trim()}`);
  }
  queries.push(`${title} Hindi`);

  let best = null;
  let bestScore = -1;

  for (const q of queries) {
    const results = await queryItunes(q);
    for (const item of results) {
      const sc = scoreMatch(item, title, film, artist);
      if (sc > bestScore) {
        bestScore = sc;
        best = item;
      }
    }
    if (bestScore >= 70) break;
  }

  if (best && bestScore >= 25 && best.previewUrl) {
    const ticket = createPlaybackTicket(title, 'audio-preview');
    return sendJson(res, 200, {
      ok: true,
      streamType: 'audio-preview',
      audioUrl: best.previewUrl,
      artwork: (best.artworkUrl100 || '').replace('100x100', '400x400'),
      trackName: best.trackName,
      artistName: best.artistName,
      albumName: best.collectionName,
      provider: 'Apple Music / iTunes Verified Stream',
      externalUrl: best.trackViewUrl,
      raga,
      ticket,
    });
  }

  const ticket = createPlaybackTicket(title, 'raga-synth');
  return sendJson(res, 200, {
    ok: true,
    streamType: 'raga-synth',
    trackName: title,
    artistName: artist || 'SwarSaaz Archival Ensemble',
    albumName: film || 'SwarSaaz Heritage Vault',
    provider: 'SwarSaaz Acoustic Raga Synthesizer (In-Platform Native Engine)',
    raga,
    ticket,
  });
}
