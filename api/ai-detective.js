import { createPlaybackTicket, readJsonBody, sendJson } from './_lib/store.js';

const INDIC_ALIASES = [
  [/\bjindagi\b|\bzindgi\b/gi, 'zindagi'],
  [/\bkisor\b|\bkishor\b/gi, 'kishore'],
  [/\bbaarish\b|\bbarish\b|\bsawan\b|\bmonsoon\b|\brimjhim\b/gi, 'rain'],
  [/\bshaam\b|\bsanjh\b|\bevening\b/gi, 'evening'],
  [/\bchhod\b|\bchhor\b/gi, 'chhod'],
  [/\bpyaar\b|\bprem\b|\bishq\b|\bmohabbat\b/gi, 'romantic'],
  [/\bdard\b|\bgam\b|\budaas\b|\btanha\b|\bvirah\b/gi, 'reflective'],
  [/\bkhushi\b|\bjashn\b|\bmasti\b|\bnaach\b/gi, 'joyful'],
  [/\brafi\b/gi, 'mohammed rafi'],
  [/\blata\b/gi, 'lata mangeshkar'],
  [/\basha\b/gi, 'asha bhosle'],
  [/\bpancham\b|\brdb\b/gi, 'r. d. burman'],
  [/\bar\s*rahman\b|\brahman\b/gi, 'a. r. rahman'],
];

function analyzeQuery(raw) {
  let normalized = String(raw || '').trim();
  const appliedPhonetics = [];
  for (const [re, replacement] of INDIC_ALIASES) {
    if (re.test(normalized)) {
      appliedPhonetics.push(replacement);
      normalized = normalized.replace(re, replacement);
    }
  }
  const lower = normalized.toLowerCase();

  let detectedMood = 'romantic';
  let suggestedRaga = { name: 'Raga Yaman', thaat: 'Kalyan', prahar: 'Evening (6 PM – 9 PM)' };
  if (/rain|umbrella|monsoon|sawan|rimjhim/.test(lower)) {
    detectedMood = 'rain';
    suggestedRaga = { name: 'Raga Miyan Malhar / Desh', thaat: 'Kafi / Khamaj', prahar: 'Monsoon (Anytime during rain)' };
  } else if (/sad|reflective|alone|river|memory|nostalgia|separation|mukesh/.test(lower)) {
    detectedMood = 'reflective';
    suggestedRaga = { name: 'Raga Bhairavi / Shivaranjani', thaat: 'Bhairavi / Kafi', prahar: 'Late Night / Dawn' };
  } else if (/joy|travel|freedom|dance|party|celebration|ilahi/.test(lower)) {
    detectedMood = 'joyful';
    suggestedRaga = { name: 'Raga Khamaj / Bilawal', thaat: 'Khamaj', prahar: 'Bright Morning / Celebration' };
  }

  const decadeMatch = lower.match(/\b(19[3-9]0|20[0-2]0)s?\b/);
  const era = decadeMatch ? `${decadeMatch[1]}s` : 'All Eras (1931–2026)';

  return {
    originalQuery: raw,
    normalizedQuery: normalized,
    appliedPhonetics: [...new Set(appliedPhonetics)],
    detectedMood,
    suggestedRaga,
    era,
    musicologyNote: `Indic Phonetic Engine mapped your clue to ${detectedMood} sentiment across ${era}, aligned with ${suggestedRaga.name} (${suggestedRaga.thaat} Thaat).`,
  };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST with { query }' });
  }
  const body = await readJsonBody(req);
  const query = String(body.query || '').trim();
  if (!query) {
    return sendJson(res, 400, { ok: false, error: 'Please provide a lyric clue, memory, artist, or mood.' });
  }
  const analysis = analyzeQuery(query);
  return sendJson(res, 200, {
    ok: true,
    ...analysis,
    ticket: createPlaybackTicket(query, 'ai-detective'),
  });
}
