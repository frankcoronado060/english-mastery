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
const blank = () => ({ v: 1, created: today(), days: {}, mastery: {}, sessions: [], vocab: [], errors: [], assess: [], recordings: [], drafts: {}, broken: {}, settings: { mode: 'normal' }, timer: null, gen: {} });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar: ' + e.message); } };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }

// ───────────── Voz (TTS) ─────────────
function speak(text, rate = 0.95) {
  if (!('speechSynthesis' in window)) return toast('Tu navegador no tiene voz sintética.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate;
  const v = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  u.voice = v.find(v => /natural|online/i.test(v.name) && /US|GB/.test(v.lang)) || v.find(v => v.lang === 'en-US') || v[0] || null;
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
function listenOnce(cb) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return cb(null, 'Tu navegador no permite reconocimiento de voz. Usa Chrome o evalúate con la rúbrica.');
  const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = e => cb(e.results[0][0].transcript);
  r.onerror = e => cb(null, 'Reconocimiento de voz no disponible (' + e.error + '). Evalúate con la rúbrica.');
  r.start();
}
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
  const k = d - 60;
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
const dueCards = () => S.vocab.filter(c => c.due <= today());
function grade(c, q) { // q: 0 otra vez, 3 difícil, 4 bien, 5 fácil
  c.reps = c.reps || 0; c.ease = c.ease || 2.5; c.interval = c.interval || 0;
  if (q < 3) { c.reps = 0; c.interval = 1; c.lapses = (c.lapses || 0) + 1; }
  else { c.reps++; c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.interval * c.ease * (q === 3 ? 0.8 : q === 5 ? 1.3 : 1)); }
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
  ['dashboard', 'Dashboard'], ['level', 'Mi nivel'], ['curriculum', 'Currículo A0–C2'], ['lesson', 'Clase del día'], ['calendar', 'Calendario'],
  ['sep', 'Bibliotecas'], ['mentors', 'Mentores'], ['youtube', 'Biblioteca YouTube'], ['music', 'Music Immersion'], ['podcasts', 'Podcasts y libros'], ['screen', 'Películas y series'], ['immersion', 'Inmersión total'],
  ['sep', 'Entrenamiento'], ['listening', 'Listening'], ['speaking', 'Speaking'], ['pronunciation', 'Pronunciation'], ['vocabulary', 'Vocabulary'], ['reading', 'Reading'], ['writing', 'Writing'], ['professional', 'Inglés profesional'],
  ['sep', 'Medición'], ['assess', 'Evaluaciones'], ['stats', 'Estadísticas'], ['errors', 'Registro de errores'], ['progress', 'Mi progreso'],
];
function renderNav(active) {
  let n = 0;
  $('#navLinks').innerHTML = NAV.map(([id, name]) => id === 'sep' ? `<div class="sep">${name}</div>` : `<a href="#/${id}" class="${id === active ? 'active' : ''}"><span class="num">${++n}</span>${name}</a>`).join('');
}
$('#navToggle').onclick = () => $('#navLinks').classList.toggle('open');

const V = {}; // vistas
function route() {
  const [, view = 'dashboard', arg] = location.hash.split('/');
  renderNav(view);
  $('#navLinks').classList.remove('open');
  const fn = V[view] || V.dashboard;
  $('#main').innerHTML = fn(arg) || '';
  (V[view + '_after'] || (() => {}))(arg);
  wireRecorders($('#main'));
  $$('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, +(b.dataset.rate || 0.95)));
  $$('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard.writeText($(b.dataset.copy).textContent).then(() => toast('Copiado. Pégalo en ChatGPT, Claude o Gemini.')); });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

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
  if (!todayDone) pend.push([`Clase del día ${d}: ${day.title}`, `#/lesson/${d}`]);
  if (due) pend.push([`${due} tarjetas de vocabulario para repasar`, '#/vocabulary']);
  if (day.isEval) pend.push(['Hoy toca evaluación', '#/assess']);
  const nextEval = [30, 60].find(x => x >= d) || (Math.ceil((d - 60) / 30) * 30 + 60);
  return `
  <h1>Buenos días 👋</h1><p class="sub">${new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })} · Nivel global estimado: <b>${ov || 'sin diagnóstico'}</b> · Meta: C2</p>
  ${noDiag ? `<div class="note"><b>Primero el diagnóstico.</b> El plan no asume que eres B1: mide tus 9 competencias por separado. Puedes empezar la clase del día 1 igual (todo el plan empieza desde las bases), pero el diagnóstico dirá qué reforzar más.</div>` : ''}
  <button class="start" onclick="location.hash='#/lesson/${d}'">▶ START TODAY'S LESSON<small>Día ${d} · ${esc(day.title)} ${day.level ? '· ' + day.level : ''} ${todayDone ? '· (ya completaste una clase hoy: esta es la siguiente)' : ''}</small></button>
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
  ${day.isEval ? `<div class="note"><b>Hoy es día de evaluación.</b> <a href="#/assess/${d === 60 ? 'm60' : 'm30'}">Abrir la evaluación</a>. Al terminarla, vuelve y marca el día como terminado.</div>` : ''}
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
  [1, 3, 7, 14, 30].forEach(off => { const src = d - off; if (src < 1 || src > 60) return; const q = EM.plan60[src - 1].quiz; if (q.length) out.push({ ...q[(d + off) % q.length], from: src }); });
  return out;
}
function weekItems(d) { const out = []; for (let x = Math.max(1, d - 6); x < d && x <= 60; x++) EM.plan60[x - 1].quiz.forEach(q => out.push({ ...q, from: x })); return out; }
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

// ───────────── 5. CALENDARIO ─────────────
V.calendar = () => {
  const cur = currentDay(), upto = Math.max(60, Math.ceil((cur + 10) / 30) * 30);
  const cells = []; for (let d = 1; d <= upto; d++) { const day = getDay(d); cells.push(`<a class="dcell ${isFinished(d) ? 'done' : ''} ${d === cur ? 'today' : ''} ${day.isReview ? 'rev' : ''} ${day.isEval ? 'ev' : ''}" href="#/lesson/${d}" style="text-decoration:none;color:inherit"><b>Día ${d}</b>${esc(day.title).slice(0, 38)}</a>`); }
  return `<h1>Calendario</h1><p class="sub">Verde: terminado · Morado: evaluación · Gris: repaso · Borde azul: hoy</p>
  <div class="grid g3"><div class="card"><h3>Plan de 30 días</h3><p class="small">Reconstruir bases A0–A2, rutina diaria, pronunciación desde el IPA, todos los tiempos básicos y entrada a B1. Día 30: evaluación comparada con el diagnóstico.</p></div>
  <div class="card"><h3>Plan de 60 días</h3><p class="small">Consolidar B1 (pasiva, estilo indirecto, relativas, condicionales) y tocar B2–C1 (inversión, cleft, participios, negociación). Día 60: evaluación + nuevo diagnóstico + EF SET.</p></div>
  <div class="card"><h3>Después del día 60</h3><p class="small">La academia genera la clase de cada día recorriendo las unidades B2 → C1 → C2 del currículo, con repaso cada 7 días y evaluación cada 30.</p></div></div>
  <div class="card"><div class="daygrid">${cells.join('')}</div></div>
  <div class="grid g2"><div class="card"><h3>Plan semanal</h3><table>${EM.weekly.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Plan mensual</h3><ul class="clean">${EM.monthly.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Modalidades</h3><ul class="clean"><li><b>Día normal</b> (60–90 min): los 8 bloques.</li><li><b>Día ocupado</b> (30 min): vocabulario, gramática, speaking corto, repaso.</li><li><b>Día de emergencia</b> (15 min): solo vocabulario + repaso. Nunca cero.</li></ul><p class="small muted">La inmersión pasiva es aparte y flexible; no cuenta como estudio activo.</p></div></div>`;
};

// ───────────── 6–11. BIBLIOTECAS ─────────────
V.mentors = () => `<h1>Biblioteca de mentores</h1><p class="sub">Profesores seleccionados por especialidad. Todos gratuitos en YouTube. Enlaces verificados el 10-12-2026.</p>
  ${filterTabs('ment', ['todos', 'grammar', 'pronunciation', 'listening', 'speaking', 'vocabulary', 'writing', 'business', 'exams'])}
  <div class="grid g2" id="mentList">${EM.mentors.map(m => `<div class="card" data-areas="${m.areas.join(' ')}"><div class="act-head"><h3>${esc(m.name)}</h3><span class="pill">${m.level}</span></div>
   <p class="small"><b>${esc(m.specialty)}</b> · Acento: ${esc(m.accent)}</p><p class="small"><b>Método:</b> ${esc(m.method)}</p><p class="small"><b>Por qué:</b> ${esc(m.why)}</p>
   <p class="small">${link(m.channel, 'Canal oficial')}${m.playlist ? ' · ' + esc(m.playlist) : ''}</p>
   ${m.videos.length ? `<p class="small"><b>Videos:</b></p><ul class="clean small">${m.videos.map(([t, u]) => `<li>${link(u, t)}</li>`).join('')}</ul>` : ''}
   ${m.extra.length ? `<p class="small"><b>Complementarios:</b> ${m.extra.map(([t, u]) => link(u, t)).join(' · ')}</p>` : ''}</div>`).join('')}</div>`;
V.mentors_after = () => wireFilter('ment', '#mentList > .card', (el, f) => f === 'todos' || el.dataset.areas.includes(f));
function filterTabs(id, opts) { return `<div class="tabs" data-ftabs="${id}">${opts.map((o, i) => `<button class="${i ? '' : 'on'}" data-f="${o}">${o}</button>`).join('')}</div>`; }
function wireFilter(id, sel, test) { $$(`[data-ftabs="${id}"] button`).forEach(b => b.onclick = () => { $$(`[data-ftabs="${id}"] button`).forEach(x => x.classList.remove('on')); b.classList.add('on'); $$(sel).forEach(el => el.classList.toggle('hide', !test(el, b.dataset.f))); }); }
const speedTxt = s => ['', 'lenta', 'normal-lenta', 'normal', 'rápida', 'muy rápida'][s];

V.youtube = () => { const cats = [...new Set(EM.youtube.map(y => y.cat))];
  return `<h1>Biblioteca de YouTube</h1><p class="sub">Inglés natural por temas. Elige por nivel: si entiendes menos del 60 %, baja; si más del 90 %, sube.</p>
  ${filterTabs('yt', ['todos', ...cats])}<div class="card"><table id="ytT"><tr><th>Canal</th><th>Categoría</th><th>Nivel</th><th>Acento</th><th>Velocidad</th><th>Vocabulario</th><th>Ejercicio</th></tr>
  ${EM.youtube.map(y => `<tr data-cat="${esc(y.cat)}"><td>${link(y.url, y.name)}</td><td class="small">${esc(y.cat)}</td><td><span class="pill">${y.level}</span></td><td class="small">${esc(y.accent)}</td><td class="small">${speedTxt(y.speed)}</td><td class="small">${esc(y.vocab)}</td><td class="small">${esc(y.exercise)}</td></tr>`).join('')}</table></div>`; };
V.youtube_after = () => wireFilter('yt', '#ytT tr[data-cat]', (el, f) => f === 'todos' || el.dataset.cat === f);

V.music = () => { const cats = [...new Set(EM.music.map(m => m.cat))];
  return `<h1>Music Immersion</h1><p class="sub">Canciones elegidas por claridad y valor de aprendizaje, no por popularidad. Solo enlazamos videos oficiales; no copiamos letras (derechos de autor): léelas en el propio video o en LyricsTraining.</p>
  <div class="card"><h3>Método de 8 pasos</h3><ol class="clean">${EM.musicMethod.map(x => `<li>${esc(x.replace(/^PASO \d — /, ''))}</li>`).join('')}</ol>
  <div class="note">Ojo al registro: muchas letras son <b>poéticas</b> o <b>informales</b> (gonna, ain't, doble negación). Cada canción indica si sirve para conversación o NO para un contexto profesional.</div></div>
  ${filterTabs('mu', ['todos', ...cats])}<div class="card"><table id="muT"><tr><th>Canción</th><th>Nivel</th><th>Dificultad</th><th>Aprendes</th><th>Expresión</th><th>Registro</th><th>Actividad</th></tr>
  ${EM.music.map(m => `<tr data-cat="${esc(m.cat)}"><td>${link('https://www.youtube.com/watch?v=' + m.id, m.song)}<br><span class="small muted">${esc(m.artist)} · ${esc(m.cat)}</span></td><td><span class="pill">${m.level}</span></td><td>${'●'.repeat(m.diff)}${'○'.repeat(5 - m.diff)}</td><td class="small">${esc(m.vocab)}</td><td class="small">${esc(m.expr)}</td><td class="small">${esc(m.register)}</td><td class="small">${esc(m.activity)}</td></tr>`).join('')}</table>
  <p class="small">${link('https://www.lyricstraining.com/', 'LyricsTraining: practica con letra autorizada (rellenar huecos)')}</p></div>`; };
V.music_after = () => wireFilter('mu', '#muT tr[data-cat]', (el, f) => f === 'todos' || el.dataset.cat === f);

V.podcasts = () => `<h1>Podcasts, entrevistas y libros</h1><p class="sub">Progresión de claro y lento a nativo y rápido. Velocidad: 1 lenta → 5 muy rápida.</p>
  <div class="card"><table><tr><th>Podcast</th><th>Nivel</th><th>Velocidad</th><th>Acento</th><th>Tipo</th><th>Nota</th></tr>${[...EM.podcasts].sort((a, b) => a.speed - b.speed).map(p => `<tr><td>${link(p.url, p.name)}</td><td><span class="pill">${p.level}</span></td><td>${p.speed}</td><td class="small">${esc(p.accent)}</td><td class="small">${esc(p.type)}</td><td class="small">${esc(p.note)}</td></tr>`).join('')}</table></div>
  <div class="grid g2"><div class="card"><h3>Audiolibros gratis y legales</h3>${EM.audiobooks.map(a => `<p>${link(a.url, a.name)}<br><span class="small muted">${esc(a.note)}</span></p>`).join('')}</div>
  <div class="card"><h3>Libros por nivel (dominio público)</h3><table>${EM.books.map(b => `<tr><td><span class="pill">${b.level}</span></td><td><b>${esc(b.title)}</b><br><span class="small muted">${esc(b.why)}</span></td></tr>`).join('')}</table><p class="small muted">Búscalos en Project Gutenberg (texto) y LibriVox (audio).</p></div></div>`;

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
let flip = false;
V.vocabulary = () => { const due = dueCards(), c = due[0];
  const mature = S.vocab.filter(x => x.interval >= 21).length;
  return `<h1>Vocabulary</h1><p class="sub">${S.vocab.length} expresiones · ${mature} consolidadas (intervalo ≥ 21 días) · ${due.length} para hoy</p>
  <div class="card">${c ? `<div class="flash">${esc(c.front)} <button class="btn sm" data-say="${esc(c.front)}">🔊</button></div>
   ${flip ? `<div class="flash-back"><p><b>${esc(c.meaning)}</b></p>${c.example ? `<p class="small">Ejemplo: ${esc(c.example)}</p>` : ''}<p class="small muted">Contexto: ${esc(c.context || '—')} · Registro: ${esc(c.register || '—')}</p>
   <label class="f">Tu frase propia (obligatoria para que cuente)</label><input type="text" id="own" value="${esc(c.own || '')}" placeholder="Write your own sentence…">
   <div class="row" style="justify-content:center;margin-top:12px"><button class="btn danger" data-g="0">Otra vez</button><button class="btn" data-g="3">Difícil</button><button class="btn primary" data-g="4">Bien</button><button class="btn" data-g="5">Fácil</button></div></div>`
   : `<div style="text-align:center"><p class="small muted">Di en voz alta qué significa y una frase con ella. Luego mira.</p><button class="btn primary" id="show">Mostrar respuesta</button></div>`}`
   : `<p style="text-align:center" class="muted">✔ No tienes repasos pendientes. Añade expresiones nuevas desde la clase del día o aquí abajo.</p>`}</div>
  <div class="card"><h3>Añadir expresión</h3><div class="grid g3">
   <div><label class="f">Expresión (inglés)</label><input type="text" id="nf"></div><div><label class="f">Significado</label><input type="text" id="nm"></div><div><label class="f">Ejemplo real (de donde la oíste)</label><input type="text" id="ne"></div>
   <div><label class="f">Contexto / tema</label><input type="text" id="nc"></div><div><label class="f">Registro</label><select id="nr"><option>neutro</option><option>formal</option><option>informal</option><option>slang / vulgar</option><option>poético</option><option>negocios</option><option>académico</option></select></div>
   <div><label class="f">Tu frase propia</label><input type="text" id="no"></div></div>
   <div class="row" style="margin-top:8px"><button class="btn primary" id="nadd">Añadir</button><a class="small" href="https://dictionary.cambridge.org/" target="_blank" rel="noopener">Cambridge Dictionary ↗</a><a class="small" href="https://youglish.com/" target="_blank" rel="noopener">Pronunciación en YouGlish ↗</a><a class="small" href="https://ozdic.com/" target="_blank" rel="noopener">Collocations ↗</a></div></div>
  <div class="card"><h3>Mi vocabulario</h3><input type="text" id="vf" placeholder="Buscar…" style="max-width:300px"><table id="vt"><tr><th>Expresión</th><th>Significado</th><th>Registro</th><th>Frase propia</th><th>Próximo repaso</th><th></th></tr>
  ${[...S.vocab].sort((a, b) => a.due.localeCompare(b.due)).map(v => `<tr data-s="${esc(norm(v.front + ' ' + v.meaning))}"><td><b>${esc(v.front)}</b></td><td class="small">${esc(v.meaning)}</td><td class="small">${esc(v.register)}</td><td class="small">${esc(v.own || '—')}</td><td class="small">${v.due}</td><td><button class="btn sm danger" data-del="${v.id}">✕</button></td></tr>`).join('')}</table></div>`; };
V.vocabulary_after = () => {
  const c = dueCards()[0];
  const sh = $('#show'); if (sh) sh.onclick = () => { flip = true; route(); };
  $$('[data-g]').forEach(b => b.onclick = () => { const own = $('#own').value.trim(); if (+b.dataset.g >= 3 && !own && !c.own) return toast('Escribe primero tu frase propia'); if (own) c.own = own; grade(c, +b.dataset.g); flip = false; save(); route(); });
  $('#nadd').onclick = () => { const f = $('#nf').value.trim(), m = $('#nm').value.trim(); if (!f || !m) return toast('Expresión y significado son obligatorios'); if (!addCard(f, m, { example: $('#ne').value, context: $('#nc').value, register: $('#nr').value, own: $('#no').value })) return toast('Ya existe'); save(); toast('Añadida'); route(); };
  $$('[data-del]').forEach(b => b.onclick = () => { if (!confirm('¿Borrar esta expresión?')) return; S.vocab = S.vocab.filter(v => v.id !== b.dataset.del); save(); route(); });
  $('#vf').oninput = e => { const q = norm(e.target.value); $$('#vt tr[data-s]').forEach(r => r.classList.toggle('hide', !r.dataset.s.includes(q))); };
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
  return `<h1>Mi progreso</h1><p class="sub">Historial, grabaciones y copias de seguridad.</p>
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
