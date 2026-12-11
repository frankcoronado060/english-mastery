// Patroclo: la mascota de English Mastery. Mitad sapo (ojos, piel verde, patas) y mitad perro (orejas, hocico, lengua, collar).
// Patroclo.svg(estado) devuelve el dibujo. Estados: happy, think, party, sad.
var EM = window.EM = window.EM || {};
(function () {
  let n = 0;
  function svg(mood = 'happy', cls = '') {
    const id = 'p' + (++n);
    const look = mood === 'think' ? 'translate(-3 -4)' : mood === 'sad' ? 'translate(0 3)' : 'translate(1 1)';
    const mouth = mood === 'sad'
      ? '<path d="M88 124 Q100 116 112 124" fill="none" stroke="#2b1d14" stroke-width="3" stroke-linecap="round"/>'
      : mood === 'think'
        ? '<path d="M92 122 Q100 125 108 121" fill="none" stroke="#2b1d14" stroke-width="3" stroke-linecap="round"/>'
        : `<path d="M84 118 Q100 132 116 118" fill="#3a1f1a" stroke="#2b1d14" stroke-width="3" stroke-linejoin="round"/>
           <path class="pt-tongue" d="M95 124 Q94 142 101 144 Q109 143 107 124 Z" fill="#ff7f8f" stroke="#c94f61" stroke-width="2"/>
           <path d="M101 127 L101 138" stroke="#c94f61" stroke-width="1.6" stroke-linecap="round"/>`;
    const brows = mood === 'sad' ? '<path d="M56 30 L80 36 M144 30 L120 36" stroke="#2f6b3f" stroke-width="4" stroke-linecap="round"/>'
      : mood === 'think' ? '<path d="M56 30 Q68 24 80 30" fill="none" stroke="#2f6b3f" stroke-width="4" stroke-linecap="round"/>' : '';
    return `<svg class="patroclo pt-${mood} ${cls}" viewBox="0 0 200 210" role="img" aria-label="Patroclo, el sapo-perro">
  <defs>
    <radialGradient id="${id}b" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#8fe39a"/><stop offset=".6" stop-color="#5cbf6d"/><stop offset="1" stop-color="#3d8f50"/></radialGradient>
    <radialGradient id="${id}e" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#a6e9a6"/><stop offset="1" stop-color="#4fae61"/></radialGradient>
    <linearGradient id="${id}r" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9a6a45"/><stop offset="1" stop-color="#6e4428"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="200" rx="56" ry="7" fill="#000" opacity=".22" class="pt-shadow"/>
  <g class="pt-body">
    <ellipse cx="52" cy="176" rx="26" ry="15" fill="#4a9e5c"/><ellipse cx="148" cy="176" rx="26" ry="15" fill="#4a9e5c"/>
    <path d="M58 118 Q46 180 100 186 Q154 180 142 118 Z" fill="url(#${id}b)" stroke="#2f6b3f" stroke-width="3"/>
    <ellipse cx="100" cy="160" rx="30" ry="22" fill="#f4ead0" stroke="#d8c79a" stroke-width="2"/>
    <ellipse cx="72" cy="150" rx="8" ry="6" fill="#8a5a3b" opacity=".8"/><ellipse cx="132" cy="140" rx="6" ry="5" fill="#8a5a3b" opacity=".8"/>
    <g fill="#5cbf6d" stroke="#2f6b3f" stroke-width="2.5"><path d="M70 182 q-8 6 -14 4 M70 182 q-2 9 -8 10 M70 182 q4 8 0 12" fill="none" stroke-linecap="round"/><path d="M130 182 q8 6 14 4 M130 182 q2 9 8 10 M130 182 q-4 8 0 12" fill="none" stroke-linecap="round"/></g>
    <g class="pt-ear-l"><path d="M44 74 Q18 86 22 124 Q30 136 42 124 Q50 100 58 84 Z" fill="url(#${id}r)" stroke="#4a2c18" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="pt-ear-r"><path d="M156 74 Q182 86 178 124 Q170 136 158 124 Q150 100 142 84 Z" fill="url(#${id}r)" stroke="#4a2c18" stroke-width="3" stroke-linejoin="round"/></g>
    <ellipse cx="100" cy="94" rx="64" ry="46" fill="url(#${id}b)" stroke="#2f6b3f" stroke-width="3"/>
    <path d="M62 128 Q100 146 138 128" fill="none" stroke="#ff8a5c" stroke-width="9" stroke-linecap="round"/>
    <circle cx="100" cy="142" r="7" fill="#f4c95d" stroke="#b8860b" stroke-width="2"/><text x="100" y="145.5" text-anchor="middle" font-size="8" font-weight="800" fill="#7a5600" font-family="system-ui,sans-serif">P</text>
    <g class="pt-eye"><circle cx="68" cy="54" r="24" fill="url(#${id}e)" stroke="#2f6b3f" stroke-width="3"/><circle cx="68" cy="55" r="16" fill="#fff"/><g transform="${look}"><circle cx="68" cy="56" r="9" fill="#1d1a24"/><circle cx="71" cy="52" r="3.2" fill="#fff"/></g><ellipse class="pt-lid" cx="68" cy="55" rx="17" ry="17" fill="#5cbf6d"/></g>
    <g class="pt-eye"><circle cx="132" cy="54" r="24" fill="url(#${id}e)" stroke="#2f6b3f" stroke-width="3"/><circle cx="132" cy="55" r="16" fill="#fff"/><g transform="${look}"><circle cx="132" cy="56" r="9" fill="#1d1a24"/><circle cx="135" cy="52" r="3.2" fill="#fff"/></g><ellipse class="pt-lid" cx="132" cy="55" rx="17" ry="17" fill="#5cbf6d"/></g>
    ${brows}
    <ellipse cx="100" cy="110" rx="32" ry="21" fill="#f4ead0" stroke="#d8c79a" stroke-width="2"/>
    <path d="M90 99 Q100 93 110 99 Q108 108 100 109 Q92 108 90 99 Z" fill="#2b1d14"/><ellipse cx="96" cy="99" rx="3" ry="1.6" fill="#fff" opacity=".6"/>
    <path d="M100 109 L100 116" stroke="#2b1d14" stroke-width="3" stroke-linecap="round"/>
    ${mouth}
    <ellipse cx="62" cy="108" rx="8" ry="5" fill="#ff8fa0" opacity=".45"/><ellipse cx="138" cy="108" rx="8" ry="5" fill="#ff8fa0" opacity=".45"/>
  </g>
  ${mood === 'party' ? '<g class="pt-spark" fill="#f4c95d"><path d="M22 30 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z"/><path d="M176 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M184 96 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z"/></g>' : ''}
</svg>`;
  }
  // Mensajes de Patroclo. Cortos, cercanos y con algo de inglés útil.
  const tips = [
    'Tip: en inglés el sujeto nunca se omite. No es "Is raining", es "It is raining".',
    'Tip: "actually" no es "actualmente". Significa "en realidad". "Actualmente" es "currently".',
    'Tip: la "th" de "think" se hace con la lengua entre los dientes. ¡Sácala sin miedo!',
    'Tip: "I am agree" no existe. Se dice "I agree".',
    'Tip: "people" ya es plural: "people are", nunca "people is".',
    'Tip: "thirteen" lleva el golpe al final; "thirty", al principio. Así se distinguen.',
    'Tip: "embarrassed" es "avergonzado", no "embarazada" (eso es "pregnant").',
    'Tip: para pedir que te repitan, "Sorry?" con la voz subiendo funciona en todo el mundo.',
    'Tip: escuchar 10 minutos todos los días vale más que 2 horas el domingo.',
    'Tip: no traduzcas palabra por palabra. Aprende frases completas: "How\'s it going?"',
  ];
  function greet() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning!' : h < 19 ? 'Good afternoon!' : 'Good evening!';
  }
  function message(ctx = {}) {
    const day = new Date().getDate();
    if (ctx.passed) return `${greet()} Ya aprobaste este día. Si quieres subir tu nota, repite la evaluación. Si no, ¡a por el siguiente!`;
    if (ctx.pct >= 80) return '¡Ya casi! Te queda muy poco para terminar la clase de hoy. Keep going!';
    if (ctx.pct > 0) return `Vas por el ${ctx.pct} %. Sigue donde lo dejaste: yo te guardo el progreso.`;
    if (ctx.streak >= 3) return `${greet()} ¡${ctx.streak} días seguidos! Así se aprende un idioma: un poco cada día.`;
    if (ctx.dayN === 1) return `${greet()} Soy Patroclo, mitad sapo, mitad perro, y voy a acompañarte de cero a C2. Hoy empezamos por las letras. ¡Tú puedes!`;
    return `${greet()} ${tips[day % tips.length]}`;
  }
  EM.Patroclo = { svg, message, tips, greet };
})();
