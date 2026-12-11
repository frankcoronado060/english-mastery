// ENGLISH MASTERY — CAMINO A0 → C1 PRO (currículo v2) + LECCIONES INMERSIVAS
// Cada unidad tiene prerrequisitos y prueba. Cada lección es una sesión de ~60 min con escenas.
// Todos los videos están verificados en su canal oficial (10-12-2026).
var EM = window.EM = window.EM || {};

EM.pathLevels = [
 { id: 'A0', name: 'Fundamentos absolutos', hours: '≈ 30 h', color: '#5eead4', units: [
  ['A0.1', 'Sonidos y alfabeto', 'Decir y deletrear cualquier palabra, tu nombre y tu correo.'],
  ['A0.2', 'Saludos y supervivencia', 'Saludar, despedirte y pedir que te repitan o te hablen despacio.'],
  ['A0.3', 'Números 0–100', 'Decir tu edad, tu teléfono y precios sencillos.'],
  ['A0.4', 'Yo y tú (to be)', 'Decir quién eres, de dónde eres y a qué te dedicas.'],
  ['A0.5', 'Preguntas y negativas con be', 'Preguntar y responder datos personales.'],
  ['A0.6', 'Cosas a mi alrededor', 'Nombrar objetos con a/an, plurales y this/that.'],
  ['A0.7', 'Tiempo y calendario', 'Decir la hora, el día, el mes y la fecha.'],
  ['A0.8', 'Mi familia y mis cosas', 'Hablar de tu familia y tus cosas con posesivos y have got.'] ] },
 { id: 'A1', name: 'Principiante', hours: '≈ +65 h', color: '#7dd3fc', units: [
  ['A1.1', 'Rutinas (presente simple)', 'Describir tu día.'], ['A1.2', 'Preguntas con do/does', 'Hacer preguntas sobre hábitos.'],
  ['A1.3', 'Frecuencia y horarios', 'Decir con qué frecuencia y cuándo haces algo.'], ['A1.4', 'Gustos', 'Hablar de lo que te gusta y pedir comida.'],
  ['A1.5', 'Lugares y direcciones', 'Describir tu casa y tu ciudad y dar direcciones.'], ['A1.6', 'Habilidades: can', 'Decir lo que sabes hacer y pedir permiso.'],
  ['A1.7', 'Ahora mismo (presente continuo)', 'Describir lo que está pasando.'], ['A1.8', 'Compras y cantidades', 'Comprar y preguntar precios.'],
  ['A1.9', 'Personas', 'Describir a alguien.'], ['A1.10', 'Pasado de be', 'Decir dónde estabas y cómo era algo.'],
  ['A1.11', 'Pasado simple', 'Contar qué hiciste.'], ['A1.12', 'Planes (going to) y conectores', 'Hablar de tus planes uniendo ideas.'] ] },
 { id: 'A2', name: 'Elemental', hours: '≈ +100 h', color: '#a5b4fc', units: [
  ['A2.1', 'Narrar el pasado'], ['A2.2', 'Comparar'], ['A2.3', 'Adverbios y orden de la frase'], ['A2.4', 'Futuro: will / going to'],
  ['A2.5', 'Obligación y consejo'], ['A2.6', 'Experiencias (present perfect)'], ['A2.7', 'Just, already, yet, for, since'], ['A2.8', 'Peticiones y ofertas'],
  ['A2.9', 'Verbos + -ing / to'], ['A2.10', 'Cantidad e indefinidos'], ['A2.11', 'Condiciones reales'], ['A2.12', 'Léxico A2 y conectores'] ] },
 { id: 'B1', name: 'Intermedio', hours: '≈ +200 h', color: '#c4b5fd', units: [
  ['B1.1', 'Tiempos narrativos'], ['B1.2', 'Present perfect continuo'], ['B1.3', 'Futuros y oraciones de tiempo'], ['B1.4', 'Condicional 2 y wish'],
  ['B1.5', 'Deducción y habilidad'], ['B1.6', 'Voz pasiva'], ['B1.7', 'Estilo indirecto'], ['B1.8', 'Oraciones de relativo'],
  ['B1.9', 'Gerundio e infinitivo'], ['B1.10', 'Preguntas indirectas y tags'], ['B1.11', 'Determinantes y reflexivos'], ['B1.12', 'Conectores B1 y párrafos'],
  ['B1.13', 'Collocations y phrasal verbs'], ['B1.14', 'Comunicación B1'] ] },
 { id: 'B2', name: 'Intermedio alto', hours: '≈ +175 h', color: '#f0abfc', units: [
  ['B2.1', 'Condicional 3 y mixtos'], ['B2.2', 'Modales en pasado'], ['B2.3', 'Futuro perfecto y continuo'], ['B2.4', 'Pasiva impersonal y causativa'],
  ['B2.5', 'Verbos de reporte'], ['B2.6', 'Oraciones de participio'], ['B2.7', 'Énfasis e inversión básica'], ['B2.8', 'Verbos de estado y aspecto'],
  ['B2.9', 'Matiz y hedging'], ['B2.10', 'Conectores B2 y cohesión'], ['B2.11', 'Léxico B2'], ['B2.12', 'Argumentación'],
  ['B2.13', 'Base profesional'], ['B2.14', 'Listening auténtico y acentos'] ] },
 { id: 'C1', name: 'Avanzado', hours: '≈ +200 h', color: '#fda4af', units: [
  ['C1.1', 'Inversión completa'], ['C1.2', 'Elipsis y sustitución'], ['C1.3', 'Irrealidad y subjuntivo'], ['C1.4', 'Probabilidad matizada'],
  ['C1.5', 'Nominalización'], ['C1.6', 'Fronting y cohesión avanzada'], ['C1.7', 'Léxico C1'], ['C1.8', 'Registro y cortesía'],
  ['C1.9', 'Lectura crítica'], ['C1.10', 'Escritura C1'], ['C1.11', 'Speaking C1'], ['C1.12', 'Examen C1 Advanced (opcional)'] ] },
 { id: 'C2', name: 'Maestría', hours: '≈ +250 h', color: '#fb923c', units: [
  ['C2.1', 'Humor, ironía y sarcasmo', 'Entender y usar el humor y la ironía en series, prensa y conversaciones.'], ['C2.2', 'Referencias culturales', 'Captar alusiones a historia, literatura y cine anglosajón.'],
  ['C2.3', 'Significado implícito', 'Leer entre líneas y atenuar con precisión (hedging).'], ['C2.4', 'Escucha a velocidad nativa', 'Entender radio, debates y acentos regionales sin apoyo.'],
  ['C2.5', 'Speaking sofisticado y persuasión', 'Improvisar y persuadir con fluidez y matices finos.'], ['C2.6', 'Adaptación a la audiencia', 'Explicar la misma idea a un niño, un cliente, un inversor y un experto.'],
  ['C2.7', 'Resumen y síntesis', 'Sintetizar 2–3 fuentes reconstruyendo sus argumentos.'], ['C2.8', 'Examen C2 Proficiency (opcional)', 'Preparar el examen oficial C2 de Cambridge.'] ] },
 { id: 'PRO', name: 'C1 Pro · Profesional (especialización)', hours: '≈ 80–120 h', color: '#fcd34d', units: [
  ['P.1', 'Escritura profesional'], ['P.2', 'Reuniones y moderación'], ['P.3', 'Presentaciones y pitch'], ['P.4', 'Negociación y persuasión'],
  ['P.5', 'Ventas y objeciones'], ['P.6', 'Networking y entrevistas'], ['P.7', 'Liderazgo y conversaciones difíciles'], ['P.8', 'El inglés de tu sector'] ] },
];

// Los primeros 90 días para quien empieza desde cero (A0 completo + A1).
// [día, título, unidad]  · T = prueba de unidad · L = prueba de nivel · R = repaso
EM.path90 = [
 [1, 'Hello! Alfabeto, números 0–20 y saludos', 'A0.1'], [2, 'Deletrear de verdad: tu nombre y tu correo', 'A0.1'], [3, 'Sonidos del inglés: vocales largas y cortas', 'A0.1'],
 [4, 'Supervivencia: Sorry? Can you repeat?', 'A0.2'], [5, 'Saludar según la hora y despedirte', 'A0.2'], [6, 'Números 21–100: edad, teléfono y precios', 'A0.3'],
 [7, 'R · Repaso y prueba de las unidades A0.1–A0.3', 'A0.3', 'T'], [8, 'I am / you are: quién eres', 'A0.4'], [9, 'He, she, it, we, they + profesiones', 'A0.4'],
 [10, 'Países y nacionalidades', 'A0.4'], [11, 'Preguntas con be: Are you…? Where…?', 'A0.5'], [12, 'Negativas con be y respuestas cortas', 'A0.5'],
 [13, 'R · Repaso y prueba A0.4–A0.5', 'A0.5', 'T'], [14, 'a / an y plurales', 'A0.6'], [15, 'this, that, these, those', 'A0.6'],
 [16, 'Colores y adjetivos básicos', 'A0.6'], [17, 'Días, meses y ordinales', 'A0.7'], [18, 'Fechas y la hora', 'A0.7'],
 [19, 'R · Repaso y prueba A0.6–A0.7', 'A0.7', 'T'], [20, 'Adjetivos posesivos: my, your, his, her…', 'A0.8'], [21, 'La familia y el ’s posesivo', 'A0.8'],
 [22, 'have got: lo que tienes', 'A0.8'], [23, 'R · Repaso general A0', 'A0.8', 'R'], [24, 'L · Prueba de nivel A0', 'A0.8', 'L'],
];
(() => { // A1: días 25–90 (5–6 sesiones por unidad, la última es prueba)
  const u = EM.pathLevels[1].units; let d = 25;
  u.forEach(([id, t], i) => { const n = i < 6 ? 5 : 6; for (let k = 1; k <= n && d <= 90; k++, d++) EM.path90.push([d, k === n ? `R · Prueba de unidad ${id}: ${t}` : `${t} · lección ${k}`, id, k === n ? 'T' : '']); });
})();

// ─────────────────────────── LECCIONES ───────────────────────────
EM.lessons = {};
EM.lessons[1] = {
 day: 1, units: ['A0.1', 'A0.2', 'A0.3'], level: 'A0', title: 'Hello! Tus primeras palabras en inglés', mins: 60,
 mission: 'Hoy vas a aprender a decir y deletrear tu nombre, contar del 0 al 20, saludar y presentarte. Al terminar podrás tener tu primera mini conversación en inglés.',
 goals: ['Decir las 26 letras y deletrear tu nombre', 'Contar del 0 al 20 y entender números de teléfono', 'Saludar, presentarte y despedirte', 'Pedir que te repitan: "Sorry? Can you repeat, please?"'],
 finalLine: 'Hello! My name is … (deletreado) … I\'m from … Nice to meet you!',
 mentor: { name: 'Gill', channel: 'Learn English with Gill · engVid', accent: 'Británico (Inglaterra)', style: 'Tranquila, lenta y muy clara. Ideal para empezar.', url: 'https://www.youtube.com/@engvidGill' },
 song: { artist: 'The Beatles', title: 'Hello, Goodbye', vid: 'rblYSKz_VnI' },
 scenes: [
  { id: 'alpha-video', kind: 'video', icon: '🎬', title: 'Tu primera clase: el alfabeto con Gill', mins: 12, skill: 'Pronunciación · listening',
    vid: 'M_cW4wXH4aI', vtitle: 'Learn & Remember the English ALPHABET', channel: 'Learn English with Gill · engVid',
    why: 'Las letras se nombran distinto que en español. Si no las dominas, no podrás deletrear tu nombre, tu correo ni entender cuando alguien deletrea algo. Gill las enseña despacio, una por una, y con trucos para recordarlas.',
    attention: ['Las vocales A, E, I: en inglés suenan "ei", "i" e "ai" (¡no como en español!).', 'G y J se confunden: G = "yi" y J = "yei".', 'Cómo mueve la boca en cada letra.'],
    words: [['letter', 'letra'], ['alphabet', 'alfabeto'], ['vowel', 'vocal'], ['consonant', 'consonante'], ['capital letter', 'mayúscula']],
    repeat: 'Pausa el video después de cada letra y repítela en voz alta 2 veces.',
    subs: 'Primera vez: con subtítulos en inglés (botón CC). Si te pierdes, activa la traducción automática al español solo esa vez.',
    alt: { vid: 'LnXUl2e2Np0', label: 'Bonus: el mismo alfabeto con acento americano (Rachel\'s English)', note: 'Fíjate en la Z: en EE. UU. es "zee" y en Reino Unido "zed".' },
    check: [['¿Cómo suena la letra E en inglés?', ['"e" como en español', '"i" larga, como en "see"', '"ei"'], 1], ['¿Cuál de estas letras suena "ai"?', ['A', 'E', 'I'], 2]] },

  { id: 'alpha-groups', kind: 'teach', icon: '🔤', title: 'El alfabeto en 7 sonidos', mins: 10, skill: 'Pronunciación',
    intro: 'Truco de profesor: las 26 letras se agrupan en solo 7 sonidos. Toca cada letra para escucharla y repítela.',
    groups: [['/eɪ/ como "ei"', 'AHJK'], ['/iː/ como "i" larga', 'BCDEGPTV'], ['/e/ como "e" + consonante', 'FLMNSXZ'], ['/aɪ/ como "ai"', 'IY'], ['/oʊ/ como "ou"', 'O'], ['/uː/ como "iu"', 'QUW'], ['/ɑːr/ como "ar"', 'R']],
    tips: ['Z: en inglés americano se dice "zee" y en británico "zed". La voz de la app usa el acento que elijas arriba (americano o británico): escucha la Z con los dos.', 'W se dice "double u" (doble u). H se dice "eich". Y se dice "uai".', 'Trampas para hispanohablantes: A ("ei"), E ("i"), I ("ai"), G ("yi"), J ("yei").'],
    drills: [
     { type: 'listenPick', title: '¿Qué letra escuchas?', items: [['E', 'EIA'], ['I', 'EIY'], ['A', 'AEH'], ['G', 'GJZ'], ['J', 'JGY'], ['Y', 'YIW'], ['H', 'HAK'], ['R', 'RAU'], ['K', 'KQC'], ['V', 'VBP']] },
     { type: 'typeHear', title: 'Dictado deletreado: escucha las letras y escribe la palabra', items: [['C. A. T', 'cat'], ['D. O. G', 'dog'], ['N. A. M. E', 'name'], ['H. E. L. L. O', 'hello'], ['Y. E. S', 'yes'], ['J. O. B', 'job']] } ] },

  { id: 'sounds', kind: 'teach', icon: '👄', title: 'Primeros sonidos: letra ≠ sonido', mins: 6, skill: 'Pronunciación',
    intro: 'En inglés una letra puede sonar de varias formas. La A se llama "ei", pero en "cat" suena distinto. Escucha cada pareja.',
    pairs: [['name', 'cat', 'A'], ['see', 'bed', 'E'], ['I', 'it', 'I'], ['go', 'hot', 'O'], ['you', 'up', 'U']],
    tips: ['Error típico: decir "eschool" o "eSpain". En inglés NO hay "e" antes de s + consonante: school, Spain, student, stop.'],
    drills: [{ type: 'say', title: 'Di estas palabras sin poner "e" delante', items: ['school', 'student', 'Spain', 'stop', 'start'] }] },

  { id: 'numbers', kind: 'video', icon: '🔢', title: 'Números del 0 al 20 con Anna', mins: 10, skill: 'Vocabulario · listening',
    vid: 'CpW0O7uRLdg', vtitle: 'Learn English Pronunciation: Numbers', channel: 'English Like A Native (Anna)',
    why: 'Los números están en todas partes: tu edad, tu teléfono, los precios, la hora. Anna tiene acento británico y una pronunciación muy limpia. Es una voz distinta a la de Gill: así acostumbras el oído a varias personas.',
    attention: ['three (3) empieza con "th": la lengua sale un poco entre los dientes.', 'Del 13 al 19 terminan en -teen (thirteen) y el acento va al final: thir-TEEN.', 'El 0 se dice "zero"; en teléfonos muchas personas dicen "oh".'],
    words: [['zero / oh', 'cero'], ['eleven', 'once'], ['twelve', 'doce'], ['thirteen', 'trece'], ['twenty', 'veinte']],
    repeat: 'Repite cada número junto con Anna, imitando dónde pone la fuerza.',
    subs: 'Míralo con subtítulos en inglés.',
    table: true,
    drills: [
     { type: 'listenPick', title: '¿Qué número escuchas?', items: [['three', '3|13|30'], ['thirteen', '13|3|30'], ['five', '5|15|9'], ['fifteen', '15|50|5'], ['twelve', '12|20|2'], ['twenty', '20|12|2'], ['eight', '8|18|80'], ['eleven', '11|7|17']] },
     { type: 'typeHear', title: 'Escucha el número de teléfono y escríbelo (solo cifras)', items: [['five, five, five. two, one, oh, nine', '5552109'], ['three, oh, seven. eight, eight, four, six', '3078846'], ['nine, one, two. zero, five, five, three', '9120553']] } ],
    check: [['¿Cómo se dice 12?', ['twelve', 'twenty', 'two'], 0], ['¿Dónde va la fuerza en "fourteen"?', ['FOUR-teen', 'four-TEEN'], 1]] },

  { id: 'greetings', kind: 'teach', icon: '👋', title: 'Saludos y presentaciones', mins: 8, skill: 'Vocabulario · speaking',
    intro: 'Estas frases te sirven desde hoy. Toca 🔊, escucha y repite cada una en voz alta.',
    phrases: [
     ['Saludar', [['Hello! / Hi!', '¡Hola! (Hi es más informal)'], ['Good morning.', 'Buenos días (hasta las 12)'], ['Good afternoon.', 'Buenas tardes (12–18 h)'], ['Good evening.', 'Buenas noches (al llegar)']]],
     ['Presentarte', [['What\'s your name?', '¿Cómo te llamas?'], ['My name is Ana. / I\'m Ana.', 'Me llamo Ana. / Soy Ana.'], ['Nice to meet you.', 'Encantado/a de conocerte.'], ['Nice to meet you, too.', 'Igualmente.'], ['Where are you from?', '¿De dónde eres?'], ['I\'m from Colombia.', 'Soy de Colombia.']]],
     ['Cómo estás', [['How are you?', '¿Cómo estás?'], ['I\'m fine, thanks. And you?', 'Bien, gracias. ¿Y tú?'], ['I\'m good, thank you.', 'Estoy bien, gracias.']]],
     ['Despedirte', [['Goodbye. / Bye!', 'Adiós.'], ['See you!', '¡Nos vemos!'], ['Good night.', 'Buenas noches (solo al despedirte o ir a dormir)']]],
     ['Supervivencia', [['Sorry?', '¿Perdón? (no te oí)'], ['Can you repeat, please?', '¿Puedes repetir, por favor?'], ['Slowly, please.', 'Más despacio, por favor.'], ['How do you spell that?', '¿Cómo se deletrea?'], ['I don\'t understand.', 'No entiendo.']]] ],
    tips: ['Trampa: "Good night" NO es un saludo. Al llegar de noche se dice "Good evening".', 'Respuesta natural a "How are you?": "I\'m fine, thanks. And you?" (no cuentes tu vida 😉).'],
    drills: [
     { type: 'match', title: 'Une cada frase con su significado', pairs: [['Nice to meet you.', 'Encantado de conocerte'], ['Where are you from?', '¿De dónde eres?'], ['Can you repeat, please?', '¿Puedes repetir?'], ['See you!', '¡Nos vemos!'], ['How do you spell that?', '¿Cómo se deletrea?'], ['Good evening.', 'Buenas noches (al llegar)']] },
     { type: 'replyPick', title: 'Escucha y elige la mejor respuesta', items: [['How are you?', ['I\'m fine, thanks. And you?', 'I\'m from Mexico.', 'Goodbye.'], 0], ['Nice to meet you.', ['Nice to meet you, too.', 'My name is Ana.', 'Good night.'], 0], ['What\'s your name?', ['I\'m good.', 'My name is Leo.', 'See you!'], 1], ['Where are you from?', ['I\'m from Peru.', 'Fine, thanks.', 'Twelve.'], 0], ['How do you spell that?', ['L. E. O.', 'Nice to meet you.', 'Hello!'], 0]] },
     { type: 'order', title: 'Ordena la conversación', lines: ['Hello! I\'m Sam. What\'s your name?', 'Hi, Sam. My name is Lucía.', 'Nice to meet you, Lucía.', 'Nice to meet you, too.', 'Where are you from?', 'I\'m from Chile.'] } ] },

  { id: 'listening', kind: 'video', icon: '🎧', title: 'Listening real: una conversación de presentación', mins: 8, skill: 'Listening',
    vid: 'I_tRSrPru94', vtitle: 'How to introduce yourself: Easy English Conversations · Episode 1', channel: 'BBC Learning English',
    why: 'Escuchas a personas reales presentándose a velocidad natural pero clara. Es el primer paso para entender inglés de verdad, no solo palabras sueltas.',
    attention: ['1.ª vez SIN subtítulos: ¿cuántas personas hablan? ¿Entiendes algún nombre?', '2.ª vez CON subtítulos en inglés: marca abajo las frases que escuches.', 'No necesitas entenderlo todo. Hoy la meta es reconocer las frases que aprendiste.'],
    words: [['introduce yourself', 'presentarte'], ['name', 'nombre'], ['from', 'de (origen)']],
    repeat: 'Elige 2 frases del video y repítelas imitando la entonación.',
    subs: 'Usa los subtítulos en inglés en la 2.ª escucha.',
    checklist: ['Hello / Hi', 'My name is… / I\'m…', 'Nice to meet you', 'Where are you from?', 'I\'m from…', 'How are you?'],
    checklistNote: 'Marca las que oigas. No todas tienen por qué aparecer: lo importante es que escuches con atención.',
    alt: { vid: 'WR9_nsLyaEY', label: 'Listening extra: Let\'s Learn English, lección 1 (VOA Learning English)', note: 'Un curso completo y gratuito para principiantes, en orden. Cada día de esta etapa verás una lección nueva.' },
    rate: true },

  { id: 'song', kind: 'song', icon: '🎵', title: 'Música: Hello, Goodbye — The Beatles', mins: 7, skill: 'Listening · pronunciación',
    vid: 'rblYSKz_VnI', artist: 'The Beatles (Liverpool, Inglaterra · 1967)',
    why: 'Toda la canción se construye con palabras opuestas y muy repetidas, cantadas despacio y claro. Es perfecta para tu primer día: practicas "hello" y "goodbye" y aprendes opuestos sin darte cuenta.',
    steps: ['1.ª escucha: solo disfrútala. No intentes entenderlo todo.', '2.ª escucha: marca abajo las parejas de opuestos que oigas.', '3.ª escucha: canta el estribillo con ellos (hello, hello…). Eso es shadowing con música.'],
    opposites: [['yes', 'no', 'sí / no'], ['stop', 'go', 'para / sigue'], ['high', 'low', 'alto / bajo'], ['hello', 'goodbye', 'hola / adiós']],
    note: 'No copiamos la letra (tiene derechos de autor). Si quieres leerla, actívala en YouTube o usa LyricsTraining.',
    check: [['What\'s the opposite of "stop"?', ['go', 'no', 'low'], 0], ['What\'s the opposite of "high"?', ['yes', 'low', 'hello'], 1], ['What\'s the opposite of "hello"?', ['goodbye', 'go', 'no'], 0]] },

  { id: 'speak', kind: 'speak', icon: '🗣️', title: 'Speaking: tu primera presentación', mins: 8, skill: 'Speaking · fluidez',
    intro: 'Ahora te toca a ti. Primero frases cortas con el micrófono; luego tu presentación completa grabada.',
    say: ['Hello! Nice to meet you.', 'How are you?', 'I\'m fine, thanks. And you?', 'Can you repeat, please?', 'Goodbye! See you!'],
    spellName: true,
    template: ['Hello! My name is ____.', 'My name is spelled … (deletrea las letras).', 'I\'m from ____.', 'My phone number is … (inventado, del 0 al 9).', 'Nice to meet you!'],
    ai: 'You are a friendly English teacher. I am an absolute beginner (CEFR A0). We will practice ONLY greetings, names, spelling names letter by letter, where I am from, and numbers from 0 to 20.\nRules: use very short and simple sentences. Ask me ONE question at a time and wait for my answer. If I write in Spanish, help me say it in English. Do NOT correct me during the conversation. When I write "END", give me: 1) my 3 most important mistakes with the correct version, 2) 3 phrases I used well, 3) one tip for next time, in Spanish.\nStart now by saying hello and asking my name.' },
 ],
 eval: { pass: 70, items: [
  { type: 'listenPick', say: 'E', opts: ['A', 'E', 'I'], ans: 1 }, { type: 'listenPick', say: 'J', opts: ['G', 'J', 'Y'], ans: 1 }, { type: 'listenPick', say: 'I', opts: ['E', 'Y', 'I'], ans: 2 },
  { type: 'typeHear', say: 'B. O. O. K', ans: ['book'] }, { type: 'typeHear', say: 'P. H. O. N. E', ans: ['phone'] },
  { type: 'listenPick', say: 'fourteen', opts: ['4', '14', '40'], ans: 1 }, { type: 'typeHear', say: 'seven, one, oh, three', ans: ['7103'] },
  { type: 'replyPick', say: 'Nice to meet you.', opts: ['Nice to meet you, too.', 'Good night.', 'I\'m from Peru.'], ans: 0 },
  { type: 'mc', q: 'Son las 8 de la noche y llegas a una reunión. Dices:', opts: ['Good night!', 'Good evening!', 'Good morning!'], ans: 1 },
  { type: 'mc', q: 'No entendiste lo que te dijeron. Dices:', opts: ['Goodbye.', 'Sorry? Can you repeat, please?', 'Nice to meet you.'], ans: 1 } ] },
 vocab: [['Hello! / Hi!', '¡Hola!'], ['Nice to meet you.', 'Encantado/a de conocerte.'], ['Where are you from?', '¿De dónde eres?'], ['I\'m from…', 'Soy de…'], ['How are you?', '¿Cómo estás?'], ['I\'m fine, thanks. And you?', 'Bien, gracias. ¿Y tú?'], ['Can you repeat, please?', '¿Puedes repetir, por favor?'], ['How do you spell that?', '¿Cómo se deletrea?'], ['Good evening.', 'Buenas noches (al llegar)'], ['See you!', '¡Nos vemos!'], ['thirteen / thirty', 'trece / treinta'], ['twelve / twenty', 'doce / veinte']],
 tomorrow: 'Día 2: deletrear de verdad. Deletrearás tu correo (@ = "at", . = "dot"), entenderás nombres deletreados y conocerás a un nuevo mentor.',
};
