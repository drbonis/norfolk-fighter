// Roster: 6 fighter definitions.
// Default heads: js/headart.js paints them; the PNG copies live in assets/faces/.

export const FIGHTERS = [
  {
    id: 'jax',
    name: 'JAX',
    title: { en: 'STREET BRAWLER', es: 'PELEADOR CALLEJERO' },
    color: '#e04040',
    stage: 'street',
    stats: { hp:110, speed:1, jump:1, power:1.1, weight:1.1 },
    passive: null,
    special: {
      id: 'bull_rush',
      name: { en: 'BULL RUSH', es: 'EMBESTIDA' },
      sequence: ['4', '6', 'K'],
      desc: { en: 'Dash forward with armor', es: 'Carga hacia delante con armadura' },
    },
    style: 'boxer',
    body: {
      skin: '#d9a066',
      hair: '#5a3a1a',
      hairStyle: 'spiky',
      outfitStyle: 'tank',
      colors: { 'top': '#f0f0f0', 'top2': '#c8c8c8', 'bottom': '#2d4a8a', 'shoes': '#3a2a20', 'gloves': '#d02828', 'belt': '#4a3020', 'accent': '#e04040' },
      build: { height: 1, torsoW: 1.1, limbW: 1.1, shoulders: 1.1, muscle: 0.7 },
    },
    taunt: { en: 'Next!', es: 'Siguiente!' },
  },
  {
    id: 'kenji',
    name: 'KENJI',
    title: { en: 'KARATE MASTER', es: 'MAESTRO DE KARATE' },
    color: '#f0a030',
    stage: 'dojo',
    stats: { hp:100, speed:1, jump:1, power:1, weight:1 },
    passive: null,
    special: {
      id: 'fireball',
      name: { en: 'DRAGON PALM', es: 'PALMA DRAGÓN' },
      sequence: ['2', '3', '6', 'P'],
      desc: { en: 'Throw a ball of energy', es: 'Lanza una bola de energía' },
    },
    style: 'karate',
    body: {
      skin: '#e0b080',
      hair: '#101018',
      hairStyle: 'short',
      outfitStyle: 'gi',
      colors: { 'top': '#f4f4f4', 'top2': '#d8d8e0', 'bottom': '#f4f4f4', 'shoes': '#e0b080', 'gloves': '#e0b080', 'belt': '#101010', 'accent': '#d03030' },
      build: { height: 1, torsoW: 1, limbW: 1, shoulders: 1, muscle: 0.55 },
    },
    taunt: { en: 'Discipline wins.', es: 'La disciplina gana.' },
  },
  {
    id: 'morgana',
    name: 'MORGANA',
    title: { en: 'SHADOW MYSTIC', es: 'MÍSTICA SOMBRÍA' },
    color: '#a050e0',
    stage: 'temple',
    stats: { hp:88, speed:1.2, jump:1.1, power:0.9, weight:0.85 },
    passive: null,
    special: {
      id: 'teleport_strike',
      name: { en: 'SHADOW STEP', es: 'PASO SOMBRA' },
      sequence: ['2', '8', 'P'],
      desc: { en: 'Vanish and strike from behind', es: 'Desaparece y ataca por la espalda' },
    },
    style: 'mystic',
    body: {
      skin: '#f2dcd8',
      hair: '#0c0c14',
      hairStyle: 'long',
      outfitStyle: 'robe',
      colors: { 'top': '#4a2a6a', 'top2': '#2e1a48', 'bottom': '#35204f', 'shoes': '#1a1024', 'gloves': '#f2dcd8', 'belt': '#8a5ac0', 'accent': '#c070f0' },
      build: { height: 1.02, torsoW: 0.85, limbW: 0.85, shoulders: 0.9, muscle: 0.2 },
    },
    taunt: { en: 'You never saw me.', es: 'Nunca me viste.' },
  },
  {
    id: 'brick',
    name: 'BRICK',
    title: { en: 'DOCK HEAVY', es: 'GIGANTE DEL PUERTO' },
    color: '#d08030',
    stage: 'docks',
    stats: { hp:130, speed:0.8, jump:0.8, power:1.3, weight:1.3 },
    passive: 'heavy',
    special: {
      id: 'ground_quake',
      name: { en: 'GROUND QUAKE', es: 'TERREMOTO' },
      sequence: ['2', '2', 'P'],
      desc: { en: 'Slam the ground, shock the foe', es: 'Golpea el suelo y derriba' },
    },
    style: 'heavy',
    body: {
      skin: '#c8905c',
      hair: '#2a1a0a',
      hairStyle: 'bald',
      outfitStyle: 'vest',
      colors: { 'top': '#5a3a22', 'top2': '#3e2816', 'bottom': '#6a6e74', 'shoes': '#2a2a2a', 'gloves': '#c8905c', 'belt': '#2a1a10', 'accent': '#d0a040' },
      build: { height: 1.12, torsoW: 1.3, limbW: 1.15, shoulders: 1.25, muscle: 0.9 },
    },
    taunt: { en: 'Back to work.', es: 'A trabajar.' },
  },
  {
    id: 'nova',
    name: 'NOVA',
    title: { en: 'FITNESS QUEEN', es: 'REINA DEL FITNESS' },
    color: '#ff40c0',
    stage: 'gym',
    stats: { hp:115, speed:1, jump:1, power:1.2, weight:1 },
    passive: null,
    special: {
      id: 'protein_shake',
      name: { en: 'PROTEIN SHAKE', es: 'BATIDO DE PROTEÍNAS' },
      sequence: ['2', '2', 'K'],
      desc: { en: 'Lobs a shaker bottle in an arc', es: 'Lanza un batido en parábola' },
    },
    style: 'fitness',
    body: {
      skin: '#c8804e',
      hair: '#f0d060',
      hairStyle: 'ponytail',
      outfitStyle: 'bikini',
      colors: { 'top': '#b8143c', 'top2': '#ff5080', 'bottom': '#b8143c', 'shoes': '#c8804e', 'gloves': '#c8804e', 'belt': '#ffd040', 'accent': '#ffe6a0' },
      // bikini fitness competitor: lean toned limbs, visible abs, narrow waist, wider hips
      build: { height: 1, torsoW: 0.95, limbW: 0.82, shoulders: 1.0, muscle: 0.72, waist: 0.72, hips: 1.35 },
    },
    taunt: { en: 'Flex and win!', es: 'Posa y gana!' },
  },
  {
    id: 'lili',
    name: 'LILI',
    title: { en: 'RHYTHMIC STAR', es: 'ESTRELLA RÍTMICA' },
    color: '#30e0d8',
    stage: 'arena',
    stats: { hp:85, speed:1.3, jump:1.3, power:0.8, weight:0.8 },
    passive: 'double_jump',
    special: {
      id: 'ribbon_lash',
      name: { en: 'RIBBON LASH', es: 'LATIGAZO DE CINTA' },
      sequence: ['2', '4', '4', 'P'],
      desc: { en: 'Throws the ribbon and calls it back', es: 'Lanza la cinta y la recupera' },
    },
    style: 'gymnast',
    body: {
      skin: '#f6d8c0',
      hair: '#8a4a20',
      hairStyle: 'bun',
      outfitStyle: 'leotard',
      colors: { 'top': '#20d8d0', 'top2': '#a0fff0', 'bottom': '#20d8d0', 'shoes': '#f8f8f8', 'gloves': '#f6d8c0', 'belt': '#ffffff', 'accent': '#fff080', 'ribbon': '#ff3fa0' },
      build: { height: 0.82, torsoW: 0.75, limbW: 0.75, shoulders: 0.85, muscle: 0.3 },
    },
    taunt: { en: 'Perfect score!', es: 'Puntuación perfecta!' },
  },
];

export const FIGHTER_IDS = FIGHTERS.map((f) => f.id);

export function getFighter(id) {
  return FIGHTERS.find((f) => f.id === id) || null;
}

// Self-check: names and taunts must fit the HUD.
for (const f of FIGHTERS) {
  if (f.name.length > 7 || f.taunt.en.length > 32 || f.taunt.es.length > 32) {
    throw new Error('fighters.js: text too long for ' + f.id);
  }
}

// The sprite renderer reads the fighting style from the body definition.
for (const d of FIGHTERS) if (d.style && !d.body.style) d.body.style = d.style;
