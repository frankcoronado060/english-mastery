// Laboratorio de pronunciación: palabras y frases con trampas típicas para hispanohablantes.
// ipa: [americano, británico]. syl: sílabas con la tónica en MAYÚSCULAS. segs: trozos para practicar por partes.
var EM = window.EM = window.EM || {};
EM.pronLab = [
  { t: 'Hello.', ipa: ['həˈloʊ', 'həˈləʊ'], syl: 'he·LLO', snd: 'h aspirada', tip: 'La h inglesa es solo aire, suave: no es la "j" española. La o final es doble: "ou" (EE. UU.) o "eu" (Reino Unido).' },
  { t: 'Think.', ipa: ['θɪŋk', 'θɪŋk'], syl: 'THINK', snd: 'th sorda /θ/', tip: 'Punta de la lengua entre los dientes y sopla. No es "t" ni "s": "tink" o "sink" son otras palabras (sink = fregadero).' },
  { t: 'Three.', ipa: ['θriː', 'θriː'], syl: 'THREE', snd: 'th + r inglesa', tip: 'th (lengua entre dientes) y luego una r inglesa: la lengua NO toca el paladar ni vibra. La "ee" es larga.' },
  { t: 'Through.', ipa: ['θruː', 'θruː'], syl: 'THROUGH', snd: 'gh muda', tip: 'Se escribe through pero suena "thru": la "gh" no se pronuncia. U larga.' },
  { t: 'Thought.', ipa: ['θɑːt', 'θɔːt'], syl: 'THOUGHT', snd: 'ough = o abierta', tip: '"ough" aquí suena como una o/a abierta y larga. La gh es muda. Rima con "caught".' },
  { t: 'World.', ipa: ['wɝːld', 'wɜːld'], syl: 'WORLD', snd: 'vocal "er" /ɜː/', tip: 'No digas "uorld" con o. La vocal es neutra, como una "e" con la boca relajada. Termina en una l oscura y una d suave.' },
  { t: 'Work.', ipa: ['wɝːk', 'wɜːk'], syl: 'WORK', snd: 'vocal "er" /ɜː/', tip: 'Misma vocal que world. Compárala con walk /wɔːk/ (caminar): work suena con la boca más cerrada y neutra.' },
  { t: 'Water.', ipa: ['ˈwɑːt̬ɚ', 'ˈwɔːtə'], syl: 'WA·ter', snd: 't americana /t̬/', tip: 'En EE. UU. la t entre vocales suena casi como una r suave: "wárer". En Reino Unido la t es clara y la r final no suena: "wóta".' },
  { t: 'Comfortable.', ipa: ['ˈkʌmftɚbəl', 'ˈkʌmftəbl'], syl: 'COMF·ta·ble', snd: 'sílabas que desaparecen', tip: 'Se escribe con 4 sílabas pero se dice con 3: "CÁMF-ta-bol". La sílaba "or" casi desaparece.' },
  { t: 'Vegetable.', ipa: ['ˈvedʒtəbəl', 'ˈvedʒtəbl'], syl: 'VEG·ta·ble', snd: 'sílabas que desaparecen', tip: '3 sílabas: "VÉCH-ta-bol". La v inglesa se hace con los dientes de arriba sobre el labio de abajo, no como "b".' },
  { t: 'Schedule.', ipa: ['ˈskedʒuːl', 'ˈʃedjuːl'], syl: 'SCHE·dule', snd: 'cambia con el acento', tip: '¡Aquí los acentos difieren! Americano: "SKÉ-yul". Británico: "SHÉ-diul". Escucha los dos con el botón de comparar.' },
  { t: 'Entrepreneur.', ipa: ['ˌɑːntrəprəˈnɝː', 'ˌɒntrəprəˈnɜː'], syl: 'en·tre·pre·NEUR', snd: 'acento al final', tip: 'Palabra de origen francés: el golpe va en la ÚLTIMA sílaba. Las vocales del medio se reducen a una "e" débil.' },
  { t: 'Development.', ipa: ['dɪˈveləpmənt', 'dɪˈveləpmənt'], syl: 'de·VEL·op·ment', snd: 'acento en la 2.ª sílaba', tip: 'El golpe va en VEL, no al final. Las demás vocales son débiles (schwa /ə/).' },
  { t: 'Actually.', ipa: ['ˈæktʃuəli', 'ˈæktʃuəli'], syl: 'AC·tu·al·ly', snd: 't + u = "ch"', tip: 'La "tu" suena "chu": "ÁK-chu-a-li". La a inicial es abierta /æ/, entre "a" y "e".' },
  { t: 'Could you help me?', ipa: ['kʊd jə ˈhelp mi', 'kʊd jə ˈhelp mi'], segs: ['Could you', 'help me?'], snd: 'connected speech', tip: 'La l de could no suena. "Could you" se une: "cuyu" o "cuyú". El golpe va en HELP. La entonación sube al final porque es una pregunta de sí/no.' },
  { t: 'What would you like to learn today?', ipa: ['wʌt wʊd jə ˈlaɪk tə ˈlɝːn təˈdeɪ', 'wɒt wʊd jə ˈlaɪk tə ˈlɜːn təˈdeɪ'], segs: ['What would you', 'like to learn', 'today?'], snd: 'connected speech', tip: '"would you" se une: "wuyu". "to" se reduce a "tə". Golpes fuertes en LIKE, LEARN y to-DAY. Pregunta con "what": la entonación baja al final.' },
  { t: 'Nice to meet you.', ipa: ['naɪs tə ˈmiːt ju', 'naɪs tə ˈmiːt ju'], segs: ['Nice to', 'meet you.'], snd: 't + y = "ch"', tip: '"meet you" se une y suena "mí-chu". "to" es débil: "tə".' },
  { t: "What's your name?", ipa: ['wʌts jɚ ˈneɪm', 'wɒts jə ˈneɪm'], segs: ["What's your", 'name?'], snd: 'connected speech', tip: '"What\'s your" suena casi "uáchur". El golpe fuerte va en NAME, y la a de name es "ei".' },
  { t: 'thirteen, thirty', ipa: ['ˌθɝːˈtiːn, ˈθɝːti', 'ˌθɜːˈtiːn, ˈθɜːti'], syl: 'thir·TEEN / THIR·ty', snd: 'acento que cambia el número', tip: 'La diferencia está en el golpe: thirTEEN (al final, ee larga) y THIRty (al principio). En EE. UU. la t de thirty suena casi como r suave.' },
  { t: 'Can you repeat, please?', ipa: ['kən jə rɪˈpiːt pliːz', 'kən jə rɪˈpiːt pliːz'], segs: ['Can you', 'repeat,', 'please?'], snd: 'r inglesa', tip: '"Can" es débil: "kən". re-PEAT con el golpe en la segunda sílaba y la r sin vibrar. La s de please suena como z.' },
];

// Palabra de ejemplo para distinguir letras parecidas (M de milk, N de nose)
EM.letterEx = {"A": "apple", "B": "boy", "C": "cat", "D": "dog", "E": "egg", "F": "fish", "G": "girl", "H": "hat", "I": "ice", "J": "juice", "K": "king", "L": "lemon", "M": "milk", "N": "nose", "O": "orange", "P": "pen", "Q": "queen", "R": "red", "S": "sun", "T": "tea", "U": "uniform", "V": "van", "W": "water", "X": "x-ray", "Y": "yellow", "Z": "zoo"};
