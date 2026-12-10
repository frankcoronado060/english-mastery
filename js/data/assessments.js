// ENGLISH MASTERY C2 — Banco de diagnóstico y evaluaciones
// Las preguntas y textos son originales (escritos para esta academia).
// Cada pregunta tiene un nivel MCER. El nivel de una competencia = el nivel más alto
// en el que aciertas al menos el 60 % (sin saltarte niveles inferiores).
var EM = window.EM = window.EM || {};

EM.diag = {};

// [nivel, frase, opciones, índice correcto]
EM.diag.grammar = [
  ['A1', 'She ___ a teacher.', ['am', 'is', 'are', 'be'], 1],
  ['A1', '___ you like coffee?', ['Does', 'Are', 'Do', 'Is'], 2],
  ['A1', 'There ___ two books on the table.', ['is', 'are', 'be', 'has'], 1],
  ['A1', 'He ___ to work every day.', ['go', 'going', 'goes', 'is go'], 2],
  ['A1', 'I have ___ apple.', ['a', 'an', 'the', '—'], 1],
  ['A2', 'Yesterday I ___ my grandmother.', ['visit', 'visited', 'have visited', 'was visit'], 1],
  ['A2', 'I was cooking when the phone ___.', ['rang', 'was ringing', 'rings', 'has rung'], 0],
  ['A2', 'This car is ___ than mine.', ['more fast', 'fastest', 'faster', 'more faster'], 2],
  ['A2', 'You ___ wear a seatbelt. It\'s the law.', ['must', 'should', 'can', 'might'], 0],
  ['A2', 'We ___ visit Paris next summer. We\'ve booked the hotel.', ['will', 'are going to', 'go', 'would'], 1],
  ['B1', 'I ___ here since 2019.', ['live', 'am living', 'have lived', 'lived'], 2],
  ['B1', 'If I ___ more money, I would travel.', ['have', 'had', 'would have', 'will have'], 1],
  ['B1', 'The bridge ___ in 1990.', ['built', 'was built', 'has built', 'is building'], 1],
  ['B1', 'She told me that she ___ tired.', ['is', 'was', 'were', 'has'], 1],
  ['B1', 'I\'m looking forward to ___ you.', ['see', 'seeing', 'saw', 'have seen'], 1],
  ['B2', 'If I had left earlier, I ___ the train.', ['would catch', 'would have caught', 'had caught', 'caught'], 1],
  ['B2', 'He ___ be at home; his car isn\'t there.', ['must', 'can\'t', 'should', 'has to'], 1],
  ['B2', 'I wish I ___ that email. It was a mistake.', ['didn\'t send', 'hadn\'t sent', 'wouldn\'t send', 'don\'t send'], 1],
  ['B2', 'By next June, we ___ the project.', ['will finish', 'will have finished', 'are finishing', 'finish'], 1],
  ['B2', '___ the bad weather, the event was a success.', ['Although', 'Despite', 'However', 'Even'], 1],
  ['C1', 'Never ___ such a convincing argument.', ['I have heard', 'have I heard', 'I heard', 'did I heard'], 1],
  ['C1', '___ the report, she sent it to the board.', ['Having finished', 'Finished', 'Have finished', 'To finishing'], 0],
  ['C1', 'The CEO is thought ___ the company last year.', ['to leave', 'to have left', 'leaving', 'that left'], 1],
  ['C1', 'It\'s high time we ___ a decision.', ['make', 'made', 'will make', 'have made'], 1],
  ['C1', '___ you need any further information, please contact me.', ['If', 'Should', 'Would', 'Had'], 1],
  ['C2', 'Little ___ that the deal would collapse within a week.', ['they knew', 'did they know', 'knew they', 'they did know'], 1],
  ['C2', 'The proposal, ___ merits are debatable, was approved.', ['which', 'whose', 'that its', 'of which its'], 1],
  ['C2', 'Not until the results were published ___ the scale of the problem.', ['we realised', 'did we realise', 'we did realise', 'realised we'], 1],
  ['C2', 'Were the government ___ the tax, prices would rise.', ['raise', 'to raise', 'raising', 'raised'], 1],
  ['C2', 'She is said ___ for the company for over forty years.', ['to work', 'to have been working', 'working', 'to be worked'], 1],
];

EM.diag.vocabulary = [
  ['A1', 'The opposite of "cheap" is…', ['expensive', 'small', 'slow', 'easy'], 0],
  ['A1', 'You sleep in a…', ['kitchen', 'bedroom', 'garden', 'office'], 1],
  ['A1', '"I\'m hungry" means you want to…', ['sleep', 'eat', 'run', 'read'], 1],
  ['A2', 'I need to ___ an appointment with the doctor.', ['do', 'make', 'take', 'have'], 1],
  ['A2', '"Borrow" means…', ['give something', 'take something and return it later', 'buy something', 'lose something'], 1],
  ['A2', 'Can you ___ the music down? It\'s too loud.', ['put', 'turn', 'go', 'get'], 1],
  ['B1', 'We need to ___ a solution before Friday.', ['come up with', 'come in for', 'go up with', 'get on with'], 0],
  ['B1', '"Reliable" means…', ['you can trust it', 'it is cheap', 'it is new', 'it is fast'], 0],
  ['B1', 'The meeting was ___ because the boss was ill.', ['called off', 'called on', 'called up', 'called in'], 0],
  ['B2', 'Her presentation was ___ ; everyone understood it.', ['crystal clear', 'clear-cut wise', 'clear as water', 'pure clear'], 0],
  ['B2', 'To "take something for granted" means to…', ['steal it', 'not appreciate it', 'accept a gift', 'pay for it'], 1],
  ['B2', 'The company had to ___ 200 workers due to the crisis.', ['lay off', 'lay down', 'lay out', 'lay by'], 0],
  ['C1', 'The new policy has ___ criticism from all sides.', ['drawn', 'pulled', 'dragged', 'taken'], 0],
  ['C1', 'His explanation was rather ___ ; nobody was convinced.', ['flimsy', 'sturdy', 'robust', 'thorough'], 0],
  ['C1', 'We are ___ dependent on a single client.', ['heavily', 'strongly hard', 'bigly', 'deeply hard'], 0],
  ['C2', 'Her remarks were a thinly ___ attack on the CEO.', ['veiled', 'covered', 'hidden', 'masked'], 0],
  ['C2', 'The startup\'s success was ___ to its founder\'s tenacity.', ['attributable', 'attributed for', 'owing for', 'thanks of'], 0],
  ['C2', 'To "pay lip service" to an idea means to…', ['support it only in words', 'kiss it', 'pay for it', 'criticise it openly'], 0],
];

EM.diag.natural = [
  ['B1', 'A friend says "I\'m down for pizza tonight." They mean…', ['They are sad', 'They want pizza', 'They don\'t want pizza', 'They are full'], 1],
  ['B1', '"Gonna" is the spoken form of…', ['going to', 'got to', 'want to', 'going on'], 0],
  ['B2', '"That\'s not my cup of tea" means…', ['I don\'t like it much', 'I don\'t drink tea', 'It\'s not mine', 'It\'s too hot'], 0],
  ['B2', 'Your colleague says "Let\'s touch base next week." They want to…', ['play baseball', 'talk briefly', 'end the project', 'meet at the office base'], 1],
  ['C1', '"Oh great, another meeting," said in a flat tone, probably means the speaker is…', ['excited', 'being sarcastic', 'confused', 'grateful'], 1],
  ['C1', '"We\'re not out of the woods yet" means…', ['the problem isn\'t fully solved', 'we are lost', 'we left the forest', 'we finished'], 0],
  ['C2', 'In British English, "Not bad at all" in reply to a big success is often…', ['an understatement meaning "very good"', 'a criticism', 'a sign of anger', 'confusing'], 0],
  ['C2', '"I hear what you\'re saying" in a British meeting often means…', ['I disagree, politely', 'I fully agree', 'I can\'t hear you', 'Speak louder'], 0],
];

// Lectura: textos originales
EM.diag.reading = [
  { level: 'A2', title: 'A new job', text: 'Laura started a new job last month. She works in a small office near the river. Every morning she takes the bus at 7:30 and arrives at 8:15. Her colleagues are friendly, and at lunch they usually eat together in the park. Laura likes her job, but she wants to learn more English because many clients are from the United States.',
    qs: [['How does Laura go to work?', ['By car', 'By bus', 'On foot', 'By train'], 1], ['Where do they eat lunch?', ['In the office', 'In a restaurant', 'In the park', 'At home'], 2], ['Why does she want to learn English?', ['For travel', 'Because of her clients', 'For an exam', 'Because her boss is American'], 1]] },
  { level: 'B2', title: 'Remote work', text: 'When companies first sent employees home, many managers feared that productivity would collapse. In practice, the picture turned out to be more nuanced. Output in some roles rose, largely because staff no longer lost hours commuting. However, junior employees reported learning less, since they missed the informal advice that comes from overhearing experienced colleagues. As a result, a growing number of firms have adopted hybrid arrangements, hoping to keep the flexibility while restoring some of the mentoring that happens face to face.',
    qs: [['What was the managers\' original fear?', ['Employees would quit', 'Productivity would fall sharply', 'Commuting would increase', 'Costs would rise'], 1], ['According to the text, junior staff…', ['worked more hours', 'learned less', 'preferred the office', 'were more productive'], 1], ['Why have firms adopted hybrid work?', ['To cut salaries', 'To combine flexibility and mentoring', 'Because the law requires it', 'To reduce office space only'], 1]] },
  { level: 'C1', title: 'The myth of the overnight success', text: 'Few narratives are as seductive as that of the overnight success: the founder who, seemingly out of nowhere, builds a company that reshapes an industry. Yet such accounts tend to compress years of unglamorous iteration into a single, cinematic moment. What they omit is rarely trivial. Behind most celebrated launches lie abandoned prototypes, unanswered emails and a tolerance for ambiguity that is far harder to teach than any technical skill. To dismiss these stories as mere marketing would be too cynical; they do inspire. But taken at face value, they risk persuading aspiring founders that persistence is a sign of failure rather than its antidote.',
    qs: [['The author suggests that "overnight success" stories…', ['are completely false', 'leave out years of hard work', 'are only told by marketers', 'discourage founders'], 1], ['What does the author consider hardest to teach?', ['Technical skills', 'Marketing', 'Tolerance for ambiguity', 'Writing emails'], 2], ['What is the main risk the author identifies?', ['Founders may think persisting means failing', 'Founders may copy marketing', 'Investors may lose money', 'Stories may become boring'], 0]] },
];

// Listening: dictado con la voz del navegador (de más fácil a más difícil)
EM.diag.dictation = [
  ['A1', 'My name is Tom and I live in London.'],
  ['A1', 'She works in a big office every day.'],
  ['A2', 'We went to the beach last weekend with some friends.'],
  ['A2', 'Could you tell me where the nearest station is?'],
  ['B1', 'I have been working on this project for almost three months.'],
  ['B1', 'If I had more time, I would learn to play the guitar.'],
  ['B2', 'Despite the delays, the team managed to deliver the product on schedule.'],
  ['B2', 'The proposal would have been approved if the figures had been more accurate.'],
  ['C1', 'Had we anticipated the scale of demand, we would have invested far more heavily in infrastructure.'],
  ['C1', 'Not only did the merger fail to deliver savings, but it also eroded the trust of long-standing clients.'],
];
// Listening de comprensión (la voz lo lee una sola vez a velocidad normal)
EM.diag.listening = [
  { level: 'B1', text: 'Hi Sam, it\'s Maria. I\'m calling about tomorrow\'s meeting. The client asked to move it from ten to eleven thirty, because their flight lands later than expected. Could you book the small meeting room instead of the big one? And please bring the new price list. Thanks!',
    qs: [['What time is the meeting now?', ['10:00', '10:30', '11:30', '12:30'], 2], ['Why was it moved?', ['The room was busy', 'The client\'s flight is late', 'Sam is ill', 'Maria is travelling'], 1], ['What must Sam bring?', ['The contract', 'The price list', 'A laptop', 'Coffee'], 1]] },
  { level: 'C1', text: 'While the quarterly figures look encouraging on the surface, I\'d urge some caution. Most of the growth came from a single contract that we are unlikely to renew on the same terms. If we strip that out, revenue was essentially flat, and our customer acquisition costs actually rose. So rather than expanding the sales team now, I\'d suggest we focus on retention and revisit hiring once we have two consecutive quarters of organic growth.',
    qs: [['What is the speaker\'s attitude to the figures?', ['Enthusiastic', 'Cautious', 'Angry', 'Indifferent'], 1], ['Without the big contract, revenue was…', ['growing fast', 'roughly the same', 'falling sharply', 'doubled'], 1], ['What does the speaker recommend?', ['Hire more salespeople now', 'Focus on keeping customers', 'Cancel the contract', 'Cut prices'], 1]] },
];

// Pronunciación: leer en voz alta (reconocimiento de voz si el navegador lo permite)
EM.diag.readAloud = [
  ['A2', 'I think this is the third time this month.'],
  ['B1', 'She very rarely visits the village in winter.'],
  ['B1', 'We walked to the shop and watched a short film.'],
  ['B2', 'The architect thoroughly reviewed the schedule yesterday.'],
  ['C1', 'Entrepreneurship requires resilience, judgement and a certain tolerance for uncertainty.'],
];

// Rúbricas (para speaking, writing, fluidez, pronunciación). Basadas en los criterios del MCER.
EM.rubrics = {
  speaking: [
    { crit: 'Alcance (range)', opts: [['A1', 'Uso palabras y frases memorizadas sueltas.'], ['A2', 'Frases básicas sobre temas cotidianos.'], ['B1', 'Puedo hablar de temas conocidos aunque doy rodeos.'], ['B2', 'Tengo suficiente variedad para dar opiniones claras y argumentar.'], ['C1', 'Expreso casi todo con flexibilidad, sin limitarme.'], ['C2', 'Expreso matices finos con precisión y naturalidad.']] },
    { crit: 'Corrección (accuracy)', opts: [['A1', 'Muchos errores incluso en lo básico.'], ['A2', 'Errores básicos frecuentes, pero se entiende.'], ['B1', 'Bastante correcto en situaciones previsibles.'], ['B2', 'Buen control; los errores no causan malentendidos.'], ['C1', 'Alta corrección; errores raros y difíciles de notar.'], ['C2', 'Control gramatical constante, incluso en estructuras complejas.']] },
    { crit: 'Fluidez', opts: [['A1', 'Muchas pausas largas.'], ['A2', 'Pausas y reformulaciones evidentes.'], ['B1', 'Puedo seguir hablando aunque hago pausas para pensar.'], ['B2', 'Ritmo bastante uniforme; pocas pausas largas.'], ['C1', 'Fluido y espontáneo, casi sin esfuerzo.'], ['C2', 'Fluido de forma natural y sin esfuerzo, como en mi idioma.']] },
    { crit: 'Interacción', opts: [['A1', 'Respondo preguntas simples si hablan despacio.'], ['A2', 'Respondo y pregunto en intercambios cortos.'], ['B1', 'Inicio, mantengo y termino conversaciones simples.'], ['B2', 'Participo activamente, tomo turnos sin problemas.'], ['C1', 'Elijo frases adecuadas para tomar la palabra y relacionar ideas.'], ['C2', 'Interactúo con total facilidad, capto y uso implícitos.']] },
    { crit: 'Coherencia', opts: [['A1', 'Uno palabras con "and", "then".'], ['A2', 'Uso "and, but, because".'], ['B1', 'Encadeno ideas en secuencia lineal.'], ['B2', 'Uso conectores variados para ligar ideas.'], ['C1', 'Discurso claro y bien estructurado.'], ['C2', 'Discurso coherente y cohesionado con gran variedad de recursos.']] },
  ],
  writing: [
    { crit: 'Contenido y tarea', opts: [['A1', 'Frases sueltas.'], ['A2', 'Textos breves y simples.'], ['B1', 'Texto sencillo y coherente sobre temas conocidos.'], ['B2', 'Texto claro y detallado, con argumentos.'], ['C1', 'Texto bien estructurado sobre temas complejos.'], ['C2', 'Texto complejo, fluido y con estilo apropiado.']] },
    { crit: 'Gramática', opts: [['A1', 'Estructuras muy limitadas.'], ['A2', 'Estructuras simples con errores.'], ['B1', 'Correcto en lo habitual.'], ['B2', 'Buen control, errores no sistemáticos.'], ['C1', 'Alta corrección constante.'], ['C2', 'Control total.']] },
    { crit: 'Vocabulario', opts: [['A1', 'Básico.'], ['A2', 'Cotidiano.'], ['B1', 'Suficiente con rodeos.'], ['B2', 'Amplio en temas de mi campo.'], ['C1', 'Amplio con expresiones idiomáticas.'], ['C2', 'Rico y preciso con connotaciones.']] },
    { crit: 'Organización', opts: [['A1', 'Sin conectar.'], ['A2', 'and, but, because.'], ['B1', 'Párrafos lineales.'], ['B2', 'Párrafos y conectores variados.'], ['C1', 'Estructura clara y lógica.'], ['C2', 'Estructura sofisticada.']] },
  ],
  pronunciation: [
    { crit: 'Inteligibilidad', opts: [['A1', 'Cuesta entenderme.'], ['A2', 'Se entiende con esfuerzo.'], ['B1', 'Se me entiende aunque el acento extranjero es evidente.'], ['B2', 'Clara y natural; errores ocasionales.'], ['C1', 'Varío la entonación para expresar matices.'], ['C2', 'Uso todo el sistema fonológico con control preciso.']] },
    { crit: 'Ritmo, acento y entonación', opts: [['A1', 'Ritmo silábico del español.'], ['A2', 'Acento de palabra a veces incorrecto.'], ['B1', 'Acento de palabra mayormente correcto.'], ['B2', 'Ritmo acentual y enlace básico.'], ['C1', 'Reducciones y enlace naturales.'], ['C2', 'Prosodia casi nativa.']] },
  ],
};

EM.writingPrompts = {
  diag: 'Write 150–200 words: Describe your work or business, what you have achieved so far and what you plan to do in the next year. Explain one challenge you face and how you would solve it.',
  m30: 'Write 200 words: "The best advice I have ever received". Use at least: one present perfect, one past perfect, one conditional, one passive.',
  m60: 'Write 250 words (formal): An email to a potential investor presenting your company, its results so far, and what you would do with their investment.',
};

// Prompts de IA (ChatGPT / Claude / Gemini gratis)
EM.aiPrompts = {
  conversation: `You are my English conversation partner. My level is around {LEVEL}. Topic: {TOPIC}.
Rules:
1. Talk with me naturally, one question at a time, like a friendly native speaker. Keep your turns short (2–3 sentences).
2. DO NOT correct me during the conversation. Let me speak freely.
3. When I write "END", give me organised feedback:
   a) Grammar mistakes: my sentence → corrected sentence → short explanation in Spanish.
   b) Vocabulary: words I could have used to sound more natural (with examples).
   c) Naturalness: phrases that are correct but not natural, and what a native would say.
   d) Pronunciation: if I used voice mode, the words I may have mispronounced.
   e) An estimated CEFR level for this conversation, with the reason.
   f) 3 things to practise tomorrow.
Start now with your first question.`,
  correction: `Correct my English text. My level is around {LEVEL}.
For each mistake give: original → correction → reason (in Spanish) → category (grammar / vocabulary / spelling / naturalness / register).
Then give: an improved version of the whole text at my level + 1, an estimated CEFR level with reasons, and my 3 most repeated errors.
Text:
"""
{TEXT}
"""`,
  negotiation: `Role-play: you are a tough but fair client. I am selling you my service: {SERVICE}. Your budget is 30% lower than my price.
Negotiate realistically. Do not correct my English during the role-play.
When I write "END", evaluate: (1) my negotiation language (opening, proposing, conceding, closing), (2) grammar mistakes with corrections, (3) more professional alternatives for my phrases, (4) estimated CEFR level.`,
  pitch: `You are an investor listening to my company pitch. Ask me 5 difficult questions, one at a time, about my business: {BUSINESS}. Don't correct me until I write "END". Then evaluate clarity, persuasiveness, grammar and vocabulary, and give me a better version of my best and worst answer.`,
  exam: `Act as a Cambridge {EXAM} speaking examiner. Run Part {PART} of the test with me, with the real timing. Do not correct me during the test. When it ends, score me using the official criteria (Grammatical Resource, Lexical Resource, Discourse Management, Pronunciation, Interactive Communication) on a 0–5 scale and explain what I need to reach the next band.`,
};
