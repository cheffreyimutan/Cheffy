import { products, knownPrice, formatPeso, productShopeeUrl, withUtm } from './data';
import { promo } from './config/promo';

export const QUIZ_STEPS = [
  {
    id: 'feeling',
    kicker: 'How you are',
    title: 'How have you been, really?',
    options: [
      { value: 'carrying', label: "I've been carrying more than I should", hint: 'The days feel heavier than they look from the outside' },
      { value: 'exposed', label: "I've felt a bit exposed or drained", hint: 'Other people, or the room itself, takes a lot out of me' },
      { value: 'restless', label: "I've been restless, like I can't switch off", hint: 'My mind keeps going after the day is done' },
      { value: 'tender', label: 'My heart has been tender', hint: 'A little raw, or harder on myself than I want to be' },
      { value: 'empty', label: "I've been running on empty", hint: 'The spark is quieter than usual' },
      { value: 'okay', label: "I'm okay — I just want a little extra support", hint: 'Nothing is falling apart. I still want something kind' },
    ],
  },
  {
    id: 'struggle',
    kicker: 'What sits with you',
    title: "What's been sitting with you most?",
    options: [
      { value: 'communication', label: 'I hold back what I really want to say', hint: 'Speaking up, or saying what I actually mean, feels hard' },
      { value: 'protection', label: 'I feel I need protection from other people or heavy energy', hint: 'Some rooms, or some people, leave me needing a shield' },
      { value: 'overthinking', label: "My mind won't quiet down", hint: 'I overthink, replay, and struggle to switch off' },
      { value: 'heart', label: "I'm being hard on myself, or my heart feels bruised", hint: 'Heartbreak, self-doubt, or forgetting my own kindness' },
      { value: 'motivation', label: "I can't seem to get going", hint: 'Confidence and drive feel further away than I want' },
      { value: 'sleep', label: 'Rest and sleep have been hard to come by', hint: 'Evenings stay busy, and my body does not quite land' },
      { value: 'focus', label: 'I feel scattered and cannot stay with one thing', hint: 'Work, study, or simple tasks keep slipping' },
      { value: 'abundance', label: 'I want more flow, luck, and opportunity', hint: 'I am ready for a little more ease and new chances' },
    ],
  },
  {
    id: 'hope',
    kicker: 'A small win',
    title: 'What would feel like a small kindness to yourself this week?',
    options: [
      { value: 'speak', label: 'Saying one honest thing out loud', hint: 'Even a small sentence I usually swallow' },
      { value: 'steady', label: 'Feeling steadier around other people', hint: 'Coming home to myself after a heavy room' },
      { value: 'quiet', label: 'Getting through a day with a quieter mind', hint: 'Less looping, more room to breathe' },
      { value: 'gentle', label: 'Being gentler with myself', hint: 'A softer voice on the inside' },
      { value: 'start', label: 'Starting the thing I keep putting off', hint: 'One step, even if it is small' },
      { value: 'rest', label: 'Actually resting', hint: 'An evening that feels like it belongs to me' },
      { value: 'focus', label: 'Finishing one focused stretch of work or study', hint: 'A clearer head for the thing in front of me' },
      { value: 'open', label: 'Saying yes to a new chance', hint: 'A little more luck, warmth, or momentum' },
    ],
  },
  {
    id: 'place',
    kicker: 'Where it lives',
    title: 'Where will this stone live with you?',
    options: [
      { value: 'pocket', label: 'In my pocket or bag', hint: 'Something I can hold on a long day' },
      { value: 'desk', label: 'On my desk', hint: 'A quiet reminder during work or study' },
      { value: 'bedside', label: 'By the bed', hint: 'Evenings, rest, and a slower close to the day' },
      { value: 'gift', label: "It's a gift for someone I care about", hint: 'A clear meaning, easy to give' },
    ],
  },
  {
    id: 'budget',
    kicker: 'Budget',
    title: 'What feels comfortable to spend?',
    options: [
      { value: 'upto50', label: 'Up to ₱50', hint: 'A first stone, no pressure' },
      { value: '50to100', label: '₱50–₱100', hint: 'Room for a favourite' },
      { value: '100to200', label: '₱100–₱200', hint: 'A step up in size or rarity' },
      { value: 'over200', label: '₱200 and up', hint: 'Points, towers, and statement pieces' },
      { value: 'any', label: 'Any budget', hint: 'Show me the best fit first' },
    ],
  },
];

const STRUGGLE_COPY = {
  communication: {
    reflection: 'You hold back what you really want to say. That can feel lonely, even in a crowded room — like the true sentence stays in your chest.',
    need: 'honest speech and quiet courage',
  },
  protection: {
    reflection: 'You feel there are people, rooms, or energies you need protection from. Coming home to yourself after that takes more strength than most people see.',
    need: 'protection and steadiness',
  },
  overthinking: {
    reflection: "Your mind won't quiet down. The day ends, and the thoughts keep going — replaying, planning, worrying the same loop.",
    need: 'a quieter mind and a softer landing',
  },
  heart: {
    reflection: 'Your heart feels tender, or you have been harder on yourself than you deserve. Kindness turned inward can feel like the bravest thing.',
    need: 'self-love and a gentler inner voice',
  },
  motivation: {
    reflection: "You can't seem to get going. The care is still there — the spark just feels further away than you want it to be.",
    need: 'motivation and courage to start',
  },
  sleep: {
    reflection: 'Rest and sleep have been hard to come by. Evenings stay busy, and your body does not quite get the message that it is safe to land.',
    need: 'rest and calmer evenings',
  },
  focus: {
    reflection: 'You feel scattered. The thing in front of you keeps slipping, even when you care about getting it done.',
    need: 'focus and a clearer head',
  },
  abundance: {
    reflection: 'You want more flow, luck, and opportunity. You are ready for life to feel a little more open, without forcing it.',
    need: 'abundance and new chances',
  },
};

const FEELING_COPY = {
  carrying: 'You have been carrying more than you should.',
  exposed: 'You have felt a bit exposed or drained.',
  restless: 'You have been restless, like you cannot switch off.',
  tender: 'Your heart has been tender.',
  empty: 'You have been running on empty.',
  okay: 'You are okay, and you still want a little extra support.',
};

const HOPE_COPY = {
  speak: 'This week, a small win would be saying one honest thing out loud.',
  steady: 'This week, a small win would be feeling steadier around other people.',
  quiet: 'This week, a small win would be a quieter mind.',
  gentle: 'This week, a small win would be being gentler with yourself.',
  start: 'This week, a small win would be starting the thing you keep putting off.',
  rest: 'This week, a small win would be actually resting.',
  focus: 'This week, a small win would be one focused stretch of work or study.',
  open: 'This week, a small win would be saying yes to a new chance.',
};

const PLACE_COPY = {
  pocket: 'You want something you can keep close, in a pocket or bag.',
  desk: 'You want it nearby on your desk, where the day actually happens.',
  bedside: 'You want it by the bed, for evenings and rest.',
  gift: 'You are choosing with someone else in mind, which is its own kind of care.',
};

// Commonly accepted traditional associations, mapped onto the live catalog.
const CRYSTAL_THEMES = {
  'amethyst-tumble': {
    themes: ['overthinking', 'sleep', 'heart'],
    why: 'Amethyst is traditionally kept for a quieter mind, calmer evenings, and a softer inner pace.',
  },
  'clear-quartz-tumble': {
    themes: ['focus', 'communication', 'abundance'],
    why: 'Clear quartz is traditionally used to amplify intention and bring a clearer, more focused head.',
  },
  'tigers-eye': {
    themes: ['motivation', 'communication', 'focus'],
    why: "Tiger's Eye is traditionally associated with courage, willpower, and the nerve to speak up and keep going.",
  },
  'carnelian-tumble': {
    themes: ['motivation', 'abundance'],
    why: 'Carnelian is traditionally kept for motivation, warmth, and the spark to start what you have been putting off.',
  },
  'lapis-lazuli': {
    themes: ['communication', 'focus'],
    why: 'Lapis lazuli is traditionally the stone of truth and wisdom — clear thinking, and clearer speaking.',
  },
  'smoky-quartz-tumble': {
    themes: ['overthinking', 'protection'],
    why: 'Smoky quartz is traditionally used for grounding, helping an overthinking mind come back down to earth.',
  },
  'black-tourmaline': {
    themes: ['protection'],
    why: 'Black tourmaline is traditionally kept as a shield against heavy or negative energy from other people and places.',
  },
  'citrine-raw': {
    themes: ['abundance', 'motivation'],
    why: 'Citrine is traditionally associated with joy, warmth, and inviting new opportunity.',
  },
  'blue-calcite': {
    themes: ['overthinking', 'sleep'],
    why: 'Blue calcite is traditionally kept for a soft, soothing calm when stress and a busy mind need easing.',
  },
  'malachite-raw': {
    themes: ['protection', 'heart'],
    why: 'Malachite is traditionally associated with a fierce protective shield and the courage to move through change.',
  },
  'selenite-wand': {
    themes: ['focus', 'sleep', 'overthinking'],
    why: 'Selenite is traditionally used to clear and refresh a space, which many people keep nearby when they want a lighter, quieter feel.',
  },
  'selenite-plate': {
    themes: ['focus', 'overthinking'],
    why: 'A selenite plate is traditionally used as a charging and clearing piece, a gentle reset for a busy desk or corner.',
  },
  'rose-quartz-tumble': {
    themes: ['heart'],
    why: 'Rose quartz is the classic stone of love and self-worth, traditionally kept when the heart needs softness.',
  },
  'green-aventurine-tumble': {
    themes: ['abundance', 'heart'],
    why: 'Green aventurine is traditionally associated with gentle luck, opportunity, and a calmer kind of new beginning.',
  },
  'blue-apatite-tumble': {
    themes: ['communication', 'focus'],
    why: 'Blue apatite is traditionally kept for focus and honest communication — saying what you mean with a clearer head.',
  },
  'moonstone-raw': {
    themes: ['sleep', 'heart', 'overthinking'],
    why: 'Moonstone is traditionally associated with gentle nights, intuition, and a softer start after a tender stretch.',
  },
  'red-jasper-tumble': {
    themes: ['motivation', 'protection'],
    why: 'Red jasper is traditionally kept for steady vitality and courage, a grounded kind of fire when you need to keep going.',
  },
  'black-obsidian-raw': {
    themes: ['protection'],
    why: 'Black obsidian is traditionally used as a mirror-sharp shield, helping cut through heavy energy and illusion.',
  },
};

const HOPE_TO_STRUGGLE = {
  speak: 'communication',
  steady: 'protection',
  quiet: 'overthinking',
  gentle: 'heart',
  start: 'motivation',
  rest: 'sleep',
  focus: 'focus',
  open: 'abundance',
};

const FEELING_TO_STRUGGLE = {
  carrying: 'overthinking',
  exposed: 'protection',
  restless: 'overthinking',
  tender: 'heart',
  empty: 'motivation',
  okay: null,
};

function inBudget(price, budget) {
  if (budget === 'any' || !budget) return true;
  if (budget === 'upto50') return price <= 50;
  if (budget === '50to100') return price >= 50 && price <= 100;
  if (budget === '100to200') return price >= 100 && price <= 200;
  if (budget === 'over200') return price >= 200;
  return true;
}

function themeScore(productId, theme, weight) {
  if (!theme) return 0;
  const meta = CRYSTAL_THEMES[productId];
  if (!meta) return 0;
  const index = meta.themes.indexOf(theme);
  if (index === 0) return weight;
  if (index > 0) return Math.round(weight * 0.72);
  return 0;
}

function optionLabel(stepId, value) {
  const step = QUIZ_STEPS.find((item) => item.id === stepId);
  return step?.options.find((option) => option.value === value)?.label || value;
}

function buildReason(product, answers, price) {
  const meta = CRYSTAL_THEMES[product.id];
  const struggle = STRUGGLE_COPY[answers.struggle];
  const bits = [];
  if (meta?.why) bits.push(meta.why);
  else bits.push(product.blurb);
  if (struggle && meta?.themes.includes(answers.struggle)) {
    bits.push(`That lines up with what you shared about wanting ${struggle.need}.`);
  } else if (struggle) {
    bits.push(`It can sit beside the other stones here as support for ${struggle.need}.`);
  }
  if (answers.place === 'pocket' && product.cat === 'Tumbled Stones') {
    bits.push('The tumbled shape is easy to keep in a pocket or bag.');
  } else if (answers.place === 'desk') {
    bits.push('It can live on a desk as a quiet reminder during the day.');
  } else if (answers.place === 'bedside') {
    bits.push('It is gentle company for a bedside or quiet corner.');
  } else if (answers.place === 'gift') {
    bits.push('The meaning is simple enough to share when you give it.');
  }
  if (price != null && inBudget(price, answers.budget) && answers.budget !== 'any') {
    bits.push(`${formatPeso(price)} sits in the budget you picked.`);
  } else if (price != null) {
    bits.push(`${formatPeso(price)} on Shopee.`);
  } else {
    bits.push('See the Shopee listing for the current price.');
  }
  bits.push('These are traditional associations, not medical advice or a guaranteed result.');
  return bits.join(' ');
}

export function recommendCrystals(answers) {
  const pool = products.filter((p) => p.stock !== 'Sold out');
  const hopeTheme = HOPE_TO_STRUGGLE[answers.hope];
  const feelingTheme = FEELING_TO_STRUGGLE[answers.feeling];
  const scored = pool.map((product) => {
    const price = knownPrice(product.price);
    let score = 0;
    score += themeScore(product.id, answers.struggle, 60);
    score += themeScore(product.id, hopeTheme, 22);
    score += themeScore(product.id, feelingTheme, 12);

    if (!answers.budget || answers.budget === 'any') {
      score += 4;
    } else if (price == null) {
      score -= 8;
    } else if (inBudget(price, answers.budget)) {
      score += 22;
    } else {
      score -= 14;
    }

    if (answers.place === 'pocket' && product.cat === 'Tumbled Stones') score += 8;
    if (answers.place === 'desk' && (product.intent === 'Clarity' || product.intent === 'Confidence' || product.intent === 'Abundance')) score += 6;
    if (answers.place === 'bedside' && (product.intent === 'Calm' || product.intent === 'Love' || product.intent === 'Grounding')) score += 6;
    if (answers.place === 'gift') score += 2;
    if (product.tag === 'Bestseller') score += 3;

    return {
      product,
      price,
      score,
      reason: buildReason(product, answers, price),
    };
  });

  scored.sort((a, b) => b.score - a.score || (a.price ?? 99999) - (b.price ?? 99999) || a.product.name.localeCompare(b.product.name));

  if (answers.budget && answers.budget !== 'any') {
    const affordable = scored.filter((item) => {
      if (item.price == null) return answers.budget === 'over200';
      return inBudget(item.price, answers.budget);
    });
    if (affordable.length >= 2) return affordable.slice(0, 3);
    const filled = [...affordable];
    for (const item of scored) {
      if (filled.length >= 3) break;
      if (!filled.includes(item)) filled.push(item);
    }
    return filled;
  }

  return scored.slice(0, 3);
}

export function buildQuizReading(answers, matches = []) {
  const struggle = STRUGGLE_COPY[answers.struggle] || STRUGGLE_COPY.overthinking;
  const names = matches.map((item) => item.product.name);
  const nameList = names.length === 3
    ? `${names[0]}, ${names[1]}, and ${names[2]}`
    : names.join(' and ');
  const reflection = [
    FEELING_COPY[answers.feeling],
    struggle.reflection,
    HOPE_COPY[answers.hope],
    PLACE_COPY[answers.place],
  ].filter(Boolean).join(' ');

  const whyThese = nameList
    ? `Because of that, ${nameList} lined up most closely. Each one is chosen from traditional crystal associations for ${struggle.need}, then checked against where the stone will live and the budget you picked.`
    : `These matches are chosen from traditional crystal associations for ${struggle.need}.`;

  return {
    headline: 'We heard you.',
    reflection,
    whyThese,
    disclaimer: 'Crystal meanings here are spiritual and traditional associations. They are not medical advice, and they are not a promise of a specific result.',
  };
}

export function quizAnswerParams(answers) {
  return {
    feeling: answers.feeling,
    struggle: answers.struggle,
    hope: answers.hope,
    place: answers.place,
    budget: answers.budget,
  };
}

export function buildQuizEmailPayload(answers, matches, reading) {
  const crystals = matches.map(({ product, reason, price }) => {
    const showPrice = knownPrice(price);
    return {
      id: product.id,
      name: product.name,
      price: showPrice != null ? formatPeso(showPrice) : 'See Shopee listing',
      pricePhp: showPrice,
      reason,
      shopeeUrl: withUtm(productShopeeUrl(product), `quiz_result_${product.id}`),
    };
  });

  const lines = [
    reading.headline,
    '',
    reading.reflection,
    '',
    reading.whyThese,
    '',
    ...crystals.flatMap((crystal, index) => [
      `${index + 1}. ${crystal.name} — ${crystal.price}`,
      crystal.reason,
      crystal.shopeeUrl,
      '',
    ]),
    promo.enabled && promo.code
      ? `Website exclusive: use code ${promo.code} on Shopee for ${promo.offer} (min. ${promo.minSpend} spend). ${promo.footnote}`
      : '',
    '',
    reading.disclaimer,
    '',
    'You asked us to send this summary. By requesting it, you were added to the Cheffy\'s Crystals mailing list. You can unsubscribe anytime.',
  ].filter((line, index, all) => !(line === '' && all[index - 1] === ''));

  return {
    subject: "Your crystal matches from Cheffy's Crystals",
    summaryText: lines.join('\n').trim(),
    reading,
    crystals,
    promo: promo.enabled && promo.code
      ? {
          code: promo.code,
          offer: promo.offer,
          minSpend: promo.minSpend,
          footnote: promo.footnote,
        }
      : null,
    answers: {
      feeling: optionLabel('feeling', answers.feeling),
      struggle: optionLabel('struggle', answers.struggle),
      hope: optionLabel('hope', answers.hope),
      place: optionLabel('place', answers.place),
      budget: optionLabel('budget', answers.budget),
    },
  };
}
