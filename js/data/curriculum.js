// ENGLISH MASTERY C2 — Currículo A0 → C2
// Los "can do" están redactados a partir de la escala global del MCER (Consejo de Europa).
// Las horas son la guía aproximada de Cambridge English de "horas de aprendizaje guiado"
// ACUMULADAS desde cero. Son una referencia, no una promesa: dependen de cada persona.
var EM = window.EM = window.EM || {};
const _BC = p => `https://learnenglish.britishcouncil.org/free-resources/grammar/${p}`;
const _YT = id => `https://www.youtube.com/watch?v=${id}`;

EM.levels = [
{
  id: 'A0', name: 'A0 · Fundamentos', hours: '0–30 h',
  cando: ['Reconoces los sonidos del inglés y los símbolos fonéticos básicos.', 'Dices tu nombre, tu origen y saludas.', 'Entiendes números, fechas y palabras de uso diario.'],
  objectives: ['Alfabeto y deletreo', 'Mapa de sonidos del inglés (IPA)', 'Orden básico de la frase: Sujeto + Verbo + Complemento', 'Pronombres personales', 'Verbo to be'],
  modules: [
    { name: 'Sonidos y escritura', units: [
      { t: 'Alphabet and spelling', lessons: ['Las 26 letras y cómo se dicen', 'Deletrear tu nombre y tu correo'] },
      { t: 'Phonetics (IPA) básico', lessons: ['Vocales cortas y largas', 'Consonantes que no existen en español', 'La schwa /ə/'], yt: _YT('c97xwLdSsXU') },
      { t: 'Numbers, dates, time', lessons: ['Números 1–1000', 'Teen vs. ty (13 vs. 30)', 'Fechas y horas'] } ] },
    { name: 'La frase mínima', units: [
      { t: 'Pronouns (I, you, he, she...)', lessons: ['Pronombres sujeto', 'Pronombres objeto'] },
      { t: 'Verb to be', lessons: ['Afirmativa, negativa, pregunta', 'Contracciones'], bc: _BC('a1-a2/present-simple-be'), yt: _YT('LH57BAO9K88') },
      { t: 'Sentence structure', lessons: ['S + V + O', 'El sujeto nunca se omite en inglés (It is raining)'] } ] },
  ],
  mastery: ['Lees en voz alta 20 palabras con símbolos IPA sin errores graves.', 'Te presentas 1 minuto sin pausas largas.', '90 % en el ejercicio de "to be" del British Council.'],
  advance: ['Superar la evaluación A0 (≥ 80 %).'],
},
{
  id: 'A1', name: 'A1 · Principiante', hours: '≈ 90–100 h acumuladas',
  cando: ['Entiendes y usas expresiones cotidianas muy frecuentes.', 'Te presentas y haces y contestas preguntas sobre datos personales.', 'Interactúas de forma sencilla si el otro habla despacio y con claridad.'],
  objectives: ['Presente simple y continuo', 'Artículos, sustantivos y plurales', 'Preguntas y negaciones con do/does', 'There is / there are', '500 palabras más frecuentes'],
  modules: [
    { name: 'Presente', units: [
      { t: 'Present simple', lessons: ['Rutinas', 'Tercera persona -s', 'Adverbios de frecuencia'], bc: _BC('a1-a2/present-simple'), yt: _YT('Z19NAX_gWxI') },
      { t: 'Questions and negatives', lessons: ['do / does / don\'t / doesn\'t', 'Wh- questions'], bc: _BC('a1-a2/question-forms'), yt: _YT('MF4mDLHagSU') },
      { t: 'Present continuous', lessons: ['Acciones en este momento', 'Planes cercanos'], yt: _YT('SL3ciyAEcms') },
      { t: 'Have got / have', lessons: ['Posesión', 'Diferencias británico/americano'], bc: _BC('a1-a2/present-simple-have-got') } ] },
    { name: 'Sustantivos y determinantes', units: [
      { t: 'Articles: a / an / the / Ø', lessons: ['a vs. an', 'the: cosa concreta', 'sin artículo: cosas en general'], yt: _YT('3zJQoQLCeNo') },
      { t: 'Nouns: singular, plural', lessons: ['Plurales regulares e irregulares'] },
      { t: 'Countable & uncountable', lessons: ['some / any', 'much / many'], bc: _BC('a1-a2/nouns-countable-uncountable'), yt: _YT('JWUtR8d6wwA') },
      { t: 'There is / there are', lessons: ['Describir lugares'], bc: _BC('a1-a2/using-there-there-are') },
      { t: 'Possessives', lessons: ['my/your/his/her', "possessive 's"], bc: _BC('a1-a2/possessive-s'), yt: _YT('TKN8WUa_hOI') } ] },
    { name: 'Descripción', units: [
      { t: 'Adjectives', lessons: ['Posición: antes del sustantivo', 'Adjetivos -ed / -ing'], bc: _BC('a1-a2/adjectives-ending-ed-ing') },
      { t: 'Prepositions of place', lessons: ['in / on / under / next to'], bc: _BC('a1-a2/prepositions-place') } ] },
  ],
  mastery: ['≥ 85 % en los ejercicios del British Council de cada tema.', 'Hablas 2 minutos sobre tu rutina sin errores en la -s de tercera persona.', 'Escribes 80 palabras sobre ti con ≤ 3 errores.'],
  advance: ['Evaluación A1 ≥ 80 % en gramática y vocabulario.', 'Listening: entiendes el 70 % de un audio A2 de ELLLO o British Council.'],
},
{
  id: 'A2', name: 'A2 · Elemental', hours: '≈ 180–200 h acumuladas',
  cando: ['Entiendes frases sobre temas inmediatos (familia, compras, trabajo).', 'Te comunicas en tareas simples y rutinarias.', 'Describes tu pasado y tu entorno con términos sencillos.'],
  objectives: ['Pasado simple y continuo', 'Futuros', 'Modales básicos', 'Comparativos', 'Preposiciones de tiempo', 'Phrasal verbs básicos', '1000–1500 palabras'],
  modules: [
    { name: 'Pasado', units: [
      { t: 'Past simple (regular)', lessons: ['-ed y su pronunciación /t/ /d/ /ɪd/', 'did / didn\'t'], yt: _YT('dmJrYbDjxQY') },
      { t: 'Past simple (irregular)', lessons: ['Los 100 irregulares más usados'], yt: _YT('aAEEZiSUQB8') },
      { t: 'Past continuous', lessons: ['was/were + -ing', 'when / while'], bc: _BC('a1-a2/past-continuous-past-simple'), yt: _YT('bTWa5M4UMO8') } ] },
    { name: 'Futuro y modales', units: [
      { t: 'Future forms', lessons: ['will', 'going to', 'present continuous for plans'], bc: _BC('b1-b2/future-forms-will-be-going-present-continuous'), yt: _YT('VX95vEL-OdU') },
      { t: 'Modal verbs', lessons: ['can / could', 'must / have to', 'should'], yt: _YT('5Dq7lEw7CKM') } ] },
    { name: 'Comparar y situar', units: [
      { t: 'Comparatives & superlatives', lessons: ['-er / more', '-est / the most', 'as ... as'], bc: _BC('a1-a2/comparative-adjectives'), yt: _YT('cpQbmdKkNFs') },
      { t: 'Adjectives & adverbs', lessons: ['quick / quickly', 'Orden de la frase'], yt: _YT('0HPKwhngB-U') },
      { t: 'Prepositions of time', lessons: ['in / on / at'], yt: _YT('sN5H7YTo_IQ') },
      { t: 'Infinitive of purpose', lessons: ['I came here to learn'], bc: _BC('a1-a2/infinitive-purpose') } ] },
    { name: 'Vocabulario', units: [
      { t: 'Basic phrasal verbs', lessons: ['get up, turn on, look for, find out, give up'], yt: _YT('z1KVcYIg0HU') },
      { t: 'Verbs + -ing or infinitive (básico)', lessons: ['like doing / want to do'], bc: _BC('a1-a2/verbs-followed-ing-or-infinitive') } ] },
  ],
  mastery: ['≥ 85 % en ejercicios BC de pasado y futuro.', 'Cuentas una historia en pasado de 2 minutos.', 'Pronuncias bien los finales -ed.'],
  advance: ['Evaluación A2 ≥ 80 %.', 'EF SET ≥ 41 o Cambridge Test your English nivel A2 alto.'],
},
{
  id: 'B1', name: 'B1 · Intermedio', hours: '≈ 350–400 h acumuladas',
  cando: ['Entiendes las ideas principales de textos claros sobre temas conocidos.', 'Te desenvuelves en la mayoría de situaciones de viaje.', 'Produces textos sencillos y coherentes, y explicas opiniones y planes.'],
  objectives: ['Presente perfecto (todas sus formas)', 'Pasado perfecto', 'Condicionales 0–3', 'Pasiva', 'Estilo indirecto', 'Oraciones relativas', 'Gerundio/infinitivo', 'Collocations y conectores', 'Párrafos'],
  modules: [
    { name: 'Tiempos perfectos', units: [
      { t: 'Present perfect', lessons: ['experiencia, resultado', 'just / yet / already / still'], bc: _BC('b1-b2/present-perfect'), yt: _YT('vd0yESrQMs0') },
      { t: 'Present perfect vs past simple', lessons: ['¿Tiempo terminado o no?'], yt: _YT('UmdGwttUfKU') },
      { t: 'Present perfect continuous', lessons: ['for / since', 'How long...?'], bc: _BC('b1-b2/present-perfect-simple-continuous'), yt: _YT('FVmVP9CCRcU') },
      { t: 'Past perfect', lessons: ['Antes de otro pasado'], bc: _BC('b1-b2/past-perfect'), yt: _YT('XLIea-a-wE0') } ] },
    { name: 'Condicionales y deseos', units: [
      { t: 'Zero, first, second conditional', lessons: ['Verdades, posibilidades reales, hipótesis'], bc: _BC('b1-b2/conditionals-zero-first-second'), yt: _YT('ttUbJjKBncQ') },
      { t: 'Third & mixed conditionals', lessons: ['Pasado irreal', 'Pasado → presente'], bc: _BC('b1-b2/conditionals-third-mixed'), yt: _YT('FuWk4lTt3UE') },
      { t: 'Wish / if only', lessons: ['Arrepentimiento'], bc: _BC('b1-b2/wishes-wish-if-only'), yt: _YT('-vefS0B1DIY') } ] },
    { name: 'Transformar frases', units: [
      { t: 'Passive voice', lessons: ['be + participio en todos los tiempos'], bc: _BC('b1-b2/passives'), yt: _YT('C6pHfjH0Efg') },
      { t: 'Reported speech', lessons: ['Afirmaciones', 'Preguntas', 'Verbos de reporte'], bc: _BC('b1-b2/reported-speech-statements'), yt: _YT('cgHZvDzi78U') },
      { t: 'Relative clauses', lessons: ['who / which / that / whose', 'Definitorias y no definitorias'], bc: _BC('b1-b2/relative-clauses-defining-relative-clauses'), yt: _YT('Ht_Lb2djZ4o') },
      { t: 'Gerunds & infinitives', lessons: ['verbos + -ing', 'verbos + to', 'cambian de significado'], bc: _BC('b1-b2/verbs-followed-ing-or-infinitive-change-meaning'), yt: _YT('O0DsFTWlWRI') } ] },
    { name: 'Precisión', units: [
      { t: 'Modals: obligation, permission, deduction', lessons: ['must / have to / can', 'must be / might be / can\'t be'], bc: _BC('b1-b2/modals-deductions-about-present'), yt: _YT('u6hEQdGGMuc') },
      { t: 'Used to / be used to / get used to', lessons: [], yt: _YT('ymq-OAaSK08') },
      { t: 'Contrast & linking', lessons: ['although / despite / however'], bc: _BC('b1-b2/contrasting-ideas-although-despite-others'), yt: _YT('UFuxlnUeGmg') },
      { t: 'Collocations make/do/take/have', lessons: [], yt: _YT('CSG4pNY7rT8') },
      { t: 'Phrasal verbs (200 frecuentes)', lessons: [], bc: _BC('b1-b2/phrasal-verbs') },
      { t: 'Idioms frecuentes', lessons: ['The English We Speak'] },
      { t: 'Discourse markers', lessons: ['actually, anyway, by the way, I mean'], yt: _YT('cc5PVfbP4is') } ] },
    { name: 'Habilidades B1', units: [
      { t: 'Paragraph writing', lessons: ['Frase tema + apoyo + cierre', 'Correos informales'] },
      { t: 'Spontaneous conversation', lessons: ['Pedir aclaraciones', 'Ganar tiempo para pensar'] },
      { t: 'Listening to authentic content', lessons: ['6 Minute English sin texto', 'Series con subtítulos en inglés'] } ] },
  ],
  mastery: ['≥ 80 % en todos los ejercicios BC B1–B2 de la unidad (y de nuevo ≥ 80 % en el repaso 7 días después).', 'Conversación de 10 minutos con IA o con una persona sin cambiar al español.', 'Texto de 150 palabras con ≤ 1 error por cada 30 palabras.'],
  advance: ['EF SET ≥ 51 (B1) y luego ≥ 61 para B2.', 'Cambridge B1 Preliminary de práctica aprobado (si lo haces).', 'Evaluación acumulativa B1 ≥ 80 %.'],
},
{
  id: 'B2', name: 'B2 · Intermedio alto', hours: '≈ 500–600 h acumuladas',
  cando: ['Entiendes las ideas principales de textos complejos, también discusiones técnicas de tu campo.', 'Hablas con fluidez y espontaneidad suficientes para conversar con nativos sin esfuerzo por ninguna de las partes.', 'Produces textos claros y detallados y defiendes un punto de vista explicando ventajas e inconvenientes.'],
  objectives: ['Estructuras complejas y énfasis', 'Pasivas y reporte avanzados', 'Vocabulario con matiz', 'Escritura académica/profesional', 'Argumentación y debate', 'Presentaciones', 'Acentos distintos'],
  modules: [
    { name: 'Gramática avanzada', units: [
      { t: 'Future continuous & perfect', lessons: [], bc: _BC('b1-b2/future-continuous-future-perfect'), yt: _YT('H5UD03yKfVI') },
      { t: 'Modals of deduction (past)', lessons: ['must have / can\'t have / might have'], bc: _BC('b1-b2/modals-deductions-about-past'), yt: _YT('X2C8bMztpKI') },
      { t: 'Inversion', lessons: ['Never have I...', 'Had I known...'], bc: _BC('c1/inversion-after-negative-adverbials'), yt: _YT('4K0npnSYjJE') },
      { t: 'Cleft sentences', lessons: ['What I need is...', 'It was ... who...'], bc: _BC('c1/emphasis-cleft-sentences-inversion-auxiliaries'), yt: _YT('P7dcdEoNA_E') },
      { t: 'Advanced passives', lessons: ['It is said that...', 'He is thought to...'], bc: _BC('c1/advanced-passives-review') },
      { t: 'Reporting verb patterns', lessons: ['insist on, accuse of, advise to'], bc: _BC('b1-b2/reported-speech-reporting-verbs'), yt: _YT('Pu_3OgQxe2s') },
      { t: 'Participle clauses', lessons: ['Having finished...', 'Built in 1900...'], bc: _BC('c1/participle-clauses'), yt: _YT('eWvkSp16VFY') },
      { t: 'Question tags & stative verbs', lessons: [], bc: _BC('b1-b2/question-tags'), yt: _YT('jY46m3rhxwk') } ] },
    { name: 'Vocabulario con matiz', units: [
      { t: 'Nuanced vocabulary', lessons: ['Sinónimos con matiz', 'Gradables y no gradables'], bc: _BC('b1-b2/adjectives-gradable-non-gradable') },
      { t: 'Natural expressions', lessons: ['Collocations frecuentes (Ozdic)'] },
      { t: 'Business vocabulary I', lessons: ['Reuniones', 'Correos profesionales'], yt: _YT('NEKZFA7L7Lg') } ] },
    { name: 'Comunicación', units: [
      { t: 'Argumentation & debate', lessons: ['Dar opinión', 'Conceder y rebatir'] },
      { t: 'Presentations', lessons: ['Estructura', 'Señales (signposting)'], yt: _YT('fzIxD1jXn44') },
      { t: 'Essays & reports', lessons: ['Ensayo de opinión 4 párrafos', 'Informe'], yt: _YT('TAbNTFT0wcU') },
      { t: 'Different accents', lessons: ['Británico, americano, australiano, irlandés, escocés, indio'] },
      { t: 'Authentic media', lessons: ['Podcasts nativos', 'Series sin subtítulos'] } ] },
  ],
  mastery: ['Entiendes un episodio de 6 Minute English sin texto al 90 %.', 'Ves 20 minutos de una serie B2 sin subtítulos entendiendo la trama.', 'Ensayo de 250 palabras evaluado B2 o más en Write & Improve.', 'Debate 5 minutos defendiendo una postura.'],
  advance: ['EF SET ≥ 61.', 'Examen de práctica Cambridge B2 First ≥ 160 (o equivalente).'],
},
{
  id: 'C1', name: 'C1 · Avanzado', hours: '≈ 700–800 h acumuladas',
  cando: ['Entiendes textos largos y exigentes y captas significados implícitos.', 'Te expresas con fluidez y espontaneidad sin buscar expresiones de forma evidente.', 'Usas el idioma con flexibilidad en lo social, académico y profesional; produces textos claros y bien estructurados sobre temas complejos.'],
  objectives: ['Precisión gramatical', 'Sofisticación léxica', 'Registro y estilo', 'Negociación profesional', 'Lectura crítica', 'Significado implícito'],
  modules: [
    { name: 'Precisión', units: [
      { t: 'Grammatical precision', lessons: ['Ellipsis y sustitución', 'Evitar repetición'], bc: _BC('c1/ellipsis') },
      { t: 'Unreal time & hypotheses', lessons: ["It's time we...", "I'd rather you..."], bc: _BC('c1/unreal-time') },
      { t: 'Modals of probability (matices)', lessons: ['be bound to / be likely to'], bc: _BC('c1/modals-probability') },
      { t: 'Noun phrases & possession', lessons: [], bc: _BC('c1/possession-noun-modifiers') },
      { t: 'Contrast (C1)', lessons: ['albeit, notwithstanding, much as'], bc: _BC('c1/contrasting-ideas') } ] },
    { name: 'Léxico', units: [
      { t: 'Advanced collocations', lessons: ['heavily dependent, bitterly disappointed'] },
      { t: 'Nuance & connotation', lessons: ['slim / skinny / slender'] },
      { t: 'Academic Word List', lessons: ['570 familias de palabras'] },
      { t: 'Idiomatic expressions (C1)', lessons: [] },
      { t: 'Register & style', lessons: ['Formal ↔ neutro ↔ informal'] } ] },
    { name: 'Profesional y académico', units: [
      { t: 'Academic writing', lessons: ['Ensayo C1 Advanced', 'Propuesta', 'Informe'] },
      { t: 'Professional negotiations', lessons: ['Abrir, proponer, conceder, cerrar'], yt: _YT('-3mFnAk9sbw') },
      { t: 'Critical reading', lessons: ['Postura del autor', 'Falacias'] },
      { t: 'Abstract argumentation', lessons: ['Hablar de ideas, no solo de hechos'] },
      { t: 'Exam: C1 Advanced', lessons: ['Las 4 partes del examen'], yt: _YT('5nGESyDgmdw') } ] },
  ],
  mastery: ['Examen de práctica C1 Advanced ≥ 180 (escala Cambridge).', 'Presentación de 10 min sobre tu empresa + preguntas sin preparar.', 'Entiendes un podcast nativo (p. ej. Freakonomics) sin transcripción.'],
  advance: ['Examen de práctica C1 ≥ 193 en dos ocasiones separadas.', 'Una semana completa "solo en inglés" en tu consumo y tus notas.'],
},
{
  id: 'C2', name: 'C2 · Maestría', hours: '≈ 1000–1200 h acumuladas',
  cando: ['Entiendes con facilidad prácticamente todo lo que oyes o lees.', 'Resumes información de distintas fuentes reconstruyendo argumentos de forma coherente.', 'Te expresas espontáneamente, con gran fluidez y precisión, distinguiendo matices finos incluso en situaciones complejas.'],
  objectives: ['Humor, ironía y referencias culturales', 'Escucha a velocidad nativa en cualquier acento', 'Adaptación total a la audiencia', 'Escritura de nivel profesional/literario'],
  modules: [
    { name: 'Matiz total', units: [
      { t: 'Humor, irony, sarcasm', lessons: ['Humor británico', 'Ironía en series y prensa'] },
      { t: 'Cultural references', lessons: ['Historia, literatura, cine anglosajón'] },
      { t: 'Implicit meaning', lessons: ['Leer entre líneas', 'Atenuación (hedging)'] },
      { t: 'Word order & phrasal verbs (C1–C2)', lessons: [], bc: _BC('c1/word-order-phrasal-verbs') } ] },
    { name: 'Comunicación de alto nivel', units: [
      { t: 'Native-speed listening', lessons: ['Radio 4, debates, acentos regionales'] },
      { t: 'Sophisticated speaking', lessons: ['Improvisación', 'Persuasión'] },
      { t: 'Audience adaptation', lessons: ['Misma idea para niño, cliente, inversor, experto'] },
      { t: 'Summary & synthesis', lessons: ['Sintetizar 2–3 fuentes'] },
      { t: 'Exam: C2 Proficiency', lessons: [], yt: _YT('_Bx_x-gvLw0') } ] },
  ],
  mastery: ['Examen de práctica C2 Proficiency ≥ 200 (escala Cambridge).', 'Entiendes un programa de humor británico (Radio 4) sin apoyo.', 'Escribes un texto que un nativo no corrige más allá del estilo.'],
  advance: ['C2 es el nivel máximo del MCER: el objetivo pasa a mantenerlo y especializarte.'],
},
];

// Competencias evaluadas por separado
EM.skills = [
  { id: 'grammar', name: 'Grammar' }, { id: 'vocabulary', name: 'Vocabulary' }, { id: 'listening', name: 'Listening' },
  { id: 'speaking', name: 'Speaking' }, { id: 'reading', name: 'Reading' }, { id: 'writing', name: 'Writing' },
  { id: 'pronunciation', name: 'Pronunciation' }, { id: 'fluency', name: 'Fluency' }, { id: 'natural', name: 'Inglés natural' },
];
EM.levelOrder = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Ruta después de los 60 días (sin fecha de graduación inventada: avanzas cuando cumples los requisitos)
EM.roadmap = [
  { phase: 'Días 1–30', goal: 'Reconstruir bases (A0–A2) + empezar B1', focus: 'Rutina diaria, pronunciación, todos los tiempos verbales básicos.', check: 'Evaluación del día 30 vs. diagnóstico.' },
  { phase: 'Días 31–60', goal: 'Consolidar B1 + tocar B2', focus: 'Estructuras complejas, más contenido auténtico, conversación con IA.', check: 'Evaluación del día 60 + EF SET.' },
  { phase: 'Bloque 3 (≈ días 61–150)', goal: 'B2 sólido', focus: 'Unidades B2 del currículo; 1 serie sin subtítulos/semana; ensayos 2×/semana; intercambio en Tandem/HelloTalk.', check: 'Evaluación trimestral + B2 First de práctica.' },
  { phase: 'Bloque 4 (≈ 150–330)', goal: 'C1', focus: 'Unidades C1, inglés de negocios (reuniones, ventas, negociación), lectura crítica, libros completos.', check: 'C1 Advanced de práctica cada 3 meses.' },
  { phase: 'Bloque 5 (330+)', goal: 'C2', focus: 'Humor, ironía, Radio 4, escritura de alto nivel, síntesis de fuentes, trabajar en inglés.', check: 'C2 Proficiency de práctica cada 3 meses.' },
];
EM.roadmapNote = 'Estos bloques son una estimación con 60–90 min de estudio activo al día más inmersión. No hay fecha de graduación: pasas de nivel cuando superas sus requisitos. Llegar a C2 suele requerir más de 1000 horas en total; tu diagnóstico dirá cuántas te faltan.';
