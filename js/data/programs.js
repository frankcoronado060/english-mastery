// ENGLISH MASTERY C2 — Programas: speaking, inmersión, pronunciación, lectura/escritura, profesional, calendario
var EM = window.EM = window.EM || {};

EM.speakingTopics = [
  { level: 'A2', topic: 'My daily routine', qs: ['What time do you start work?', 'What do you do after work?', 'What is your favourite part of the day?'], vocab: ['get up', 'commute', 'take a break', 'work out'], expr: ['I usually...', 'After that...', 'Most days...'], grammar: 'Present simple + adverbios de frecuencia', mins: 2 },
  { level: 'A2', topic: 'My family', qs: ['Who do you live with?', 'Who are you most similar to?', 'What do you do together?'], vocab: ['get along with', 'take after', 'close to', 'relatives'], expr: ['I\'m really close to...', 'We tend to...'], grammar: 'Posesivos, present simple', mins: 2 },
  { level: 'B1', topic: 'My goals', qs: ['What do you want to achieve this year?', 'Why is it important to you?', 'What is stopping you?'], vocab: ['achieve', 'set a goal', 'make progress', 'obstacle'], expr: ['My main goal is to...', 'What I\'m aiming for is...'], grammar: 'going to, want to, present perfect', mins: 3 },
  { level: 'B1', topic: 'My business', qs: ['What does your company do?', 'Who are your clients?', 'What makes you different?'], vocab: ['target market', 'value proposition', 'competitor', 'revenue'], expr: ['We help... to...', 'What sets us apart is...'], grammar: 'Present simple, relativas', mins: 3 },
  { level: 'B1', topic: 'My ideas', qs: ['Tell me about an idea you had recently.', 'How would it work?', 'Who would use it?'], vocab: ['come up with', 'feasible', 'launch', 'test'], expr: ['What if we...?', 'The idea is to...'], grammar: 'Condicional 2', mins: 3 },
  { level: 'B2', topic: 'Technology', qs: ['Which technology has changed your life most?', 'Is technology making us less social?'], vocab: ['disruptive', 'device', 'screen time', 'cutting-edge'], expr: ['On the one hand...', 'It\'s worth noting that...'], grammar: 'Present perfect, conectores de contraste', mins: 3 },
  { level: 'B2', topic: 'Artificial intelligence', qs: ['How do you use AI in your work?', 'Which jobs will AI change most?', 'What are the risks?'], vocab: ['automate', 'prompt', 'model', 'workforce', 'bias'], expr: ['I\'d argue that...', 'There\'s a real risk that...'], grammar: 'Futuro, pasivas de reporte', mins: 4 },
  { level: 'B2', topic: 'Entrepreneurship', qs: ['Are entrepreneurs born or made?', 'What is the hardest part of starting a business?'], vocab: ['bootstrap', 'cash flow', 'pivot', 'take a risk'], expr: ['From my own experience...', 'What people don\'t realise is...'], grammar: 'Cleft sentences, condicional 3', mins: 4 },
  { level: 'B2', topic: 'Leadership', qs: ['What makes a good leader?', 'Describe the best boss you have had.'], vocab: ['delegate', 'empower', 'accountability', 'lead by example'], expr: ['A good leader should...', 'In my view...'], grammar: 'Modales, relativas', mins: 4 },
  { level: 'B2', topic: 'Marketing', qs: ['How do you get customers?', 'What is a marketing campaign you admire?'], vocab: ['brand awareness', 'conversion', 'funnel', 'reach'], expr: ['The key is to...', 'What worked best was...'], grammar: 'Pasado, present perfect', mins: 4 },
  { level: 'C1', topic: 'Personal branding', qs: ['How do you want people to see you?', 'Is personal branding authentic or fake?'], vocab: ['reputation', 'credibility', 'positioning', 'audience'], expr: ['It boils down to...', 'Arguably...'], grammar: 'Inversión, registro', mins: 5 },
  { level: 'C1', topic: 'Communication', qs: ['Why do misunderstandings happen at work?', 'How do you give difficult feedback?'], vocab: ['convey', 'tactful', 'blunt', 'misinterpret'], expr: ['To put it another way...', 'What I\'m getting at is...'], grammar: 'Cleft, modales', mins: 5 },
  { level: 'C1', topic: 'Negotiations', qs: ['Describe a negotiation you won or lost.', 'What is your strategy?'], vocab: ['leverage', 'concession', 'deal-breaker', 'common ground'], expr: ['Would you be willing to...?', 'I\'m afraid that\'s not something we can...'], grammar: 'Condicionales, lenguaje atenuado', mins: 5 },
  { level: 'C1', topic: 'Professional presentation', qs: ['Present your company in 5 minutes with clear structure.'], vocab: ['signposting', 'key takeaway', 'to sum up'], expr: ['Let me start by...', 'Moving on to...', 'To wrap up...'], grammar: 'Participios, énfasis', mins: 5 },
  { level: 'C2', topic: 'Complex social issues', qs: ['Should governments regulate AI? Defend both sides.', 'Is inequality inevitable in a market economy?'], vocab: ['unintended consequences', 'trade-off', 'nuance', 'paradox'], expr: ['Notwithstanding...', 'It would be naïve to assume...'], grammar: 'Todo el repertorio', mins: 6 },
];

EM.speakingCriteria = ['¿Hablé el tiempo completo sin cambiar al español?', '¿Usé la estructura gramatical del tema?', '¿Usé al menos 3 palabras/expresiones nuevas?', '¿Cuántas pausas largas (más de 3 s) hice? Meta: menos de 3', '¿Me entendería un nativo a la primera?'];

EM.shadowing = ['1. Escucha el fragmento completo (20–40 s).', '2. Entiende cada palabra (lee la transcripción si hace falta).', '3. Divide en frases cortas.', '4. Repite cada frase tras pausar.', '5. Habla A LA VEZ que el audio imitando ritmo y entonación.', '6. Grábate.', '7. Compara tu grabación con el original.', '8. Corrige 1–2 cosas y repite. Meta: 5 minutos/día.'];

EM.pronProgram = [
  { stage: '1. IPA y vocales', items: ['vowels', 'eeih', 'schwa', 'vow2'] },
  { stage: '2. Consonantes difíciles para hispanohablantes', items: ['th', 'bp', 'h', 'r', 'sz', 'sh', 'l', 'ng', 'w'] },
  { stage: '3. Finales y pares mínimos', items: ['ed', 'cant', 'silent'] },
  { stage: '4. Acento de palabra y de frase', items: ['stress', 'rhythm', 'rhythm2'] },
  { stage: '5. Habla conectada, reducciones y entonación', items: ['link', 'flap', 'gonna', 'contr', 'groups', 'inton'] },
  { stage: '6. Fluidez y shadowing', items: ['shadow', 'mis'] },
];
EM.minimalPairs = [['ship', 'sheep'], ['live', 'leave'], ['full', 'fool'], ['cat', 'cut'], ['bat', 'vat'], ['berry', 'very'], ['think', 'sink'], ['three', 'tree'], ['they', 'day'], ['hear', 'ear'], ['chair', 'share'], ['yet', 'jet'], ['sing', 'sin'], ['school', 'eschool ✗'], ['worked /t/', 'wanted /ɪd/'], ['can /kən/', "can't /kænt/"]];
EM.pronNote = 'El objetivo NO es eliminar tu acento, sino que te entiendan a la primera y suenes claro y natural. Millones de hablantes C2 tienen acento.';

EM.immersion = {
  passive: { note: 'La exposición pasiva te familiariza con el ritmo y los sonidos, pero NO sustituye el estudio activo. Úsala solo en tareas que no necesiten concentración (cocinar, caminar, ordenar, gimnasio, transporte). NUNCA mientras haces trabajo importante de tu empresa.',
    blocks: [
      { level: 'A2–B1', what: 'Bob the Canadian, VOA Learning English, ESL Pod, canciones de la lista "lento y claro"' },
      { level: 'B1–B2', what: '6 Minute English, All Ears English, Speak English With Vanessa, BBC Earth, Simon Squibb' },
      { level: 'B2–C1', what: "Luke's English Podcast, TED Talks, Lex Fridman, Y Combinator, Kurzgesagt, Diary of a CEO" },
      { level: 'C1–C2', what: 'My First Million, Freakonomics, This American Life, BBC Radio 4, The Economist, audiolibros de LibriVox' },
    ] },
  active: [
    { act: 'Escucha un podcast y escribe un resumen de 5 frases', goal: 'Comprensión global', eval: 'Compara con la transcripción: ¿cuántas ideas clave captaste?' },
    { act: 'Mira una entrevista y extrae 15 expresiones', goal: 'Vocabulario natural', eval: 'Añade 5 a tu vocabulario con frase propia.' },
    { act: 'Estudia una canción (método de 8 pasos)', goal: 'Oído + ritmo', eval: '% entendido antes y después.' },
    { act: 'Mira una conferencia y explica sus argumentos', goal: 'Comprensión de argumentos', eval: 'Grábate 2 min explicando los 3 argumentos.' },
    { act: 'Imita un diálogo (shadowing)', goal: 'Pronunciación y fluidez', eval: 'Compara tu grabación con el original.' },
    { act: 'Video sin subtítulos: ¿cuánto entendí?', goal: 'Medir listening real', eval: 'Anota tu % y compáralo semana a semana.' },
    { act: 'Transcribe 1 minuto de audio', goal: 'Precisión auditiva', eval: 'Cuenta palabras correctas / total.' },
    { act: 'Identifica expresiones naturales (phrasal verbs, idioms)', goal: 'Inglés natural', eval: 'Explícalas en inglés con tus palabras.' },
    { act: 'Explica oralmente lo que viste o leíste', goal: 'Pasar de input a output', eval: 'Rúbrica de speaking.' },
  ],
  production: [
    { level: 'A2–B1', items: ['Describe en voz alta lo que haces mientras cocinas o te vistes.', 'Diario de 5 frases cada noche.', 'Piensa en inglés tu lista de tareas del día.'] },
    { level: 'B1–B2', items: ['Narra tu día en voz alta mientras caminas.', 'Explica en inglés por qué tomaste una decisión de trabajo.', 'Graba un audio de 2 min resumiendo un video.', 'Escribe tus notas de reunión en inglés.'] },
    { level: 'B2–C1', items: ['Defiende una opinión 3 min (grabado).', 'Cuenta una historia con inicio, conflicto y final.', 'Conversación diaria con IA (prompt de Speaking).', 'Intercambio en Tandem/HelloTalk 2×/semana.'] },
    { level: 'C1–C2', items: ['Graba un video de 3–5 min explicando algo de tu sector.', 'Escribe un post de LinkedIn en inglés cada semana.', 'Presenta tu empresa a una IA "inversora" y responde preguntas difíciles.', 'Trabaja un día entero en inglés (notas, correos, documentos).'] },
  ],
};

EM.readingProgram = [
  { level: 'A2', what: 'Textos A2 del British Council (lectura), News in Levels nivel 1–2', url: 'https://learnenglish.britishcouncil.org/free-resources/reading/a2' },
  { level: 'B1', what: 'Textos B1 del British Council, News in Levels nivel 3, Aesop\'s Fables', url: 'https://learnenglish.britishcouncil.org/free-resources/reading/b1' },
  { level: 'B2', what: 'Textos B2 del British Council, BBC News, artículos de tu sector, primer libro completo', url: 'https://learnenglish.britishcouncil.org/free-resources/reading/b2' },
  { level: 'C1', what: 'Textos C1 del British Council, HBR, The Economist, documentación técnica, ensayos', url: 'https://learnenglish.britishcouncil.org/free-resources/reading/c1' },
  { level: 'C2', what: 'Literatura clásica (Gutenberg), ensayos académicos, prensa de opinión, informes', url: 'https://www.gutenberg.org/' },
];
EM.writingProgram = [
  { level: 'A2', what: 'Oraciones y párrafos cortos: diario, mensajes', url: 'https://learnenglish.britishcouncil.org/free-resources/writing/a2' },
  { level: 'B1', what: 'Párrafos, correos informales, historias, resúmenes', url: 'https://learnenglish.britishcouncil.org/free-resources/writing/b1' },
  { level: 'B2', what: 'Correos profesionales, reseñas, ensayos de opinión, informes', url: 'https://learnenglish.britishcouncil.org/free-resources/writing/b2' },
  { level: 'C1', what: 'Ensayos argumentativos, propuestas, informes, documentos profesionales', url: 'https://learnenglish.britishcouncil.org/free-resources/writing/c1' },
  { level: 'C2', what: 'Artículos, cartas formales complejas, reseñas críticas, síntesis de fuentes', url: 'https://www.cambridgeenglish.org/exams-and-tests/proficiency/preparation/' },
];
EM.writingNote = 'Corrige cada texto con Write & Improve (te da un nivel MCER) y/o con el prompt de corrección de IA. Copia cada error repetido al Registro de errores.';

EM.professional = {
  vocab: [
    ['Entrepreneurship', 'bootstrap, founder, equity, runway, burn rate, product-market fit, pivot, traction'],
    ['Startups', 'MVP, iterate, scale, churn, retention, cohort, seed round, valuation'],
    ['AI', 'model, training data, prompt, inference, fine-tune, hallucination, automation, workflow'],
    ['Technology', 'deploy, roll out, integrate, backend, scalability, user experience, bug, release'],
    ['Marketing', 'brand awareness, funnel, conversion rate, lead, engagement, reach, positioning, CTA'],
    ['Personal branding', 'credibility, thought leadership, audience, niche, authenticity, visibility'],
    ['Content creation', 'hook, script, thumbnail, retention graph, upload schedule, repurpose'],
    ['Leadership & management', 'delegate, empower, accountability, one-on-one, KPI, onboarding, feedback'],
    ['Sales', 'pitch, prospect, follow up, objection, close, upsell, pipeline, quota'],
    ['Negotiation', 'leverage, concession, counter-offer, BATNA, win-win, deal-breaker, terms'],
    ['Business strategy', 'competitive advantage, market share, moat, diversification, long-term vision'],
    ['Public speaking', 'signposting, key takeaway, Q&A, rapport, pacing, to sum up'],
  ],
  sims: [
    { level: 'B1', sim: 'Presentar tu empresa en 1 minuto (elevator pitch)', prompt: 'pitch' },
    { level: 'B1', sim: 'Responder a un cliente por correo', prompt: 'correction' },
    { level: 'B2', sim: 'Conseguir un cliente: llamada de descubrimiento', prompt: 'conversation' },
    { level: 'B2', sim: 'Vender tus servicios y manejar objeciones', prompt: 'negotiation' },
    { level: 'B2', sim: 'Participar en una reunión de equipo', prompt: 'conversation' },
    { level: 'C1', sim: 'Negociar un contrato', prompt: 'negotiation' },
    { level: 'C1', sim: 'Defender una estrategia ante un socio escéptico', prompt: 'pitch' },
    { level: 'C1', sim: 'Explicar un proyecto técnico a alguien no técnico', prompt: 'conversation' },
    { level: 'C2', sim: 'Dar una conferencia de 10 minutos con preguntas', prompt: 'pitch' },
    { level: 'C2', sim: 'Entrevistar a un profesional para un podcast', prompt: 'conversation' },
  ],
};

// Modalidades de día
EM.modes = {
  normal: { name: 'Día normal', mins: '60–90 min', blocks: ['grammar', 'listening', 'speaking', 'pron', 'vocab', 'rw', 'recall', 'eval'] },
  busy: { name: 'Día ocupado', mins: '30 min', blocks: ['vocab', 'grammar', 'speaking', 'recall'] },
  emergency: { name: 'Día de emergencia', mins: '15 min', blocks: ['vocab', 'recall'] },
};
EM.blockTime = { grammar: 20, listening: 15, speaking: 10, pron: 5, vocab: 10, rw: 15, recall: 5, eval: 5 };
EM.busyTime = { vocab: 8, grammar: 12, speaking: 5, recall: 5 };
EM.emergencyTime = { vocab: 10, recall: 5 };

EM.weekly = [
  ['Lunes', 'Gramática nueva + speaking del tema'], ['Martes', 'Gramática + listening largo'], ['Miércoles', 'Gramática + escritura más larga'],
  ['Jueves', 'Gramática + conversación con IA (10 min)'], ['Viernes', 'Gramática + shadowing extra'], ['Sábado', 'Gramática o repaso + serie/película (inmersión activa)'],
  ['Domingo (día 7 de cada semana)', 'REPASO: quiz acumulado, grabación de 3 min, revisar registro de errores'],
];
EM.monthly = ['Semana 1–3: lecciones nuevas', 'Semana 4: repaso acumulativo + evaluación mensual', 'Cada mes: EF SET o Cambridge Test your English, grabación comparativa, ensayo evaluado en Write & Improve', 'Cada 3 meses: examen de práctica oficial (B2 First / C1 Advanced / C2 Proficiency según nivel)'];
