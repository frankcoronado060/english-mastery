/* ENGLISH MASTERY C2 — Aplicación
   Todo se guarda en este navegador (localStorage) + grabaciones de voz en IndexedDB.
   Haz una copia de seguridad desde "Mi progreso" cada semana. */
(() => {
'use strict';
const KEY = 'englishMasteryC2.v1';
const LV = EM.levelOrder;                         // A0..C2
const lvN = l => Math.max(0, LV.indexOf(l));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const uid = () => Math.random().toString(36).slice(2, 10);
const link = (url, text, cls = '') => url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="${cls}">${esc(text || url)} ↗</a>` : '';
const norm = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"()]/g, ' ').replace(/\s+/g, ' ').trim();

// ───────────── Estado ─────────────
const blank = () => ({ v: 1, created: today(), days: {}, mastery: {}, sessions: [], vocab: [], errors: [], assess: [], recordings: [], drafts: {}, broken: {}, settings: { mode: 'normal' }, timer: null, gen: {}, adapt: { listen: 0, listenHist: [], conn: {}, fluency: [] }, path: { l: {} } });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar: ' + e.message); } };

function toast(msg) { const t = $('#toast'); t.innerHTML = (window.EM && EM.Patroclo ? `<span class="pt-mini" aria-hidden="true">${EM.Patroclo.svg('happy')}</span>` : '') + `<span>${String(msg).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }

// ───────────── Voz (TTS) ─────────────
// Causa del problema anterior: el navegador solo tenía voces en español (es-MX). Al no encontrar voz inglesa,
// leía el texto inglés con la voz española. Ahora: 1) audio grabado con voz neuronal inglesa (Microsoft Ava en-US /
// Sonia en-GB) para todo lo que hay en audio/; 2) si falta, SOLO voces del sistema cuyo idioma empiece por "en-";
// 3) si no hay ninguna voz inglesa, no se habla en español: se avisa.
const ACC = () => (S.settings.accent === 'gb' ? 'gb' : 'us');
const ACC_NAME = { us: 'inglés americano', gb: 'inglés británico' };
const ttsKey = t => String(t).replace(/\s+/g, ' ').trim();
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); }
const AUDIO_SET = new Set((EM.audioKeys || '').split(','));
const LETTER_SEQ = /^[A-Za-z](\.\s*[A-Za-z])*\.?$/;
const hasAudio = t => { const k = ttsKey(t); return LETTER_SEQ.test(k) || AUDIO_SET.has(fnv(k)); };
const player = new Audio(); player.preload = 'auto';
let seqTok = 0;
function playFiles(list, rate, gap = 0) {
  const my = ++seqTok; let i = 0;
  const next = () => {
    if (my !== seqTok || i >= list.length) return;
    player.src = list[i++]; player.playbackRate = rate; player.preservesPitch = true;
    player.onended = () => setTimeout(next, gap);
    player.play().catch(e => { if (e.name !== 'AbortError') toast('No se pudo reproducir el audio: ' + e.message); });
  };
  next();
}
// Devuelve los archivos de audio grabado para un texto, o null si no está grabado
function audioFor(text, rate = 0.95, acc = ACC()) {
  const k = ttsKey(text); if (!k) return null;
  const slow = rate < 0.8; // los botones 🐢 usan una grabación lenta real, no audio estirado
  if (LETTER_SEQ.test(k)) { // letras sueltas o deletreo ("C. A. T"): un clip por letra con su nombre inglés
    const ls = k.toUpperCase().replace(/[^A-Z]/g, '').split('');
    return { files: ls.map(c => `audio/${acc}/L_${c}${slow ? 's' : ''}.mp3`), rate: 1, gap: ls.length > 1 ? (slow ? 420 : 240) : 0 };
  }
  let h = fnv(k);
  if (!AUDIO_SET.has(h)) for (const alt of [k.replace(/\s*\/\s*/g, ' '), k.replace(/\s*\/\s*/g, ', '), k.replace(/…/g, '').trim()]) { if (AUDIO_SET.has(fnv(alt))) { h = fnv(alt); break; } }
  return AUDIO_SET.has(h) ? { files: [`audio/${acc}/${h}${slow ? 's' : ''}.mp3`], rate: slow ? (rate < 0.6 ? 0.9 : 1) : Math.min(1, rate / 0.95), gap: 0 } : null;
}
function speak(text, rate = 0.95, acc = ACC()) {
  const k = ttsKey(text); if (!k) return;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const a = audioFor(k, rate, acc);
  if (a) return playFiles(a.files, a.rate, a.gap);
  (window.__ttsMiss ||= []).push(k);
  systemSpeak(k, rate, acc);
}
// Varias reproducciones seguidas (repetir, comparar acentos, modelo y después tu voz)
function speakChain(parts, gap = 800) {
  const files = []; for (const p of parts) { if (p.url) { files.push(p.url); continue; } const a = audioFor(p.t, p.rate || 0.95, p.acc || ACC()); if (!a) return speak(p.t, p.rate, p.acc); files.push(...a.files); }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  playFiles(files, 1, gap);
}
// Respaldo: voces del sistema, solo en inglés
function englishVoice(acc) {
  const want = acc === 'gb' ? 'en-GB' : 'en-US';
  const v = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  const good = x => /natural|online|google|neural/i.test(x.name);
  const same = v.filter(x => x.lang.replace('_', '-').toLowerCase() === want.toLowerCase());
  return same.find(good) || same[0] || v.find(good) || v[0] || null;
}
function systemSpeak(text, rate, acc, retried) {
  if (!('speechSynthesis' in window)) return toast('Este audio aún no está grabado y tu navegador no tiene voz.');
  const voice = englishVoice(acc);
  if (!voice) {
    if (!retried && !speechSynthesis.getVoices().length) { speechSynthesis.onvoiceschanged = () => { speechSynthesis.onvoiceschanged = null; systemSpeak(text, rate, acc, true); }; return; }
    return toast('Este audio aún no está grabado y tu navegador no tiene ninguna voz en inglés (solo español). Para no enseñarte mal, no lo leo. Abre la app en Microsoft Edge o instala una voz inglesa en Windows.');
  }
  const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = rate;
  speechSynthesis.speak(u);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

// ───────────── IndexedDB para grabaciones ─────────────
const idb = (() => {
  let dbp;
  const open = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open('emc2', 1); r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('rec', mode); const st = t.objectStore('rec'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
  return { put: (k, v) => tx('readwrite', s => s.put(v, k)), get: k => tx('readonly', s => s.get(k)), del: k => tx('readwrite', s => s.delete(k)) };
})();

// Grabadora reutilizable: devuelve HTML y la conecta con wireRecorder()
function recorderHTML(id, topic) {
  return `<div class="recorder" data-rec="${id}" data-topic="${esc(topic)}"><div class="row">
    <button class="btn" data-r="start">🎙️ Grabar</button><button class="btn hide" data-r="stop">⏹ Parar</button>
    <span class="timer" data-r="t">0:00</span><span class="small muted" data-r="msg"></span></div><div data-r="out"></div></div>`;
}
function wireRecorders(root = document) {
  $$('.recorder', root).forEach(box => {
    let mr, chunks = [], t0, iv;
    const q = s => $(`[data-r="${s}"]`, box);
    q('start').onclick = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mr = new MediaRecorder(stream); chunks = [];
        mr.ondataavailable = e => chunks.push(e.data);
        mr.onstop = async () => {
          stream.getTracks().forEach(t => t.stop()); clearInterval(iv);
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          const secs = Math.round((Date.now() - t0) / 1000);
          const id = uid();
          await idb.put(id, blob);
          S.recordings.push({ id, date: today(), topic: box.dataset.topic, secs, ctx: box.dataset.rec });
          save();
          q('out').innerHTML = `<audio controls src="${URL.createObjectURL(blob)}" style="width:100%;margin-top:8px"></audio><p class="small muted">Guardada en "Mi progreso → Grabaciones" (${secs} s). Escúchala y evalúate con los criterios.</p>`;
          q('start').classList.remove('hide'); q('stop').classList.add('hide'); q('msg').textContent = '';
        };
        mr.start(); t0 = Date.now();
        iv = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); q('t').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
        q('start').classList.add('hide'); q('stop').classList.remove('hide'); q('msg').textContent = 'Grabando…';
      } catch (e) { q('msg').textContent = 'No se pudo usar el micrófono (' + e.name + '). Graba con el móvil y anota aquí la evaluación.'; }
    };
    q('stop').onclick = () => mr && mr.state !== 'inactive' && mr.stop();
  });
}

// Reconocimiento de voz (para leer en voz alta)
function listenOnce(cb, onInterim) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return cb(null, 'Este navegador no reconoce la voz. Abre la app en Chrome o Edge (en el móvil, Chrome).');
  const r = new SR(); r.lang = ACC() === 'gb' ? 'en-GB' : 'en-US'; r.interimResults = !!onInterim; r.maxAlternatives = 5; r.continuous = false;
  let got = false, done = false; const finish = (a, b, c) => { if (done) return; done = true; clearTimeout(t); cb(a, b, c); };
  r.onresult = e => {
    const res = e.results[e.results.length - 1];
    if (!res.isFinal) { onInterim && onInterim(res[0].transcript); return; }
    got = true; finish(res[0].transcript, null, [...res].map(x => x.transcript));
  };
  const ERR = { 'not-allowed': 'Necesito permiso para usar el micrófono: pulsa el candado de la barra de direcciones y permite el micrófono.', 'service-not-allowed': 'Necesito permiso para usar el micrófono.', 'no-speech': 'No te escuché. Pulsa y habla enseguida, un poco más fuerte y cerca del micrófono.', 'audio-capture': 'No encuentro ningún micrófono conectado.', network: 'El reconocimiento de voz necesita internet. Revisa tu conexión.', aborted: 'Se detuvo la escucha. Inténtalo otra vez.' };
  r.onerror = e => finish(null, ERR[e.error] || 'No se pudo usar el reconocimiento de voz (' + e.error + ').');
  r.onend = () => { if (!got) finish(null, ERR['no-speech']); };
  const t = setTimeout(() => { try { r.stop(); } catch { } }, 9000);
  try { r.start(); } catch (e) { finish(null, 'El micrófono está ocupado. Espera un segundo y vuelve a intentarlo.'); }
}
// Comparación tolerante: contracciones, números, mayúsculas y pequeñas diferencias de pronunciación cuentan como "casi".
const CONTR = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "he's": 'he is', "she's": 'she is', "what's": 'what is', "that's": 'that is', "there's": 'there is', "where's": 'where is', "how's": 'how is', "let's": 'let us', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'can not', "cannot": 'can not', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "i'll": 'i will', "you'll": 'you will', "i've": 'i have', "i'd": 'i would', "wanna": 'want to', "gonna": 'going to' };
const NUMW = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENW = { 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety' };
const numWords = n => n < 20 ? NUMW[n] : n === 100 ? 'one hundred' : n % 10 ? TENW[n - n % 10] + ' ' + NUMW[n % 10] : TENW[n];
function speechWords(t) {
  let x = String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/-/g, ' ').replace(/[^a-z0-9' ]/g, ' ');
  return x.split(/\s+/).filter(Boolean).flatMap(w => { if (CONTR[w]) return CONTR[w].split(' '); if (/^\d+$/.test(w)) { const n = +w; return n <= 100 ? numWords(n).split(' ') : w.split('').map(d => NUMW[+d]); } return [w.replace(/'s$/, '').replace(/'/g, '')]; }).map(w => w === 'oh' ? 'zero' : w);
}
function lev(a, b) { const d = Array(b.length + 1).fill(0).map((_, i) => i); for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const tmp = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = tmp; } } return d[b.length]; }
const wSim = (a, b) => a === b ? 1 : 1 - lev(a, b) / Math.max(a.length, b.length);
function checkSpeech(target, alts) {
  const tw = speechWords(target); let best = null;
  for (const said of alts.filter(Boolean)) {
    const sw = speechWords(said), m = tw.length, n = sw.length;
    const dp = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { const sim = wSim(tw[i - 1], sw[j - 1]); const v = sim === 1 ? 1 : sim >= 0.7 ? 0.7 : 0; dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1], v ? dp[i - 1][j - 1] + v : 0); }
    const st = Array(m).fill('miss'); let i = m, j = n;
    while (i > 0 && j > 0) { const sim = wSim(tw[i - 1], sw[j - 1]); const v = sim === 1 ? 1 : sim >= 0.7 ? 0.7 : 0; if (v && dp[i][j] === dp[i - 1][j - 1] + v) { st[i - 1] = v === 1 ? 'ok' : 'near'; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
    const score = Math.round(dp[m][n] / Math.max(m, 1) * 100);
    if (!best || score > best.score) best = { score, heard: said, words: tw.map((w, k) => ({ w, st: st[k] })) };
  }
  return best || { score: 0, heard: '', words: tw.map(w => ({ w, st: 'miss' })) };
}
const speechWordsHTML = r => r.words.map(x => `<span class="w-${x.st === 'ok' ? 'ok' : x.st === 'near' ? 'near' : 'ko'}">${esc(x.w)}</span>`).join(' ');
// Similitud por palabras (LCS)
function wordScore(target, said) {
  const a = norm(target).split(' '), b = norm(said).split(' ');
  const dp = Array(a.length + 1).fill(0).map(() => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length] / Math.max(a.length, b.length || 1);
}

// ───────────── Días y lecciones ─────────────
const isFinished = d => !!S.days[d]?.finished;
const currentDay = () => { let d = 1; while (isFinished(d)) d++; return d; };
const flatUnits = (() => { const out = []; EM.levels.filter(l => ['B2', 'C1', 'C2'].includes(l.id)).forEach(l => l.modules.forEach(m => m.units.forEach(u => out.push({ ...u, level: l.id, module: m.name })))); return out; })();
const mentorFor = { B2: ['Oxfordonlineenglish1', 'Oxford Online English'], C1: ['engvidAdam', 'Adam (engVid)'], C2: ['EnglishwithLucy', 'English with Lucy'] };
const inRange = (lvl, range) => { const m = String(range).match(/([ABC][012])(?:\s*[–-]\s*([ABC][012]))?/); if (!m) return true; const lo = lvN(m[1]), hi = lvN(m[2] || m[1]); return lvN(lvl) >= lo && lvN(lvl) <= hi; };

function latestLevels() {
  const res = {}; EM.skills.forEach(s => res[s.id] = null);
  [...S.assess].sort((a, b) => a.date.localeCompare(b.date)).forEach(a => Object.entries(a.results || {}).forEach(([k, v]) => { if (v && v.level && k in res) res[k] = v.level; }));
  return res;
}
function overallLevel() {
  const v = Object.values(latestLevels()).filter(Boolean).map(lvN).sort((a, b) => a - b);
  if (!v.length) return null; return LV[v[Math.floor((v.length - 1) / 2)]];
}

function getDay(d) {
  if (d <= 60) return EM.plan60[d - 1];
  if (d <= 90) {
    const b = EM.routeBase(d), L = EM.listenFor(d, EM.defaultListenLevel(d));
    return { day: d, title: b.title, level: b.level, isReview: b.kind === 'review' || b.kind === 'cumul', isEval: b.kind === 'eval', grammar: b.grammar, pron: b.pron,
      listening: { src: `${L.ch}: ${L.t}`, url: L.url, how: `Escucha ${L.seg.label}. 1.ª vez sin subtítulos (escribe 3 ideas); 2.ª con subtítulos en inglés (anota conectores y 5 expresiones).` },
      speaking: b.speaking, vocab: { theme: b.title, items: b.vocab }, rw: b.reading ? { type: 'R', task: `${b.reading.book}: ${b.reading.chapter}, ${b.reading.paras}.`, url: b.reading.url } : { type: 'W', task: 'Incluida en la evaluación.' }, quiz: b.quiz };
  }
  const k = d - 90;
  if (k % 30 === 0) return { day: d, title: `EVALUACIÓN MENSUAL (día ${d})`, level: '', isEval: true, generated: true, grammar: {}, speaking: { topic: 'Evaluación', questions: ['Ve a Evaluaciones → Evaluación mensual.'] }, vocab: { items: [] }, rw: { type: 'W', task: 'Incluida en la evaluación.' }, quiz: [] };
  const lessonIdx = k - Math.floor(k / 7) - Math.floor(k / 30);
  if (k % 7 === 0) return { day: d, title: `REPASO SEMANAL (día ${d})`, level: '', isReview: true, generated: true, grammar: { topic: 'Repaso de las 6 lecciones anteriores' }, pron: pronCycle(k), listening: listenCycle(k, 'B2'), speaking: { topic: 'Grabación semanal de 3 minutos', questions: ['Habla 3 minutos sobre lo que aprendiste esta semana. Compara con la grabación de la semana pasada.'] }, vocab: { theme: 'Repaso', items: [] }, rw: { type: 'W', task: 'Escribe 200 palabras sobre un tema de la semana y corrígelo con Write & Improve.' }, quiz: [] };
  const u = flatUnits[(lessonIdx - 1 + flatUnits.length) % flatUnits.length];
  const [h, mname] = mentorFor[u.level];
  const topics = EM.speakingTopics.filter(t => lvN(t.level) <= lvN(u.level));
  const sp = topics[lessonIdx % topics.length];
  const pv = EM.professional.vocab[lessonIdx % EM.professional.vocab.length];
  const rw = lessonIdx % 2 ? EM.readingProgram.find(r => r.level === u.level) : EM.writingProgram.find(r => r.level === u.level);
  return {
    day: d, generated: true, title: u.t, level: u.level,
    grammar: { topic: `${u.module}: ${u.t}${u.lessons?.length ? ' — ' + u.lessons.join(' · ') : ''}`, mentor: u.yt ? 'Video seleccionado' : mname, url: u.yt || `https://www.youtube.com/@${h}/search?query=${encodeURIComponent(u.t.replace(/\(.*?\)/g, ''))}`, bc: u.bc || null, search: !u.yt },
    pron: pronCycle(lessonIdx), listening: listenCycle(lessonIdx, u.level),
    speaking: { topic: sp.topic, questions: sp.qs, vocab: sp.vocab, expr: sp.expr, grammarHint: sp.grammar },
    vocab: { theme: pv[0], items: pv[1].split(', ').map(w => `${w} — busca el significado y escribe una frase tuya`) },
    rw: { type: lessonIdx % 2 ? 'R' : 'W', task: `${rw.what}. ${lessonIdx % 2 ? 'Lee un texto, haz su ejercicio y anota tu %.' : 'Escribe 200–250 palabras y corrígelas (Write & Improve o IA).'}`, url: rw.url },
    quiz: [],
  };
}
function pronCycle(i) { const keys = Object.keys(EM.pronVideos); const p = EM.pronVideos[keys[i % keys.length]]; return { topic: p[0], mentor: p[1], url: `https://www.youtube.com/watch?v=${p[2]}` }; }
function listenCycle(i, lvl) {
  const list = EM.podcasts.filter(p => inRange(lvl, p.level));
  const p = list[i % list.length] || EM.podcasts[0];
  return { src: p.name, url: p.url, how: `${p.type} · ${p.accent}. Escucha 15 min: 1.ª vez sin texto; escribe 5 ideas; 2.ª vez con transcripción si existe. Anota 5 expresiones.` };
}
function songOfDay(d) {
  const lvl = overallLevel() || (d <= 30 ? 'A2' : d <= 60 ? 'B1' : 'B2');
  const list = EM.music.filter(m => inRange(lvl, m.level) || inRange(LV[lvN(lvl) + 1] || lvl, m.level));
  return (list.length ? list : EM.music)[d % (list.length || EM.music.length)];
}

// Dominio: dos puntuaciones ≥ 80 % separadas al menos 3 días
function masteryStatus(d) {
  const sc = S.mastery[d] || [];
  const good = sc.filter(x => x.score >= 80).map(x => x.date).sort();
  if (good.length >= 2 && dayDiff(good[0], good[good.length - 1]) >= 3) return ['dominado', 'master'];
  if (!isFinished(d)) return [S.days[d] ? 'en curso' : 'pendiente', S.days[d] ? 'warn' : 'gray'];
  if (good.length) return ['en consolidación', 'ok'];
  return ['completado (no dominado)', 'warn'];
}
function addScore(d, score, src) { (S.mastery[d] ||= []).push({ date: today(), score: Math.round(score), src }); save(); }

// ───────────── Sesiones / horas / racha ─────────────
const minsBy = (kind, from) => S.sessions.filter(s => s.kind === kind && (!from || s.date >= from)).reduce((a, s) => a + (+s.mins || 0), 0);
function streak() {
  const days = new Set(S.sessions.filter(s => s.kind === 'active').map(s => s.date));
  let n = 0, d = today();
  if (!days.has(d)) d = addDays(d, -1);
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
const hfmt = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}` : `${m} min`;
function logSession(mins, kind, what) { if (!(mins > 0)) return; S.sessions.push({ date: today(), mins: Math.round(mins), kind, what }); save(); }

// ───────────── Repetición espaciada (SM-2 simplificado) ─────────────
const dueCards = () => S.vocab.filter(c => c.due <= today()).sort((a, b) => (a.seen || 0) - (b.seen || 0));
function grade(c, q) { // q: 0 otra vez, 3 difícil, 4 bien, 5 fácil
  c.reps = c.reps || 0; c.ease = c.ease || 2.5; c.interval = c.interval || 0;
  c.seen = Date.now();
  if (q < 3) { c.reps = 0; c.interval = 0; c.lapses = (c.lapses || 0) + 1; }
  else { c.reps++; c.interval = c.reps === 1 ? (q === 5 ? 4 : 1) : c.reps === 2 ? (q === 5 ? 6 : 3) : Math.round(c.interval * c.ease * (q === 3 ? 0.8 : q === 5 ? 1.3 : 1)); }
  c.ease = Math.max(1.3, c.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  c.due = addDays(today(), c.interval); c.last = today();
}
function addCard(front, meaning, extra = {}) {
  if (S.vocab.some(c => norm(c.front) === norm(front))) return false;
  S.vocab.push({ id: uid(), front, meaning, example: '', context: '', register: 'neutro', own: '', added: today(), due: today(), interval: 0, ease: 2.5, reps: 0, ...extra });
  return true;
}

// ───────────── Navegación ─────────────
const NAV = [
  ['hoy', 'Hoy', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'], ['camino', 'Mi camino', '<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>'], ['pronuncia', 'Pronunciación', '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>'], ['vocabulary', 'Repaso', '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>'], ['recursos', 'Recursos', '<svg viewBox="0 0 24 24"><path d="M4 19V5a2 2 0 0 1 2-2h4v18H6a2 2 0 0 1-2-2zM10 3h4v18h-4zM15.5 4.2l3.9-1 3.1 16.5-3.9 1z"/></svg>'], ['assess', 'Evaluaciones', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>'], ['progress', 'Mi progreso', '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'],
];
function renderNav(active) {
  let n = 0;
  $('#navLinks').innerHTML = NAV.map(([id, name, ic]) => `<a href="#/${id}" class="${id === active ? 'active' : ''}"><span class="num">${ic}</span>${name}${id === 'vocabulary' && dueCards().length ? `<em class="badge">${dueCards().length}</em>` : ''}</a>`).join('') + `<div class="nav-foot"><div class="streak">🔥 ${streak()} <small>días seguidos</small></div></div>`;
}
$('#navToggle').onclick = () => $('#navLinks').classList.toggle('open');

const V = {}; // vistas
function route() {
  const [, view = 'hoy', arg] = location.hash.split('/');
  renderNav(view);
  $('#navLinks').classList.remove('open');
  const fn = V[view] || V.hoy;
  $('#main').innerHTML = fn(arg) || '';
  (V[view + '_after'] || (() => {}))(arg);
  wireRecorders($('#main')); syncAccent();
  $$('[data-say]').forEach(b => b.onclick = () => speak(S.settings.letterEx && b.dataset.ex ? b.dataset.ex : b.dataset.say, +(b.dataset.rate || 0.95)));
  $$('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard.writeText($(b.dataset.copy).textContent).then(() => toast('Copiado. Pégalo en ChatGPT, Claude o Gemini.')); });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', () => { const bp = $('#brandPt'); if (bp) bp.innerHTML = EM.Patroclo.svg('happy'); });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.addEventListener('pointermove', e => { const sc = e.target.closest && e.target.closest('.hero'); const el = sc && sc.querySelector('[data-tilt]'); if (!el) return; const r = sc.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 10}deg)`; });
const accentToggle = () => `<div class="acc-toggle" role="group" aria-label="Acento de la voz"><button data-acc="us" class="${ACC() === 'us' ? 'on' : ''}" aria-pressed="${ACC() === 'us'}">Americano · EE. UU.</button><button data-acc="gb" class="${ACC() === 'gb' ? 'on' : ''}" aria-pressed="${ACC() === 'gb'}">Británico · R. Unido</button></div>`;
const syncAccent = () => { document.body.classList.toggle('acc-gb', ACC() === 'gb'); $$('[data-acc]').forEach(b => { const on = b.dataset.acc === ACC(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
document.addEventListener('change', e => { if (e.target.id === 'letEx') { S.settings.letterEx = e.target.checked; save(); toast(e.target.checked ? 'Ahora cada letra suena con su palabra de ejemplo.' : 'Ahora cada letra suena sola.'); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-acc]'); if (!b) return; S.settings.accent = b.dataset.acc; save(); syncAccent(); toast('Voz en ' + ACC_NAME[ACC()] + '. Se mantiene en todas las lecciones hasta que la cambies.'); speak('Hello! Z. Schedule.'); });

// ───────────── 1. DASHBOARD ─────────────
V.dashboard = () => {
  const d = currentDay(), day = getDay(d), lv = latestLevels(), ov = overallLevel();
  const weekAgo = addDays(today(), -6), due = dueCards().length;
  const doneDays = Object.values(S.days).filter(x => x.finished).length;
  const mastered = Object.keys(S.mastery).filter(k => masteryStatus(+k)[0] === 'dominado').length;
  const noDiag = !S.assess.some(a => a.kind === 'diag');
  const todayDone = Object.values(S.days).some(x => x.finishedDate === today());
  const pend = [];
  if (noDiag) pend.push(['Haz el diagnóstico inicial (≈ 60–75 min)', '#/assess/diag']);
  if (!todayDone) pend.push([`Ruta del día ${d}: ${day.title}`, `#/today/${d}`]);
  if (due) pend.push([`${due} tarjetas de vocabulario para repasar`, '#/vocabulary']);
  if (day.isEval) pend.push(['Hoy toca evaluación', '#/assess']);
  const nextEval = [30, 60].find(x => x >= d) || (Math.ceil((d - 60) / 30) * 30 + 60);
  return `
  <h1>Buenos días 👋</h1><p class="sub">${new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })} · Nivel global estimado: <b>${ov || 'sin diagnóstico'}</b> · Meta: C2</p>
  ${noDiag ? `<div class="note"><b>Primero el diagnóstico.</b> El plan no asume que eres B1: mide tus 9 competencias por separado. Puedes empezar la clase del día 1 igual (todo el plan empieza desde las bases), pero el diagnóstico dirá qué reforzar más.</div>` : ''}
  ${routeHome(d, day, todayDone)}
  <div class="grid g4" style="margin-top:16px">
    <div class="card"><div class="stat">${streak()} 🔥<small>días seguidos de estudio activo</small></div></div>
    <div class="card"><div class="stat">${hfmt(minsBy('active', weekAgo))}<small>estudio activo (7 días)</small></div></div>
    <div class="card"><div class="stat">${hfmt(minsBy('passive', weekAgo))}<small>inmersión pasiva (7 días)</small></div></div>
    <div class="card"><div class="stat">${doneDays}<small>clases completadas · ${mastered} temas dominados</small></div></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Pendiente</h3>${pend.length ? `<ul class="clean">${pend.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : '<p class="muted">Todo listo por hoy. Inmersión libre 🎧</p>'}
      <p class="small muted">Próxima evaluación: día ${nextEval}. Repasos programados de vocabulario: ${due} hoy, ${S.vocab.filter(c => c.due === addDays(today(), 1)).length} mañana.</p></div>
    <div class="card"><h3>Progreso por competencia</h3>${skillBars(lv)}<p class="small muted">Se actualiza con cada diagnóstico y evaluación. <a href="#/level">Ver qué puedo y qué no puedo hacer</a></p></div>
  </div>
  <div class="grid g3">
    <div class="card"><h3>🎵 Canción del día</h3>${songMini(songOfDay(d))}</div>
    <div class="card"><h3>🎧 Escucha del día</h3><p><b>${esc(day.listening?.src || '')}</b></p><p class="small">${esc(day.listening?.how || '')}</p>${link(day.listening?.url, 'Abrir')}</div>
    <div class="card"><h3>⏱ Registrar tiempo</h3>${timeForm('dash')}</div>
  </div>`;
};
V.dashboard_after = () => wireTimeForm('dash');
function routeHome(d, day, todayDone) {
  if (!inRoute(d)) return `<button class="start" onclick="location.hash='#/lesson/${d}'">▶ START TODAY'S LESSON<small>Día ${d} · ${esc(day.title)}</small></button>`;
  const P = routeProgress(d), started = P.done.length > 0, fin = Object.keys(S.days).filter(k => +k <= 90 && isFinished(+k)).length;
  return `<div class="card home-route"><div class="row" style="justify-content:space-between"><div><p class="kicker">DÍA ${d} DE 90</p><h2 style="margin:2px 0">${esc(day.title)}</h2></div><div class="stat" style="text-align:right">${Math.round(fin / 90 * 100)} %<small>del programa (${fin}/90 días)</small></div></div>
    <div class="bar big"><span style="width:${fin / 90 * 100}%"></span></div>
    <div class="grid g2" style="margin-top:10px"><div><b class="small">Pendiente hoy (~${P.left} min)</b><ul class="clean small">${P.pend.map(k => `<li>${STEP[k].icon} ${STEP[k].name} · ${ROUTE_MIN[k]} min</li>`).join('') || '<li>Nada: ¡día listo!</li>'}</ul></div>
    <div><b class="small">Completado</b><ul class="clean small">${P.done.map(k => `<li>✔ ${STEP[k].name}</li>`).join('') || '<li class="muted">Todavía nada</li>'}</ul></div></div>
    <button class="start" onclick="location.hash='#/today/${d}'">${started ? '▶ CONTINUAR' : "▶ START TODAY'S LESSON"}<small>${started ? `Retoma donde lo dejaste: ${P.pend.length} actividades pendientes` : `Día ${d} · ${P.all.length} actividades guiadas · ~${P.left} min`}${todayDone ? ' · ya terminaste un día hoy' : ''}</small></button></div>`;
}
function skillBars(lv) {
  return EM.skills.map(s => { const l = lv[s.id]; return `<div class="skillrow"><span>${s.name}</span><div class="bar"><span style="width:${l ? Math.max(4, lvN(l) / 6 * 100) : 0}%"></span></div><b>${l || '—'}</b></div>`; }).join('');
}
function songMini(m) { return m ? `<p><b>${esc(m.song)}</b> — ${esc(m.artist)} <span class="pill">${m.level}</span></p><p class="small">${esc(m.activity)}</p><p class="small muted">Registro: ${esc(m.register)}</p>${link('https://www.youtube.com/watch?v=' + m.id, 'Ver video oficial')} · <a href="#/music">Método de 8 pasos</a>` : ''; }
function timeForm(id) {
  return `<div class="row"><input type="number" min="1" max="600" id="tm-${id}" placeholder="min" style="width:80px"><select id="tk-${id}" style="width:auto"><option value="active">Estudio activo</option><option value="passive">Inmersión pasiva</option></select></div>
  <input type="text" id="tw-${id}" placeholder="¿Qué hiciste? (p. ej. podcast en el gym)" style="margin-top:6px"><button class="btn sm" id="tb-${id}" style="margin-top:6px">Registrar</button>`;
}
function wireTimeForm(id) { const b = $('#tb-' + id); if (b) b.onclick = () => { const m = +$('#tm-' + id).value; if (!m) return toast('Escribe los minutos'); logSession(m, $('#tk-' + id).value, $('#tw-' + id).value); toast('Tiempo registrado'); route(); }; }

// ───────────── 2. MI NIVEL ─────────────
V.level = () => {
  const lv = latestLevels(), ov = overallLevel();
  if (!S.assess.length) return `<h1>Mi nivel</h1><div class="note">Aún no hay datos. <a href="#/assess/diag">Haz el diagnóstico inicial</a>.</div>`;
  const L = id => EM.levels.find(l => l.id === id);
  const can = ov && L(ov), next = ov && L(LV[Math.min(6, lvN(ov) + 1)]);
  const hoursLeft = { A0: '1000+', A1: '900–1100', A2: '800–1000', B1: '650–850', B2: '500–700', C1: '300–450', C2: '0' }[ov] || '?';
  return `<h1>Mi nivel</h1><p class="sub">Estimación a partir de tus evaluaciones. No es un certificado oficial: para eso, EF SET o Cambridge.</p>
  <div class="grid g2"><div class="card"><h3>Por competencia</h3>${skillBars(lv)}</div>
  <div class="card"><h3>Nivel global estimado: ${ov}</h3>
   <p><b>Lo que ya puedes hacer (${ov}):</b></p><ul class="clean">${(can?.cando || []).map(x => `<li>✅ ${esc(x)}</li>`).join('')}</ul>
   ${ov !== 'C2' ? `<p><b>Lo que todavía no puedes hacer (${next.id}):</b></p><ul class="clean">${next.cando.map(x => `<li>⬜ ${esc(x)}</li>`).join('')}</ul>` : ''}
   <div class="info">Distancia honesta a C2: según la guía de Cambridge, desde ${ov} suelen hacer falta unas <b>${hoursLeft} horas</b> más de aprendizaje guiado. Con 75 min activos al día + inmersión son años, no meses: cada hora cuenta y la academia la mide.</div></div></div>
  <h2>Tus puntos más débiles</h2><div class="card">${Object.entries(lv).filter(([, l]) => l).sort((a, b) => lvN(a[1]) - lvN(b[1])).slice(0, 3).map(([k, l]) => `<p><b>${EM.skills.find(s => s.id === k).name}</b> — ${l}. ${weakTip(k)}</p>`).join('')}</div>`;
};
function weakTip(k) {
  return { grammar: 'Haz siempre los 2 ejercicios del British Council y no avances con menos de 80 %.', vocabulary: 'Repasa tarjetas a diario y añade 10 expresiones por clase.', listening: 'Sube la inmersión activa: dictados y 6 Minute English sin texto.', speaking: 'Conversación con IA 10 min/día y grabación semanal.', reading: 'Un texto del British Council de tu nivel cada día.', writing: 'Un párrafo diario corregido con Write & Improve.', pronunciation: 'Shadowing 5 min/día y el programa de pronunciación en orden.', fluency: 'Habla solo en inglés 5 min al día sin parar (narra lo que haces).', natural: 'Learn English With TV Series + The English We Speak.' }[k];
}

// ───────────── 3. CURRÍCULO ─────────────
V.curriculum = () => `<h1>Currículo A0 → C2</h1><p class="sub">Basado en el MCER. Completar una unidad ≠ dominarla: el dominio exige cumplir los criterios de cada nivel.</p>
  <div class="card"><h3>Ruta completa</h3><table><tr><th>Fase</th><th>Objetivo</th><th>Enfoque</th><th>Control</th></tr>${EM.roadmap.map(r => `<tr><td><b>${r.phase}</b></td><td>${r.goal}</td><td>${r.focus}</td><td>${r.check}</td></tr>`).join('')}</table><p class="small muted">${EM.roadmapNote}</p></div>
  ${EM.levels.map(l => `<details class="lvl"><summary>${l.name} <span class="pill gray">${l.hours}</span></summary>
    <div class="grid g2"><div><h3>Puedo… (MCER)</h3><ul class="clean">${l.cando.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Objetivos</h3><ul class="clean">${l.objectives.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div><h3>Criterios de dominio</h3><ul class="clean">${l.mastery.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Requisitos para avanzar</h3><ul class="clean">${l.advance.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
    ${l.modules.map(m => `<h3>Módulo: ${esc(m.name)}</h3><table><tr><th>Unidad</th><th>Lecciones</th><th>Recursos</th></tr>${m.units.map(u => `<tr><td><b>${esc(u.t)}</b></td><td>${esc((u.lessons || []).join(' · '))}</td><td>${link(u.yt, 'Video')} ${link(u.bc, 'Ejercicios BC')}</td></tr>`).join('')}</table>`).join('')}
    <p></p></details>`).join('')}`;

// ───────────── 4. CLASE DEL DÍA ─────────────
const BLOCK_NAMES = { grammar: '1 · Grammar', listening: '2 · Listening activo', speaking: '3 · Speaking', pron: '4 · Pronunciation (shadowing)', vocab: '5 · Vocabulary', rw: '6 · Reading / Writing', recall: '7 · Active recall y repaso', eval: '8 · Evaluación del día' };
V.lesson = arg => {
  const d = +arg || currentDay(), day = getDay(d), st = S.days[d] || { acts: {} }, mode = S.settings.mode || 'normal';
  const blocks = EM.modes[mode].blocks;
  const times = mode === 'normal' ? EM.blockTime : mode === 'busy' ? EM.busyTime : EM.emergencyTime;
  const total = blocks.reduce((a, b) => a + (times[b] || 0), 0);
  const [ms, mc] = masteryStatus(d);
  const t = S.timer && S.timer.day === d ? S.timer : null;
  return `<div class="row" style="justify-content:space-between"><div><h1>Día ${d} — ${esc(day.title)}</h1>
    <p class="sub">${day.level ? `Nivel ${day.level} · ` : ''}${EM.modes[mode].name}: ~${total} min · Estado: <span class="pill ${mc}">${ms}</span>${day.generated ? ' · Lección generada del currículo' : ''}</p></div>
    <div class="row">${d > 1 ? `<a class="btn sm" href="#/lesson/${d - 1}">← Día ${d - 1}</a>` : ''}<a class="btn sm" href="#/lesson/${d + 1}">Día ${d + 1} →</a></div></div>
  <div class="card row" style="justify-content:space-between">
    <div class="tabs" style="margin:0">${Object.entries(EM.modes).map(([k, m]) => `<button class="${k === mode ? 'on' : ''}" data-mode="${k}">${m.name} · ${m.mins}</button>`).join('')}</div>
    <div class="row"><span class="timer" id="clock">${fmtClock(timerSecs(t))}</span><button class="btn sm" id="tgo">${t && t.run ? '⏸ Pausa' : '▶ Cronómetro'}</button></div></div>
  ${day.isEval ? `<div class="note"><b>Hoy es día de evaluación.</b> <a href="#/assess/${d === 30 ? 'm30' : d === 60 ? 'm60' : 'monthly'}">Abrir la evaluación</a>. Al terminarla, vuelve y marca el día como terminado.</div>` : ''}
  ${blocks.map(b => block(b, day, d, st, times[b])).join('')}
  <div class="card"><h3>🎵 Extra opcional de inmersión</h3>${songMini(songOfDay(d))}</div>
  <div class="card"><h3>Terminar el día</h3><p class="small muted">Se registrará como estudio activo. Corrige los minutos si hace falta.</p>
   <div class="row"><input type="number" id="finMins" value="${t ? Math.max(1, Math.round(timerSecs(t) / 60)) : total}" style="width:90px"> min
   <button class="btn ok" id="finish" ${isFinished(d) ? 'disabled' : ''}>${isFinished(d) ? '✔ Día terminado' : 'Marcar el día como terminado'}</button></div>
   <p class="small muted">"Terminado" significa completado. "Dominado" llega cuando sacas ≥ 80 % en dos momentos distintos (hoy y en un repaso días después).</p></div>`;
};
function block(b, day, d, st, mins) {
  const done = !!st.acts[b];
  const head = (title, extra = '') => `<div class="act-head"><div><h3>${title}</h3><span class="small muted">${mins} min ${extra}</span></div><label class="check"><input type="checkbox" data-act="${b}" ${done ? 'checked' : ''}> Hecho</label></div>`;
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  const g = day.grammar || {};
  if (b === 'grammar') {
    if (day.isReview) return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b] + ' — Repaso semanal')}<dl>${row('Objetivo', 'Consolidar las lecciones de la semana sin mirar apuntes.')}${row('Instrucciones', `1) Haz el <b>quiz semanal</b> de abajo (evaluación). 2) Vuelve a ver solo el video del tema donde más fallaste. 3) Repite el ejercicio del British Council de ese tema.`)}${row('Temas', esc(g.topic))}</dl></div>`;
    if (day.isEval) return '';
    return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<dl>
      ${row('Tema', `<b>${esc(g.topic)}</b>`)}${row('Objetivo', 'Entender la regla, verla en contexto y usarla sin mirar.')}
      ${row('Profesor / fuente', esc(g.mentor))}${row('Video', link(g.url, g.search ? 'Buscar la clase en su canal' : 'Ver la clase completa'))}
      ${row('Instrucciones', `1) Mira el video tomando notas en inglés (pausa en cada ejemplo). 2) Escribe la regla en 2 líneas con tus palabras. 3) ${g.bc ? 'Abre los ejercicios del British Council: haz la prueba inicial, lee la explicación y los 2 ejercicios.' : 'Escribe 8 frases propias con la estructura.'}`)}
      ${row('Ejercicios', link(g.bc, 'British Council: ejercicios con nota'))}
      ${row('Resultado esperado', 'Puedes explicar la regla y formar 5 frases correctas sin ayuda.')}
      ${g.bc ? row('Nota BC', `<div class="row"><input type="number" min="0" max="100" id="bcScore" placeholder="%" style="width:90px" value="${st.bc ?? ''}"><button class="btn sm" id="bcSave">Guardar %</button><span class="small muted">Meta ≥ 80 %. Si sacas menos, repite mañana.</span></div>`) : ''}
    </dl></div>`;
  }
  if (b === 'listening') { const l = day.listening || {}; return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<dl>${row('Fuente', `<b>${esc(l.src)}</b>`)}${row('Audio / video', link(l.url, 'Abrir'))}${row('Instrucciones', esc(l.how))}${row('Objetivo', 'Pasar de entender palabras a entender ideas.')}${row('Evaluación', 'Escribe tu % de comprensión y 3 frases de resumen. Si < 60 %, baja de nivel el audio.')}</dl></div>`; }
  if (b === 'speaking') { const s = day.speaking || {}; return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<dl>${row('Tema', `<b>${esc(s.topic)}</b>`)}${row('Preguntas', `<ul class="clean">${(s.questions || []).map(q => `<li>${esc(q)}</li>`).join('')}</ul>`)}${row('Usa', esc([...(s.vocab || []), ...(s.expr || [])].join(' · ') || 'Las 10 expresiones de vocabulario de hoy y la gramática del día.'))}${row('Estructura', esc(s.grammarHint || day.grammar?.topic || ''))}${row('Instrucciones', 'Habla 2–3 minutos sin parar y sin cambiar al español. Grábate. Escúchate y responde los criterios. Si quieres, sigue 10 min con la IA (sección Speaking).')}${row('Grabar', recorderHTML('lesson-' + d, s.topic))}${row('Criterios', `<ul class="clean small">${EM.speakingCriteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`)}</dl></div>`; }
  if (b === 'pron') { const p = day.pron; if (!p) return ''; return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<dl>${row('Tema', `<b>${esc(p.topic)}</b>`)}${row('Profesor', esc(p.mentor))}${row('Video', link(p.url, 'Ver'))}${row('Instrucciones', 'Mira el video imitando la boca del profesor. Luego shadowing de 2 min: repite 5 frases del video a la vez que el audio.')}${row('Resultado', 'Notas la diferencia entre tu sonido y el del profesor.')}</dl></div>`; }
  if (b === 'vocab') { const v = day.vocab || {}; return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b], `· ${dueCards().length} tarjetas pendientes`)}<dl>${row('Tema', esc(v.theme || ''))}${v.items?.length ? row('10 expresiones', `<ul class="clean">${v.items.map(x => `<li>${esc(x)} <button class="btn sm" data-say="${esc(x.split(' — ')[0].split('→')[0])}">🔊</button></li>`).join('')}</ul><button class="btn sm primary" id="addDayVocab">+ Añadir las ${v.items.length} a mi repaso espaciado</button>`) : ''}${row('Instrucciones', '1) Repasa tus tarjetas pendientes (Vocabulary). 2) Escucha cada expresión nueva. 3) Escribe UNA frase propia con cada una en la tarjeta.')}${row('Repaso', '<a href="#/vocabulary">Ir al repaso de tarjetas</a>')}</dl></div>`; }
  if (b === 'rw') { const r = day.rw || {}; return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b] + (r.type === 'R' ? ' — Reading' : ' — Writing'))}<dl>${row('Tarea', esc(r.task))}${row('Recurso', link(r.url || (r.type === 'R' ? 'https://learnenglish.britishcouncil.org/free-resources/reading' : 'https://writeandimprove.com/'), r.type === 'R' ? 'Textos del British Council' : 'Corregir en Write & Improve'))}${r.type === 'W' ? row('Escribe aquí', `<textarea id="wtext" placeholder="Write here…">${esc(st.text || '')}</textarea><div class="row"><span class="small muted" id="wcount"></span><button class="btn sm" id="wsave">Guardar</button><button class="btn sm" id="wai">Copiar prompt de corrección IA</button></div>`) : ''}${row('Evaluación', 'Copia cada error que te corrijan al Registro de errores.')}</dl></div>`; }
  if (b === 'recall') {
    const items = recallItems(d);
    return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<p class="small muted">Preguntas de días anteriores (1, 3, 7, 14 y 30 días atrás). Contesta SIN mirar apuntes.</p>${items.length ? quizHTML(items, 'rc') + `<button class="btn sm primary" id="rcCheck">Comprobar</button> <span id="rcRes"></span>` : '<p class="muted">Aún no hay repasos programados: aparecerán a partir del día 2.</p>'}<p class="small">Y repasa tus <a href="#/vocabulary">${dueCards().length} tarjetas de vocabulario</a>.</p></div>`;
  }
  if (b === 'eval') {
    const items = day.isReview ? weekItems(d) : day.quiz || [];
    if (!items.length && !day.isEval) return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b])}<p>Evalúa la clase con la nota del ejercicio del British Council (bloque 1) o, si no lo hay, escribe 5 frases con el tema y corrígelas con IA. Anota tu % aquí:</p><div class="row"><input type="number" id="selfScore" min="0" max="100" placeholder="%" style="width:90px"><button class="btn sm" id="selfSave">Guardar</button></div></div>`;
    if (day.isEval) return '';
    return `<div class="card act ${done ? 'done' : ''}">${head(BLOCK_NAMES[b] + (day.isReview ? ' — Quiz semanal' : ''))}<p class="small muted">Sin consultar apuntes. Escribe la palabra que falta.</p>${quizHTML(items, 'ev')}<button class="btn sm primary" id="evCheck">Comprobar</button> <span id="evRes"></span>${st.quiz != null ? `<p class="small muted">Último resultado: ${st.quiz} %</p>` : ''}</div>`;
  }
  return '';
}
function quizHTML(items, p) { return items.map((it, i) => `<div class="q"><div>${i + 1}. ${esc(it.q)} ${it.from ? `<span class="pill gray">día ${it.from}</span>` : ''}</div><input type="text" id="${p}-${i}" autocomplete="off" style="max-width:340px;margin-top:5px"><span class="small" id="${p}f-${i}"></span></div>`).join(''); }
function checkQuiz(items, p) {
  let ok = 0;
  items.forEach((it, i) => {
    const v = norm($(`#${p}-${i}`).value); const accepted = it.a.map(norm);
    const good = accepted.includes(v) || (v === '' && accepted.some(a => ['nada', '-', 'none'].includes(a)));
    if (good) ok++;
    $(`#${p}f-${i}`).innerHTML = good ? ' <span class="fb-ok">✔</span>' : ` <span class="fb-bad">✘ ${esc(it.a.filter(a => !['-', 'none'].includes(a)).join(' / '))}</span>`;
  });
  return Math.round(ok / items.length * 100);
}
function recallItems(d) {
  const out = [];
  [1, 3, 7, 14, 30].forEach(off => { const src = d - off; if (src < 1 || src > 90) return; const q = quizOf(src); if (q.length) out.push({ ...q[(d + off) % q.length], from: src }); });
  return out;
}
function quizOf(x) { return x <= 60 ? EM.plan60[x - 1].quiz : (EM.routeBase(x) || {}).quiz || []; }
function weekItems(d) { const out = []; for (let x = Math.max(1, d - 6); x < d && x <= 90; x++) quizOf(x).forEach(q => out.push({ ...q, from: x })); return out; }
function timerSecs(t) { if (!t) return 0; return Math.round((t.acc || 0) + (t.run ? (Date.now() - t.run) / 1000 : 0)); }
const fmtClock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
let clockIv;
V.lesson_after = arg => {
  const d = +arg || currentDay(), day = getDay(d), st = S.days[d] || { acts: {} };
  const keep = () => { st.started ||= today(); S.days[d] = st; save(); };
  $$('[data-mode]').forEach(b => b.onclick = () => { S.settings.mode = b.dataset.mode; save(); route(); });
  $$('[data-act]').forEach(c => c.onchange = () => { st.acts[c.dataset.act] = c.checked; keep(); c.closest('.act').classList.toggle('done', c.checked); });
  clearInterval(clockIv);
  const tick = () => { const t = S.timer && S.timer.day === d ? S.timer : null; const el = $('#clock'); if (el) el.textContent = fmtClock(timerSecs(t)); };
  clockIv = setInterval(tick, 1000);
  $('#tgo').onclick = () => {
    if (!S.timer || S.timer.day !== d) S.timer = { day: d, acc: 0, run: null };
    if (S.timer.run) { S.timer.acc += (Date.now() - S.timer.run) / 1000; S.timer.run = null; } else S.timer.run = Date.now();
    save(); $('#tgo').textContent = S.timer.run ? '⏸ Pausa' : '▶ Cronómetro'; tick();
  };
  const bs = $('#bcSave'); if (bs) bs.onclick = () => { const v = +$('#bcScore').value; if (isNaN(v) || $('#bcScore').value === '') return; st.bc = v; keep(); addScore(d, v, 'BC'); toast(v >= 80 ? 'Buen resultado ✔' : 'Menos de 80 %: repite el ejercicio en el próximo repaso'); };
  const ss = $('#selfSave'); if (ss) ss.onclick = () => { const v = +$('#selfScore').value; if ($('#selfScore').value === '') return; addScore(d, v, 'auto'); toast('Guardado'); };
  const av = $('#addDayVocab'); if (av) av.onclick = () => {
    let n = 0; day.vocab.items.forEach(x => { const [f, ...m] = x.split(' — '); if (addCard(f.trim(), m.join(' — ').trim(), { context: day.vocab.theme, day: d })) n++; });
    save(); toast(n ? `${n} expresiones añadidas al repaso` : 'Ya estaban en tu repaso');
  };
  const rc = $('#rcCheck'); if (rc) rc.onclick = () => {
    const items = recallItems(d); let ok = 0;
    // corrección individual para registrar dominio por día de origen
    items.forEach((it, i) => { const v = norm($(`#rc-${i}`).value); const good = it.a.map(norm).includes(v) || (v === '' && it.a.map(norm).some(a => ['nada', '-', 'none'].includes(a))); if (good) ok++; addScore(it.from, good ? 100 : 0, 'recall'); $(`#rcf-${i}`).innerHTML = good ? ' <span class="fb-ok">✔</span>' : ` <span class="fb-bad">✘ ${esc(it.a.join(' / '))}</span>`; });
    $('#rcRes').innerHTML = `<b>${ok}/${items.length}</b>`; save();
  };
  const ec = $('#evCheck'); if (ec) ec.onclick = () => {
    const items = day.isReview ? weekItems(d) : day.quiz; const sc = checkQuiz(items, 'ev');
    st.quiz = sc; keep(); if (!day.isReview) addScore(d, sc, 'quiz');
    if (day.isReview) { const byDay = {}; items.forEach((it, i) => { const v = norm($(`#ev-${i}`).value); const g = it.a.map(norm).includes(v) || (v === '' && it.a.map(norm).some(a => ['nada', '-', 'none'].includes(a))); (byDay[it.from] ||= []).push(g ? 1 : 0); }); Object.entries(byDay).forEach(([k, arr]) => addScore(+k, arr.reduce((a, b) => a + b, 0) / arr.length * 100, 'weekly')); }
    save(); $('#evRes').innerHTML = `<b>${sc} %</b> ${sc >= 80 ? '✔' : '— repasa los fallos y añádelos al Registro de errores'}`;
  };
  const wt = $('#wtext'); if (wt) {
    const cnt = () => $('#wcount').textContent = `${wt.value.trim().split(/\s+/).filter(Boolean).length} palabras`; cnt(); wt.oninput = cnt;
    $('#wsave').onclick = () => { st.text = wt.value; keep(); toast('Texto guardado'); };
    $('#wai').onclick = () => { navigator.clipboard.writeText(EM.aiPrompts.correction.replace('{LEVEL}', overallLevel() || 'B1').replace('{TEXT}', wt.value)).then(() => toast('Prompt + texto copiados. Pégalo en tu IA.')); };
  }
  $('#finish').onclick = () => {
    const m = +$('#finMins').value || 0; st.finished = true; st.finishedDate = today(); st.mode = S.settings.mode; keep();
    if (S.timer && S.timer.day === d) S.timer = null;
    logSession(m, 'active', `Clase día ${d}`); save(); toast('¡Día terminado! 🔥'); route();
  };
};

// ───────────── RUTA GUIADA: "DÍA X — TU RUTA DE APRENDIZAJE" ─────────────
// La plataforma decide la ruta; tú solo la ejecutas, paso a paso.
const STEP = {
  activation: { name: 'Activación', icon: '⚡', skill: 'Memoria y vocabulario', why: 'Recordar lo de días anteriores ANTES de aprender algo nuevo es lo que fija la memoria (active recall).' },
  listening: { name: 'Listening', icon: '🎧', skill: 'Comprensión oral', why: 'Entender inglés hablado es uno de tus puntos débiles: entrenas el oído con audio real, a la velocidad de tu nivel.' },
  reading: { name: 'Reading', icon: '📖', skill: 'Lectura y estructura de frases', why: 'Leer textos reales te muestra cómo se construyen y conectan las frases en inglés.' },
  grammar: { name: 'Gramática y conectores', icon: '🧩', skill: 'Gramática, conectores y estructura', why: 'Conectar ideas y construir frases bien estructuradas es tu prioridad n.º 1.' },
  review: { name: 'Repaso estratégico', icon: '🔁', skill: 'Consolidación', why: 'Volver a lo que más fallaste, días después, es lo que convierte "completado" en "dominado".' },
  speaking: { name: 'Speaking', icon: '🗣️', skill: 'Fluidez y pronunciación', why: 'Convertir lo aprendido en habla fluida: conectores en voz alta y shadowing de pronunciación.' },
  writing: { name: 'Writing', icon: '✍️', skill: 'Escritura y estructura', why: 'Escribir despacio lo que después dirás rápido. Es corto porque escribir no es tu problema principal.' },
  evaluation: { name: 'Evaluación', icon: '🎯', skill: 'Las 9 competencias', why: 'Medir con evidencia, no con sensaciones. Se compara con tu diagnóstico inicial.' },
};
const ROUTE_MIN = { activation: 10, listening: 15, reading: 10, grammar: 15, review: 15, speaking: 15, writing: 10, evaluation: 60 };
const MODE_KEEP = { normal: null, busy: ['activation', 'grammar', 'review', 'speaking', 'evaluation'], emergency: ['activation', 'grammar', 'review'] };
const MODE_MIN = { busy: { activation: 5, grammar: 12, review: 12, speaking: 13 }, emergency: { activation: 7, grammar: 8, review: 8 } };
const evalKind = d => d === 30 ? 'm30' : d === 60 ? 'm60' : 'monthly';
const inRoute = d => d >= 1 && d <= 90;

function routeSteps(d) {
  const b = EM.routeBase(d);
  if (b.kind === 'eval') return ['activation', 'evaluation'];
  const k = ['activation', 'listening', 'reading', b.kind === 'lesson' ? 'grammar' : 'review', 'speaking'];
  if (b.kind === 'lesson') k.push('writing');
  return k.filter(x => x !== 'reading' || b.reading);
}
const modeSteps = (d, mode) => { const keep = MODE_KEEP[mode]; const all = routeSteps(d); return keep ? all.filter(k => keep.includes(k)) : all; };
const stepMins = (k, mode) => (MODE_MIN[mode] && MODE_MIN[mode][k]) || ROUTE_MIN[k];
const dayState = d => S.days[d] || { acts: {} };
const stepDone = (st, k) => !!(st.steps && st.steps[k] && st.steps[k].done);
const routeProgress = d => { const st = dayState(d), all = routeSteps(d); const done = all.filter(k => stepDone(st, k)); return { all, done, pend: all.filter(k => !stepDone(st, k)), left: all.filter(k => !stepDone(st, k)).reduce((a, k) => a + ROUTE_MIN[k], 0) }; };

// ── Adaptación inteligente
const adapt = () => (S.adapt ||= { listen: 0, listenHist: [], conn: {}, fluency: [] });
const listenLevel = d => Math.max(0, Math.min(2, EM.defaultListenLevel(d) + adapt().listen));
function weakUnit(d) { const c = adapt().conn, today = EM.connUnitFor(d); let best = null; Object.entries(c).forEach(([u, n]) => { u = +u; if (u !== today && n >= 2 && (best === null || n > c[best])) best = u; }); return best; }
const fluencyAvg = () => { const f = adapt().fluency.slice(-3); return f.length ? f.reduce((a, b) => a + b, 0) / f.length : null; };

// ── Ejercicios de conectores (autocorregidos)
function seededShuffle(arr, seed) { const a = [...arr]; let s = seed; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join(' ') === arr.join(' ') ? [...a.slice(1), a[0]] : a; }
const connKeys = u => u.c.split(' · ').map(k => norm(k.split('…')[0]));
function connEx(ui, tag, d, full = true) {
  const u = EM.connectors[ui]; const out = u.mc.map(([q, opts, ans]) => ({ type: 'mc', q, opts, ans, unit: ui, tag }));
  if (full) {
    out.push({ type: 'order', q: 'Ordena la frase', words: seededShuffle(u.order.split(' '), d * 7 + ui), ans: u.order, unit: ui, tag });
    out.push({ type: 'combine', q: `${u.combine[0]} + ${u.combine[1]}`, a: u.combine[0], b: u.combine[1], model: u.combine[2], c: u.c, keys: connKeys(u), unit: ui, tag });
  }
  return out;
}
function exHTML(list, p) {
  return list.map((e, i) => {
    const id = `${p}-${i}`, tag = e.tag ? `<span class="pill gray">${esc(e.tag)}</span> ` : '', fb = `<div class="small" id="${id}-f"></div>`;
    if (e.type === 'mc') return `<div class="q">${tag}<b>${i + 1}.</b> ${esc(e.q)}<div class="opts">${e.opts.map((o, j) => `<label><input type="radio" name="${id}" value="${j}">${esc(o)}</label>`).join('')}</div>${fb}</div>`;
    if (e.type === 'order') return `<div class="q">${tag}<b>${i + 1}.</b> Ordena las palabras y escribe la frase completa:<div class="chips">${e.words.map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div><input type="text" id="${id}" autocomplete="off" placeholder="Escribe aquí la frase ordenada">${fb}</div>`;
    if (e.type === 'combine') return `<div class="q">${tag}<b>${i + 1}.</b> Une las dos ideas en UNA frase usando un conector de hoy (${esc(e.c)}):<div style="margin:6px 0"><i>${esc(e.a)}</i> + <i>${esc(e.b)}</i></div><input type="text" id="${id}" autocomplete="off" placeholder="Tu frase">${fb}</div>`;
    return `<div class="q">${tag}<b>${i + 1}.</b> ${esc(e.q)} ${e.from ? `<span class="pill gray">día ${e.from}</span>` : ''}<input type="text" id="${id}" autocomplete="off" style="max-width:340px;margin-top:5px">${fb}</div>`;
  }).join('');
}
function exCheck(list, p) {
  let ok = 0; const errs = [];
  list.forEach((e, i) => {
    const id = `${p}-${i}`; let good, your, right;
    if (e.type === 'mc') { const v = $(`input[name="${id}"]:checked`); your = v ? e.opts[+v.value] : ''; right = e.opts[e.ans]; good = !!v && +v.value === e.ans; markMcq(id, e.ans); }
    else if (e.type === 'order') { your = $('#' + id).value; right = e.ans; good = norm(your) === norm(right); }
    else if (e.type === 'combine') { your = $('#' + id).value; right = e.model; const n = ' ' + norm(your) + ' '; good = norm(your).split(' ').length >= 6 && e.keys.some(k => n.includes(' ' + k + ' ')); }
    else { your = $('#' + id).value; right = e.a.join(' / '); good = e.a.map(norm).includes(norm(your)); }
    if (good) ok++; else errs.push({ q: e.q, your, right, unit: e.unit, from: e.from });
    const f = $(`#${id}-f`); if (f) f.innerHTML = good ? '<span class="fb-ok">✔ Correcto</span>' + (e.type === 'combine' ? ` <span class="muted">· Otra forma: ${esc(e.model)}</span>` : '') : `<span class="fb-bad">✘ ${e.type === 'combine' ? 'Usa uno de los conectores de hoy y una frase completa. Modelo: ' : 'Correcto: '}${esc(right)}</span>`;
  });
  return { score: list.length ? Math.round(ok / list.length * 100) : 100, errs, ok, n: list.length };
}
function logConnErrors(errs) {
  const c = adapt().conn;
  errs.forEach(e => {
    if (e.unit == null) return; c[e.unit] = (c[e.unit] || 0) + 1;
    if (!e.your || !e.your.trim()) return;
    const ex = S.errors.find(x => norm(x.wrong) === norm(e.your) && norm(x.right) === norm(e.right));
    if (ex) ex.times++; else S.errors.push({ id: uid(), date: today(), wrong: e.your, right: e.right, why: 'Conectores: ' + EM.connectors[e.unit].t + ' (' + EM.connectors[e.unit].c + ')', cat: 'grammar', times: 1 });
  });
}

// ── Contenido de cada paso
function resCard(o) {
  const r = (k, v) => v ? `<div><b>${k}:</b> ${v}</div>` : '';
  return `<div class="res">${o.title ? `<div class="res-t">${o.title}</div>` : ''}${r('Cuándo', o.when)}${r('Qué hacer', o.what)}${r('Por qué', o.why)}${r('Cuánto tiempo', o.time)}${r('Competencia', o.skill)}${o.links ? `<div class="res-l">${o.links}</div>` : ''}</div>`;
}
const exGroups = {}; // ejercicios renderizados por paso, para corregirlos
function stepBody(k, d, b, st, pos) {
  const when = `Hoy, paso ${pos}`, R = (st.steps && st.steps[k]) || {};
  const prev = d > 1 && inRoute(d - 1) ? EM.routeBase(d - 1) : null, cu = EM.connectors[b.conn];
  if (k === 'activation') {
    const items = recallItems(d).map(it => ({ type: 'fill', ...it }));
    exGroups.activation = items;
    return `${prev ? `<div class="info"><b>Ayer aprendiste:</b> ${esc(prev.title)} · conectores <b>${esc(EM.connectors[prev.conn].c)}</b>.<br>Antes de seguir, <b>di en voz alta 3 frases</b> con esos conectores sobre tu vida o tu trabajo.</div>` : `<div class="info"><b>Primer día.</b> Hoy no hay nada que recordar todavía: empieza escribiendo 3 frases sobre ti (who you are, what you do, why you want English).</div>`}
      ${items.length ? `<h3>Recuerdo activo (sin mirar apuntes)</h3><p class="small muted">Preguntas de días anteriores (1, 3, 7, 14 y 30 días atrás).</p>${exHTML(items, 'act')}<button class="btn primary" data-check="activation">Comprobar</button> <span id="res-activation">${R.score != null ? `Último resultado: <b>${R.score} %</b>` : ''}</span>` : ''}
      ${resCard({ title: '🗂 Tus tarjetas de vocabulario', when, what: `Repasa tus <b>${dueCards().length}</b> tarjetas pendientes (repetición espaciada). Si hoy no tienes ninguna, sigue.`, time: '3–5 min', skill: 'Vocabulario', links: `<a href="#/vocabulary" class="btn sm">Abrir el repaso de tarjetas</a> <span class="small muted">(luego vuelve con "Ruta de hoy": no se pierde nada)</span>` })}`;
  }
  if (k === 'listening') {
    const lv = R.lvl ?? listenLevel(d), L = EM.listenFor(d, lv);
    const dict = [cu.order, ...(prev ? [EM.connectors[prev.conn].order] : [])];
    exGroups.listening = dict;
    return `${resCard({ title: `▶ ${esc(L.t)}`, when, what: `Escucha <b>${esc(L.seg.label)}</b>. <b>1.ª vez sin subtítulos</b>: escribe abajo las ideas principales. <b>2.ª vez con subtítulos en inglés</b>: anota los conectores que oigas (and, but, so, because, however…) y 5 expresiones nuevas.`, why: 'Audio real de un canal verificado. El nivel se ajusta a tus resultados: si entiendes poco, baja; si entiendes casi todo, sube.', time: `${L.seg.to === L.len ? L.len : L.seg.to} de audio + pausas · 15 min`, skill: 'Comprensión oral', links: `${link(L.url, 'Abrir el video en YouTube')} <span class="pill">${EM.LV_NAMES[L.level]}</span> <span class="small muted">Canal: ${esc(L.ch)}</span>` })}
      <label class="f">Ideas principales (1.ª escucha)</label><textarea id="lsIdeas" placeholder="1) …  2) …  3) …">${esc(R.ideas || '')}</textarea>
      <label class="f">Conectores y expresiones que oíste (2.ª escucha)</label><input type="text" id="lsConn" value="${esc(R.conn || '')}" placeholder="however, so, I mean, …">
      <h3 style="margin-top:14px">Mini-dictado de conectores</h3><p class="small muted">Pulsa 🔊, escucha y escribe exactamente lo que oyes. Entrena tu oído con las frases de hoy.</p>
      ${dict.map((s, i) => `<div class="q"><button class="btn sm" data-say="${esc(s)}" data-rate="0.9">🔊 Frase ${i + 1}</button> <button class="btn sm" data-say="${esc(s)}" data-rate="0.7">🐢 Lento</button><input type="text" id="dc-${i}" autocomplete="off" placeholder="Escribe lo que oyes" style="margin-top:6px"><div class="small" id="dc-${i}-f"></div></div>`).join('')}
      <button class="btn sm" data-check="dict">Comprobar dictado</button>
      <h3 style="margin-top:14px">¿Cuánto entendiste en la 1.ª escucha (sin subtítulos)?</h3>${rateHTML('lsRate', [[30, 'Menos del 40 %'], [50, '40–60 %'], [70, '60–80 %'], [90, 'Más del 80 %']], R.rate)}`;
  }
  if (k === 'reading') {
    const r = b.reading;
    const qs = [`Resume el fragmento en 3 frases usando <b>first</b>, <b>then</b> y <b>in the end</b>.`, `Copia 3 frases del texto que tengan un conector (and, but, so, when, although, as…) y subraya el conector.`, `Elige la frase más larga y divídela: sujeto · verbo · complementos · conector. ¿Por qué el autor la unió así?`, r.type === 'fable' ? `¿Cuál es la moraleja? Explícala en inglés con <b>because</b> y da un ejemplo de tu vida.` : `¿Qué crees que pasará después? Responde con <b>I think… because…</b>`];
    return `${resCard({ title: `📘 ${esc(r.book)}`, when, what: `Lee <b>${esc(r.chapter)}</b>, ${esc(r.paras)} (≈ ${r.words} palabras). Empieza en «<i>${esc(r.first)}…</i>» y termina en «<i>…${esc(r.last)}</i>». 1.ª lectura: idea general, sin diccionario. 2.ª lectura: detalles y conectores.`, why: 'Texto literario real de dominio público. Las ediciones web no tienen número de página: por eso te doy el capítulo, los párrafos y la primera y última frase (búscalas con Ctrl+F o "Buscar en la página").', time: `${r.mins} min`, skill: 'Lectura · estructura de frases', links: `${link(r.url, 'Abrir el libro en Project Gutenberg (gratis)')} <span class="pill">${esc(r.level)}</span>` })}
      <h3>Preguntas de comprensión</h3><ol class="clean">${qs.map(q => `<li>${q}</li>`).join('')}</ol>
      <textarea id="rdAns" placeholder="Answer here in English…">${esc(R.ans || '')}</textarea>
      <h3>¿Cuánto entendiste?</h3>${rateHTML('rdRate', [[30, 'Poco: muchas palabras nuevas'], [60, 'La idea general'], [85, 'Casi todo'], [100, 'Todo']], R.rate)}`;
  }
  if (k === 'grammar') {
    const g = b.grammar || {}, wu = weakUnit(d);
    const quiz = (b.quiz || []).map(q => ({ type: 'fill', ...q }));
    const ex = [...quiz, ...connEx(b.conn, 'Conectores de hoy', d), ...(wu != null ? connEx(wu, 'Refuerzo: ' + EM.connectors[wu].t, d, false) : [])];
    exGroups.grammar = ex;
    const gapNote = !g.url ? `<div class="note"><b>Vacío identificado:</b> para este tema no encontré un video verificado de un profesor de la biblioteca. Usa la explicación y los ejercicios del British Council (enlace de abajo); si quieres video, busca el tema en el canal de <a href="https://www.youtube.com/@engvidAdam" target="_blank" rel="noopener">Adam (engVid)</a>.</div>` : '';
    return `${resCard({ title: `📺 ${esc(g.topic || b.title)}`, when, what: `Mira la clase tomando notas (pausa en cada ejemplo). Escribe la regla en 2 líneas con tus palabras.${g.bc ? ' Después haz los ejercicios del British Council y anota tu %.' : ''}`, why: 'Profesor verificado de tu biblioteca, elegido para el tema exacto de hoy.', time: '8–10 min', skill: 'Gramática', links: `${link(g.url, 'Ver la clase')}${g.mentor ? ` <span class="small muted">${esc(g.mentor)}</span>` : ''} ${g.bc ? link(g.bc, 'Ejercicios del British Council') : ''}` })}${gapNote}
      <div class="conn"><div class="res-t">🔗 Conectores de hoy · unidad ${b.conn + 1}/30: ${esc(cu.t)}</div><p><b>${esc(cu.c)}</b></p><p class="small">${esc(cu.es)}</p><button class="btn sm" data-say="${esc(cu.order)}">🔊 Escuchar ejemplo</button></div>
      ${wu != null ? `<div class="note"><b>Refuerzo automático:</b> fallaste varias veces "${esc(EM.connectors[wu].t)}" (${esc(EM.connectors[wu].c)}). Hoy se añaden 3 preguntas extra hasta que las aciertes.</div>` : ''}
      <h3>Ejercicios (se corrigen solos)</h3>${exHTML(ex, 'gr')}
      <button class="btn primary" data-check="grammar">Comprobar todo</button> <span id="res-grammar">${R.score != null ? `Último resultado: <b>${R.score} %</b>` : ''}</span>
      <p class="small muted">Criterio para avanzar: comprobar los ejercicios. Meta: 80 % o más. Lo que falles vuelve en los repasos y en el Registro de errores.</p>`;
  }
  if (k === 'review') {
    const wi = weekItems(d).map(it => ({ type: 'fill', ...it }));
    const units = [...new Set([d - 1, d - 3, d - 6].filter(x => x >= 1).map(x => EM.connUnitFor(x)))];
    const wu = weakUnit(d); if (wu != null && !units.includes(wu)) units.unshift(wu);
    const ex = [...wi.slice(0, 12), ...units.flatMap(u => connEx(u, 'Repaso: ' + EM.connectors[u].t, d, u === wu))];
    exGroups.review = ex;
    return `<div class="info"><b>Hoy no hay tema nuevo.</b> Repasamos lo que la plataforma detectó como más débil: preguntas de los últimos días y los conectores en los que más fallaste.</div>
      ${exHTML(ex, 'rv')}<button class="btn primary" data-check="review">Comprobar todo</button> <span id="res-review">${R.score != null ? `Último resultado: <b>${R.score} %</b>` : ''}</span>
      ${b.kind === 'cumul' ? `<div class="note">Repaso acumulativo: además, vuelve a hacer el ejercicio del British Council del tema donde sacaste menos nota este mes.</div>` : ''}`;
  }
  if (k === 'speaking') {
    const s = b.speaking || {}, p = b.pron, fa = fluencyAvg();
    const up = fa != null && fa >= 4, down = fa != null && fa <= 2;
    const lvlUp = EM.connectors[Math.min(29, b.conn + 3)];
    return `${resCard({ title: `🎙 ${esc(s.topic || 'Speaking')}`, when, what: `Responde en voz alta, ${up ? '<b>3 minutos</b>' : '2 minutos'} por pregunta, sin cambiar al español. Grábate y escúchate.`, why: 'Hablar es tu prioridad: aquí conviertes la gramática y los conectores de hoy en habla real.', time: '10 min', skill: 'Fluidez · conectores' })}
      <ul class="clean">${(s.questions || []).map(q => `<li>${esc(q)}</li>`).join('')}</ul>
      <div class="conn"><b>Reto de conectores:</b> ${esc(cu.speak)}<br><span class="small">Usa al menos 5 de estos: ${esc(cu.c)}${prev ? ' · ' + esc(EM.connectors[prev.conn].c) : ''}</span></div>
      ${down ? `<div class="note"><b>Apoyo (tu fluidez reciente es baja):</b> empieza con estas frases: "Well, let me think…", "The thing is…", "First of all…", "That's why…". Está bien ir despacio: lo importante es no parar.</div>` : ''}
      ${up ? `<div class="info"><b>Nivel subido (tu fluidez va bien):</b> habla 3 minutos, sin pausas de más de 3 segundos, y añade un conector más avanzado: <b>${esc(lvlUp.c)}</b>.</div>` : ''}
      ${recorderHTML('route-' + d, s.topic || 'Speaking')}
      ${p ? resCard({ title: `👄 Pronunciación: ${esc(p.topic)}`, when: 'Después de grabarte', what: 'Mira el video imitando la boca del profesor. Luego shadowing 3 min: repite 5 frases del video a la vez que el audio.', why: 'La pronunciación hace que te entiendan. No buscamos eliminar tu acento, sino que suenes claro.', time: '5 min', skill: 'Pronunciación', links: `${link(p.url, 'Ver la clase de pronunciación')} <span class="small muted">${esc(p.mentor)}</span>` }) : ''}
      <h3>Autoevaluación (escúchate antes de responder)</h3><p class="small">¿Con qué fluidez hablaste?</p>${rateHTML('spRate', [[1, '1 · Me bloqueé mucho'], [2, '2 · Muchas pausas'], [3, '3 · Algunas pausas'], [4, '4 · Bastante fluido'], [5, '5 · Fluido']], R.rate)}
      <div class="row" style="margin-top:8px"><label class="small">¿Cuántos conectores distintos usaste?</label><input type="number" id="spConn" min="0" max="30" style="width:80px" value="${R.conn ?? ''}"></div>
      <p class="small muted">¿Quieres más práctica? En <a href="#/speaking">Speaking</a> tienes el prompt para conversar con IA (corrige solo al final).</p>`;
  }
  if (k === 'writing') {
    const task = b.write || `Escribe 80–120 palabras sobre "${(b.speaking && b.speaking.topic) || b.title}" usando al menos 3 conectores de hoy (${cu.c}). Una idea por frase, unidas con conectores.`;
    return `${resCard({ title: '✍️ Escritura corta', when, what: esc(task), why: 'Escribir te obliga a construir frases completas y bien conectadas. Luego las dirás más rápido.', time: '10 min', skill: 'Escritura · estructura de frases', links: link('https://writeandimprove.com/', 'Corregir gratis en Write & Improve (Cambridge)') })}
      <textarea id="wrText" placeholder="Write here…">${esc(R.text || st.text || '')}</textarea><div class="row"><span class="small muted" id="wrCount"></span><button class="btn sm" id="wrAI">Copiar prompt de corrección para tu IA</button></div>
      <p class="small muted">Criterio: al menos 40 palabras. Copia los errores que te corrijan al <a href="#/errors">Registro de errores</a>.</p>`;
  }
  if (k === 'evaluation') {
    const kind = evalKind(d), done = S.assess.some(a => a.kind === kind && a.date >= (st.started || today()));
    return `${resCard({ title: '🎯 Evaluación del día ' + d, when, what: 'Haz la evaluación completa (gramática, vocabulario, listening, reading, speaking, writing y pronunciación). Al terminar, vuelve aquí.', why: 'Mide tus 9 competencias por separado y las compara con tu diagnóstico. Así sabes si de verdad avanzaste.', time: '60–75 min', skill: 'Las 9 competencias', links: `<a class="btn primary sm" href="#/assess/${kind}">Abrir la evaluación</a>` })}
      <p>${done ? '<span class="pill ok">✔ Evaluación guardada</span>' : '<span class="pill warn">Pendiente: todavía no has guardado la evaluación</span>'}</p>`;
  }
  return '';
}
function rateHTML(name, opts, cur) { return `<div class="opts rate">${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${+cur === v ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div>`; }
const radioVal = n => { const v = $(`input[name="${n}"]:checked`); return v ? +v.value : null; };

// ── Vista principal de la ruta
const curStep = {};
V.today = arg => {
  const d = +arg || currentDay();
  if (!inRoute(d)) return `<h1>Ruta de 90 días completada 🎉</h1><p class="sub">Terminaste los 90 días guiados. Haz una evaluación mensual y sigue con la <a href="#/lesson/${d}">clase del día ${d}</a> (generada a partir del currículo B2–C2).</p><button class="start" onclick="location.hash='#/lesson/${d}'">▶ CONTINUAR CON EL DÍA ${d}</button>`;
  const b = EM.routeBase(d), st = dayState(d), mode = S.settings.mode || 'normal';
  const all = routeSteps(d), vis = modeSteps(d, mode), P = routeProgress(d);
  const allDone = !P.pend.length, visDone = vis.every(k => stepDone(st, k));
  if (curStep[d] == null || !vis.includes(curStep[d])) curStep[d] = vis.find(k => !stepDone(st, k)) || null;
  const k = curStep[d], pos = k ? vis.indexOf(k) + 1 : 0;
  const head = `<p class="kicker">DÍA ${d} DE 90 — TU RUTA DE APRENDIZAJE</p><h1>${esc(b.title)}</h1>
    <p class="sub">${b.level ? 'Nivel ' + b.level + ' · ' : ''}Objetivo de hoy: ${esc(objective(b))}</p>
    <div class="card"><div class="row" style="justify-content:space-between"><div style="flex:1;min-width:200px"><div class="bar big"><span style="width:${Math.round(P.done.length / all.length * 100)}%"></span></div>
      <span class="small muted">${P.done.length}/${all.length} actividades · faltan ~${P.left} min${isFinished(d) ? ' · <b>día terminado</b>' : ''}</span></div>
      <div class="tabs" style="margin:0">${Object.entries(EM.modes).map(([m, o]) => `<button class="${m === mode ? 'on' : ''}" data-rmode="${m}" title="${esc(o.name)}">${o.name.replace('Día ', '')}</button>`).join('')}</div></div>
    <div class="steps">${all.map((s, i) => `<button class="stp ${stepDone(st, s) ? 'done' : ''} ${s === k ? 'cur' : ''} ${vis.includes(s) ? '' : 'off'}" data-goto="${s}"><span>${stepDone(st, s) ? '✔' : STEP[s].icon}</span>${STEP[s].name}<small>${stepMins(s, mode)} min</small></button>`).join('')}</div>
    ${mode !== 'normal' ? `<p class="small muted">${EM.modes[mode].name}: hoy haces solo los pasos marcados. El día ${d} queda abierto con lo que falte y lo continúas en tu próxima sesión: el programa solo avanza cuando completas todas las actividades.</p>` : ''}</div>`;
  if (allDone || (!k && visDone)) return head + completionHTML(d, b, st, allDone);
  const I = STEP[k];
  return head + `<div class="card stepcard"><div class="act-head"><div><span class="pill">${I.icon} Paso ${pos} de ${vis.length}</span><h2>${I.name}</h2><span class="small muted">${stepMins(k, mode)} min · ${I.skill}</span></div>${stepDone(st, k) ? '<span class="pill ok">✔ Hecho</span>' : ''}</div>
    <p class="small"><b>Por qué hoy:</b> ${I.why}</p>${stepBody(k, d, b, st, pos)}
    <div class="stepnav">${pos > 1 ? `<button class="btn" data-goto="${vis[pos - 2]}">← Anterior</button>` : '<span></span>'}
      <span class="row">${!stepDone(st, k) && pos < vis.length ? `<button class="btn sm" data-skip="1">Hacerlo después</button>` : ''}<button class="btn primary big" data-complete="${k}">${stepDone(st, k) ? 'Siguiente →' : pos === vis.length ? 'Completar ✔' : 'Completar y seguir →'}</button></span></div></div>`;
};
function objective(b) {
  if (b.kind === 'eval') return 'medir tus 9 competencias y compararlas con el diagnóstico.';
  if (b.kind !== 'lesson') return 'consolidar lo aprendido y reforzar tus errores más repetidos.';
  return `entender y usar "${(b.grammar && b.grammar.topic) || b.title}" y conectar ideas con ${EM.connectors[b.conn].c}.`;
}
function completionHTML(d, b, st, allDone) {
  const R = st.steps || {}, mode = S.settings.mode || 'normal', cu = EM.connectors[b.conn];
  const nb = inRoute(d + 1) ? EM.routeBase(d + 1) : null;
  const res = Object.entries(R).filter(([, v]) => v.done).map(([k, v]) => `<tr><td>${STEP[k].icon} ${STEP[k].name}</td><td>${v.score != null ? `<b>${v.score} %</b>` : v.rate != null ? (k === 'speaking' ? `fluidez ${v.rate}/5${v.conn != null ? ` · ${v.conn} conectores` : ''}` : `comprensión ~${v.rate} %`) : v.words ? `${v.words} palabras` : '✔'}</td></tr>`).join('');
  const errs = (st.errs || []).slice(0, 8);
  const rec = [];
  const g = R.grammar || R.review;
  if (g && g.score != null) rec.push(g.score >= 80 ? 'Conectores y gramática: muy bien. Mañana sube la dificultad.' : 'Conectores y gramática por debajo del 80 %: los fallos volverán como refuerzo automático en los próximos días.');
  if (R.listening && R.listening.rate != null) rec.push(R.listening.rate <= 50 ? 'Listening difícil: el próximo audio será de un nivel más fácil. Vuelve a escuchar el de hoy de fondo esta noche.' : R.listening.rate >= 90 ? 'Listening muy bien: si se repite, el siguiente audio sube de nivel.' : 'Listening en buen nivel: mantenemos la dificultad.');
  if (R.speaking && R.speaking.rate != null) rec.push(R.speaking.rate <= 2 ? 'Fluidez baja: mañana tendrás frases de apoyo. Practica 2 min más hablando solo (en la ducha, caminando).' : R.speaking.rate >= 4 ? 'Buena fluidez: el speaking de los próximos días será más largo y con conectores más avanzados.' : 'Fluidez en progreso: intenta usar 1 conector más que hoy.');
  if (dueCards().length) rec.push(`Tienes ${dueCards().length} tarjetas de vocabulario pendientes: repásalas antes de dormir.`);
  if (!allDone) {
    const P = routeProgress(d);
    return `<div class="card done-card"><h2>Sesión ${mode === 'busy' ? 'corta' : 'de emergencia'} completada ✔</h2><p>Hiciste lo esencial de hoy. El día ${d} sigue abierto: faltan <b>${P.pend.map(k => STEP[k].name).join(', ')}</b> (~${P.left} min). Los harás en tu próxima sesión.</p>
      ${res ? `<table>${res}</table>` : ''}<div class="row" style="margin-top:10px"><input type="number" id="shortMins" value="${modeSteps(d, mode).reduce((a, k) => a + stepMins(k, mode), 0)}" style="width:80px"> min <button class="btn ok" id="logShort" ${st.shortLogged === today() ? 'disabled' : ''}>${st.shortLogged === today() ? '✔ Sesión registrada' : 'Registrar la sesión'}</button>
      <button class="btn" data-rmode="normal">Seguir con el día completo</button></div></div>`;
  }
  return `<div class="card done-card"><h2>${isFinished(d) ? '✔ Día ' + d + ' terminado' : '¡Completaste todas las actividades del día ' + d + '! 🎉'}</h2>
    <div class="grid g2"><div><h3>Lo que aprendiste hoy</h3><ul class="clean">
      ${b.grammar && b.grammar.topic ? `<li>📺 ${esc(b.grammar.topic)}</li>` : ''}<li>🔗 Conectores: <b>${esc(cu.c)}</b> (${esc(cu.t)})</li>
      ${b.reading ? `<li>📖 ${esc(b.reading.book.split(' — ')[0])}: ${esc(b.reading.chapter)}</li>` : ''}${b.vocab.length ? `<li>🗂 ${b.vocab.slice(0, 4).map(v => esc(v.split(' — ')[0])).join(' · ')}…</li>` : ''}</ul>
      ${b.vocab.length ? `<button class="btn sm" id="rVocab">+ Añadir el vocabulario de hoy a mi repaso</button>` : ''}</div>
    <div><h3>Resultados</h3><table>${res}</table></div></div>
    <h3>Errores importantes</h3>${errs.length ? `<table><tr><th>Ejercicio</th><th>Tu respuesta</th><th>Correcto</th></tr>${errs.map(e => `<tr><td class="small">${esc(e.q || '')}</td><td class="small" style="color:var(--bad)">${esc(e.your || '(vacío)')}</td><td class="small" style="color:var(--ok)">${esc(e.right)}</td></tr>`).join('')}</table><p class="small muted">Los errores de conectores ya están en tu <a href="#/errors">Registro de errores</a> y volverán como refuerzo.</p>` : '<p class="muted">Sin errores en los ejercicios corregidos. ¡Bien!</p>'}
    <h3>Recomendaciones</h3><ul class="clean">${rec.map(r => `<li>${esc(r)}</li>`).join('') || '<li>Sigue así.</li>'}</ul>
    <h3>Preparación para mañana</h3>${nb ? `<p><b>Día ${d + 1}: ${esc(nb.title)}</b>${nb.kind === 'lesson' ? ` · conectores: ${esc(EM.connectors[nb.conn].c)}` : ''}.</p><p class="small">Esta noche (opcional, inmersión pasiva): vuelve a escuchar de fondo el audio de hoy. Mañana empezarás recordando lo de hoy.</p>` : '<p>Mañana empieza tu etapa post-ruta.</p>'}
    ${isFinished(d) ? `<button class="start" onclick="location.hash='#/today/${d + 1}'">▶ IR AL DÍA ${d + 1}</button>` : `<div class="row"><input type="number" id="rMins" value="${routeSteps(d).reduce((a, k) => a + ROUTE_MIN[k], 0)}" style="width:80px"> min de estudio activo <button class="btn ok big" id="rFinish">Terminar el día ${d}</button></div>`}</div>`;
}
V.today_after = arg => {
  const d = +arg || currentDay(); if (!inRoute(d)) return;
  const b = EM.routeBase(d), st = dayState(d); st.steps ||= {};
  const keep = () => { st.started ||= today(); S.days[d] = st; save(); };
  const setStep = (k, obj) => { st.steps[k] = { ...(st.steps[k] || {}), ...obj }; keep(); };
  const addErrs = errs => { st.errs = [...errs.map(e => ({ q: e.q, your: e.your, right: e.right })), ...(st.errs || [])].slice(0, 20); };
  $$('[data-rmode]').forEach(x => x.onclick = () => { S.settings.mode = x.dataset.rmode; save(); curStep[d] = null; route(); });
  $$('[data-goto]').forEach(x => x.onclick = () => { const m = S.settings.mode || 'normal'; if (!modeSteps(d, m).includes(x.dataset.goto)) { S.settings.mode = 'normal'; save(); } curStep[d] = x.dataset.goto; route(); });
  const sk = $('[data-skip]'); if (sk) sk.onclick = () => { const vis = modeSteps(d, S.settings.mode || 'normal'); curStep[d] = vis[vis.indexOf(curStep[d]) + 1]; route(); };
  // corregir ejercicios
  $$('[data-check]').forEach(x => x.onclick = () => {
    const k = x.dataset.check;
    if (k === 'dict') { exGroups.listening.forEach((s, i) => { const sc = wordScore(s, $('#dc-' + i).value); $(`#dc-${i}-f`).innerHTML = sc >= 0.9 ? `<span class="fb-ok">✔ ${Math.round(sc * 100)} %</span>` : `<span class="fb-bad">${Math.round(sc * 100)} % — ${esc(s)}</span>`; }); return; }
    const p = { activation: 'act', grammar: 'gr', review: 'rv' }[k], r = exCheck(exGroups[k], p);
    if (k === 'activation') exGroups.activation.forEach((it, i) => addScore(it.from, r.errs.some(e => e.q === it.q && e.from === it.from) ? 0 : 100, 'recall'));
    if (k === 'grammar' || k === 'review') {
      logConnErrors(r.errs);
      const c = adapt().conn; const wuEx = exGroups[k].filter(e => e.tag && /^Refuerzo|^Repaso/.test(e.tag));
      [...new Set(wuEx.map(e => e.unit))].forEach(u => { if (!r.errs.some(e => e.unit === u)) c[u] = Math.max(0, (c[u] || 0) - 2); });
      if (k === 'grammar') addScore(d, r.score, 'ruta');
      else { const byDay = {}; exGroups.review.forEach(e => { if (e.from) (byDay[e.from] ||= []).push(r.errs.some(x => x.q === e.q && x.from === e.from) ? 0 : 1); }); Object.entries(byDay).forEach(([dd, arr]) => addScore(+dd, arr.reduce((a, v) => a + v, 0) / arr.length * 100, 'weekly')); }
    }
    addErrs(r.errs); setStep(k, { score: r.score, checked: true });
    $('#res-' + k).innerHTML = `<b>${r.ok}/${r.n} · ${r.score} %</b> ${r.score >= 80 ? '✔ ¡Muy bien!' : '— revisa las correcciones en rojo'}`;
  });
  const wr = $('#wrText'); if (wr) { const cnt = () => $('#wrCount').textContent = `${wr.value.trim().split(/\s+/).filter(Boolean).length} palabras`; cnt(); wr.oninput = cnt; $('#wrAI').onclick = () => navigator.clipboard.writeText(EM.aiPrompts.correction.replace('{LEVEL}', overallLevel() || 'B1').replace('{TEXT}', wr.value)).then(() => toast('Prompt + texto copiados. Pégalo en tu IA.')); }
  // completar paso (con criterio)
  const cb = $('[data-complete]'); if (cb) cb.onclick = () => {
    const k = cb.dataset.complete, R = st.steps[k] || {};
    if (!R.done) {
      if (k === 'activation' && exGroups.activation.length && !R.checked) return toast('Primero pulsa "Comprobar" en el recuerdo activo');
      if ((k === 'grammar' || k === 'review') && !R.checked) return toast('Primero pulsa "Comprobar todo" en los ejercicios');
      if (k === 'listening') { const v = radioVal('lsRate'); if (v == null) return toast('Indica cuánto entendiste'); const A = adapt(); const lvl = listenLevel(d); A.listenHist.push(v); if (v <= 50) A.listen = Math.max(-2, A.listen - 1); else if (v >= 90 && A.listenHist.slice(-2).every(x => x >= 80)) A.listen = Math.min(2, A.listen + 1); setStep(k, { rate: v, lvl, ideas: $('#lsIdeas').value, conn: $('#lsConn').value }); }
      if (k === 'reading') { const v = radioVal('rdRate'); if (v == null) return toast('Indica cuánto entendiste'); if ($('#rdAns').value.trim().split(/\s+/).length < 15) return toast('Responde las preguntas (al menos unas líneas en inglés)'); setStep(k, { rate: v, ans: $('#rdAns').value }); }
      if (k === 'speaking') { const v = radioVal('spRate'); if (v == null) return toast('Evalúa tu fluidez (1–5)'); adapt().fluency.push(v); setStep(k, { rate: v, conn: $('#spConn').value === '' ? null : +$('#spConn').value }); }
      if (k === 'writing') { const n = wr.value.trim().split(/\s+/).filter(Boolean).length; if (n < 40) return toast(`Escribe al menos 40 palabras (llevas ${n})`); st.text = wr.value; setStep(k, { text: wr.value, words: n }); }
      if (k === 'evaluation' && !S.assess.some(a => a.kind === evalKind(d) && a.date >= (st.started || today()))) return toast('Guarda primero la evaluación (botón "Abrir la evaluación")');
      setStep(k, { done: true, date: today() });
    }
    const vis = modeSteps(d, S.settings.mode || 'normal'); curStep[d] = vis.slice(vis.indexOf(k) + 1).find(s => !stepDone(st, s)) || vis.find(s => !stepDone(st, s)) || null; route();
  };
  const ls = $('#logShort'); if (ls) ls.onclick = () => { logSession(+$('#shortMins').value, 'active', `Ruta día ${d} (sesión corta)`); st.shortLogged = today(); keep(); toast('Sesión registrada. Tu racha sigue 🔥'); route(); };
  const rv = $('#rVocab'); if (rv) rv.onclick = () => { let n = 0; b.vocab.forEach(x => { const [f, ...m] = x.split(' — '); if (addCard(f.trim(), m.join(' — ').trim(), { context: b.title, day: d })) n++; }); save(); toast(n ? `${n} expresiones añadidas al repaso` : 'Ya estaban en tu repaso'); };
  const rf = $('#rFinish'); if (rf) rf.onclick = () => { st.finished = true; st.finishedDate = today(); st.mode = 'ruta'; keep(); if (S.timer && S.timer.day === d) S.timer = null; logSession(+$('#rMins').value || 0, 'active', `Ruta día ${d}`); toast('¡Día terminado! 🔥'); route(); };
};

// Estado de uso de los recursos de la biblioteca
let _use;
function usage() {
  if (_use) return _use; const m = new Map();
  const add = (key, d) => { if (!key) return; key = norm(key); if (!m.has(key)) m.set(key, []); if (!m.get(key).includes(d)) m.get(key).push(d); };
  for (let d = 1; d <= 90; d++) { const b = EM.routeBase(d); if (b.grammar) { add(b.grammar.url, d); add(b.grammar.mentor, d); } if (b.pron) { add(b.pron.url, d); add(b.pron.mentor, d); } if (b.reading) add(b.reading.book.split(' (')[0], d); const L = EM.listenFor(d, EM.defaultListenLevel(d)); add(L.url, d); add('ch:' + L.ch, d); }
  return _use = m;
}
function useBadge(keys, fuzzy) {
  const U = usage(); let days = [];
  keys.filter(Boolean).forEach(k => { const n = norm(k); if (U.has(n)) days.push(...U.get(n)); if (fuzzy) U.forEach((v, key) => { if (!key.startsWith('http') && !key.startsWith('ch:') && key.length > 3 && (key.includes(n) || n.includes(key))) days.push(...v); }); });
  days = [...new Set(days)].sort((a, b) => a - b);
  if (!days.length) return '<span class="pill gray">○ Complementario opcional</span>';
  const pend = days.filter(x => !isFinished(x)), used = days.filter(isFinished);
  return (pend.length ? `<span class="pill warn" title="Días: ${pend.join(', ')}">📌 Asignado · día ${pend[0]}${pend.length > 1 ? ` (+${pend.length - 1})` : ''}</span> ` : '') + (used.length ? `<span class="pill ok">✔ Usado ${used.length === 1 ? '(día ' + used[0] + ')' : used.length + ' veces'}</span>` : '');
}
const useLegend = '<p class="small"><span class="pill warn">📌 Asignado</span> lo usarás en una clase de tu ruta · <span class="pill ok">✔ Usado</span> ya lo usaste · <span class="pill gray">○ Complementario opcional</span> extra para tu tiempo libre. La biblioteca es el repositorio; <a href="#/today">la ruta diaria</a> es donde se usan los recursos.</p>';

// ───────────── HOY: EXPERIENCIA DIARIA INMERSIVA (Camino A0 → C1 Pro) ─────────────
const PATH = () => (S.path ||= { l: {} });
const pState = d => PATH().l[d] || { sc: {} };
const pKeep = (d, st) => { st.started ||= today(); PATH().l[d] = st; save(); };
const pathDay = () => { let d = 1; while (PATH().l[d] && PATH().l[d].passed) d++; return d; };
const ytUrl = id => `https://www.youtube.com/watch?v=${id}`;
const pathInfo = d => EM.path90.find(x => x[0] === d) || null;
const unitName = id => { for (const L of EM.pathLevels) { const u = L.units.find(x => x[0] === id); if (u) return u[1]; } return id; };
const sceneMins = L => L.scenes.reduce((a, s) => a + s.mins, 0) + 5;
const curScene = {};
const DR = {}; // modelos de ejercicios en pantalla

function shuffleSeed(arr, seed) { const a = arr.map((v, i) => [v, i]); let s = seed || 7; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Normaliza los ejercicios a {type, items:[{say?, q?, opts?, ans}]}
function normDrill(dr, seed) {
  if (dr.type === 'listenPick') return { ...dr, items: dr.items.map((it, i) => { if (it.opts) return it; const [say, o] = it; const opts = o.includes('|') ? o.split('|') : o.split(''); const correct = o.includes('|') ? opts[0] : say; const sh = shuffleSeed(opts, seed + i).map(x => x[0]); return { say, opts: sh, ans: sh.indexOf(correct) }; }) };
  if (dr.type === 'replyPick') return { ...dr, items: dr.items.map((it, i) => { if (it.opts) return it; const sh = shuffleSeed(it[1], seed + i); return { say: it[0], opts: sh.map(x => x[0]), ans: sh.findIndex(x => x[1] === it[2]) }; }) };
  if (dr.type === 'typeHear') return { ...dr, items: dr.items.map(it => it.say ? it : { say: it[0], ans: [it[1]] }) };
  return dr;
}
function drillHTML(key, dr) {
  DR[key] = { ...dr, res: {} };
  const t = dr.title ? `<div class="dr-t">${esc(dr.title)}</div>` : '';
  if (dr.type === 'listenPick' || dr.type === 'replyPick' || dr.type === 'mc')
    return `<div class="drill" data-dk="${key}">${t}${dr.items.map((it, i) => `<div class="dr-row" data-i="${i}">${it.say ? `<button class="play" data-say="${esc(it.say)}" data-rate="${dr.type === 'listenPick' ? 0.8 : 0.9}" aria-label="Escuchar">🔊</button>` : ''}${it.q ? `<span class="dr-q">${esc(it.q)}</span>` : ''}<div class="dr-opts">${it.opts.map((o, j) => `<button class="opt" data-pick="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('')}<div class="dr-score"></div></div>`;
  if (dr.type === 'typeHear')
    return `<div class="drill" data-dk="${key}">${t}${dr.items.map((it, i) => `<div class="dr-row" data-i="${i}"><button class="play" data-say="${esc(it.say)}" data-rate="0.75">🔊</button><button class="play slow" data-say="${esc(it.say)}" data-rate="0.5" title="Más lento">🐢</button><input type="text" class="dr-in" autocomplete="off" autocapitalize="off" placeholder="Escribe aquí"><button class="btn sm" data-type-ok>✔</button><span class="dr-fb"></span></div>`).join('')}<div class="dr-score"></div></div>`;
  if (dr.type === 'match') {
    const right = shuffleSeed(dr.pairs.map(p => p[1]), 11);
    return `<div class="drill" data-dk="${key}">${t}<div class="match"><div>${dr.pairs.map((p, i) => `<button class="mt l" data-ml="${i}">${esc(p[0])}</button>`).join('')}</div><div>${right.map(([txt, i]) => `<button class="mt r" data-mr="${i}">${esc(txt)}</button>`).join('')}</div></div><div class="dr-score"></div></div>`;
  }
  if (dr.type === 'order') {
    const sh = shuffleSeed(dr.lines, 5);
    return `<div class="drill" data-dk="${key}">${t}<p class="small muted">Toca las frases en el orden correcto.</p><ol class="ord-out"></ol><div class="ord-in">${sh.map(([l, i]) => `<button class="chip-b" data-ord="${i}">${esc(l)}</button>`).join('')}</div><button class="btn sm" data-ord-reset>↺ Reiniciar</button><div class="dr-score"></div></div>`;
  }
  if (dr.type === 'say')
    return `<div class="drill" data-dk="${key}">${t}${dr.items.map((s, i) => `<div class="dr-row" data-i="${i}"><button class="play" data-say="${esc(s)}">🔊</button><button class="play slow" data-say="${esc(s)}" data-rate="0.6" title="Más lento">🐢</button><b class="say-t">${esc(s)}</b><button class="btn sm mic" data-mic>🎙️ Decirlo</button><button class="btn sm ghost" data-self>Lo dije bien</button><span class="dr-fb"></span></div>`).join('')}<div class="dr-score"></div></div>`;
  return '';
}
function drillDone(key) { const d = DR[key]; const n = d.type === 'match' ? d.pairs.length : d.type === 'order' ? 1 : d.items.length; return Object.keys(d.res).length >= n; }
function drillScore(key) { const d = DR[key]; const v = Object.values(d.res); if (d.type === 'match') return Math.round(d.pairs.length / (d.pairs.length + (d.miss || 0)) * 100); return v.length ? Math.round(v.filter(Boolean).length / v.length * 100) : 0; }
function drillFinish(key) {
  const box = $(`[data-dk="${key}"]`); if (!box || !drillDone(key)) return;
  const sc = drillScore(key); box.querySelector('.dr-score').innerHTML = `<span class="score-pill ${sc >= 80 ? 'good' : sc >= 60 ? 'mid' : 'low'}">${sc >= 80 ? '🌟' : sc >= 60 ? '👍' : '💪'} ${sc} %</span>`;
  box.classList.add('complete'); onDrillComplete(key, sc);
}
let onDrillComplete = () => {};
function wireDrills(root) {
  root.onclick = e => {
    const el = e.target.closest('button'); if (!el) return;
    const box = el.closest('[data-dk]'); if (!box) return; const key = box.dataset.dk, d = DR[key];
    if (el.dataset.pick != null) { const row = el.closest('.dr-row'), i = +row.dataset.i; if (i in d.res) return; const it = d.items[i], ok = +el.dataset.pick === it.ans; d.res[i] = ok; row.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (j === it.ans) b.classList.add('right'); else if (b === el) b.classList.add('wrong'); }); row.classList.add(ok ? 'ok' : 'ko'); if (!ok) (d.errs ||= []).push({ q: it.say || it.q, your: it.opts[+el.dataset.pick], right: it.opts[it.ans] }); drillFinish(key); return; }
    if (el.dataset.typeOk != null) { const row = el.closest('.dr-row'), i = +row.dataset.i; if (i in d.res) return; const inp = row.querySelector('input'); if (!inp.value.trim()) return toast('Escribe tu respuesta'); const it = d.items[i]; const v = norm(inp.value).replace(/\s/g, ''); const ok = it.ans.some(a => norm(a).replace(/\s/g, '') === v); d.res[i] = ok; inp.disabled = true; el.disabled = true; row.classList.add(ok ? 'ok' : 'ko'); row.querySelector('.dr-fb').innerHTML = ok ? '✔' : `✘ <b>${esc(it.ans[0])}</b>`; if (!ok) (d.errs ||= []).push({ q: it.say, your: inp.value, right: it.ans[0] }); drillFinish(key); return; }
    if (el.dataset.ml != null) { box.querySelectorAll('.mt.l').forEach(b => b.classList.remove('sel')); if (!el.classList.contains('done')) { el.classList.add('sel'); d.sel = +el.dataset.ml; } return; }
    if (el.dataset.mr != null) { if (d.sel == null || el.classList.contains('done')) return; const l = box.querySelector(`[data-ml="${d.sel}"]`); if (+el.dataset.mr === d.sel) { l.classList.add('done'); el.classList.add('done'); l.classList.remove('sel'); d.res[d.sel] = true; d.sel = null; drillFinish(key); } else { d.miss = (d.miss || 0) + 1; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); } return; }
    if (el.dataset.ord != null) { (d.seq ||= []).push(+el.dataset.ord); el.disabled = true; box.querySelector('.ord-out').insertAdjacentHTML('beforeend', `<li>${esc(d.lines[+el.dataset.ord])}</li>`); if (d.seq.length === d.lines.length) { const ok = d.seq.every((v, i) => v === i); d.res[0] = ok; box.querySelector('.ord-out').classList.add(ok ? 'ok' : 'ko'); if (!ok) { box.querySelector('.ord-out').insertAdjacentHTML('afterend', `<div class="small fb-bad">Orden correcto: ${d.lines.map((l, i) => `${i + 1}. ${esc(l)}`).join(' · ')}</div>`); (d.errs ||= []).push({ q: 'Ordenar la conversación', your: '—', right: d.lines.join(' / ') }); } drillFinish(key); } return; }
    if (el.dataset.ordReset != null) { if (0 in d.res) return; d.seq = []; box.querySelector('.ord-out').innerHTML = ''; box.querySelectorAll('[data-ord]').forEach(b => b.disabled = false); return; }
    if (el.dataset.mic != null) { const row = el.closest('.dr-row'), i = +row.dataset.i; const fb = row.querySelector('.dr-fb'); fb.innerHTML = '<span class="live">🎙️ Escuchando… habla ahora</span>'; el.classList.add('rec'); listenOnce((said, err, alts) => { el.classList.remove('rec'); if (err) { fb.textContent = err + ' También puedes decirlo en voz alta y pulsar "Lo dije bien".'; return; } const r = checkSpeech(d.items[i], alts || [said]); const sc = r.score / 100; const ok = sc >= 0.7; fb.innerHTML = `${ok ? '✔' : '↻'} <span class="heard">${speechWordsHTML(r)}</span> <small>(${r.score} %)</small>${ok ? '' : ' <small>Las palabras en rojo no se entendieron: escucha el modelo 🐢 y repite.</small>'}`; if (ok || i in d.res) { d.res[i] = d.res[i] || ok; row.classList.add('ok'); drillFinish(key); } }, t => fb.innerHTML = `<span class="live">🎙️ ${esc(t)}…</span>`); return; }
    if (el.dataset.self != null) { const row = el.closest('.dr-row'), i = +row.dataset.i; if (!(i in d.res)) { d.res[i] = true; row.classList.add('ok'); row.querySelector('.dr-fb').textContent = '✔ Autoevaluado'; drillFinish(key); } return; }
  };
}
const playerHTML = (vid, title) => `<div class="player" data-vid="${vid}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy"><button class="playbig" aria-label="Reproducir ${esc(title)}">▶</button><div class="player-cap">${esc(title)}</div></div><div class="small muted" style="margin-top:6px">¿No se reproduce aquí? ${link(ytUrl(vid), 'Ábrelo en YouTube')}</div>`;
const sayBtn = s => `<button class="play mini" data-say="${esc(s)}" aria-label="Escuchar">🔊</button>`;
const mcCheck = (key, arr) => drillHTML(key, { type: 'mc', title: 'Comprueba que entendiste', items: arr.map(([q, opts, ans]) => ({ q, opts, ans })) });

function sceneBody(L, s, d, st) {
  const k = (i) => `${d}:${s.id}:${i}`; let h = '';
  if (s.kind === 'video' || s.kind === 'song') {
    h += `<div class="media-grid"><div>${playerHTML(s.vid, s.vtitle || s.title)}</div><div class="guide">
      <div class="g-item"><span>🎯</span><div><b>Qué ver</b><p>${esc(s.vtitle || s.title)} — <span class="muted">${esc(s.channel || s.artist)}</span></p></div></div>
      <div class="g-item"><span>💡</span><div><b>Por qué</b><p>${esc(s.why)}</p></div></div>
      ${s.attention ? `<div class="g-item"><span>👀</span><div><b>Presta atención a</b><ul>${s.attention.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div></div>` : ''}
      ${s.steps ? `<div class="g-item"><span>🎧</span><div><b>Cómo escucharla</b><ol>${s.steps.map(a => `<li>${esc(a)}</li>`).join('')}</ol></div></div>` : ''}
      ${s.subs ? `<div class="g-item"><span>💬</span><div><b>Subtítulos</b><p>${esc(s.subs)}</p></div></div>` : ''}
    </div></div>`;
    if (s.words) h += `<div class="sub-card"><b>📝 Palabras nuevas</b><div class="wordchips">${s.words.map(([en, es]) => `<span class="wchip">${sayBtn(en)}<b>${esc(en)}</b><small>${esc(es)}</small></span>`).join('')}</div></div>`;
    if (s.repeat) h += `<div class="sub-card"><b>🔁 Repite en voz alta</b><p>${esc(s.repeat)}</p></div>`;
    if (s.table) h += `<div class="sub-card"><b>🔢 Los números del 0 al 20</b><div class="numgrid">${['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'].map((w, i) => `<button class="numtile" data-say="${w}"><b>${i}</b><small>${w}</small></button>`).join('')}</div></div>`;
    if (s.opposites) h += `<div class="sub-card"><b>🎵 Marca los opuestos que oyes</b><div class="wordchips">${s.opposites.map(([a, b, es], i) => `<label class="wchip check-chip"><input type="checkbox" data-opp="${i}"> ${sayBtn(a + ', ' + b)}<b>${esc(a)} ↔ ${esc(b)}</b><small>${esc(es)}</small></label>`).join('')}</div>${s.note ? `<p class="small muted">${esc(s.note)} ${link('https://www.lyricstraining.com/', 'LyricsTraining')}</p>` : ''}</div>`;
    if (s.checklist) h += `<div class="sub-card"><b>✅ Frases que escuchaste</b><div class="wordchips">${s.checklist.map((c, i) => `<label class="wchip check-chip"><input type="checkbox" data-cl="${i}" ${st.sc[s.id]?.cl?.includes(i) ? 'checked' : ''}> <b>${esc(c)}</b></label>`).join('')}</div><p class="small muted">${esc(s.checklistNote || '')}</p></div>`;
    (s.drills || []).forEach((dr, i) => { h += `<div class="sub-card">${drillHTML(k(i), normDrill(dr, d * 31 + i))}</div>`; });
    if (s.check) h += `<div class="sub-card">${mcCheck(k('c'), s.check)}</div>`;
    if (s.rate) h += `<div class="sub-card"><b>📊 ¿Cuánto entendiste en la 1.ª escucha, sin subtítulos?</b><div class="rate-row">${[[20, 'Casi nada'], [45, 'Algunas palabras'], [70, 'La idea general'], [90, 'Casi todo']].map(([v, t]) => `<label class="ratebtn"><input type="radio" name="rate-${s.id}" value="${v}" ${st.sc[s.id]?.rate === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><p class="small muted">Si entendiste poco, ¡es normal el primer día! Escúchalo otra vez esta noche como inmersión pasiva.</p></div>`;
    if (s.alt) h += `<details class="bonus"><summary>⭐ ${esc(s.alt.label)}</summary><div class="media-grid"><div>${playerHTML(s.alt.vid, s.alt.label)}</div><p class="small">${esc(s.alt.note)}</p></div></details>`;
    return h;
  }
  if (s.kind === 'teach') {
    h += `<p class="lead">${esc(s.intro)}</p>`;
    if (s.groups) h += `<label class="ex-toggle"><input type="checkbox" id="letEx" ${S.settings.letterEx ? 'checked' : ''}> Escuchar cada letra con una palabra de ejemplo (M de <i>milk</i>, N de <i>nose</i>): ayuda a distinguir letras parecidas</label><div class="groups">${s.groups.map(([snd, letters]) => `<div class="grp"><div class="grp-s">${esc(snd)}</div><div class="tiles">${letters.split('').map(c => `<button class="tile" data-say="${c}" data-ex="${c}, as in ${(EM.letterEx || {})[c] || ''}." data-rate="0.8">${c}<small>${(EM.letterEx || {})[c] || ''}</small></button>`).join('')}</div></div>`).join('')}</div>`;
    if (s.pairs) h += `<div class="pairs">${s.pairs.map(([a, b, letter]) => `<div class="pair"><span class="pair-l">${letter}</span><button class="wbtn" data-say="${a}">🔊 ${a}</button><button class="wbtn" data-say="${b}">🔊 ${b}</button></div>`).join('')}</div>`;
    if (s.phrases) h += s.phrases.map(([cat, list]) => `<div class="phr-cat"><div class="phr-h">${esc(cat)}</div>${list.map(([en, es]) => `<div class="phr">${sayBtn(en.replace(/\s*\/\s*/g, ' '))}<b>${esc(en)}</b><span>${esc(es)}</span></div>`).join('')}</div>`).join('');
    if (s.tips) h += `<div class="tipbox">${s.tips.map(t => `<p>💡 ${esc(t)}</p>`).join('')}</div>`;
    (s.drills || []).forEach((dr, i) => { h += `<div class="sub-card">${drillHTML(k(i), normDrill(dr, d * 31 + i))}</div>`; });
    return h;
  }
  if (s.kind === 'speak') {
    h += `<p class="lead">${esc(s.intro)}</p><div class="sub-card">${drillHTML(k(0), { type: 'say', title: 'Paso 1 · Di cada frase (el micrófono te escucha)', items: s.say })}<p class="small muted">Funciona mejor en Chrome o Edge. Si tu navegador no tiene reconocimiento de voz, dila en voz alta y pulsa "Lo dije bien".</p></div>`;
    if (s.spellName) h += `<div class="sub-card"><b>Paso 2 · Deletrea tu nombre</b><div class="row" style="margin-top:8px"><input type="text" id="myName" placeholder="Tu nombre" style="max-width:220px" value="${esc(S.settings.name || '')}"><button class="btn" id="spellIt">🔊 Escuchar deletreado</button></div><div id="spellOut" class="spell-out"></div><p class="small muted">Escucha cómo se deletrea y repítelo 3 veces. Después, deletréalo sin ayuda.</p></div>`;
    h += `<div class="sub-card"><b>Paso 3 · Graba tu presentación (30–40 segundos)</b><ol class="tpl">${s.template.map(t => `<li>${esc(t)}</li>`).join('')}</ol>${recorderHTML('hoy-' + d, 'Presentación día ' + d)}<p class="small muted">Escúchate: ¿se entienden las letras? ¿Dijiste "Nice to meet you" con naturalidad?</p></div>`;
    h += `<div class="sub-card"><b>Paso 4 · Conversación con IA (opcional, 5 min)</b><p class="small">Copia este mensaje y pégalo en ChatGPT, Claude o Gemini. La IA te hablará muy simple y te corregirá solo al final, cuando escribas END.</p><pre class="prompt" id="aiP">${esc(s.ai)}</pre><button class="btn" data-copy="#aiP">📋 Copiar mensaje</button></div>`;
    return h;
  }
  return h;
}
function sceneComplete(L, s, d, st) {
  const keys = Object.keys(DR).filter(x => x.startsWith(`${d}:${s.id}:`));
  const pend = keys.filter(x => !drillDone(x));
  if (pend.length) return `Te falta terminar ${pend.length === 1 ? 'un ejercicio' : pend.length + ' ejercicios'} de esta escena.`;
  if (s.rate && !$(`input[name="rate-${s.id}"]:checked`)) return 'Indica cuánto entendiste.';
  return null;
}
function evalHTML(L, d) {
  const items = L.eval.items.map(it => ({ ...it }));
  const groups = { listenPick: [], replyPick: [], typeHear: [], mc: [] };
  items.forEach(it => groups[it.type].push(it.type === 'typeHear' ? { say: it.say, ans: it.ans } : it));
  return `<p class="lead">10 preguntas sobre todo lo de hoy, sin mirar apuntes. Necesitas <b>${L.eval.pass} %</b> para desbloquear el día ${d + 1}. Si no llegas, repasa y vuelve a intentarlo: así sabemos que lo aprendiste de verdad.</p>
    ${groups.listenPick.length ? `<div class="sub-card">${drillHTML(`${d}:eval:0`, { type: 'listenPick', title: 'Escucha y elige', items: groups.listenPick })}</div>` : ''}
    ${groups.typeHear.length ? `<div class="sub-card">${drillHTML(`${d}:eval:1`, { type: 'typeHear', title: 'Escucha y escribe', items: groups.typeHear })}</div>` : ''}
    ${groups.replyPick.length ? `<div class="sub-card">${drillHTML(`${d}:eval:2`, { type: 'replyPick', title: 'Escucha y responde', items: groups.replyPick })}</div>` : ''}
    ${groups.mc.length ? `<div class="sub-card">${drillHTML(`${d}:eval:3`, { type: 'mc', title: 'Situaciones', items: groups.mc })}</div>` : ''}
    <div id="evalOut"></div>`;
}
function ringSVG(pct, size = 120) { const r = size / 2 - 9, c = 2 * Math.PI * r; return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">${pct}%</text></svg>`; }
function cube(ctx = {}, mood = 'happy') { return `<div class="patro-scene" data-tilt><div class="pt-bubble" role="status">${esc(EM.Patroclo.message(ctx))}</div>${EM.Patroclo.svg(mood)}</div>`; }
const patroMini = (mood = 'happy') => `<span class="pt-mini" aria-hidden="true">${EM.Patroclo.svg(mood)}</span>`;

V.hoy = arg => {
  const cur = pathDay(), d = +arg || cur, L = EM.lessons[d], info = pathInfo(d);
  if (!L) return info ? guidedHTML('d' + d, info[2], info[1], info[3]) + unitPack(info[2]) : '<h1>Día no encontrado</h1>';
  const st = pState(d), sc = st.sc || {};
  const order = [...L.scenes.map(s => s.id), 'eval'];
  const doneN = order.filter(id => id === 'eval' ? st.passed : sc[id]?.done).length;
  const pct = Math.round(doneN / order.length * 100);
  const left = L.scenes.filter(s => !sc[s.id]?.done).reduce((a, s) => a + s.mins, 0) + (st.passed ? 0 : 5);
  if (curScene[d] == null) curScene[d] = order.find(id => id === 'eval' ? !st.passed : !sc[id]?.done) || 'done';
  const cs = curScene[d];
  const timeline = `<div class="timeline">${order.map((id, i) => { const s = L.scenes.find(x => x.id === id); const done = id === 'eval' ? st.passed : sc[id]?.done; return `<button class="tl ${done ? 'done' : ''} ${id === cs ? 'cur' : ''}" data-scene="${id}"><span class="tl-i">${done ? '✓' : s ? s.icon : '🏁'}</span><span class="tl-t">${s ? esc(s.title.split(':')[0]) : 'Evaluación'}</span><small>${s ? s.mins : 5} min</small></button>`; }).join('')}<button class="tl ${cs === 'done' ? 'cur' : ''} ${st.finished ? 'done' : ''}" data-scene="done"><span class="tl-i">${st.finished ? '✓' : '🎉'}</span><span class="tl-t">Resumen</span><small>2 min</small></button></div>`;
  const hero = `<div class="hero glass">
    <div class="hero-txt"><p class="kicker">DÍA ${d} DE 90 · ${L.level} · ${L.units.map(unitName).join(' · ')}</p><h1>${esc(L.title)}</h1><p class="lead">${esc(L.mission)}</p>
      <div class="hero-meta"><span>⏱ ${sceneMins(L)} min</span><span>🎯 ${L.goals.length} objetivos</span><span>${st.passed ? '✅ Aprobado' : '🔓 En curso'}</span></div>
      <div class="hero-acc"><small>Voz de la clase:</small>${accentToggle()}</div>
      <ul class="goals">${L.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      ${cs !== 'done' && !st.finished ? `<button class="cta" data-scene="${cs}">${doneN ? '▶ Continuar donde lo dejaste' : '▶ Empezar la clase'}</button>` : ''}</div>
    <div class="hero-side">${ringSVG(pct)}<small>${doneN}/${order.length} actividades · faltan ~${left} min</small></div>${cube({ pct, passed: st.passed, dayN: d, streak: streak() }, st.passed ? 'party' : pct ? 'happy' : 'happy')}</div>
    <div class="today-cards">
      <div class="tc glass"><span class="tc-k">Tu mentor de hoy</span><b>${esc(L.mentor.name)}</b><small>${esc(L.mentor.accent)} · ${esc(L.mentor.style)}</small>${link(L.mentor.url, 'Su canal')}</div>
      <div class="tc glass"><span class="tc-k">Tu canción de hoy</span><b>${esc(L.song.title)}</b><small>${esc(L.song.artist)}</small><button class="linkbtn" data-scene="song">Ir a la actividad musical →</button></div>
      <div class="tc glass"><span class="tc-k">Tu reto final</span><b>Preséntate en inglés</b><small>${esc(L.finalLine)}</small></div>
    </div>${timeline}`;
  if (cs === 'done') return hero + `<div class="panel glass">${summaryHTML(L, d, st)}</div>`;
  if (cs === 'eval') return hero + `<div class="panel glass"><div class="panel-h"><span class="pill">🏁 Evaluación corta · 5 min</span><h2>¿Lo aprendiste de verdad?</h2></div>${evalHTML(L, d)}</div>`;
  const s = L.scenes.find(x => x.id === cs), idx = L.scenes.indexOf(s);
  return hero + `<div class="panel glass scene-in"><div class="panel-h"><span class="pill">${s.icon} Actividad ${idx + 1} de ${L.scenes.length} · ${s.mins} min</span><h2>${esc(s.title)}</h2><span class="small muted">Competencia: ${esc(s.skill)}</span></div>
    ${sceneBody(L, s, d, st)}
    <div class="stepnav">${idx > 0 ? `<button class="btn" data-scene="${L.scenes[idx - 1].id}">← Anterior</button>` : '<span></span>'}<button class="cta sm" data-complete-scene="${s.id}">${sc[s.id]?.done ? 'Siguiente →' : 'Completar y seguir →'}</button></div></div>`;
};
function summaryHTML(L, d, st) {
  const sc = st.sc || {}; const errs = (st.errs || []).slice(0, 10);
  const rows = L.scenes.map(s => `<tr><td>${s.icon} ${esc(s.title)}</td><td>${sc[s.id]?.done ? (sc[s.id].score != null ? `<b>${sc[s.id].score} %</b>` : '✔') : '<span class="muted">pendiente</span>'}</td></tr>`).join('');
  const weak = L.scenes.filter(s => sc[s.id]?.score != null && sc[s.id].score < 70);
  return `<div class="sum-head">${st.passed ? '<div class="trophy">🏆</div>' : '<div class="trophy">📘</div>'}<div><h2>${st.passed ? `¡Día ${d} aprobado con ${st.evalScore} %!` : st.evalScore != null ? `Evaluación: ${st.evalScore} %. Necesitas ${L.eval.pass} %` : 'Resumen del día'}</h2><p class="lead">${st.passed ? 'Aprendiste de verdad: lo demostraste en la evaluación.' : 'Repasa lo que falló y vuelve a intentar la evaluación. No avanzamos sin dominar la base.'}</p></div></div>
    <div class="grid g2"><div class="sub-card"><b>✅ Lo que ya sabes hacer</b><ul class="goals">${L.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
      <div class="sub-card"><b>📊 Tus resultados</b><table>${rows}<tr><td>🏁 Evaluación</td><td>${st.evalScore != null ? `<b>${st.evalScore} %</b>` : '—'}</td></tr></table></div></div>
    <div class="sub-card"><b>⚠️ Errores para repasar</b>${errs.length ? `<table>${errs.map(e => `<tr><td class="small">${esc(e.q)}</td><td class="small" style="color:var(--bad)">${esc(e.your)}</td><td class="small" style="color:var(--ok)">${esc(e.right)}</td></tr>`).join('')}</table>` : '<p class="muted">Sin errores. ¡Excelente!</p>'}</div>
    <div class="sub-card"><b>🧭 Recomendaciones</b><ul>${weak.length ? weak.map(s => `<li>Repite "${esc(s.title)}" (sacaste ${sc[s.id].score} %).</li>`).join('') : '<li>Vas muy bien. Mañana sube un poco la dificultad.</li>'}<li>Esta noche: escucha "${esc(L.song.title)}" otra vez de fondo (inmersión pasiva).</li><li>Mañana empezarás repasando tus tarjetas de vocabulario de hoy.</li></ul>
      <button class="btn" id="addVocabDay">🗂 Añadir las ${L.vocab.length} expresiones de hoy a mi repaso</button></div>
    <div class="sub-card"><b>🌅 Mañana</b><p>${esc(L.tomorrow)}</p></div>
    ${st.passed ? (st.finished ? `<a class="cta" href="#/hoy/${d + 1}">Ir al día ${d + 1} →</a>` : `<div class="row"><input type="number" id="dayMins" value="${sceneMins(L)}" style="width:90px"> min de estudio <button class="cta sm" id="finishDay">Terminar el día ${d} 🎉</button></div>`) : `<button class="cta sm" data-scene="eval" data-retry>↻ Repetir la evaluación</button>`}`;
}
V.hoy_after = arg => {
  const cur = pathDay(), d = +arg || cur, L = EM.lessons[d];
  if (!arg) history.replaceState(null, '', '#/hoy/' + d); // fija el día en la URL para no saltar al siguiente al aprobar
  if (!L) return wireGuided();
  const st = pState(d); st.sc ||= {};
  const main = $('#main'); wireDrills(main);
  $$('[data-scene]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (b.dataset.retry != null) { st.evalScore = null; st.passed = false; } curScene[d] = b.dataset.scene; route(); }));
  $$('.player').forEach(p => p.onclick = () => { p.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${p.dataset.vid}?autoplay=1&cc_load_policy=1&cc_lang_pref=en&hl=es&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; p.classList.add('on'); });
  $$('[data-cl]').forEach(c => c.onchange = () => { const s = (st.sc[curScene[d]] ||= {}); s.cl = $$('[data-cl]:checked').map(x => +x.dataset.cl); pKeep(d, st); });
  const sp = $('#spellIt'); if (sp) sp.onclick = () => { const n = $('#myName').value.trim(); if (!n) return toast('Escribe tu nombre'); S.settings.name = n; save(); const letters = n.toUpperCase().replace(/[^A-Z]/g, '').split(''); $('#spellOut').innerHTML = letters.map(c => `<button class="tile sm" data-say="${c}">${c}</button>`).join(''); $$('#spellOut [data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, 0.8)); speak(letters.join('. '), 0.7); };
  // evaluación
  onDrillComplete = (key) => {
    if (!key.startsWith(`${d}:eval:`)) return;
    const ek = Object.keys(DR).filter(x => x.startsWith(`${d}:eval:`)); if (!ek.every(drillDone)) return;
    let ok = 0, n = 0; ek.forEach(x => { const v = Object.values(DR[x].res); ok += v.filter(Boolean).length; n += v.length; (st.errs ||= []).unshift(...(DR[x].errs || [])); });
    const score = Math.round(ok / n * 100); st.evalScore = score; st.passed = score >= L.eval.pass; (st.scores ||= []).push({ date: today(), score });
    pKeep(d, st);
    $('#evalOut').innerHTML = `<div class="result ${st.passed ? 'pass' : 'fail'}">${patroMini(st.passed ? 'party' : 'sad')}<div class="big">${score} %</div><div>${st.passed ? `<b>¡Aprobado!</b> Desbloqueaste el día ${d + 1}.` : `<b>Aún no.</b> Necesitas ${L.eval.pass} %. Repasa las respuestas en rojo y vuelve a intentarlo.`}</div><button class="cta sm" data-go-sum>Ver mi resumen →</button></div>`;
    if (st.passed) burst($('#evalOut'));
    $('[data-go-sum]').onclick = () => { curScene[d] = 'done'; route(); };
  };
  const cs = $('[data-complete-scene]'); if (cs) cs.onclick = () => {
    const s = L.scenes.find(x => x.id === cs.dataset.completeScene);
    if (!st.sc[s.id]?.done) {
      const why = sceneComplete(L, s, d, st); if (why) return toast(why);
      const keys = Object.keys(DR).filter(x => x.startsWith(`${d}:${s.id}:`));
      const scores = keys.map(drillScore); const errs = keys.flatMap(x => DR[x].errs || []);
      st.sc[s.id] = { ...(st.sc[s.id] || {}), done: true, date: today(), score: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null, rate: s.rate ? +$(`input[name="rate-${s.id}"]:checked`).value : undefined };
      st.errs = [...errs, ...(st.errs || [])].slice(0, 30); pKeep(d, st); burst(cs);
    }
    const order = [...L.scenes.map(x => x.id), 'eval']; curScene[d] = order.slice(order.indexOf(s.id) + 1).find(id => id === 'eval' ? !st.passed : !st.sc[id]?.done) || 'eval';
    setTimeout(route, 450);
  };
  const av = $('#addVocabDay'); if (av) av.onclick = () => { let n = 0; L.vocab.forEach(([f, m]) => { if (addCard(f, m, { context: 'Día ' + d, day: 'p' + d })) n++; }); save(); toast(n ? `${n} expresiones añadidas a tu repaso` : 'Ya estaban en tu repaso'); };
  const fd = $('#finishDay'); if (fd) fd.onclick = () => { st.finished = true; st.finishedDate = today(); pKeep(d, st); logSession(+$('#dayMins').value || sceneMins(L), 'active', `Día ${d} (camino)`); L.vocab.forEach(([f, m]) => addCard(f, m, { context: 'Día ' + d, day: 'p' + d })); save(); toast('¡Día terminado! 🔥 Tu racha sigue'); burst(fd); setTimeout(route, 600); };
};
function burst(el) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect(), box = document.createElement('div'); box.className = 'burst'; box.style.left = (r.left + r.width / 2) + 'px'; box.style.top = (r.top + r.height / 2) + 'px';
  for (let i = 0; i < 16; i++) { const p = document.createElement('i'); const a = i / 16 * Math.PI * 2; p.style.setProperty('--x', Math.cos(a) * (50 + Math.random() * 40) + 'px'); p.style.setProperty('--y', Math.sin(a) * (50 + Math.random() * 40) + 'px'); p.style.background = ['#6fd08c', '#f4c95d', '#ff8a5c', '#a78bfa', '#fcd34d', '#f9a8d4'][i % 4]; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 900);
  const pop = document.createElement('div'); pop.className = 'pt-pop'; pop.setAttribute('aria-hidden', 'true'); pop.innerHTML = EM.Patroclo.svg('party'); document.body.appendChild(pop); setTimeout(() => pop.remove(), 2200);
}

// ── MI CAMINO: mapa A0 → C1 Pro y los 90 días
V.camino = () => {
  const cur = pathDay();
  const lvlOf = u => (EM.pathLevels.find(L => L.units.some(x => x[0] === u)) || {}).id;
  const curUnit = (pathInfo(cur) || [])[2];
  return `<div class="hero glass slim"><div class="hero-txt"><p class="kicker">MI CAMINO</p><h1>De cero absoluto a C2</h1><p class="lead">Todos los niveles están abiertos, del A0 al C2 (el más alto del Marco Común Europeo), más la especialización C1 Pro. Te recomendamos seguir el orden: cada unidad se apoya en la anterior. Cada nivel termina con un examen final y, si lo apruebas, con tu diploma.</p></div>${cube()}</div>
  <div class="levels">${EM.pathLevels.map(L => { const units = L.units; const idxCur = units.findIndex(u => u[0] === curUnit); const lvlCurIdx = EM.pathLevels.findIndex(x => x.id === lvlOf(curUnit)); const myIdx = EM.pathLevels.indexOf(L);
    return `<div class="lvl glass" style="--c:${L.color}"><div class="lvl-h"><a class="lvl-badge" href="#/nivel/${L.id}">${L.id === 'PRO' ? 'PRO' : L.id}</a><div><b>${esc(L.name)}</b><small>${esc(L.hours)} · ${units.length} unidades</small></div></div>
      <div class="units">${units.map((u, i) => { const st = UNITS()[u[0]]?.passed || myIdx < lvlCurIdx || (myIdx === lvlCurIdx && i < idxCur) ? 'done' : (myIdx === lvlCurIdx && i === idxCur) ? 'cur' : 'todo'; return `<a class="unit ${st}" href="#/unidad/${u[0]}" title="${esc(u[2] || '')}"><span>${st === 'done' ? '✓' : st === 'cur' ? '●' : '○'}</span><div><b>${u[0]} · ${esc(u[1])}</b>${u[2] ? `<small>${esc(u[2])}</small>` : ''}${i > 0 ? `<small class="pre">Recomendado antes: ${units[i - 1][0]}</small>` : ''}</div></a>`; }).join('')}</div><div class="row" style="margin-top:10px"><a class="btn sm" href="#/nivel/${L.id}">Abrir nivel ${L.id}</a><a class="btn sm" href="#/examen/${L.id}">📝 Examen</a>${examState()[L.id]?.best >= EM.examPass ? `<a class="btn sm ok" href="#/diploma/${L.id}">🎓 Diploma</a>` : ''}</div></div>`; }).join('')}</div>
  <div class="panel glass"><div class="panel-h"><h2>Tus primeros 90 días</h2><span class="small muted">Para quien empieza desde cero: A0 completo (días 1–24) y A1 (días 25–90). El programa completo hasta C1 Pro dura alrededor de 2 años a 75 min/día; es una estimación, no una promesa.</span></div>
    <div class="days90">${EM.path90.map(([dd, t, u, tag]) => { const done = PATH().l[dd]?.passed; const built = !!EM.lessons[dd]; return `<a class="d90 ${done ? 'done' : ''} ${dd === cur ? 'cur' : ''} ${tag ? 'tag-' + tag : ''}" href="#/hoy/${dd}"><b>${dd}</b><span>${esc(t)}</span><small>${u}${built ? ' · clase inmersiva' : ' · clase guiada'}</small></a>`; }).join('')}</div></div>`;
};



// ───────────── CLASES GUIADAS, NIVELES, EXÁMENES Y DIPLOMA ─────────────
const unitInfo = id => { for (const L of EM.pathLevels) { const u = L.units.find(x => x[0] === id); if (u) return { L, u }; } return null; };
const curLevelOf = L => (EM.levels || []).find(x => x.id === (L.id === 'PRO' ? 'C1' : L.id));
const UNITS = () => (PATH().u ||= {});
const examState = () => (S.exams ||= {});
// Clase guiada (versión base) para cualquier unidad o día que aún no tiene clase inmersiva propia
// Recursos concretos de cada unidad (solo enlaces ya verificados: biblioteca del currículo y videos de la clase del día 1)
const YTV = (t, id, ch) => ({ t, yt: 'https://www.youtube.com/watch?v=' + id, lessons: [ch] });
const D1V = { alpha: YTV('El alfabeto inglés con Gill (británico)', 'M_cW4wXH4aI', 'Learn English with Gill · engVid'), alphaUS: YTV('El alfabeto con acento americano', 'LnXUl2e2Np0', "Rachel's English"), nums: YTV('Números: pronunciación', 'CpW0O7uRLdg', 'English Like A Native (Anna)'), intro: YTV('Cómo presentarte: conversación real', 'I_tRSrPru94', 'BBC Learning English · Easy English Conversations') };
const UNIT_RES = {
  'A0.1': [D1V.alpha, D1V.alphaUS, 'Phonetics (IPA) básico'], 'A0.2': [D1V.intro], 'A0.3': [D1V.nums], 'A0.4': ['Verb to be', D1V.intro], 'A0.5': ['Verb to be', 'Questions and negatives'],
  'A0.6': ['Articles: a / an / the / Ø', 'There is / there are'], 'A0.7': ['Prepositions of time', D1V.nums], 'A0.8': ['Possessives', 'Have got / have'],
  'A1.1': ['Present simple'], 'A1.2': ['Questions and negatives'], 'A1.3': ['Present simple', 'Prepositions of time'], 'A1.4': ['Present simple', 'Countable & uncountable'],
  'A1.5': ['There is / there are', 'Prepositions of place'], 'A1.6': ['Modal verbs'], 'A1.7': ['Present continuous'], 'A1.8': ['Countable & uncountable'],
  'A1.9': ['Adjectives', 'Have got / have'], 'A1.10': ['Past simple (regular)'], 'A1.11': ['Past simple (regular)', 'Past simple (irregular)'], 'A1.12': ['Future forms'],
  'A2.1': ['Past continuous', 'Past simple (irregular)'], 'A2.2': ['Comparatives & superlatives'], 'A2.3': ['Adjectives & adverbs'], 'A2.4': ['Future forms'],
  'A2.5': ['Modal verbs'], 'A2.6': ['Present perfect'], 'A2.7': ['Present perfect', 'Present perfect vs past simple'], 'A2.8': ['Modal verbs'],
  'A2.9': ['Verbs + -ing or infinitive (básico)'], 'A2.10': ['Countable & uncountable'], 'A2.11': ['Zero, first, second conditional'], 'A2.12': ['Basic phrasal verbs', 'Infinitive of purpose'],
  'B1.1': ['Past perfect', 'Used to / be used to / get used to'], 'B1.2': ['Present perfect continuous', 'Present perfect vs past simple'], 'B1.3': ['Future continuous & perfect', 'Zero, first, second conditional'],
  'B1.4': ['Zero, first, second conditional', 'Wish / if only'], 'B1.5': ['Modals: obligation, permission, deduction'], 'B1.6': ['Passive voice'], 'B1.7': ['Reported speech'],
  'B1.8': ['Relative clauses'], 'B1.9': ['Gerunds & infinitives'], 'B1.10': ['Question tags & stative verbs'], 'B1.11': ['Noun phrases & possession'],
  'B1.12': ['Contrast & linking', 'Discourse markers'], 'B1.13': ['Collocations make/do/take/have', 'Phrasal verbs (200 frecuentes)'], 'B1.14': ['Discourse markers', 'Presentations'],
  'B2.1': ['Third & mixed conditionals'], 'B2.2': ['Modals of deduction (past)'], 'B2.3': ['Future continuous & perfect'], 'B2.4': ['Advanced passives'],
  'B2.5': ['Reporting verb patterns'], 'B2.6': ['Participle clauses'], 'B2.7': ['Inversion', 'Cleft sentences'], 'B2.8': ['Question tags & stative verbs'],
  'B2.9': ['Nuanced vocabulary', 'Modals of probability (matices)'], 'B2.10': ['Contrast & linking', 'Discourse markers'], 'B2.11': ['Nuanced vocabulary', 'Collocations make/do/take/have'],
  'B2.12': ['Essays & reports', 'Contrast (C1)'], 'B2.13': ['Business vocabulary I', 'Presentations'], 'B2.14': ['Phrasal verbs (200 frecuentes)', 'Word order & phrasal verbs (C1–C2)'],
  'C1.1': ['Inversion', 'Grammatical precision'], 'C1.2': ['Grammatical precision'], 'C1.3': ['Unreal time & hypotheses', 'Wish / if only'], 'C1.4': ['Modals of probability (matices)', 'Modals of deduction (past)'],
  'C1.5': ['Noun phrases & possession'], 'C1.6': ['Cleft sentences', 'Contrast (C1)'], 'C1.7': ['Nuanced vocabulary', 'Word order & phrasal verbs (C1–C2)'], 'C1.8': ['Professional negotiations', 'Nuanced vocabulary'],
  'C1.9': ['Essays & reports', 'Contrast (C1)'], 'C1.10': ['Essays & reports', 'Grammatical precision'], 'C1.11': ['Presentations', 'Discourse markers'], 'C1.12': ['Exam: C1 Advanced'],
  'C2.1': ['Nuanced vocabulary'], 'C2.2': ['Word order & phrasal verbs (C1–C2)'], 'C2.3': ['Modals of probability (matices)', 'Nuanced vocabulary'], 'C2.4': ['Word order & phrasal verbs (C1–C2)'],
  'C2.5': ['Presentations', 'Professional negotiations'], 'C2.6': ['Presentations', 'Grammatical precision'], 'C2.7': ['Essays & reports'], 'C2.8': ['Exam: C2 Proficiency'],
  'P.1': ['Essays & reports', 'Business vocabulary I'], 'P.2': ['Business vocabulary I', 'Discourse markers'], 'P.3': ['Presentations'], 'P.4': ['Professional negotiations'],
  'P.5': ['Professional negotiations', 'Business vocabulary I'], 'P.6': ['Business vocabulary I', 'Presentations'], 'P.7': ['Professional negotiations', 'Nuanced vocabulary'], 'P.8': ['Business vocabulary I'],
};
const findRes = t => { for (const l of EM.levels || []) for (const m of l.modules) for (const x of m.units) if (x.t === t && (x.yt || x.bc)) return x; return null; };
const unitRes = uid => (UNIT_RES[uid] || []).map(x => typeof x === 'string' ? findRes(x) : x).filter(Boolean);
const resRow = x => `<tr><td><b>${esc(x.t)}</b><br><small class="muted">${esc((x.lessons || []).join(' · '))}</small></td><td>${link(x.yt, '▶ Video')} ${link(x.bc, '📝 Ejercicios')}</td></tr>`;
function guidedHTML(key, unitId, title, tag) {
  const ui = unitInfo(unitId); if (!ui) return '';
  const { L, u } = ui, cl = curLevelOf(L), done = key.startsWith('d') ? pState(+key.slice(1)).passed : UNITS()[unitId]?.passed;
  const lvlName = L.id === 'PRO' ? 'C1 Pro (inglés profesional)' : L.id;
  const cando = u[2] || `Usar con seguridad: ${u[1]}.`;
  const clx = cl || (EM.levels || []).find(x => x.id === 'A1'), focus = unitRes(unitId), fset = new Set(focus.map(x => x.t)), res = (clx ? clx.modules.flatMap(m => m.units) : []).filter(x => (x.yt || x.bc) && !fset.has(x.t));
  const prompt = `Eres mi profesor de inglés, paciente y exigente. Mi nivel: ${lvlName}. Clase de hoy: "${title}" (unidad ${unitId}: ${u[1]}). Objetivo: ${cando}
Hazlo así, paso a paso, y espera mi respuesta en cada paso:
1) Explícame el tema en español, corto y claro, con 3 ejemplos en inglés y cómo se pronuncian.
2) Dame 10 frases o palabras clave del tema. Pídeme que las repita en voz alta.
3) Hazme 8 ejercicios de uno en uno. Corrige cada error y explica por qué.
4) Hagamos un juego de rol de 5 minutos usando el tema. Habla ${['A0', 'A1'].includes(L.id) ? 'muy despacio y con frases cortas' : 'a velocidad natural'}.
5) Termina con una prueba de 5 preguntas y dame mi nota en porcentaje y mis 3 errores principales.`;
  return `<div class="hero glass slim"><div class="hero-txt"><p class="kicker">${key.startsWith('d') ? 'DÍA ' + key.slice(1) + ' · ' : ''}${esc(unitId)} · NIVEL ${esc(L.id)}${tag === 'T' ? ' · PRUEBA DE UNIDAD' : tag === 'R' ? ' · REPASO' : tag === 'L' ? ' · PRUEBA DE NIVEL' : ''}</p><h1>${esc(title)}</h1>
  <p class="lead">🎯 Al terminar podrás: ${esc(cando)}</p><div class="hero-meta"><span>⏱ ~60 min</span><span>${done ? '✅ Completada' : '🔓 Abierta'}</span><span>Clase guiada</span></div>
  <p class="small muted">Esta es la versión guiada de la clase. La versión inmersiva (videos verificados, canción y ejercicios propios) se está preparando día a día.</p></div></div>
  ${tag === 'L' ? `<div class="card"><h3>🏁 Hoy toca la prueba de nivel</h3><p>Haz el examen final del nivel ${esc(L.id)}. Si sacas ${EM.examPass} % o más, desbloqueas tu diploma.</p><a class="cta sm" href="#/examen/${L.id}">Hacer el examen ${esc(L.id)} →</a></div>` : ''}
  <div class="panel glass"><div class="panel-h"><p class="kicker">PASO 1 · 20 MIN</p><h2>Aprende con tu tutor de IA (voz nativa)</h2></div>
    <p>Abre <b>ChatGPT</b> o <b>Gemini</b> en <b>modo voz</b> (hablan inglés nativo), pega estas instrucciones y sigue la clase hablando.</p>
    <pre class="prompt" id="gp-${key}">${esc(prompt)}</pre><button class="btn primary" data-copy="#gp-${key}">📋 Copiar instrucciones</button></div>
  ${focus.length || res.length ? `<div class="panel glass"><div class="panel-h"><p class="kicker">PASO 2 · 15 MIN</p><h2>${focus.length ? 'Teoría y ejercicios de esta clase' : 'Teoría y ejercicios del nivel ' + esc(clx.id)}</h2></div>${focus.length ? `<p class="small muted">Elegidos para el tema de hoy: mira el video y haz los ejercicios. British Council y YouTube, verificados.</p><table>${focus.map(resRow).join('')}</table>` : '<p class="small muted">Elige el recurso que corresponde al tema de hoy. Son de British Council y YouTube, verificados.</p>'}${res.length ? (focus.length ? `<details style="margin-top:10px"><summary class="small">Más recursos del nivel ${esc(clx.id)} (${res.length})</summary><table>${res.map(resRow).join('')}</table></details>` : `<table>${res.map(resRow).join('')}</table>`) : ''}</div>` : ''}
  <div class="panel glass"><div class="panel-h"><p class="kicker">PASO 3 · 10 MIN</p><h2>Escucha y pronunciación</h2></div><p>Practica en el <a href="#/pronuncia">laboratorio de pronunciación</a> (voz nativa americana o británica) y repasa tus <a href="#/vocabulary">tarjetas</a>. Luego graba la frase más difícil de la clase y compárala con el modelo.</p>${recorderHTML('g-' + key, title)}</div>
  <div class="panel glass"><div class="panel-h"><p class="kicker">PASO 4 · 10 MIN</p><h2>Produce: escribe y habla</h2></div><p>Escribe 5 frases propias usando el tema de hoy. Pégalas a tu tutor de IA para que las corrija y léelas en voz alta.</p><textarea id="gw-${key}" rows="5" placeholder="1. …">${esc((S.drafts || {})['g-' + key] || '')}</textarea></div>
  <div class="panel glass"><div class="panel-h"><p class="kicker">PASO 5 · 5 MIN</p><h2>¿Lo dominas?</h2></div>
    <label class="row"><input type="checkbox" class="gchk"> ${esc(cando)}</label><label class="row"><input type="checkbox" class="gchk"> Hice los ejercicios con el tutor y entendí mis errores.</label><label class="row"><input type="checkbox" class="gchk"> Dije y grabé frases del tema en voz alta.</label>
    <div class="row" style="margin-top:10px"><span>Nota de la prueba final del tutor:</span><input type="number" id="gs-${key}" min="0" max="100" style="max-width:110px" placeholder="%"> <button class="cta sm" id="gdone" data-gk="${key}" data-gu="${unitId}">Terminar clase</button></div>
    <p class="small muted">Para aprobar necesitas marcar las 3 casillas y sacar 70 % o más. Completar no es lo mismo que dominar: si sacas menos, repite los pasos 1 y 4.</p></div>`;
}
function wireGuided() {
  const b = $('#gdone'); if (!b) return;
  const key = b.dataset.gk, unitId = b.dataset.gu, ta = $('#gw-' + key);
  if (ta) ta.oninput = () => { (S.drafts ||= {})['g-' + key] = ta.value; save(); };
  b.onclick = () => {
    const sc = +$('#gs-' + key).value, checks = $$('.gchk').every(x => x.checked);
    if (!checks) return toast('Marca las 3 casillas cuando de verdad lo hayas hecho.');
    if (!(sc >= 0 && $('#gs-' + key).value !== '')) return toast('Escribe la nota que te dio el tutor en la prueba final.');
    if (sc < 70) return toast(`Sacaste ${sc} %. Repite los ejercicios con el tutor y vuelve a intentarlo: necesitas 70 %.`);
    const rec = { passed: true, score: sc, date: today(), self: true };
    if (key.startsWith('d')) pKeep(+key.slice(1), Object.assign(pState(+key.slice(1)), rec));
    UNITS()[unitId] = Object.assign(UNITS()[unitId] || {}, rec);
    logSession(60, 'active', key.startsWith('d') ? `Día ${key.slice(1)} (clase guiada)` : `Unidad ${unitId}`); save(); burst(b);
    toast('¡Clase completada!'); setTimeout(() => location.hash = key.startsWith('d') ? '#/hoy/' + (+key.slice(1) + 1) : '#/nivel/' + unitInfo(unitId).L.id, 900);
  };
}
const unitPack = uid => { const ps = (EM.vocabSets || []).find(x => x.id === uid); if (!ps) return ''; const have = new Set(S.vocab.map(v => norm(v.front))); const left = ps.items.filter(i => !have.has(norm(i[0]))).length;
  return `<div class="panel glass"><div class="panel-h"><h2>🗂 Vocabulario de esta unidad</h2><span class="small muted">Toca una palabra para oírla. Añádelas a tu repaso para no olvidarlas.</span></div><div class="pack-w">${ps.items.map(i => `<button class="chip-b" data-say="${esc(i[0].replace(/…/g, '').trim())}" title="${esc(i[1])}">${esc(i[0])} <small class="muted">· ${esc(i[1])}</small></button>`).join('')}</div><div class="row" style="margin-top:10px">${left ? `<button class="btn primary" data-upack="${ps.id}">+ Añadir ${left} palabras a mi repaso</button>` : '<span class="pill ok">✓ Ya están en tu repaso</span>'}<a class="btn" href="#/vocabulary">Ir al repaso →</a></div></div>`; };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-upack]'); if (!b) return; const ps = EM.vocabSets.find(x => x.id === b.dataset.upack); let n = 0; ps.items.forEach(([en, es, ex, exEs]) => { if (addCard(en, es, { example: ex, exampleEs: exEs, context: ps.id + ' · ' + ps.title, set: ps.id })) n++; }); save(); toast(`${n} palabras añadidas a tu repaso.`); route(); });
V.unidad = id => { const ui = unitInfo(id); if (!ui) return '<h1>Unidad no encontrada</h1>'; return `<p><a href="#/nivel/${ui.L.id}">← Nivel ${ui.L.id}</a></p>` + guidedHTML('u' + id.replace(/\W/g, '_'), id, ui.u[1], '') + unitPack(id); };
V.unidad_after = () => wireGuided();

V.nivel = id => {
  const L = EM.pathLevels.find(x => x.id === id) || EM.pathLevels[0], cl = curLevelOf(L), ex = examState()[L.id];
  const passedU = L.units.filter(u => UNITS()[u[0]]?.passed).length;
  return `<p><a href="#/camino">← Mi camino</a></p><div class="hero glass slim" style="--c:${L.color}"><div class="hero-txt"><p class="kicker">NIVEL ${esc(L.id)}${L.id === 'C2' ? ' · EL MÁS ALTO DEL MCER' : L.id === 'PRO' ? ' · ESPECIALIZACIÓN DESDE C1' : ''}</p><h1>${esc(L.id === 'PRO' ? L.name : L.id + ' · ' + L.name)}</h1>
   <p class="lead">${esc(L.hours)} · ${L.units.length} unidades · ${passedU} completadas</p>
   <div class="row"><a class="cta sm" href="#/examen/${L.id}">📝 Examen final ${esc(L.id)}</a>${ex?.best >= EM.examPass ? `<a class="cta sm" href="#/diploma/${L.id}">🎓 Mi diploma ${esc(L.id)}</a>` : `<span class="small muted">Diploma: aprueba el examen con ${EM.examPass} % o más${ex ? ` (tu mejor nota: ${ex.best} %)` : ''}.</span>`}</div></div></div>
  ${cl ? `<div class="grid g2"><div class="card"><h3>Al terminar este nivel puedes… (MCER)</h3><ul class="clean">${cl.cando.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h3>Criterios de dominio</h3><ul class="clean">${cl.mastery.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : ''}
  <div class="panel glass"><div class="panel-h"><h2>Unidades</h2><span class="small muted">Todas están abiertas. Te recomendamos hacerlas en orden: cada una se apoya en la anterior.</span></div>
   <div class="units">${L.units.map(u => { const p = UNITS()[u[0]]; return `<a class="unit ${p?.passed ? 'done' : ''}" href="#/unidad/${u[0]}"><span>${p?.passed ? '✓' : '○'}</span><div><b>${u[0]} · ${esc(u[1])}</b>${u[2] ? `<small>${esc(u[2])}</small>` : ''}${p?.passed ? `<small>Aprobada con ${p.score} % · ${p.date}</small>` : ''}</div></a>`; }).join('')}</div></div>
  ${cl ? `<details class="card"><summary><b>Temario detallado y recursos del nivel ${esc(cl.id)}</b></summary>${cl.modules.map(m => `<h3>${esc(m.name)}</h3><table>${m.units.map(u => `<tr><td><b>${esc(u.t)}</b></td><td>${esc((u.lessons || []).join(' · '))}</td><td>${link(u.yt, 'Video')} ${link(u.bc, 'Ejercicios')}</td></tr>`).join('')}</table>`).join('')}</details>` : ''}`;
};

const examOrder = (key, n) => shuffleSeed([...Array(n).keys()], parseInt(fnv(key).slice(0, 5), 16) % 233280 + 1).map(x => x[0]);
V.examen = id => {
  const items = EM.exams[id]; if (!items) return '<h1>Examen no disponible</h1>';
  const ex = examState()[id];
  return `<p><a href="#/nivel/${id}">← Nivel ${id}</a></p><div class="hero glass slim"><div class="hero-txt"><p class="kicker">EXAMEN FINAL · NIVEL ${esc(id)}</p><h1>Demuestra tu nivel ${esc(id)}</h1><p class="lead">${items.length} preguntas de gramática, vocabulario, uso natural, lectura y escucha. Para aprobar y obtener tu diploma necesitas ${EM.examPass} %.${ex ? ` Tu mejor nota: <b>${ex.best} %</b> (${ex.tries} intento${ex.tries > 1 ? 's' : ''}).` : ''}</p><p class="small muted">Hazlo sin ayuda ni traductor: el diploma solo vale si el resultado es real.</p></div></div>
  <div class="panel glass" id="examBox">${items.map(([q, opts, ans, type], i) => { const ord = examOrder(id + '#' + i, opts.length); return `<div class="q exq" data-i="${i}"><p><b>${i + 1}.</b> ${type === 'l' ? `🎧 Escucha y elige: <button class="play mini" data-say="${esc(q)}" aria-label="Escuchar">🔊</button><button class="play mini slow" data-say="${esc(q)}" data-rate="0.6" aria-label="Escuchar lento">🐢</button>` : esc(q)}</p><div class="opts">${ord.map(j => `<label><input type="radio" name="ex${i}" value="${j}"> ${esc(opts[j])}</label>`).join('')}</div><div class="small exfb"></div></div>`; }).join('')}
  <button class="cta" id="examGo">Entregar examen</button><div id="examOut"></div></div>`;
};
V.examen_after = id => {
  const b = $('#examGo'); if (!b) return;
  b.onclick = () => {
    const items = EM.exams[id]; let ok = 0, miss = 0;
    items.forEach(([q, opts, ans, type], i) => { const sel = $(`input[name="ex${i}"]:checked`); if (!sel) miss++; const good = sel && +sel.value === ans; if (good) ok++; const fb = $(`.exq[data-i="${i}"] .exfb`); fb.innerHTML = good ? '<span class="fb-ok">✔ Correcto</span>' : `<span class="fb-bad">✘ Respuesta correcta: ${esc(opts[ans])}${type === 'l' ? ` — se dijo: «${esc(q)}»` : ''}</span>`; });
    if (miss && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Entregar de todos modos'; return toast(`Te faltan ${miss} preguntas sin responder. Respóndelas o pulsa otra vez para entregar.`); }
    const pct = Math.round(ok / items.length * 100), st = examState()[id] ||= { best: 0, tries: 0 };
    st.tries++; st.last = pct; st.lastDate = today(); if (pct > st.best) { st.best = pct; st.date = today(); }
    (S.assess ||= []).push({ date: today(), kind: 'Examen ' + id, score: pct }); save();
    $('#examOut').innerHTML = `<div class="result ${pct >= EM.examPass ? 'pass' : 'fail'}">${patroMini(pct >= EM.examPass ? 'party' : 'sad')}<span class="big">${pct} %</span><div>${pct >= EM.examPass ? `<b>¡Aprobado!</b> Superaste el examen final del nivel ${esc(id)}.<br><a class="cta sm" href="#/diploma/${id}">🎓 Obtener mi diploma</a>` : `<b>Aún no.</b> Necesitas ${EM.examPass} %. Revisa las respuestas en rojo, repasa las unidades del nivel y vuelve a intentarlo.`}</div></div>`;
    if (pct >= EM.examPass) burst(b); b.disabled = true; $$('#examBox input').forEach(x => x.disabled = true);
  };
};

const certCode = (name, doc, lvl, date, score) => { const h = fnv([name, doc, lvl, date, score].join('|')).toUpperCase(); return `EM-${lvl}-${h.slice(0, 4)}-${h.slice(4)}`; };
V.diploma = id => {
  const L = EM.pathLevels.find(x => x.id === id), ex = examState()[id];
  if (!L) return '<h1>Nivel no encontrado</h1>';
  if (!(ex?.best >= EM.examPass)) return `<p><a href="#/nivel/${id}">← Nivel ${id}</a></p><div class="hero glass slim"><div class="hero-txt"><p class="kicker">DIPLOMA ${esc(id)}</p><h1>🔒 Aún no está disponible</h1><p class="lead">El diploma se emite cuando apruebas el examen final del nivel ${esc(id)} con ${EM.examPass} % o más.${ex ? ` Tu mejor nota es ${ex.best} %.` : ''}</p><a class="cta" href="#/examen/${id}">Ir al examen ${esc(id)} →</a></div></div>`;
  const c = S.settings.cert || {}, cl = curLevelOf(L);
  const ready = c.name && c.doc;
  const lvlTitle = id === 'PRO' ? 'C1 Pro · Inglés profesional' : `${id} · ${L.name}`;
  return `<p class="noprint"><a href="#/nivel/${id}">← Nivel ${id}</a></p>
  <div class="card noprint"><h3>Datos para tu diploma</h3><p class="small muted">Se guardan solo en este dispositivo y no se envían a ningún servidor.</p>
   <div class="grid g2"><label>Nombre completo<input type="text" id="cName" value="${esc(c.name || '')}" autocomplete="name" placeholder="Como quieres que aparezca"></label><label>Cédula o documento de identidad<input type="text" id="cDoc" value="${esc(c.doc || '')}" placeholder="Número de documento"></label></div>
   <div class="row" style="margin-top:10px"><button class="btn primary" id="cSave">Guardar y ver diploma</button>${ready ? '<button class="btn" id="cPrint">🖨️ Imprimir o guardar como PDF</button>' : ''}</div></div>
  ${ready ? `<div class="diploma" style="--c:${L.color}"><div class="dip-in">
    <div class="dip-top"><span class="logo">EM</span><div><b>English Mastery</b><small>Plataforma de autoaprendizaje · A0 → C2</small></div></div>
    <p class="dip-k">CERTIFICADO DE NIVEL</p><h2 class="dip-lvl">${esc(lvlTitle)}</h2>
    <p class="dip-t">Se certifica que</p><p class="dip-name">${esc(c.name)}</p><p class="dip-t">identificado(a) con documento N.º <b>${esc(c.doc)}</b>, superó el examen final del nivel <b>${esc(id === 'PRO' ? 'C1 Pro' : id)}</b> del Marco Común Europeo de Referencia (MCER) con una calificación de <b>${ex.best} %</b>, el ${esc(new Date(ex.date + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }))}.</p>
    ${cl ? `<div class="dip-can"><b>Lo que significa este nivel (MCER):</b><ul>${cl.cando.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="dip-foot"><div><span class="dip-sign">English Mastery</span><small>Programa A0 → C2</small></div><div class="dip-seal">${esc(id)}</div><div><b>${certCode(c.name, c.doc, id, ex.date, ex.best)}</b><small>Código de verificación</small></div></div>
    <p class="dip-note">Certificado interno de aprovechamiento emitido por la plataforma de autoaprendizaje English Mastery. No es un título oficial ni sustituye a los exámenes de certificación internacional (Cambridge, IELTS, TOEFL o EF SET).</p>
  </div></div>` : ''}`;
};
V.diploma_after = id => {
  const s = $('#cSave'); if (s) s.onclick = () => { const name = $('#cName').value.trim(), doc = $('#cDoc').value.trim(); if (!name || !doc) return toast('Escribe tu nombre completo y tu número de documento.'); S.settings.cert = { name, doc }; save(); route(); };
  const p = $('#cPrint'); if (p) p.onclick = () => window.print();
};

// ───────────── LABORATORIO DE PRONUNCIACIÓN ─────────────
const myTakes = {};
V.pronuncia = () => {
  const L = EM.pronLab || [];
  return `<div class="hero glass slim"><div class="hero-txt"><p class="kicker">PRONUNCIACIÓN NATIVA</p><h1>Laboratorio de pronunciación</h1>
  <p class="lead">Escucha el modelo, repítelo, practícalo por partes y compáralo con tu voz. La voz es una grabación neuronal en inglés nativo: <b>Ava</b> (inglés americano) o <b>Sonia</b> (inglés británico).</p>${accentToggle()}</div></div>
  <div class="card"><h3>Cómo practicar cada palabra</h3><p class="small">1) 🔊 Escucha. 2) 🐢 Escúchala lenta. 3) 🔁 Escúchala 3 veces y repite en voz alta en cada pausa. 4) Si es una frase, practícala <b>por partes</b>. 5) 🎙️ Dila y mira qué palabras entendió el reconocimiento de voz. 6) 🔴 Grábate y compara <b>modelo → tú</b>. El reconocimiento de voz usa el acento que elijas y solo funciona en Chrome o Edge.</p></div>
  <div class="pl-grid">${L.map((it, i) => `<div class="pl-card glass" data-pl="${i}">
    <div class="pl-top"><b class="pl-t">${esc(it.t)}</b><span class="pl-snd">${esc(it.snd)}</span></div>
    <div class="pl-ipa"><span class="ipa-us">/${esc(it.ipa[0])}/ <small>EE. UU.</small></span><span class="ipa-gb">/${esc(it.ipa[1])}/ <small>R. Unido</small></span>${it.syl ? ` · <span class="pl-syl">${esc(it.syl)}</span>` : ''}</div>
    <div class="pl-btns"><button class="btn sm" data-say="${esc(it.t)}">🔊 Escuchar</button><button class="btn sm" data-say="${esc(it.t)}" data-rate="0.6">🐢 Lento</button><button class="btn sm" data-rep="${i}">🔁 3 veces</button><button class="btn sm" data-cmp="${i}">↔ Comparar acentos</button></div>
    ${it.segs ? `<div class="pl-segs"><small>Por partes:</small>${it.segs.map(g => `<button class="chip-b" data-say="${esc(g)}" data-rate="0.6">🐢 ${esc(g)}</button>`).join('')}<button class="chip-b" data-say="${esc(it.t)}">▶ Todo junto</button></div>` : ''}
    <p class="pl-tip">💡 ${esc(it.tip)}</p>
    <div class="pl-you"><button class="btn sm primary" data-plmic="${i}">🎙️ Dilo y compara</button><button class="btn sm" data-plrec="${i}">🔴 Grábate</button><button class="btn sm hide" data-plab="${i}">▶ Modelo → tú</button></div>
    <div class="pl-out" aria-live="polite"></div></div>`).join('')}</div>
  <details class="card"><summary><b>Diagnóstico de voz de este dispositivo</b></summary><div id="voiceDiag" class="small" style="margin-top:8px">Cargando…</div></details>`;
};
V.pronuncia_after = () => {
  const L = EM.pronLab || [];
  const card = i => $(`[data-pl="${i}"]`);
  $$('[data-rep]').forEach(b => b.onclick = () => { const t = L[+b.dataset.rep].t; speakChain([{ t }, { t }, { t }], 1600); });
  $$('[data-cmp]').forEach(b => b.onclick = () => { const t = L[+b.dataset.cmp].t; speakChain([{ t, acc: 'us' }, { t, acc: 'gb' }], 900); toast('Primero americano (EE. UU.), después británico (R. Unido)'); });
  $$('[data-plmic]').forEach(b => b.onclick = () => {
    const i = +b.dataset.plmic, it = L[i], out = card(i).querySelector('.pl-out');
    out.innerHTML = '<span class="muted">Escuchando… habla ahora</span>'; b.classList.add('rec');
    listenOnce((said, err, alts) => {
      b.classList.remove('rec');
      if (err) return out.innerHTML = `<span class="muted">${esc(err)}</span>`;
      const r = checkSpeech(it.t, alts && alts.length ? alts : [said]), sc = r.score;
      out.innerHTML = `<div class="pl-res">${patroMini(sc >= 80 ? 'party' : sc >= 50 ? 'think' : 'sad')}<span class="score-pill ${sc >= 80 ? 'good' : sc >= 50 ? 'mid' : 'low'}">${sc} %</span> Entendí: «${esc(r.heard)}»</div><div class="pl-words">${speechWordsHTML(r)}</div><p class="small muted">${sc >= 80 ? '¡Muy bien! Un oyente nativo te entendería.' : 'Verde: bien. Amarillo: casi (revisa ese sonido). Rojo: no se entendió. Escucha el modelo lento, lee el consejo 💡 y vuelve a intentarlo.'} El reconocimiento mide si se te entiende; no evalúa tu acento.</p>`;
    }, t => out.innerHTML = `<span class="live">🎙️ ${esc(t)}…</span>`);
  });
  $$('[data-plrec]').forEach(b => b.onclick = async () => {
    const i = +b.dataset.plrec, c = card(i), out = c.querySelector('.pl-out');
    if (b._mr) { b._mr.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const mr = new MediaRecorder(stream), ch = [];
      mr.ondataavailable = e => ch.push(e.data);
      mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); b._mr = null; b.textContent = '🔴 Grabarme otra vez'; b.classList.remove('rec'); if (myTakes[i]) URL.revokeObjectURL(myTakes[i]); myTakes[i] = URL.createObjectURL(new Blob(ch, { type: mr.mimeType })); c.querySelector('[data-plab]').classList.remove('hide'); out.innerHTML = '<span class="small">Grabado. Pulsa <b>▶ Modelo → tú</b> para oír el modelo y justo después tu voz. ¿Suenan igual las vocales, el golpe de voz y la entonación?</span>'; };
      mr.start(); b._mr = mr; b.textContent = '⏹ Parar'; b.classList.add('rec'); out.innerHTML = '<span class="muted">Grabando… di la frase y pulsa Parar</span>';
      setTimeout(() => { if (b._mr === mr) mr.stop(); }, 8000);
    } catch (e) { out.innerHTML = '<span class="muted">No se pudo usar el micrófono: ' + esc(e.message) + '</span>'; }
  });
  $$('[data-plab]').forEach(b => b.onclick = () => { const i = +b.dataset.plab; if (myTakes[i]) speakChain([{ t: L[i].t }, { url: myTakes[i] }], 700); });
  const diag = () => { const v = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; const en = v.filter(x => /^en[-_]/i.test(x.lang)); $('#voiceDiag') && ($('#voiceDiag').innerHTML = `<p><b>Motor que usa la app:</b> audio grabado con voz neuronal inglesa (Microsoft Edge TTS, ${ACC() === 'gb' ? 'en-GB-SoniaNeural' : 'en-US-AvaNeural'}). No depende de las voces de tu dispositivo.</p><p><b>Voces del navegador (solo respaldo):</b> ${v.length ? v.map(x => esc(x.lang + ' · ' + x.name)).join('<br>') : 'ninguna'}</p><p>${en.length ? '✅ Tu navegador tiene voz inglesa para el respaldo.' : '⚠️ Tu navegador no tiene ninguna voz inglesa. Antes, la app leía el inglés con una de estas voces en español: esa era la causa de la mala pronunciación. Ahora nunca las usa para inglés.'}</p><p><b>Reconocimiento de voz:</b> ${(window.SpeechRecognition || window.webkitSpeechRecognition) ? 'disponible, configurado en ' + (ACC() === 'gb' ? 'en-GB' : 'en-US') : 'no disponible en este navegador (usa Chrome o Edge)'}.</p>`); };
  diag(); if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = diag;
};

// ───────────── 5. CALENDARIO ─────────────
V.calendar = () => {
  const cur = currentDay(), upto = Math.max(90, Math.ceil((cur + 10) / 30) * 30);
  const cells = []; for (let d = 1; d <= upto; d++) { const day = getDay(d); cells.push(`<a class="dcell ${isFinished(d) ? 'done' : ''} ${d === cur ? 'today' : ''} ${day.isReview ? 'rev' : ''} ${day.isEval ? 'ev' : ''}" href="#/${d <= 90 ? 'today' : 'lesson'}/${d}" style="text-decoration:none;color:inherit"><b>Día ${d}</b>${esc(day.title).slice(0, 38)}</a>`); }
  return `<h1>Calendario</h1><p class="sub">Verde: terminado · Morado: evaluación · Gris: repaso · Borde azul: hoy</p>
  <div class="grid g3"><div class="card"><h3>Plan de 30 días</h3><p class="small">Reconstruir bases A0–A2, rutina diaria, pronunciación desde el IPA, todos los tiempos básicos y entrada a B1. Día 30: evaluación comparada con el diagnóstico.</p></div>
  <div class="card"><h3>Plan de 60 días</h3><p class="small">Consolidar B1 (pasiva, estilo indirecto, relativas, condicionales) y tocar B2–C1 (inversión, cleft, participios, negociación). Día 60: evaluación + nuevo diagnóstico + EF SET.</p></div>
  <div class="card"><h3>Días 61–90</h3><p class="small">Discurso y fluidez: conectores avanzados, frases complejas, opinar, contar historias, reuniones, presentaciones y persuadir. Día 90: evaluación. Después, la academia genera clases del currículo B2 → C2.</p></div></div>
  <div class="card"><h3>Cómo se asignan los recursos cada día</h3><ul class="clean small"><li><b>Conectores:</b> 30 unidades, una nueva cada 3 días (de and/but/so a nevertheless/albeit). Lo que fallas vuelve como refuerzo.</li><li><b>Listening:</b> un video real por día (VOA y Bob the Canadian → BBC 6 Minute English, Vanessa, All Ears English → TED-Ed, TED, Learn English With TV Series), con el minuto exacto. El nivel se ajusta a tu comprensión.</li><li><b>Reading:</b> Aesop's Fables (días 1–21) → The Call of the Wild → Sherlock Holmes → The Great Gatsby, con capítulo y párrafos exactos.</li><li><b>Gramática y pronunciación:</b> la clase verificada de un profesor de tu biblioteca + ejercicios del British Council.</li></ul></div>
  <div class="card"><div class="daygrid">${cells.join('')}</div></div>
  <div class="grid g2"><div class="card"><h3>Plan semanal</h3><table>${EM.weekly.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Plan mensual</h3><ul class="clean">${EM.monthly.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Modalidades</h3><ul class="clean"><li><b>Día normal</b> (60–90 min): los 8 bloques.</li><li><b>Día ocupado</b> (30 min): vocabulario, gramática, speaking corto, repaso.</li><li><b>Día de emergencia</b> (15 min): solo vocabulario + repaso. Nunca cero.</li></ul><p class="small muted">La inmersión pasiva es aparte y flexible; no cuenta como estudio activo.</p></div></div>`;
};

// ───────────── 6–11. BIBLIOTECAS ─────────────
V.mentors = () => `<h1>Biblioteca de mentores</h1><p class="sub">Profesores seleccionados por especialidad. Todos gratuitos en YouTube. Enlaces verificados el 10-12-2026.</p>${useLegend}
  ${filterTabs('ment', ['todos', 'grammar', 'pronunciation', 'listening', 'speaking', 'vocabulary', 'writing', 'business', 'exams'])}
  <div class="grid g2" id="mentList">${EM.mentors.map(m => `<div class="card" data-areas="${m.areas.join(' ')}"><div class="act-head"><h3>${esc(m.name)}</h3><span class="pill">${m.level}</span></div><p>${useBadge([m.name.replace(/ \(.*\)$/, ''), m.name, ...m.videos.map(v => v[1])], true)}</p>
   <p class="small"><b>${esc(m.specialty)}</b> · Acento: ${esc(m.accent)}</p><p class="small"><b>Método:</b> ${esc(m.method)}</p><p class="small"><b>Por qué:</b> ${esc(m.why)}</p>
   <p class="small">${link(m.channel, 'Canal oficial')}${m.playlist ? ' · ' + esc(m.playlist) : ''}</p>
   ${m.videos.length ? `<p class="small"><b>Videos:</b></p><ul class="clean small">${m.videos.map(([t, u]) => `<li>${link(u, t)}</li>`).join('')}</ul>` : ''}
   ${m.extra.length ? `<p class="small"><b>Complementarios:</b> ${m.extra.map(([t, u]) => link(u, t)).join(' · ')}</p>` : ''}</div>`).join('')}</div>`;
V.mentors_after = () => wireFilter('ment', '#mentList > .card', (el, f) => f === 'todos' || el.dataset.areas.includes(f));
function filterTabs(id, opts) { return `<div class="tabs" data-ftabs="${id}">${opts.map((o, i) => `<button class="${i ? '' : 'on'}" data-f="${o}">${o}</button>`).join('')}</div>`; }
function wireFilter(id, sel, test) { $$(`[data-ftabs="${id}"] button`).forEach(b => b.onclick = () => { $$(`[data-ftabs="${id}"] button`).forEach(x => x.classList.remove('on')); b.classList.add('on'); $$(sel).forEach(el => el.classList.toggle('hide', !test(el, b.dataset.f))); }); }
const speedTxt = s => ['', 'lenta', 'normal-lenta', 'normal', 'rápida', 'muy rápida'][s];

V.youtube = () => { const cats = [...new Set(EM.youtube.map(y => y.cat))];
  return `<h1>Biblioteca de YouTube</h1><p class="sub">Inglés natural por temas. Elige por nivel: si entiendes menos del 60 %, baja; si más del 90 %, sube.</p>${useLegend}
  ${filterTabs('yt', ['todos', ...cats])}<div class="card"><table id="ytT"><tr><th>Canal</th><th>En tu ruta</th><th>Categoría</th><th>Nivel</th><th>Acento</th><th>Velocidad</th><th>Vocabulario</th><th>Ejercicio</th></tr>
  ${EM.youtube.map(y => `<tr data-cat="${esc(y.cat)}"><td>${link(y.url, y.name)}</td><td>${useBadge(['ch:' + y.name])}</td><td class="small">${esc(y.cat)}</td><td><span class="pill">${y.level}</span></td><td class="small">${esc(y.accent)}</td><td class="small">${speedTxt(y.speed)}</td><td class="small">${esc(y.vocab)}</td><td class="small">${esc(y.exercise)}</td></tr>`).join('')}</table></div>`; };
V.youtube_after = () => wireFilter('yt', '#ytT tr[data-cat]', (el, f) => f === 'todos' || el.dataset.cat === f);

V.music = () => { const cats = [...new Set(EM.music.map(m => m.cat))];
  return `<h1>Music Immersion</h1><p class="sub">Canciones elegidas por claridad y valor de aprendizaje, no por popularidad. Solo enlazamos videos oficiales; no copiamos letras (derechos de autor): léelas en el propio video o en LyricsTraining.</p>
  <div class="card"><h3>Método de 8 pasos</h3><ol class="clean">${EM.musicMethod.map(x => `<li>${esc(x.replace(/^PASO \d — /, ''))}</li>`).join('')}</ol>
  <div class="note">Ojo al registro: muchas letras son <b>poéticas</b> o <b>informales</b> (gonna, ain't, doble negación). Cada canción indica si sirve para conversación o NO para un contexto profesional.</div></div>
  ${filterTabs('mu', ['todos', ...cats])}<div class="card"><table id="muT"><tr><th>Canción</th><th>Nivel</th><th>Dificultad</th><th>Aprendes</th><th>Expresión</th><th>Registro</th><th>Actividad</th></tr>
  ${EM.music.map(m => `<tr data-cat="${esc(m.cat)}"><td>${link('https://www.youtube.com/watch?v=' + m.id, m.song)}<br><span class="small muted">${esc(m.artist)} · ${esc(m.cat)}</span></td><td><span class="pill">${m.level}</span></td><td>${'●'.repeat(m.diff)}${'○'.repeat(5 - m.diff)}</td><td class="small">${esc(m.vocab)}</td><td class="small">${esc(m.expr)}</td><td class="small">${esc(m.register)}</td><td class="small">${esc(m.activity)}</td></tr>`).join('')}</table>
  <p class="small">${link('https://www.lyricstraining.com/', 'LyricsTraining: practica con letra autorizada (rellenar huecos)')}</p></div>`; };
V.music_after = () => wireFilter('mu', '#muT tr[data-cat]', (el, f) => f === 'todos' || el.dataset.cat === f);

V.podcasts = () => `<h1>Podcasts, entrevistas y libros</h1><p class="sub">Progresión de claro y lento a nativo y rápido. Velocidad: 1 lenta → 5 muy rápida.</p>${useLegend}
  <div class="card"><h3>Lecturas de tu ruta de 90 días (capítulos asignados día a día)</h3><table>${[...new Set(EM.readingUnits.map(r => r.book))].map(bk => { const us = EM.readingUnits.filter(r => r.book === bk); return `<tr><td><b>${esc(bk)}</b><br><span class="small muted">${us.length} fragmentos · nivel ${esc(us[0].level)}</span></td><td>${link(us[0].url.split('#')[0], 'Project Gutenberg')}</td><td>${useBadge([bk.split(' (')[0]])}</td></tr>`; }).join('')}</table></div>
  <div class="card"><table><tr><th>Podcast</th><th>Nivel</th><th>Velocidad</th><th>Acento</th><th>Tipo</th><th>Nota</th></tr>${[...EM.podcasts].sort((a, b) => a.speed - b.speed).map(p => `<tr><td>${link(p.url, p.name)}</td><td><span class="pill">${p.level}</span></td><td>${p.speed}</td><td class="small">${esc(p.accent)}</td><td class="small">${esc(p.type)}</td><td class="small">${esc(p.note)}</td></tr>`).join('')}</table></div>
  <div class="grid g2"><div class="card"><h3>Audiolibros gratis y legales</h3>${EM.audiobooks.map(a => `<p>${link(a.url, a.name)}<br><span class="small muted">${esc(a.note)}</span></p>`).join('')}</div>
  <div class="card"><h3>Libros por nivel (dominio público)</h3><table>${EM.books.map(b => `<tr><td><span class="pill">${b.level}</span></td><td><b>${esc(b.title)}</b> ${useBadge([b.title.split(' — ')[0]], true)}<br><span class="small muted">${esc(b.why)}</span></td></tr>`).join('')}</table><p class="small muted">Búscalos en Project Gutenberg (texto) y LibriVox (audio).</p></div></div>`;

V.screen = () => `<h1>Películas y series</h1><p class="sub">La ficción NO siempre representa el inglés profesional ni el cotidiano: cada título indica qué lenguaje vas a encontrar. Usa la plataforma legal que tengas disponible en tu país.</p>
  <div class="grid g2"><div class="card"><h3>Progresión de subtítulos</h3><ol class="clean">${EM.subtitleSteps.map(s => `<li>${esc(s.replace(/^\d\. /, ''))}</li>`).join('')}</ol></div>
  <div class="card"><h3>Actividades (elige 2 por episodio)</h3><ul class="clean">${EM.screenActivities.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div></div>
  <div class="card"><table><tr><th>Nivel</th><th>Título</th><th>Lenguaje</th><th>Nota</th></tr>${EM.screen.map(s => `<tr><td><span class="pill">${s.level}</span></td><td><b>${esc(s.title)}</b></td><td class="small">${esc(s.lang)}</td><td class="small">${esc(s.note)}</td></tr>`).join('')}</table></div>`;

V.immersion = () => { const I = EM.immersion;
  return `<h1>Inmersión total: vivir en inglés</h1><p class="sub">Tres modos: pasivo (fondo), activo (atención) y producción (crear inglés).</p>
  <div class="card"><h3>A · Inmersión pasiva</h3><div class="note">${esc(I.passive.note)}</div><table>${I.passive.blocks.map(b => `<tr><td><span class="pill">${b.level}</span></td><td>${esc(b.what)}</td></tr>`).join('')}</table><p class="small">Registra estos minutos como <b>pasivos</b> en el Dashboard: se miden aparte del estudio.</p></div>
  <div class="card"><h3>B · Inmersión activa</h3><table><tr><th>Actividad</th><th>Objetivo</th><th>Evaluación</th></tr>${I.active.map(a => `<tr><td>${esc(a.act)}</td><td class="small">${esc(a.goal)}</td><td class="small">${esc(a.eval)}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>C · Producción diaria</h3>${I.production.map(p => `<h3><span class="pill">${p.level}</span></h3><ul class="clean">${p.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`; };

// ───────────── 12. LISTENING ─────────────
V.listening = () => `<h1>Listening Training</h1><p class="sub">Dictado con la voz del navegador + ruta de fuentes por nivel.</p>
  <div class="card"><h3>Dictado</h3><p class="small muted">Pulsa ▶, escribe exactamente lo que oyes y comprueba. Usa 🐢 para escuchar más lento.</p>
  ${EM.diag.dictation.map((d, i) => `<div class="q"><span class="pill gray">${d[0]}</span> <button class="btn sm" data-say="${esc(d[1])}">▶</button> <button class="btn sm" data-say="${esc(d[1])}" data-rate="0.7">🐢</button><input type="text" id="dt-${i}" style="margin-top:6px" autocomplete="off"><span class="small" id="dtf-${i}"></span></div>`).join('')}
  <button class="btn primary" id="dtCheck">Comprobar dictado</button> <span id="dtRes"></span></div>
  <div class="card"><h3>Ruta de listening (de claro a nativo)</h3><ol class="clean">${EM.listeningRotation.map(l => `<li>${link(l.url, l.src)} — <span class="small">${esc(l.how)}</span></li>`).join('')}</ol>
  <p class="small">Después: ${link('https://elllo.org/', 'ELLLO')} (muchos acentos), ${link('https://www.thisamericanlife.org/', 'This American Life')} y ${link('https://www.youtube.com/@BBCRadio4', 'BBC Radio 4')} (C2).</p></div>`;
V.listening_after = () => { $('#dtCheck').onclick = () => { let t = 0; EM.diag.dictation.forEach((d, i) => { const s = wordScore(d[1], $('#dt-' + i).value); t += s; $('#dtf-' + i).innerHTML = s >= 0.9 ? ' <span class="fb-ok">✔ ' + Math.round(s * 100) + '%</span>' : ` <span class="fb-bad">${Math.round(s * 100)}% — ${esc(d[1])}</span>`; }); $('#dtRes').innerHTML = `<b>${Math.round(t / EM.diag.dictation.length * 100)} %</b>`; }; };

// ───────────── 13. SPEAKING ─────────────
V.speaking = () => { const lvl = overallLevel() || 'B1';
  return `<h1>Speaking Training</h1><p class="sub">Habla todos los días. Graba, escucha, evalúa y compara con tus grabaciones antiguas (Mi progreso).</p>
  <div class="card"><h3>Grabadora libre</h3>${recorderHTML('free', 'Práctica libre')}</div>
  <div class="card"><h3>Conversación con IA (gratis: ChatGPT, Claude o Gemini)</h3>
   <p class="small">La IA <b>no te interrumpe</b>: primero hablas y, al escribir <span class="kbd">END</span>, recibes las correcciones ordenadas. En el móvil usa el modo de voz para practicar pronunciación.</p>
   <div class="row"><select id="aiKind" style="width:auto"><option value="conversation">Conversación libre</option><option value="negotiation">Negociación</option><option value="pitch">Pitch a inversor</option><option value="exam">Examen oral Cambridge</option></select>
   <select id="aiTopic" style="width:auto">${EM.speakingTopics.map(t => `<option>${esc(t.topic)}</option>`).join('')}</select><button class="btn sm" id="aiBuild">Generar prompt</button><button class="btn sm primary" data-copy="#aiOut">Copiar</button></div>
   <pre class="prompt" id="aiOut"></pre></div>
  <h2>Temas por nivel</h2><div class="grid g2">${EM.speakingTopics.map(t => `<div class="card"><div class="act-head"><h3>${esc(t.topic)}</h3><span class="pill">${t.level} · ${t.mins} min</span></div>
   <ul class="clean small">${t.qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul><p class="small"><b>Vocabulario:</b> ${esc(t.vocab.join(', '))}<br><b>Expresiones:</b> ${esc(t.expr.join(' · '))}<br><b>Gramática:</b> ${esc(t.grammar)}</p></div>`).join('')}</div>
  <div class="card"><h3>Criterios de evaluación</h3><ul class="clean">${EM.speakingCriteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`; };
V.speaking_after = () => { const build = () => { const k = $('#aiKind').value, t = $('#aiTopic').value; $('#aiOut').textContent = EM.aiPrompts[k].replace('{LEVEL}', overallLevel() || 'B1').replace('{TOPIC}', t).replace('{SERVICE}', '[describe tu servicio y precio]').replace('{BUSINESS}', '[describe tu empresa]').replace('{EXAM}', lvN(overallLevel() || 'B2') >= 5 ? 'C2 Proficiency' : 'C1 Advanced').replace('{PART}', '1'); }; $('#aiBuild').onclick = build; $('#aiKind').onchange = build; $('#aiTopic').onchange = build; build(); };

// ───────────── 14. PRONUNCIATION ─────────────
V.pronunciation = () => `<h1>Pronunciation</h1><p class="sub">${esc(EM.pronNote)}</p>
  <div class="card"><h3>Programa en 6 etapas</h3>${EM.pronProgram.map(s => `<h3>${esc(s.stage)}</h3><ul class="clean">${s.items.map(k => { const p = EM.pronVideos[k]; return `<li>${link('https://www.youtube.com/watch?v=' + p[2], p[0])} <span class="small muted">· ${esc(p[1])}</span></li>`; }).join('')}</ul>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>Pares mínimos</h3><p class="small muted">Escucha y repite. ¿Notas la diferencia?</p>${EM.minimalPairs.map(([a, b]) => `<div class="row" style="margin:4px 0"><button class="btn sm" data-say="${esc(a.split(' ')[0])}">🔊 ${esc(a)}</button><button class="btn sm" data-say="${esc(b.split(' ')[0])}">🔊 ${esc(b)}</button></div>`).join('')}</div>
  <div class="card"><h3>Shadowing diario (5 min)</h3><ol class="clean">${EM.shadowing.map(s => `<li>${esc(s.replace(/^\d\. /, ''))}</li>`).join('')}</ol><p class="small">Fuentes: 6 Minute English (con transcripción), TED Talks, ${link('https://youglish.com/', 'YouGlish')} para palabras sueltas.</p></div></div>
  <div class="card"><h3>Lee en voz alta (comprobación automática)</h3><p class="small muted">Funciona en Chrome con conexión. Si no está disponible, grábate y compárate con 🔊.</p>
  ${EM.diag.readAloud.map((r, i) => `<div class="q"><span class="pill gray">${r[0]}</span> ${esc(r[1])} <button class="btn sm" data-say="${esc(r[1])}">🔊</button> <button class="btn sm" data-ra="${i}">🎙️ Leer</button> <span class="small" id="raf-${i}"></span></div>`).join('')}</div>`;
V.pronunciation_after = () => wireReadAloud();
function wireReadAloud(store) {
  $$('[data-ra]').forEach(b => b.onclick = () => { const i = +b.dataset.ra, target = EM.diag.readAloud[i][1]; $('#raf-' + i).textContent = 'Escuchando…';
    listenOnce((said, err) => { if (err) return $('#raf-' + i).textContent = err; const s = wordScore(target, said); if (store) store[i] = s; $('#raf-' + i).innerHTML = `${s >= 0.8 ? '<span class="fb-ok">✔' : '<span class="fb-bad">✘'} ${Math.round(s * 100)}%</span> — entendí: "${esc(said)}"`; }); });
}

// ───────────── 15. VOCABULARY (SRS) ─────────────
let flip = false, vAnswer = null;
const VMODES = { see: ['👀 Ver', 'Lees la palabra en inglés y recuerdas qué significa.'], listen: ['🎧 Escuchar', 'Solo la oyes y escribes lo que entiendes. Entrena el oído.'], say: ['🗣️ Decir', 'Ves el significado y la dices en inglés con el micrófono.'] };
const vIndex = () => { if (vIndex.m) return vIndex.m; const m = {}; (EM.vocabSets || []).forEach(s => s.items.forEach(([en, es, ex, exEs]) => m[norm(en)] = { ex, exEs, set: s.id })); return vIndex.m = m; };
const cardInfo = c => Object.assign({}, vIndex()[norm(c.front)] || {}, c.example ? { ex: c.example, exEs: c.exampleEs } : {});
const cardStage = c => !c.reps ? ['Nueva', 'gray'] : c.interval >= 21 ? ['Consolidada', 'ok'] : ['Aprendiendo', ''];
const nextIn = (c, q) => { const x = { ...c }; grade(x, q); return x.interval === 0 ? 'hoy, otra vez' : x.interval === 1 ? 'mañana' : `en ${x.interval} días`; };
const sayText = t => String(t).replace(/…/g, '').trim();
const packLvl = () => S.settings.packLvl || ((EM.vocabSets || []).find(s => !S.vocab.some(v => v.set === s.id)) || { level: 'A0' }).level;
V.vocabulary = () => {
  const due = dueCards(), c = due[0], mode = S.settings.vmode || 'see', info = c ? cardInfo(c) : {};
  const mature = S.vocab.filter(x => x.interval >= 21).length, learning = S.vocab.filter(x => x.reps && x.interval < 21).length;
  const added = new Set(S.vocab.map(v => norm(v.front)));
  let front = '';
  if (c && !flip) {
    if (mode === 'see') front = `<div class="vc-word">${esc(c.front)}</div><button class="btn sm" data-say="${esc(sayText(c.front))}">🔊 Escuchar</button><p class="small muted">¿Qué significa? Dilo en voz alta antes de mirar.</p><button class="cta sm" id="show">Mostrar respuesta</button>`;
    if (mode === 'listen') front = `<div class="vc-listen"><button class="play big" data-say="${esc(sayText(c.front))}" id="vPlay" aria-label="Escuchar">🔊</button><button class="play big slow" data-say="${esc(sayText(c.front))}" data-rate="0.6" aria-label="Escuchar lento">🐢</button></div><input type="text" id="vType" autocomplete="off" autocapitalize="off" placeholder="Escribe lo que oyes" style="max-width:340px"><div class="row" style="justify-content:center"><button class="cta sm" id="vCheck">Comprobar</button><button class="btn" id="show">No lo sé</button></div><div id="vFb"></div>`;
    if (mode === 'say') front = `<div class="vc-mean">${esc(c.meaning)}</div><p class="small muted">Dilo en inglés.</p><div class="row" style="justify-content:center"><button class="cta sm" id="vMic">🎙️ Decirlo</button><button class="btn" id="show">Mostrar respuesta</button></div><div id="vFb"></div>`;
  }
  const back = c && flip ? `<div class="vc-word">${esc(c.front)} <button class="play mini" data-say="${esc(sayText(c.front))}" aria-label="Escuchar">🔊</button><button class="play mini slow" data-say="${esc(sayText(c.front))}" data-rate="0.6" aria-label="Lento">🐢</button></div>
    <div class="vc-mean">${esc(c.meaning)}</div>${vAnswer ? `<div class="vc-ans">${vAnswer}</div>` : ''}
    ${info.ex ? `<div class="vc-ex"><button class="play mini" data-say="${esc(info.ex)}" aria-label="Escuchar el ejemplo">🔊</button><div><b>${esc(info.ex)}</b>${info.exEs ? `<small>${esc(info.exEs)}</small>` : ''}</div></div>` : ''}
    <details class="vc-own"><summary>✍️ Escribe tu propia frase (recomendado: así se fija mejor)</summary><input type="text" id="own" value="${esc(c.own || '')}" placeholder="Write your own sentence…"></details>
    <p class="small muted" style="margin:12px 0 6px">¿Qué tal la recordaste?</p>
    <div class="grade-row"><button class="gbtn g0" data-g="0"><b>Otra vez</b><small>${nextIn(c, 0)}</small></button><button class="gbtn g3" data-g="3"><b>Difícil</b><small>${nextIn(c, 3)}</small></button><button class="gbtn g4" data-g="4"><b>Bien</b><small>${nextIn(c, 4)}</small></button><button class="gbtn g5" data-g="5"><b>Fácil</b><small>${nextIn(c, 5)}</small></button></div>` : '';
  return `<div class="hero glass slim"><div class="hero-txt"><p class="kicker">REPASO ESPACIADO</p><h1>Tu vocabulario</h1><p class="lead">Repasas cada palabra justo antes de olvidarla: primero mañana, luego en 3 días, después en una semana… Así se queda para siempre.</p>
    <div class="hero-meta"><span>📌 ${due.length} para hoy</span><span>🌱 ${learning} aprendiendo</span><span>🌳 ${mature} consolidadas</span><span>📚 ${S.vocab.length} en total</span></div></div>${cube({}, due.length ? 'happy' : 'party')}</div>
  <div class="panel glass vc-panel">
    <div class="tabs vmodes" role="tablist">${Object.entries(VMODES).map(([k, [n]]) => `<button data-vm="${k}" class="${mode === k ? 'on' : ''}" role="tab" aria-selected="${mode === k}">${n}</button>`).join('')}</div>
    <p class="small muted" style="text-align:center">${VMODES[mode][1]}</p>
    ${c ? `<div class="vcard">${flip ? back : front}</div><p class="small muted" style="text-align:center">Quedan ${due.length} por repasar hoy</p>` : `<div class="vcard done-v">${EM.Patroclo.svg('party')}<p><b>¡Listo por hoy!</b> No tienes repasos pendientes.</p><p class="small muted">Añade un paquete de palabras abajo o vuelve mañana.</p></div>`}
  </div>
  <div class="panel glass"><div class="panel-h"><h2>Paquetes de palabras por unidad</h2><span class="small muted">Cada palabra trae significado, ejemplo y audio nativo. Añade el paquete de la unidad que estás estudiando.</span></div>
    <div class="lvl-pick">${[...new Set((EM.vocabSets || []).map(s => s.level))].map(l => `<button data-pl-l="${l}" class="${l === packLvl() ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="packs">${(EM.vocabSets || []).filter(s => s.level === packLvl()).map(s => { const n = s.items.filter(i => added.has(norm(i[0]))).length; return `<div class="pack"><div class="pack-h"><span class="pill">${s.id}</span><b>${esc(s.title)}</b></div><div class="pack-w">${s.items.slice(0, 6).map(i => `<button class="chip-b" data-say="${esc(sayText(i[0]))}">${esc(i[0])}</button>`).join('')}${s.items.length > 6 ? `<small class="muted">+${s.items.length - 6}</small>` : ''}</div><div class="row"><button class="btn sm" data-packplay="${s.id}">▶ Escuchar todas</button>${n === s.items.length ? '<span class="pill ok">✓ Añadido</span>' : `<button class="btn sm primary" data-pack="${s.id}">+ Añadir ${s.items.length - n} palabras</button>`}</div></div>`; }).join('')}</div></div>
  <div class="panel glass"><div class="panel-h"><h2>Mis palabras</h2><input type="text" id="vf" placeholder="Buscar…" style="max-width:260px"></div>
    ${S.vocab.length ? `<div class="vlist" id="vt">${[...S.vocab].sort((a, b) => a.due.localeCompare(b.due)).map(v => { const [st, cl] = cardStage(v); return `<div class="vrow" data-s="${esc(norm(v.front + ' ' + v.meaning))}"><button class="play mini" data-say="${esc(sayText(v.front))}" aria-label="Escuchar">🔊</button><div class="vrow-t"><b>${esc(v.front)}</b><small>${esc(v.meaning)}</small></div><span class="pill ${cl}">${st}</span><small class="muted">${v.due <= today() ? 'hoy' : v.due}</small><button class="btn sm ghost" data-del="${v.id}" aria-label="Borrar">✕</button></div>`; }).join('')}</div>` : '<p class="muted">Aún no tienes palabras. Añade un paquete o termina una clase.</p>'}
    <details class="card" style="margin-top:12px"><summary><b>+ Añadir una expresión que oíste</b></summary><div class="grid g3" style="margin-top:8px">
     <div><label class="f">Expresión (inglés)</label><input type="text" id="nf"></div><div><label class="f">Significado</label><input type="text" id="nm"></div><div><label class="f">Ejemplo real (de dónde la oíste)</label><input type="text" id="ne"></div></div>
     <div class="row" style="margin-top:8px"><button class="btn primary" id="nadd">Añadir</button><a class="small" href="https://dictionary.cambridge.org/" target="_blank" rel="noopener">Cambridge Dictionary ↗</a><a class="small" href="https://youglish.com/" target="_blank" rel="noopener">Escúchala en videos reales (YouGlish) ↗</a></div>
     <p class="small muted">Las palabras que añadas tú no tienen audio grabado: la app usará una voz inglesa de tu navegador si existe. Para oírlas con nativos, usa YouGlish.</p></details></div>`;
};
V.vocabulary_after = () => {
  const c = dueCards()[0], mode = S.settings.vmode || 'see';
  $$('[data-vm]').forEach(b => b.onclick = () => { S.settings.vmode = b.dataset.vm; flip = false; vAnswer = null; save(); route(); });
  const reveal = () => { flip = true; route(); };
  const sh = $('#show'); if (sh) sh.onclick = reveal;
  if (c && !flip && mode !== 'say') setTimeout(() => speak(sayText(c.front)), 250);
  const ck = $('#vCheck'); if (ck) { const go = () => { const typed = $('#vType').value.trim(); if (!typed) return toast('Escribe lo que oíste'); const r = checkSpeech(sayText(c.front), [typed]); vAnswer = `Escribiste: «${esc(typed)}» — ${r.score >= 90 ? '✔ ¡Perfecto!' : r.score >= 70 ? '≈ Casi: revisa la ortografía.' : '✘ Escúchala otra vez.'}`; reveal(); }; ck.onclick = go; $('#vType').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => $('#vType').focus(), 50); }
  const mic = $('#vMic'); if (mic) mic.onclick = () => { const fb = $('#vFb'); mic.classList.add('rec'); fb.innerHTML = '<span class="live">🎙️ Escuchando…</span>'; listenOnce((said, err, alts) => { mic.classList.remove('rec'); if (err) return fb.innerHTML = `<span class="muted small">${esc(err)}</span>`; const r = checkSpeech(sayText(c.front), alts || [said]); vAnswer = `Dijiste: <span class="heard">${speechWordsHTML(r)}</span> <small>(${r.score} %)</small>`; reveal(); }, t => fb.innerHTML = `<span class="live">🎙️ ${esc(t)}…</span>`); };
  $$('[data-g]').forEach(b => b.onclick = () => { const own = $('#own') && $('#own').value.trim(); if (own) c.own = own; grade(c, +b.dataset.g); flip = false; vAnswer = null; save(); route(); });
  $$('[data-pack]').forEach(b => b.onclick = () => { const s = EM.vocabSets.find(x => x.id === b.dataset.pack); let n = 0; s.items.forEach(([en, es, ex, exEs]) => { if (addCard(en, es, { example: ex, exampleEs: exEs, context: s.id + ' · ' + s.title, set: s.id })) n++; }); save(); toast(n ? `${n} palabras añadidas. Empiezan a repasarse hoy.` : 'Ya tenías estas palabras.'); route(); });
  $$('[data-pl-l]').forEach(b => b.onclick = () => { S.settings.packLvl = b.dataset.plL; save(); route(); });
  $$('[data-packplay]').forEach(b => b.onclick = () => { const s = EM.vocabSets.find(x => x.id === b.dataset.packplay); speakChain(s.items.map(i => ({ t: sayText(i[0]) })), 900); });
  $('#nadd').onclick = () => { const f = $('#nf').value.trim(), m = $('#nm').value.trim(); if (!f || !m) return toast('Expresión y significado son obligatorios'); if (!addCard(f, m, { example: $('#ne').value })) return toast('Ya la tienes'); save(); toast('Añadida'); route(); };
  $$('[data-del]').forEach(b => b.onclick = () => { if (b.dataset.sure) { S.vocab = S.vocab.filter(v => v.id !== b.dataset.del); save(); route(); } else { b.dataset.sure = 1; b.textContent = '¿Borrar?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '✕'; } }, 2500); } });
  const vf = $('#vf'); if (vf) vf.oninput = e => { const q = norm(e.target.value); $$('#vt [data-s]').forEach(r => r.classList.toggle('hide', !r.dataset.s.includes(q))); };
};

// ───────────── Recursos por nivel ─────────────
const RES_LV = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const resLevel = () => S.settings.resLvl || overallLevel() || 'A1';
const resFits = (lvl, range) => lvl === 'A0' ? inRange('A1', range) && /A1|A0/.test(String(range)) : inRange(lvl, range);
const rSec = (id, icon, title, why, items) => items.length ? `<section class="res-sec" id="rs-${id}"><div class="res-sec-h"><span class="res-ic">${icon}</span><div><h2>${title}</h2><p class="small muted">${why}</p></div><span class="pill">${items.length}</span></div><div class="res-grid">${items.join('')}</div></section>` : '';
const resItem = (title, url, meta, body, extra = '') => `<article class="res-card">${url ? `<a class="res-t" href="${esc(url)}" target="_blank" rel="noopener">${esc(title)} <span aria-hidden="true">↗</span></a>` : `<b class="res-t">${esc(title)}</b>`}${meta ? `<div class="res-meta">${meta}</div>` : ''}${body ? `<p class="small">${body}</p>` : ''}${extra}</article>`;
const tag = t => t ? `<span class="tag">${esc(t)}</span>` : '';
V.recursos = () => {
  const lvl = resLevel(), L = (EM.levels || []).find(x => x.id === (lvl === 'A0' ? 'A1' : lvl));
  const grammar = L ? L.modules.flatMap(m => m.units.map(u => resItem(u.t, u.bc, tag(m.name) + tag('British Council'), esc((u.lessons || []).join(' · ')), u.yt ? `<a class="small" href="${esc(u.yt)}" target="_blank" rel="noopener">▶ Ver explicación en video ↗</a>` : ''))) : [];
  const low = lvl === 'A0' || lvl === 'A1', ear = low ? 'A2' : lvl, earNote = low ? ' <b>Son de A2:</b> al principio no entenderás todo y está bien; sirven para acostumbrar el oído.' : '';
  const mentors = EM.mentors.filter(m => resFits(lvl, m.level)).map(m => resItem(m.name, m.channel, tag(m.level) + tag(m.accent), `<b>${esc(m.specialty)}</b>. ${esc(m.why)}`));
  const yt = EM.youtube.filter(y => resFits(ear, y.level)).map(y => resItem(y.name, y.url, tag(y.level) + tag(y.accent) + tag(y.cat), `Aprendes: ${esc(y.vocab)}. <i>${esc(y.exercise)}</i>`));
  const pods = EM.podcasts.filter(p => resFits(ear, p.level)).map(p => resItem(p.name, p.url, tag(p.level) + tag(p.accent) + tag(p.type), esc(p.note)));
  const read = (EM.readingProgram || []).filter(r => resFits(ear, r.level)).map(r => resItem(r.what, r.url, tag(r.level), ''));
  const music = EM.music.filter(m => resFits(ear, m.level)).map(m => resItem(m.song + ' — ' + m.artist, 'https://www.youtube.com/watch?v=' + m.id, tag(m.level) + tag(m.register), `Aprendes: ${esc(m.vocab)}. <i>${esc(m.activity)}</i>`));
  const screen = EM.screen.filter(s => resFits(lvl, s.level)).map(s => resItem(s.title, '', tag(s.level), `${esc(s.lang)}. ${esc(s.note)}`));
  const books = EM.books.filter(b => resFits(lvl, b.level)).map(b => resItem(b.title, '', tag(b.level), esc(b.why)));
  const free = [...EM.audiobooks.map(a => resItem(a.name, a.url, '', esc(a.note))), ...EM.tools.map(([n, u]) => resItem(n, u, '', ''))];
  const total = grammar.length + mentors.length + yt.length + pods.length + read.length + music.length + screen.length + books.length;
  return `<div class="hero glass slim"><div class="hero-txt"><p class="kicker">BIBLIOTECA ORDENADA</p><h1>Recursos para tu nivel</h1><p class="lead">Solo lo que te sirve ahora. Todo es gratuito, real y verificado: canales oficiales, British Council y materiales de dominio público.</p>
    <div class="lvl-pick" role="tablist" aria-label="Nivel">${RES_LV.map(x => `<button data-rl="${x}" class="${x === lvl ? 'on' : ''}" role="tab" aria-selected="${x === lvl}">${x}</button>`).join('')}</div>
    <p class="small muted">${total} recursos para ${lvl}${lvl === 'A0' ? ' (se muestran los de inicio absoluto y A1)' : ''}. Cambia el nivel cuando subas.</p></div>${cube({}, 'think')}</div>
  <nav class="res-jump">${[['gram', '📘 Gramática', grammar], ['prof', '👩‍🏫 Profesores', mentors], ['yt', '📺 Canales', yt], ['pod', '🎧 Podcasts', pods], ['read', '📖 Lectura', read], ['mus', '🎵 Música', music], ['scr', '🎬 Series', screen], ['book', '📚 Libros', books]].filter(x => x[2].length).map(([id, n]) => `<a href="javascript:void 0" data-jump="rs-${id}">${n}</a>`).join('')}</nav>
  ${rSec('gram', '📘', 'Gramática del nivel, paso a paso', 'En orden: lee la explicación del British Council, mira el video y haz sus ejercicios.', grammar)}
  ${rSec('prof', '👩‍🏫', 'Profesores recomendados', 'Elige uno o dos y síguelos; no hace falta verlos a todos.', mentors)}
  ${rSec('yt', '📺', 'Canales para escuchar inglés real', 'Un video corto al día. Primero sin subtítulos, luego con subtítulos en inglés.' + earNote, yt)}
  ${rSec('pod', '🎧', 'Podcasts', 'Para el bus, la cocina o caminar. Repite en voz baja lo que oigas.' + earNote, pods)}
  ${rSec('read', '📖', 'Lectura', 'Lee una vez por la idea general y otra por el detalle. Anota 5 expresiones en tu repaso.', read)}
  ${rSec('mus', '🎵', 'Música', 'Videos oficiales. Las letras léelas en el propio video o en LyricsTraining.' + earNote, music)}
  ${rSec('scr', '🎬', 'Series y películas', 'Búscalas en tu plataforma de streaming con audio y subtítulos en inglés.', screen)}
  ${rSec('book', '📚', 'Libros', 'Busca ediciones graduadas (readers) de tu nivel, o el texto libre en Project Gutenberg.', books)}
  <details class="panel glass"><summary><b>🧰 Herramientas y bibliotecas gratuitas</b> <span class="small muted">(tests de nivel, correctores, audiolibros)</span></summary><div class="res-grid" style="margin-top:12px">${free.join('')}</div></details>`;
};
V.recursos_after = () => {
  $$('[data-rl]').forEach(b => b.onclick = () => { S.settings.resLvl = b.dataset.rl; save(); route(); });
  $$('[data-jump]').forEach(a => a.onclick = () => { const t = document.getElementById(a.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
};

// ───────────── 16–17. READING / WRITING ─────────────
V.reading = () => `<h1>Reading</h1><p class="sub">Un texto al día de tu nivel. Lee una vez por la idea general, otra por el detalle, y anota 5 expresiones.</p>
  <div class="card"><table><tr><th>Nivel</th><th>Qué leer</th><th></th></tr>${EM.readingProgram.map(r => `<tr><td><span class="pill">${r.level}</span></td><td>${esc(r.what)}</td><td>${link(r.url, 'Abrir')}</td></tr>`).join('')}</table></div>
  <h2>Práctica con textos de la academia</h2>${EM.diag.reading.map((t, ti) => `<div class="card"><h3>${esc(t.title)} <span class="pill">${t.level}</span></h3><p>${esc(t.text)}</p>${t.qs.map((q, qi) => mcq(`rp${ti}-${qi}`, q[0], q[1])).join('')}<button class="btn sm primary" data-rp="${ti}">Comprobar</button> <span id="rpr-${ti}"></span></div>`).join('')}`;
V.reading_after = () => $$('[data-rp]').forEach(b => b.onclick = () => { const ti = +b.dataset.rp, t = EM.diag.reading[ti]; let ok = 0; t.qs.forEach((q, qi) => { const v = $(`input[name="rp${ti}-${qi}"]:checked`); if (v && +v.value === q[2]) ok++; markMcq(`rp${ti}-${qi}`, q[2]); }); $('#rpr-' + ti).innerHTML = `<b>${ok}/${t.qs.length}</b>`; });
function mcq(name, q, opts) { return `<div class="q"><div>${esc(q)}</div><div class="opts">${opts.map((o, i) => `<label><input type="radio" name="${name}" value="${i}">${esc(o)}</label>`).join('')}</div></div>`; }
function markMcq(name, right) { $$(`input[name="${name}"]`).forEach(inp => { const l = inp.parentElement; l.classList.remove('right', 'wrong'); if (+inp.value === right) l.classList.add('right'); else if (inp.checked) l.classList.add('wrong'); }); }

V.writing = () => `<h1>Writing</h1><p class="sub">${esc(EM.writingNote)}</p>
  <div class="card"><table><tr><th>Nivel</th><th>Qué escribir</th><th></th></tr>${EM.writingProgram.map(r => `<tr><td><span class="pill">${r.level}</span></td><td>${esc(r.what)}</td><td>${link(r.url, 'Guía y modelos')}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Escritorio</h3><input type="text" id="wTitle" placeholder="Tema o título"><textarea id="wBody" style="min-height:220px;margin-top:8px" placeholder="Write here…"></textarea>
  <div class="row" style="margin-top:6px"><span class="small muted" id="wc">0 palabras</span><button class="btn sm primary" id="wKeep">Guardar en mi historial</button><button class="btn sm" id="wAI">Copiar prompt de corrección IA</button>${link('https://writeandimprove.com/', 'Write & Improve')}</div></div>
  <div class="card"><h3>Mis textos</h3>${(S.drafts.texts || []).slice().reverse().map(t => `<details><summary>${t.date} · ${esc(t.title || 'Sin título')} · ${t.words} palabras</summary><p style="white-space:pre-wrap">${esc(t.body)}</p></details>`).join('') || '<p class="muted">Aún no hay textos.</p>'}</div>`;
V.writing_after = () => { const b = $('#wBody'); b.oninput = () => $('#wc').textContent = `${b.value.trim().split(/\s+/).filter(Boolean).length} palabras`;
  $('#wKeep').onclick = () => { if (!b.value.trim()) return; (S.drafts.texts ||= []).push({ date: today(), title: $('#wTitle').value, body: b.value, words: b.value.trim().split(/\s+/).length }); save(); toast('Guardado'); route(); };
  $('#wAI').onclick = () => navigator.clipboard.writeText(EM.aiPrompts.correction.replace('{LEVEL}', overallLevel() || 'B1').replace('{TEXT}', b.value)).then(() => toast('Copiado')); };

V.professional = () => `<h1>Inglés para tu futuro profesional</h1><p class="sub">Primero la base lingüística; la complejidad sube con tu nivel.</p>
  <div class="card"><h3>Vocabulario por área</h3><table>${EM.professional.vocab.map(([a, w]) => `<tr><td><b>${a}</b></td><td class="small">${esc(w)}</td><td><button class="btn sm" data-pv="${esc(a)}">+ al repaso</button></td></tr>`).join('')}</table></div>
  <div class="card"><h3>Simulaciones</h3><table><tr><th>Nivel</th><th>Simulación</th><th>Cómo</th></tr>${EM.professional.sims.map(s => `<tr><td><span class="pill">${s.level}</span></td><td>${esc(s.sim)}</td><td><a href="#/speaking">Prompt de IA: ${s.prompt}</a></td></tr>`).join('')}</table></div>
  <div class="grid g3"><div class="card"><h3>Reuniones</h3>${link('https://www.youtube.com/watch?v=NEKZFA7L7Lg', 'Oxford Online English: meetings')}</div><div class="card"><h3>Presentaciones</h3>${link('https://www.youtube.com/watch?v=fzIxD1jXn44', 'Oxford Online English: presentations')}</div><div class="card"><h3>Negociación</h3>${link('https://www.youtube.com/watch?v=-3mFnAk9sbw', 'Oxford Online English: negotiation')}</div></div>`;
V.professional_after = () => $$('[data-pv]').forEach(b => b.onclick = () => { const row = EM.professional.vocab.find(v => v[0] === b.dataset.pv); let n = 0; row[1].split(', ').forEach(w => { if (addCard(w, '(busca el significado en el Cambridge Dictionary)', { context: row[0], register: 'negocios' })) n++; }); save(); toast(`${n} añadidas. Completa su significado al repasarlas.`); });

// ───────────── 18. EVALUACIONES ─────────────
const ASSESS = {
  diag: { name: 'Diagnóstico integral', parts: ['external', 'grammar', 'vocabulary', 'natural', 'reading', 'listening', 'pronunciation', 'speaking', 'writing'], wp: 'diag' },
  m30: { name: 'Evaluación mensual · día 30', parts: ['cumul', 'grammar', 'vocabulary', 'reading', 'listening', 'pronunciation', 'speaking', 'writing', 'external'], wp: 'm30', range: [1, 28] },
  m60: { name: 'Evaluación · día 60', parts: ['cumul', 'grammar', 'vocabulary', 'natural', 'reading', 'listening', 'pronunciation', 'speaking', 'writing', 'external'], wp: 'm60', range: [31, 58] },
  monthly: { name: 'Evaluación mensual (después del día 60)', parts: ['grammar', 'vocabulary', 'natural', 'reading', 'listening', 'pronunciation', 'speaking', 'writing', 'external'], wp: 'm60' },
};
const PART_NAMES = { external: 'Test oficial externo', grammar: 'Grammar', vocabulary: 'Vocabulary', natural: 'Inglés natural', reading: 'Reading', listening: 'Listening', pronunciation: 'Pronunciation', speaking: 'Speaking + Fluency', writing: 'Writing', cumul: 'Quiz acumulativo' };
let A = null; // evaluación en curso
V.assess = arg => {
  if (arg && ASSESS[arg]) return assessRunner(arg);
  const hist = [...S.assess].reverse();
  return `<h1>Evaluaciones</h1><p class="sub">Completar un módulo no es dominarlo. Aquí se mide qué puedes hacer de verdad, competencia por competencia.</p>
  <div class="grid g2">${Object.entries(ASSESS).map(([k, a]) => `<div class="card"><h3>${a.name}</h3><p class="small">${a.parts.map(p => PART_NAMES[p]).join(' · ')}</p><a class="btn primary" href="#/assess/${k}">Empezar</a></div>`).join('')}</div>
  <div class="card"><h3>Calendario de evaluación</h3><table>
   <tr><td><b>Diaria</b></td><td>Quiz de 3 preguntas + nota del British Council en cada clase.</td></tr>
   <tr><td><b>Semanal</b></td><td>Día 7 de cada semana: quiz con todas las preguntas de la semana + grabación de 3 min.</td></tr>
   <tr><td><b>Mensual</b></td><td>Días 30 y 60 (y cada 30 después): evaluación completa + EF SET.</td></tr>
   <tr><td><b>Trimestral</b></td><td>Examen de práctica oficial gratuito de Cambridge: ${link('https://www.cambridgeenglish.org/exams-and-tests/advanced/preparation/', 'C1 Advanced')} · ${link('https://www.cambridgeenglish.org/exams-and-tests/proficiency/preparation/', 'C2 Proficiency')}. Speaking de referencia: ${link('https://www.youtube.com/watch?v=5nGESyDgmdw', 'C1 real')} · ${link('https://www.youtube.com/watch?v=_Bx_x-gvLw0', 'C2 real')}.</td></tr>
   <tr><td><b>Acumulativa</b></td><td>El repaso activo de cada clase vuelve a preguntarte temas de hace 1, 3, 7, 14 y 30 días.</td></tr></table></div>
  <h2>Historial y comparación</h2>${hist.length ? compareTable() : '<p class="muted">Sin evaluaciones aún.</p>'}`;
};
function compareTable() {
  const list = [...S.assess].sort((a, b) => a.date.localeCompare(b.date));
  return `<div class="card" style="overflow-x:auto"><table><tr><th>Competencia</th>${list.map(a => `<th>${a.date}<br>${esc(ASSESS[a.kind]?.name.split('·')[0] || a.kind)}</th>`).join('')}</tr>
  ${EM.skills.map(s => `<tr><td><b>${s.name}</b></td>${list.map(a => { const r = a.results[s.id]; return `<td>${r ? `<span class="pill">${r.level}</span> ${r.score != null ? `<span class="small muted">${r.score}%</span>` : ''}` : '—'}</td>`; }).join('')}</tr>`).join('')}
  <tr><td><b>Quiz acumulativo</b></td>${list.map(a => `<td>${a.results.cumul ? a.results.cumul.score + ' %' : '—'}</td>`).join('')}</tr>
  <tr><td><b>EF SET</b></td>${list.map(a => `<td>${a.results.external?.efset ?? '—'}</td>`).join('')}</tr></table></div>`;
}
function assessRunner(kind) {
  const cfg = ASSESS[kind];
  if (!A || A.kind !== kind) A = S.drafts['assess_' + kind] || { kind, part: cfg.parts[0], ans: {}, rub: {}, ra: {}, cumulItems: null };
  if (cfg.range && !A.cumulItems) { const pool = []; for (let d = cfg.range[0]; d <= cfg.range[1]; d++) EM.plan60[d - 1].quiz.forEach(q => pool.push({ ...q, from: d })); A.cumulItems = pool.sort(() => Math.random() - 0.5).slice(0, 20); }
  const p = A.part;
  return `<h1>${cfg.name}</h1><p class="sub">Tu avance se guarda solo. Haz las partes en el orden que quieras; al final pulsa "Calcular y guardar".</p>
  <div class="tabs">${cfg.parts.map(x => `<button class="${x === p ? 'on' : ''}" data-part="${x}">${PART_NAMES[x]}</button>`).join('')}</div>
  <div class="card">${partHTML(p, cfg)}</div>
  <div class="row"><button class="btn ok" id="aFinish">Calcular y guardar resultados</button><button class="btn danger" id="aReset">Empezar de nuevo</button></div>`;
}
function partHTML(p, cfg) {
  const D = EM.diag;
  const mc = (key, arr) => arr.map((it, i) => `<div class="q"><span class="pill gray">${it[0]}</span> ${esc(it[1])}<div class="opts">${it[2].map((o, j) => `<label><input type="radio" name="${key}-${i}" value="${j}" ${A.ans[key + '-' + i] === j ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div></div>`).join('');
  if (p === 'external') return `<h3>Test oficial externo (recomendado)</h3><p>Haz el ${link('https://www.efset.org/', 'EF SET')} (gratis, 50 min, mide reading y listening con nota 0–100) y escribe tu nota. Opcional: ${link('https://www.cambridgeenglish.org/test-your-english/general-english/', 'Cambridge Test your English')}.</p><div class="row"><label>EF SET:</label><input type="number" min="0" max="100" data-x="efset" value="${A.ans.efset ?? ''}" style="width:90px"><label>Cambridge (nivel):</label><select data-x="camb" style="width:auto"><option value="">—</option>${LV.slice(1).map(l => `<option ${A.ans.camb === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div><p class="small muted">EF SET: 1–30 A1 · 31–40 A2 · 41–50 B1 · 51–60 B2 · 61–70 C1 · 71–100 C2.</p>`;
  if (p === 'grammar') return `<h3>Grammar — ${D.grammar.length} preguntas de A1 a C2</h3><p class="small muted">Si no sabes, no adivines: deja en blanco.</p>` + mc('g', D.grammar);
  if (p === 'vocabulary') return `<h3>Vocabulary</h3>` + mc('v', D.vocabulary);
  if (p === 'natural') return `<h3>Comprensión de inglés natural</h3>` + mc('n', D.natural);
  if (p === 'reading') return D.reading.map((t, ti) => `<h3>${esc(t.title)} <span class="pill">${t.level}</span></h3><p>${esc(t.text)}</p>${t.qs.map((q, qi) => `<div class="q">${esc(q[0])}<div class="opts">${q[1].map((o, j) => `<label><input type="radio" name="r${ti}-${qi}" value="${j}" ${A.ans[`r${ti}-${qi}`] === j ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div></div>`).join('')}`).join('');
  if (p === 'listening') return `<h3>Listening 1 · Dictado</h3><p class="small muted">Cada frase se puede escuchar <b>2 veces como máximo</b>. Escribe lo que oigas.</p>${D.dictation.map((d, i) => `<div class="q"><span class="pill gray">${d[0]}</span> <button class="btn sm" data-play2="${i}">▶ Escuchar</button> <span class="small muted" id="pc-${i}"></span><input type="text" data-x="dict-${i}" value="${esc(A.ans['dict-' + i] || '')}" autocomplete="off" style="margin-top:5px"></div>`).join('')}
    <h3>Listening 2 · Comprensión</h3><p class="small muted">Se lee <b>una sola vez</b> a velocidad normal. No mires el texto.</p>${D.listening.map((t, ti) => `<div class="q"><span class="pill gray">${t.level}</span> <button class="btn sm" data-play1="${ti}">▶ Escuchar (1 vez)</button>${t.qs.map((q, qi) => `<div style="margin-top:6px">${esc(q[0])}<div class="opts">${q[1].map((o, j) => `<label><input type="radio" name="l${ti}-${qi}" value="${j}" ${A.ans[`l${ti}-${qi}`] === j ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div></div>`).join('')}</div>`).join('')}`;
  if (p === 'pronunciation') return `<h3>Pronunciation · Leer en voz alta</h3><p class="small muted">Pulsa 🎙️ y lee la frase (Chrome). Si no funciona, usa solo la rúbrica.</p>${D.readAloud.map((r, i) => `<div class="q"><span class="pill gray">${r[0]}</span> ${esc(r[1])} <button class="btn sm" data-ra="${i}">🎙️ Leer</button> <span class="small" id="raf-${i}">${A.ra[i] != null ? Math.round(A.ra[i] * 100) + '%' : ''}</span></div>`).join('')}<h3>Rúbrica</h3>${rubricHTML('pronunciation')}`;
  if (p === 'speaking') return `<h3>Speaking · 2 minutos</h3><p>Tema: <b>"Tell me about your work, a challenge you are facing and what you would do if you had unlimited resources."</b></p>${recorderHTML('assess-' + A.kind, 'Evaluación ' + A.kind)}<p class="small muted">Escúchate y elige en cada criterio la descripción que MEJOR te describe (sé honesto). Si quieres una segunda opinión, haz la conversación con IA y pídele el nivel MCER.</p>${rubricHTML('speaking')}`;
  if (p === 'writing') return `<h3>Writing</h3><p><b>${esc(EM.writingPrompts[cfg.wp])}</b></p><textarea data-x="wtext" style="min-height:200px">${esc(A.ans.wtext || '')}</textarea><p class="small">Pega el texto en ${link('https://writeandimprove.com/', 'Write & Improve')} y anota el nivel que te da:</p><select data-x="wi" style="width:auto"><option value="">—</option>${LV.slice(1).map(l => `<option ${A.ans.wi === l ? 'selected' : ''}>${l}</option>`).join('')}</select><h3>Rúbrica</h3>${rubricHTML('writing')}`;
  if (p === 'cumul') return `<h3>Quiz acumulativo (20 preguntas de los días ${cfg.range.join('–')})</h3>${A.cumulItems.map((it, i) => `<div class="q">${i + 1}. ${esc(it.q)} <span class="pill gray">día ${it.from}</span><input type="text" data-x="cu-${i}" value="${esc(A.ans['cu-' + i] || '')}" autocomplete="off" style="max-width:320px;margin-top:5px"></div>`).join('')}`;
  return '';
}
function rubricHTML(kind) { return EM.rubrics[kind].map((c, ci) => `<div class="q"><b>${esc(c.crit)}</b><div class="opts">${c.opts.map(([l, t]) => `<label><input type="radio" name="rub-${kind}-${ci}" value="${l}" ${A.rub[`${kind}-${ci}`] === l ? 'checked' : ''}><b>${l}</b> ${esc(t)}</label>`).join('')}</div></div>`).join(''); }
V.assess_after = arg => {
  if (!arg || !ASSESS[arg]) return;
  const persist = () => { S.drafts['assess_' + arg] = A; save(); };
  $$('[data-part]').forEach(b => b.onclick = () => { A.part = b.dataset.part; persist(); route(); });
  $$('#main input[type=radio]').forEach(r => r.onchange = () => { if (r.name.startsWith('rub-')) A.rub[r.name.slice(4)] = r.value; else A.ans[r.name] = +r.value; persist(); });
  $$('[data-x]').forEach(i => i.oninput = i.onchange = () => { A.ans[i.dataset.x] = i.value; persist(); });
  $$('[data-play2]').forEach(b => b.onclick = () => { const i = +b.dataset.play2; A.plays = A.plays || {}; A.plays[i] = (A.plays[i] || 0) + 1; if (A.plays[i] > 2) return toast('Ya la escuchaste 2 veces'); speak(EM.diag.dictation[i][1]); $('#pc-' + i).textContent = `${A.plays[i]}/2`; persist(); });
  $$('[data-play1]').forEach(b => b.onclick = () => { const i = +b.dataset.play1; A.plays1 = A.plays1 || {}; if (A.plays1[i]) return toast('Solo se escucha una vez'); A.plays1[i] = 1; speak(EM.diag.listening[i].text, 1); persist(); });
  wireReadAloud(A.ra);
  $$('[data-ra]').forEach(b => { const o = b.onclick; b.onclick = () => { o(); setTimeout(persist, 6000); }; });
  $('#aReset').onclick = () => { if (!confirm('¿Borrar las respuestas de esta evaluación?')) return; delete S.drafts['assess_' + arg]; A = null; save(); route(); };
  $('#aFinish').onclick = () => { const res = scoreAssessment(arg); S.assess.push({ id: uid(), kind: arg, date: today(), results: res }); delete S.drafts['assess_' + arg]; A = null; save(); toast('Resultados guardados'); location.hash = '#/assess'; };
};
function levelFromMC(items, key) { // nivel más alto con ≥60 % sin saltar niveles
  let lvl = 'A0', tot = 0, ok = 0, answered = 0;
  for (const L of LV.slice(1)) {
    const idx = items.map((it, i) => [it, i]).filter(([it]) => it[0] === L); if (!idx.length) continue;
    const good = idx.filter(([it, i]) => A.ans[`${key}-${i}`] === it[3]).length;
    tot += idx.length; ok += good; answered += idx.filter(([, i]) => A.ans[`${key}-${i}`] != null).length;
    if (good / idx.length >= 0.6) lvl = L; else break;
  }
  return answered ? { level: lvl, score: Math.round(items.filter((it, i) => A.ans[`${key}-${i}`] === it[3]).length / items.length * 100) } : null;
}
const medianLevel = arr => { const v = arr.filter(Boolean).map(lvN).sort((a, b) => a - b); return v.length ? LV[v[Math.floor((v.length - 1) / 2)]] : null; };
function scoreAssessment(kind) {
  const D = EM.diag, R = {};
  const g = levelFromMC(D.grammar, 'g'); if (g) R.grammar = g;
  const v = levelFromMC(D.vocabulary, 'v'); if (v) R.vocabulary = v;
  const n = levelFromMC(D.natural, 'n'); if (n) R.natural = n;
  // reading
  const rd = D.reading.map((t, ti) => [t.level, t.qs.filter((q, qi) => A.ans[`r${ti}-${qi}`] === q[2]).length / t.qs.length, t.qs.some((q, qi) => A.ans[`r${ti}-${qi}`] != null)]);
  if (rd.some(x => x[2])) { let lvl = 'A1'; for (const [L, s] of rd) { if (s >= 0.66) lvl = L; else break; } R.reading = { level: lvl, score: Math.round(rd.reduce((a, x) => a + x[1], 0) / rd.length * 100) }; }
  // listening: dictado (≥0.8 por frase) + comprensión
  const dict = D.dictation.map((d, i) => [d[0], A.ans['dict-' + i] ? wordScore(d[1], A.ans['dict-' + i]) : 0, !!A.ans['dict-' + i]]);
  if (dict.some(x => x[2])) {
    let lvl = 'A0';
    for (const L of LV.slice(1)) { const it = dict.filter(x => x[0] === L); if (!it.length) continue; if (it.filter(x => x[1] >= 0.8).length / it.length >= 0.5) lvl = L; else break; }
    const comp = D.listening.filter((t, ti) => t.qs.some((q, qi) => A.ans[`l${ti}-${qi}`] != null)).map(t => { const ti = D.listening.indexOf(t); return [t.level, t.qs.filter((q, qi) => A.ans[`l${ti}-${qi}`] === q[2]).length]; });
    const b1 = comp.find(c => c[0] === 'B1'), c1 = comp.find(c => c[0] === 'C1');
    if (b1 && b1[1] < 2 && lvN(lvl) > lvN('A2')) lvl = 'A2';
    if (c1 && c1[1] >= 2 && lvl === 'B2') lvl = 'C1';
    if (c1 && c1[1] < 2 && lvN(lvl) >= lvN('C1')) lvl = 'B2';
    R.listening = { level: lvl, score: Math.round(dict.reduce((a, x) => a + x[1], 0) / dict.length * 100) };
  }
  // pronunciación
  const pr = EM.rubrics.pronunciation.map((c, ci) => A.rub[`pronunciation-${ci}`]);
  const raVals = Object.entries(A.ra || {}); let raLvl = null;
  if (raVals.length) { raLvl = 'A1'; for (let i = 0; i < D.readAloud.length; i++) { if ((A.ra[i] || 0) >= 0.8) raLvl = D.readAloud[i][0]; else break; } }
  const pl = medianLevel([...pr, raLvl]); if (pl) R.pronunciation = { level: pl, score: raVals.length ? Math.round(raVals.reduce((a, [, s]) => a + s, 0) / raVals.length * 100) : null };
  // speaking + fluidez
  const sp = EM.rubrics.speaking.map((c, ci) => A.rub[`speaking-${ci}`]);
  const sl = medianLevel(sp); if (sl) R.speaking = { level: sl, score: null };
  if (sp[2]) R.fluency = { level: sp[2], score: null };
  // writing
  const wr = EM.rubrics.writing.map((c, ci) => A.rub[`writing-${ci}`]);
  const wl = medianLevel([...wr, A.ans.wi]); if (wl) R.writing = { level: wl, score: null, words: (A.ans.wtext || '').trim().split(/\s+/).filter(Boolean).length };
  // externo
  if (A.ans.efset || A.ans.camb) { const e = +A.ans.efset; R.external = { efset: A.ans.efset || null, camb: A.ans.camb || null, level: e ? (e <= 30 ? 'A1' : e <= 40 ? 'A2' : e <= 50 ? 'B1' : e <= 60 ? 'B2' : e <= 70 ? 'C1' : 'C2') : A.ans.camb }; }
  // acumulativo
  if (A.cumulItems) { let ok = 0; A.cumulItems.forEach((it, i) => { const val = norm(A.ans['cu-' + i] || ''); const good = it.a.map(norm).includes(val) || (val === '' && it.a.map(norm).some(a => ['nada', '-', 'none'].includes(a))); if (good) ok++; addScore(it.from, good ? 100 : 0, 'cumul'); }); R.cumul = { score: Math.round(ok / A.cumulItems.length * 100) }; }
  return R;
}

// ───────────── 19. ESTADÍSTICAS ─────────────
V.stats = () => {
  const weeks = []; for (let w = 0; w < 8; w++) { const to = addDays(today(), -7 * w), from = addDays(to, -6); const f = s => s.date >= from && s.date <= to; weeks.push({ from, to, a: S.sessions.filter(s => s.kind === 'active' && f(s)).reduce((x, s) => x + s.mins, 0), p: S.sessions.filter(s => s.kind === 'passive' && f(s)).reduce((x, s) => x + s.mins, 0) }); }
  const maxW = Math.max(60, ...weeks.map(w => w.a + w.p));
  const st = { dominado: 0, 'en consolidación': 0, 'completado (no dominado)': 0 }; for (let d = 1; d <= 60; d++) { const [s] = masteryStatus(d); if (s in st) st[s]++; }
  return `<h1>Estadísticas</h1><p class="sub">Horas reales medidas, separando estudio activo de exposición pasiva.</p>
  <div class="grid g4"><div class="card"><div class="stat">${hfmt(minsBy('active'))}<small>estudio activo total</small></div></div><div class="card"><div class="stat">${hfmt(minsBy('passive'))}<small>inmersión pasiva total</small></div></div>
  <div class="card"><div class="stat">${streak()} 🔥<small>racha actual</small></div></div><div class="card"><div class="stat">${S.vocab.length}<small>expresiones · ${S.vocab.filter(x => x.interval >= 21).length} consolidadas</small></div></div></div>
  <div class="card"><h3>Últimas 8 semanas</h3>${weeks.reverse().map(w => `<div class="skillrow"><span class="small">${w.from.slice(5)} → ${w.to.slice(5)}</span><div class="bar" style="display:flex"><span style="width:${w.a / maxW * 100}%;border-radius:0"></span><span style="width:${w.p / maxW * 100}%;background:#9fb4ee;border-radius:0"></span></div><span class="small">${Math.round((w.a + w.p) / 6) / 10} h</span></div>`).join('')}<p class="small muted">Azul oscuro: activo · Azul claro: pasivo.</p></div>
  <div class="grid g3"><div class="card"><div class="stat">${st.dominado}<small>temas dominados (≥ 80 % en 2 momentos)</small></div></div><div class="card"><div class="stat">${st['en consolidación']}<small>en consolidación</small></div></div><div class="card"><div class="stat">${st['completado (no dominado)']}<small>completados pero NO dominados</small></div></div></div>
  <div class="card"><h3>Estado de los 60 días</h3><table><tr><th>Día</th><th>Tema</th><th>Estado</th><th>Notas</th></tr>${EM.plan60.filter(d => !d.isReview && !d.isEval).map(d => { const [s, c] = masteryStatus(d.day); return `<tr><td>${d.day}</td><td><a href="#/lesson/${d.day}">${esc(d.title)}</a></td><td><span class="pill ${c}">${s}</span></td><td class="small">${(S.mastery[d.day] || []).map(x => x.score + '%').join(' · ')}</td></tr>`; }).join('')}</table></div>`;
};

// ───────────── 20. ERRORES ─────────────
V.errors = () => { const cats = ['grammar', 'vocabulary', 'pronunciation', 'spelling', 'naturalness', 'register'];
  return `<h1>Registro de errores</h1><p class="sub">Lo que más se repite es lo que más hay que corregir. Revisa esta lista cada domingo.</p>
  <div class="card"><div class="grid g3"><div><label class="f">Lo que dije/escribí (mal)</label><input type="text" id="ew"></div><div><label class="f">Forma correcta</label><input type="text" id="er"></div><div><label class="f">Por qué</label><input type="text" id="ey"></div></div>
  <div class="row" style="margin-top:8px"><select id="ec" style="width:auto">${cats.map(c => `<option>${c}</option>`).join('')}</select><button class="btn primary" id="eadd">Añadir error</button></div></div>
  <div class="card"><table><tr><th>Veces</th><th>Error</th><th>Correcto</th><th>Por qué</th><th>Tipo</th><th></th></tr>${[...S.errors].sort((a, b) => b.times - a.times).map(e => `<tr><td><b>${e.times}</b></td><td style="color:var(--bad)">${esc(e.wrong)}</td><td style="color:var(--ok)">${esc(e.right)}</td><td class="small">${esc(e.why)}</td><td><span class="pill gray">${e.cat}</span></td><td class="row"><button class="btn sm" data-inc="${e.id}">+1</button><button class="btn sm" data-card="${e.id}">→ tarjeta</button><button class="btn sm danger" data-edel="${e.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Sin errores registrados todavía.</td></tr>'}</table></div>
  <div class="card"><h3>Los 10 errores típicos de hispanohablantes</h3><ul class="clean small"><li>Olvidar la -s: he work → he works</li><li>I have 25 years → I am 25</li><li>People is → people are</li><li>depend of → depend on</li><li>explain me → explain to me</li><li>The life is hard → Life is hard</li><li>I live here since 2020 → I have lived here since 2020</li><li>actually ≠ actualmente (currently)</li><li>a car red → a red car</li><li>eschool → school</li></ul></div>`; };
V.errors_after = () => {
  $('#eadd').onclick = () => { const w = $('#ew').value.trim(), r = $('#er').value.trim(); if (!w || !r) return toast('Escribe el error y la forma correcta'); const ex = S.errors.find(e => norm(e.wrong) === norm(w)); if (ex) ex.times++; else S.errors.push({ id: uid(), date: today(), wrong: w, right: r, why: $('#ey').value, cat: $('#ec').value, times: 1 }); save(); route(); };
  $$('[data-inc]').forEach(b => b.onclick = () => { S.errors.find(e => e.id === b.dataset.inc).times++; save(); route(); });
  $$('[data-card]').forEach(b => b.onclick = () => { const e = S.errors.find(x => x.id === b.dataset.card); addCard(e.right, `En vez de: "${e.wrong}". ${e.why}`, { context: 'Registro de errores', register: e.cat }); save(); toast('Añadida al repaso espaciado'); });
  $$('[data-edel]').forEach(b => b.onclick = () => { if (!confirm('¿Borrar?')) return; S.errors = S.errors.filter(e => e.id !== b.dataset.edel); save(); route(); });
};

// ───────────── 21. MI PROGRESO ─────────────
V.progress = () => { const recs = [...S.recordings].reverse();
  return `<h1>Mi progreso</h1><p class="sub">Tu avance, tus grabaciones y tus copias de seguridad.</p>
  <div class="grid g4"><div class="card"><div class="stat">${streak()} 🔥<small>días seguidos</small></div></div><div class="card"><div class="stat">${hfmt(minsBy('active'))}<small>estudio activo total</small></div></div><div class="card"><div class="stat">${Object.values(PATH().l).filter(x => x.passed).length}<small>días aprobados del camino</small></div></div><div class="card"><div class="stat">${S.vocab.length}<small>expresiones en tu repaso</small></div></div></div>
  <div class="card"><h3>Más detalles</h3><div class="row"><a class="btn" href="#/level">Mi nivel por competencia</a><a class="btn" href="#/stats">Estadísticas</a><a class="btn" href="#/errors">Registro de errores</a><a class="btn" href="#/dashboard">Panel anterior</a></div><p class="small muted">La biblioteca de recursos (mentores, música, podcasts, series) ya no está en el menú: cada día te asigna lo que necesitas. Si quieres consultarla completa: <a href="#/mentors">mentores</a> · <a href="#/music">música</a> · <a href="#/podcasts">podcasts y libros</a> · <a href="#/youtube">canales</a> · <a href="#/screen">series y películas</a>.</p></div>
  <div class="card"><h3>Grabaciones (compara la primera con la última)</h3>${recs.length ? `<table>${recs.map(r => `<tr><td>${r.date}</td><td>${esc(r.topic)}</td><td>${r.secs} s</td><td><button class="btn sm" data-play="${r.id}">▶</button> <button class="btn sm danger" data-rdel="${r.id}">✕</button></td></tr>`).join('')}</table><div id="player"></div>` : '<p class="muted">Aún no hay grabaciones.</p>'}</div>
  <div class="card"><h3>Evaluaciones</h3>${S.assess.length ? compareTable() : '<p class="muted">Sin evaluaciones.</p>'}</div>
  <div class="card"><h3>Clases terminadas</h3><table><tr><th>Día</th><th>Tema</th><th>Fecha</th><th>Modo</th><th>Estado</th></tr>${Object.entries(S.days).filter(([, v]) => v.finished).map(([d, v]) => { const [s, c] = masteryStatus(+d); return `<tr><td>${d}</td><td>${esc(getDay(+d).title)}</td><td>${v.finishedDate}</td><td>${v.mode || ''}</td><td><span class="pill ${c}">${s}</span></td></tr>`; }).join('') || '<tr><td colspan="5" class="muted">Ninguna todavía.</td></tr>'}</table></div>
  <div class="card"><h3>Copia de seguridad</h3><p class="small">Todo se guarda en este navegador. Si borras los datos del navegador, se pierde. Descarga una copia cada semana (las grabaciones de audio no se incluyen).</p>
  <div class="row"><button class="btn primary" id="exp">⬇ Descargar copia</button><label class="btn">⬆ Restaurar copia<input type="file" id="imp" accept=".json" class="hide"></label><button class="btn danger" id="wipe">Borrar todo</button></div></div>`; };
V.progress_after = () => {
  $$('[data-play]').forEach(b => b.onclick = async () => { const blob = await idb.get(b.dataset.play); $('#player').innerHTML = blob ? `<audio controls autoplay src="${URL.createObjectURL(blob)}" style="width:100%;margin-top:10px"></audio>` : '<p class="muted">Audio no encontrado.</p>'; });
  $$('[data-rdel]').forEach(b => b.onclick = async () => { if (!confirm('¿Borrar esta grabación?')) return; await idb.del(b.dataset.rdel); S.recordings = S.recordings.filter(r => r.id !== b.dataset.rdel); save(); route(); });
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `english-mastery-copia-${today()}.json`; a.click(); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.days) throw 0; if (!confirm('¿Reemplazar tus datos actuales por esta copia?')) return; S = Object.assign(blank(), d); save(); toast('Copia restaurada'); route(); } catch { toast('Archivo no válido'); } }); };
  $('#wipe').onclick = () => { if (prompt('Esto borra TODO tu progreso. Escribe BORRAR para confirmar.') !== 'BORRAR') return; S = blank(); save(); route(); };
};

route();
})();
