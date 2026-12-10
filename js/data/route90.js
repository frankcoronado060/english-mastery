// ENGLISH MASTERY C2 — RUTA GUIADA DE 90 DÍAS
// Une: plan60 (días 1–60) + días 61–90 (abajo) + conectores + lecturas (tracks.js) + listening por niveles.
// Prioridad personal: conectar ideas, estructura de frases, fluidez, listening y pronunciación.
// La escritura se mantiene, pero más corta.
var EM = window.EM = window.EM || {};
(() => {
const YT = id => `https://www.youtube.com/watch?v=${id}`;
const BC = p => `https://learnenglish.britishcouncil.org/free-resources/grammar/${p}`;

// ── Días 61–90 (enfoque: discurso, conectores, estructura, fluidez, inglés profesional)
// [título, nivel, tema, videoId|null, mentor, bcPath|null, vocab[], speakingTopic, preguntas[], quiz[]]
const X = {
 61: ['Añadir argumentos con fuerza', 'B2', 'Transitions: in addition, moreover, furthermore', 'IsDR3XEv50E', 'Adam (engVid)', null,
  ['in addition — además', 'moreover — además (formal)', 'furthermore — además', 'another reason is — otra razón es', 'not to mention — por no hablar de', 'apart from that — aparte de eso', 'as well as — además de', 'equally important — igual de importante'],
  'Convince me', ['Convence a un inversor de tu idea con 4 argumentos encadenados.'], ['The app is cheap. ___, it is very easy to use. (además, formal)|moreover/furthermore/in addition', '___ addition to that, it\'s free.|in', 'Apart ___ that, the team is great.|from']],
 62: ['Causa y efecto en el discurso', 'B2', 'How to connect ideas: cause and effect', '-JqAs_vdQb8', 'mmmEnglish', null,
  ['lead to — llevar a', 'result in — dar como resultado', 'be caused by — ser causado por', 'owing to — debido a', 'hence — de ahí', 'thus — así, por tanto', 'the reason for — la razón de', 'trigger — desencadenar'],
  'Why did it happen?', ['Explica por qué tu sector cambió en los últimos 5 años: causas y consecuencias.'], ['Poor planning ___ to the delay. (llevó)|led', 'The crash was caused ___ a bug.|by', 'Sales fell; ___, we cut costs. (por tanto, formal)|therefore/thus/hence']],
 63: ['Frases complejas: subordinadas', 'B2', 'Subordinating conjunctions for better sentences', 'Sre8LBYJP4g', 'James (engVid)', null,
  ['whereas — mientras que', 'once — una vez que', 'as long as — siempre que', 'even though — aunque', 'so that — para que', 'in case — por si', 'whenever — siempre que', 'wherever — dondequiera'],
  'Your work process', ['Explica tu proceso de trabajo usando frases largas con 2 ideas cada una (once, so that, whenever).'], ['Call me ___ you need help. (siempre que)|whenever', 'I\'ll start ___ you send the files. (una vez que)|once', 'Take notes ___ you forget. (por si)|in case']],
 64: ['Orden de la frase', 'B2', 'English word order: subject, verb, object, place, time', 'LWigoLHN9WU', 'Rebecca (engVid)', null,
  ['S + V + O + lugar + tiempo', 'adverb before main verb: I always…', 'after be: She is always…', 'adjective order: a nice big old house', 'enough after adjective: good enough', 'still / already — mid position', 'at the end: yesterday, last week', 'never split verb and object'],
  'Describe your perfect workday', ['Describe tu día perfecto con frases largas y ordenadas (S+V+O+lugar+tiempo).'], ['I go ___ every morning to the gym. (orden correcto: "I go to the gym every morning") — escribe la palabra que va después de "go":|to', 'She ___ late. (always / is) — escribe "is always":|is always', 'I speak English ___. (very well / well very)|very well']],
 65: ['Opinar, estar de acuerdo y discrepar', 'B2', 'How to agree or disagree politely', 'amJ7ApXR0tw', 'Benjamin (engVid)', null,
  ['I see your point, but… — entiendo, pero…', 'I couldn\'t agree more — totalmente de acuerdo', 'I\'m not so sure about that — no estoy tan seguro', 'That\'s a fair point — es un punto válido', 'I take your point — entiendo tu punto', 'I beg to differ — discrepo (formal)', 'Fair enough — vale, razonable', 'To some extent — hasta cierto punto'],
  'Debate: remote work', ['Responde a esta opinión: "Remote work kills creativity." Primero concede un punto, luego discrepa.'], ['I couldn\'t agree ___. (totalmente de acuerdo)|more', 'I see your ___, but I disagree.|point', 'I agree to some ___.|extent']],
 66: ['Contar historias con fluidez', 'B2', 'Narrative tenses for storytelling', '3mi5OI23A6w', 'BBC Learning English', 'b1-b2/past-perfect',
  ['it all started when — todo empezó cuando', 'at first — al principio', 'eventually — finalmente', 'it turned out that — resultó que', 'to make a long story short — en resumen', 'all of a sudden — de repente', 'in the end — al final', 'looking back — en retrospectiva'],
  'Tell a story', ['Cuenta en 3 minutos la historia de cómo empezó tu proyecto, con inicio, problema y final.'], ['It all ___ when I lost my job. (empezó)|started', 'At first it was hard, but ___ we succeeded. (finalmente)|eventually', 'It ___ out that he was right. (resultó)|turned']],
 68: ['Matizar comparaciones', 'B2', 'Modifying comparatives: much, far, slightly, a bit', 'Fr83ObluJ2A', 'James (engVid)', 'b1-b2/modifying-comparatives',
  ['much better — mucho mejor', 'far more expensive — muchísimo más caro', 'slightly cheaper — un poco más barato', 'a bit faster — un poco más rápido', 'nowhere near as good — ni de lejos tan bueno', 'by far the best — de lejos el mejor', 'twice as fast — el doble de rápido', 'the more…, the more… — cuanto más…, más…'],
  'Compare your options', ['Compara tu producto con 2 competidores usando 5 modificadores (much, far, slightly…).'], ['Our plan is ___ cheaper than theirs. (mucho)|much/far', 'It\'s by ___ the best option.|far', 'The ___ you practise, the better you get.|more']],
 69: ['Verbos con preposición', 'B2', '20 verbs with prepositions', 's_VjtqfAdX0', 'Alex (engVid)', 'b1-b2/verbs-prepositions',
  ['depend on — depender de', 'focus on — centrarse en', 'apply for — solicitar', 'agree with — estar de acuerdo con', 'deal with — ocuparse de', 'rely on — contar con', 'consist of — consistir en', 'invest in — invertir en'],
  'Your business decisions', ['Explica 5 decisiones de tu empresa usando verbos con preposición.'], ['It depends ___ the price.|on', 'We need to focus ___ our best clients.|on', 'I want to invest ___ marketing.|in']],
 70: ['Hablar de posibilidades', 'B2', 'May, might, could, can: talking about possibilities', 'FMGxeChtYLc', 'Oxford Online English', 'b1-b2/future-degrees-certainty',
  ['likely to — probable que', 'unlikely to — poco probable', 'bound to — seguro que', 'there\'s a good chance — hay buenas posibilidades', 'it may well — es muy posible que', 'I doubt it — lo dudo', 'definitely — definitivamente', 'possibly — posiblemente'],
  'The future of your industry', ['Haz 6 predicciones para tu sector con distintos grados de certeza.'], ['Prices are ___ to rise next year. (probable)|likely', 'He\'s ___ to be late; he always is. (seguro)|bound', 'It ___ rain later. (puede)|may/might/could']],
 71: ['Suavizar el lenguaje (sonar profesional)', 'B2', 'Polite & professional English: softening', '0uO_GKExLMo', 'Adam (engVid)', null,
  ['I was wondering if… — me preguntaba si…', 'Would it be possible to…? — ¿sería posible…?', 'It seems that… — parece que…', 'I\'m afraid… — me temo que…', 'a bit / slightly — un poco', 'perhaps we could… — quizás podríamos…', 'I\'d suggest… — sugeriría…', 'Unfortunately… — lamentablemente…'],
  'Difficult conversations', ['Dile a un cliente que el proyecto se retrasa, de forma educada y profesional.'], ['I was ___ if you could help me. (me preguntaba)|wondering', 'I\'m ___ we can\'t accept that. (me temo)|afraid', '___ it be possible to meet tomorrow?|would']],
 72: ['Reformular y aclarar', 'B2', 'Paraphrasing', 'o9aVjBHEEbU', 'Emma (engVid)', null,
  ['in other words — en otras palabras', 'what I mean is — lo que quiero decir', 'to put it simply — dicho de forma simple', 'let me rephrase that — déjame reformularlo', 'so you\'re saying… — o sea que dices…', 'could you clarify…? — ¿podrías aclarar…?', 'that is to say — es decir', 'basically — básicamente'],
  'Explain it simply', ['Explica tu trabajo a un niño de 10 años, y después a un experto.'], ['In other ___, we need more time.|words', 'To put it ___, we are broke. (simple)|simply', 'Let me ___ that. (reformular)|rephrase']],
 73: ['Técnicas de fluidez', 'B2', 'Improve your fluency (the Lasagna method)', 'bOAbiMKbgd0', 'Adam (engVid)', null,
  ['let me think… — déjame pensar…', 'that\'s a good question — buena pregunta', 'the thing is… — el tema es que…', 'as I was saying — como decía', 'to be honest — siendo sincero', 'if I remember correctly — si mal no recuerdo', 'how can I put it… — cómo decirlo…', 'what else… — qué más…'],
  'Speak without stopping', ['Habla 3 minutos sin parar sobre "the best and worst of my week". Si te bloqueas, usa una frase de relleno.'], ['That\'s a good ___. (pregunta)|question', 'The ___ is, we don\'t have time. (el tema es)|thing', 'To be ___, I don\'t know.|honest']],
 75: ['Adjetivos graduables y extremos', 'B2', 'Gradable and ungradable adjectives (ver 0:00–15:00)', 'eUsckfECA7k', 'BBC Learning English', 'b1-b2/adjectives-gradable-non-gradable',
  ['very good → absolutely fantastic', 'very bad → absolutely terrible', 'very big → huge / enormous', 'very tired → exhausted', 'very surprised → astonished', 'very cold → freezing', 'really / absolutely + extremo', 'very / extremely + graduable'],
  'Describe an experience', ['Describe un viaje o evento usando 6 adjetivos extremos con absolutely.'], ['The view was absolutely ___. (very good, extremo)|amazing/fantastic/wonderful/incredible/stunning', 'I\'m ___ after work. (very tired)|exhausted', 'It was ___ cold. (con freezing usa "absolutely")... escribe: absolutely|absolutely']],
 76: ['Elipsis y sustitución', 'C1', 'Ellipsis: evitar repetir palabras (do so, one, not)', null, 'British Council', 'c1/ellipsis',
  ['I hope so / I hope not', 'I think so / I don\'t think so', 'do so — hacerlo', 'one / ones — uno / unos', 'So do I / Neither do I', 'I\'d like to — me gustaría (sin repetir el verbo)', 'if so / if not', 'the same — lo mismo'],
  'Quick answers', ['Responde a 10 preguntas usando respuestas cortas naturales (I hope so, Neither do I, I\'d love to…).'], ['"Will it rain?" "I hope ___." (que no)|not', '"I love coffee." "So ___ I."|do', 'I don\'t like the red shirt; I prefer the blue ___.|one']],
 77: ['Párrafos con cohesión', 'C1', 'Writing skills: the paragraph and cohesion', '0IFDuhdB2Hk', 'Adam (engVid)', 'c1/avoiding-repetition-text',
  ['topic sentence — frase principal', 'supporting idea — idea de apoyo', 'this / these — esto / estos (referencia)', 'the former / the latter — el primero / el último', 'such — tal', 'the above — lo anterior', 'concluding sentence — frase de cierre', 'flow — fluidez del texto'],
  'Explain a strategy', ['Explica oralmente una estrategia de tu empresa como un párrafo: idea principal, 2 apoyos, cierre.'], ['I like both cities, but I prefer the ___ (la segunda mencionada).|latter', 'A ___ sentence introduces the main idea.|topic', '___ problems are common in startups. (tales)|such']],
 78: ['Contraste avanzado', 'C1', 'Though, although, even though, despite, in spite of', 'nX8N9RiGCZg', 'Adam (engVid)', 'c1/contrasting-ideas',
  ['much as — por mucho que', 'even so — aun así', 'all the same — de todos modos', 'nonetheless — no obstante', 'while — si bien', 'regardless of — independientemente de', 'though (al final) — aunque', 'admittedly — hay que admitir'],
  'Balanced opinion', ['Da una opinión equilibrada sobre las redes sociales: concede, contrasta y concluye.'], ['___ as I like him, I can\'t hire him. (por mucho que)|much', 'It was expensive. Even ___, we bought it. (aun así)|so', 'We\'ll go regardless ___ the weather.|of']],
 79: ['Presentaciones en inglés', 'B2', 'Presentations: structure and signposting', 'fzIxD1jXn44', 'Oxford Online English', null,
  ['Today I\'d like to talk about… — hoy quiero hablar de…', 'Let\'s start with… — empecemos con…', 'Moving on to… — pasando a…', 'As you can see… — como pueden ver…', 'This brings me to… — esto me lleva a…', 'To sum up… — en resumen…', 'Any questions? — ¿preguntas?', 'key takeaway — idea clave'],
  'Pitch your company (3 min)', ['Presenta tu empresa 3 minutos con estructura: intro, 3 puntos, cierre. Grábalo.'], ['___ on to the next point… (pasando)|moving', 'This ___ me to my last point.|brings', 'To ___ up, we need your support.|sum']],
 80: ['Reuniones en inglés', 'B2', 'Useful phrases for meetings', 'NEKZFA7L7Lg', 'Oxford Online English', null,
  ['Let\'s get started — empecemos', 'Can I just add something? — ¿puedo añadir algo?', 'Sorry to interrupt, but… — perdón por interrumpir', 'Let\'s move on — sigamos', 'Could you go over that again? — ¿puedes repasarlo?', 'action points — tareas acordadas', 'to follow up — dar seguimiento', 'Let\'s wrap up — terminemos'],
  'Run a meeting', ['Simula que diriges una reunión de 3 minutos: abrir, agenda, interrumpir, cerrar con tareas.'], ['Sorry to ___, but I disagree.|interrupt', 'Let\'s move ___ to the budget.|on', 'Let\'s ___ up. (terminar)|wrap']],
 82: ['Probabilidad con modales', 'C1', 'May, might and could', 'ZXN3wROCpfs', 'BBC Learning English', 'c1/modals-probability',
  ['may well — es muy posible', 'might as well — más vale que', 'could have — podría haber', 'is bound to — está claro que', 'there\'s every chance — hay muchas posibilidades', 'in all likelihood — con toda probabilidad', 'conceivably — posiblemente', 'it\'s doubtful whether — es dudoso que'],
  'Risk analysis', ['Analiza 3 riesgos de tu empresa con distintos grados de probabilidad.'], ['It ___ well rain tomorrow. (muy posible)|may/might', 'We might as ___ go home.|well', 'In all ___, prices will rise.|likelihood']],
 83: ['Frases nominales (sonar avanzado)', 'C1', 'Noun phrases', 'gl1kDwGIcZY', 'English Like A Native', 'c1/possession-noun-modifiers',
  ['the decision to expand — la decisión de expandirse', 'a lack of funding — falta de financiación', 'customer satisfaction — satisfacción del cliente', 'a significant increase in — un aumento importante de', 'the growth of — el crecimiento de', 'a ten-minute walk — un paseo de diez minutos', 'market research — estudio de mercado', 'the main reason for — la razón principal de'],
  'Business report (oral)', ['Presenta resultados de tu empresa usando frases nominales (a significant increase in…).'], ['There was a significant increase ___ sales.|in', 'It\'s a ten-___ walk. (minute/minutes)|minute', 'The main reason ___ the delay was the weather.|for']],
 84: ['Verbos de reporte avanzados', 'C1', 'Reporting verb patterns', 'Pu_3OgQxe2s', 'BBC Learning English', 'c1/patterns-reporting-verbs',
  ['claim that — afirmar que', 'deny + -ing — negar', 'admit + -ing — admitir', 'accuse someone of — acusar de', 'urge someone to — instar a', 'warn someone not to — advertir que no', 'suggest + -ing — sugerir', 'point out that — señalar que'],
  'Report a meeting', ['Cuenta lo que dijeron 3 personas en una reunión usando verbos de reporte variados.'], ['He denied ___ the money. (take)|taking', 'She accused him ___ lying.|of', 'They warned us ___ to go. (not)|not']],
 85: ['Inglés británico vs americano', 'B2', 'British vs American English: vocabulary', 'i9c37vMbxGg', 'Gill (engVid)', 'b1-b2/british-english-american-english',
  ['flat (UK) / apartment (US)', 'lift / elevator', 'holiday / vacation', 'CV / résumé', 'mobile / cell phone', 'queue / line', 'autumn / fall', 'motorway / highway'],
  'Accents', ['Escucha 1 minuto de un canal británico y 1 de uno americano. Describe 3 diferencias que notaste.'], ['In the UK: "Send me your ___." In the US: "résumé".|CV', 'UK "lift" = US "___".|elevator', 'UK "holiday" = US "___".|vacation']],
 86: ['Small talk y networking', 'B2', 'The S.E.A. small talk method', 'QjYZ1tTsvTA', 'James (engVid)', null,
  ['So, what do you do? — ¿a qué te dedicas?', 'How did you get into…? — ¿cómo empezaste en…?', 'That sounds interesting — suena interesante', 'What brings you here? — ¿qué te trae por aquí?', 'Small world! — ¡el mundo es un pañuelo!', 'Let\'s keep in touch — sigamos en contacto', 'It was nice talking to you — un gusto hablar contigo', 'to break the ice — romper el hielo'],
  'Networking event', ['Simula conocer a alguien en un evento: presentarte, preguntar, conectar y despedirte (3 min).'], ['What ___ you here? (trae)|brings', 'Let\'s keep in ___.|touch', 'It was nice ___ to you.|talking']],
 87: ['Persuadir y convencer', 'C1', '12 methods to persuade and convince people', '9bHHHUzh8Zw', 'Benjamin (engVid)', null,
  ['imagine if… — imagina si…', 'the bottom line is — en definitiva', 'what\'s in it for you — lo que ganas tú', 'it\'s a no-brainer — es obvio', 'I\'m confident that — estoy seguro de que', 'just think about — piensa en', 'the real question is — la verdadera pregunta es', 'let\'s be honest — seamos sinceros'],
  'Final pitch', ['Convence a un cliente difícil de contratarte (3 min): problema, solución, prueba, llamada a la acción.'], ['The bottom ___ is that it saves you money.|line', 'It\'s a no-___. (es obvio)|brainer', 'I\'m ___ that you\'ll love it. (seguro)|confident']],
};

// Estructura de los días 61–90
const S61 = d => (X[d] ? 'lesson' : [67, 74, 81, 88].includes(d) ? 'review' : d === 89 ? 'cumul' : d === 90 ? 'eval' : 'lesson');
const PRON_FOCUS = ['link', 'flap', 'gonna', 'contr', 'groups', 'inton', 'rhythm', 'rhythm2', 'stress', 'schwa', 'shadow', 'mis'];

// ── Días de evaluación y su orden de lectura
const EVAL_DAYS = [30, 60, 90];
const readingDays = []; for (let d = 1; d <= 90; d++) if (!EVAL_DAYS.includes(d)) readingDays.push(d);

function quizParse(arr) { return (arr || []).map(q => { const [s, a] = q.split('|'); return { q: s.trim(), a: a.split('/').map(x => x.trim()) }; }); }
function seg(v, lvl) {
  const max = lvl === 'easy' ? 480 : 600;
  if (v.secs <= max + 60) return { from: '0:00', to: v.len, label: `video completo (${v.len})` };
  return { from: '0:00', to: `${max / 60}:00`, label: `minuto 0:00 a ${max / 60}:00 (de ${v.len})` };
}
const LV_KEYS = ['easy', 'medium', 'hard'];

// Unidad de conectores del día: una nueva cada 3 días
EM.connUnitFor = d => Math.min(EM.connectors.length - 1, Math.floor((Math.min(d, 90) - 1) / 3));

// base(d): contenido pedagógico del día (sin adaptación)
EM.routeBase = d => {
  if (d < 1 || d > 90) return null;
  let kind, title, level, grammar = {}, vocab = [], speaking = {}, quiz = [], pron = null, write = '';
  if (d <= 60) {
    const p = EM.plan60[d - 1];
    kind = p.isEval ? 'eval' : /ACUMULATIVO/.test(p.title) ? 'cumul' : p.isReview ? 'review' : 'lesson';
    title = p.title; level = p.level; grammar = p.grammar; vocab = p.vocab.items; speaking = p.speaking; quiz = p.quiz; pron = p.pron;
    write = p.rw && p.rw.type === 'W' ? p.rw.task : '';
  } else {
    kind = S61(d);
    const x = X[d];
    if (x) {
      title = x[0]; level = x[1];
      grammar = { topic: x[2], mentor: x[4], url: x[3] ? YT(x[3]) : null, bc: x[5] ? BC(x[5]) : null };
      vocab = x[6]; speaking = { topic: x[7], questions: x[8] }; quiz = quizParse(x[9]);
    } else {
      title = kind === 'review' ? `REPASO ESTRATÉGICO (día ${d})` : kind === 'cumul' ? 'REPASO ACUMULATIVO DÍAS 61–88' : 'EVALUACIÓN DÍA 90';
      level = 'C1'; speaking = { topic: 'Grabación semanal', questions: ['Habla 3 minutos sobre lo que aprendiste. Compara con tu grabación anterior.'] };
    }
    const pk = PRON_FOCUS[(d - 61) % PRON_FOCUS.length], pp = EM.pronVideos[pk];
    pron = { topic: pp[0], mentor: pp[1], url: YT(pp[2]) };
  }
  const ri = readingDays.indexOf(d);
  return { day: d, kind, title, level, grammar, vocab, speaking, quiz, pron, write, reading: ri >= 0 ? EM.readingUnits[ri] : null, conn: EM.connUnitFor(d) };
};
// Nivel de listening por defecto según el día (la app lo ajusta con tus resultados)
EM.defaultListenLevel = d => d <= 30 ? 0 : d <= 60 ? 1 : 2;
EM.listenFor = (d, lvlIdx) => { const k = LV_KEYS[Math.max(0, Math.min(2, lvlIdx))]; const pool = EM.listenPools[k]; const v = pool[(d - 1) % pool.length]; return { ...v, level: k, url: YT(v.id), seg: seg(v, k) }; };
EM.LV_NAMES = { easy: 'Fácil (A2–B1)', medium: 'Medio (B1–B2)', hard: 'Difícil (B2–C1)' };
EM.EVAL_DAYS = EVAL_DAYS;
})();
