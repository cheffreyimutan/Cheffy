import { products, knownPrice, formatPeso } from './data';

export const QUIZ_STEPS = [
  {
    id: 'intent',
    kicker: 'Intention',
    title: 'What do you want more of right now?',
    options: [
      { value: 'Calm', label: 'Calm & sleep', hint: 'Quiet an overworked mind' },
      { value: 'Protection', label: 'Protection', hint: 'A shield for heavy days' },
      { value: 'Abundance', label: 'Abundance', hint: 'Luck, joy, and new opportunity' },
      { value: 'Clarity', label: 'Clarity', hint: 'Focus and a clearer head' },
      { value: 'Grounding', label: 'Grounding', hint: 'Come back down to earth' },
      { value: 'Confidence', label: 'Confidence', hint: 'Courage to speak up and move' },
      { value: 'Love', label: 'Love', hint: 'Softer self-worth and kindness' },
    ],
  },
  {
    id: 'form',
    kicker: 'Form',
    title: 'How do you like your crystals?',
    options: [
      { value: 'Tumbled Stones', label: 'Tumbled stones', hint: 'Smooth, pocket-sized, easy to hold' },
      { value: 'Raw & Rough', label: 'Raw & rough', hint: 'Closer to how they come from the earth' },
      { value: 'Raw Points', label: 'Raw points', hint: 'Natural points with a bit more presence' },
      { value: 'Points & Towers', label: 'Wands & plates', hint: 'Selenite wands and charging pieces' },
      { value: 'any', label: 'No preference', hint: 'Surprise me with the best match' },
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
  {
    id: 'use',
    kicker: 'Where it lives',
    title: 'Where will this stone live?',
    options: [
      { value: 'pocket', label: 'In my pocket or bag', hint: 'Something to hold on a long day' },
      { value: 'desk', label: 'On my desk', hint: 'Focus, meetings, and study' },
      { value: 'bedside', label: 'By the bed', hint: 'Evenings, sleep, and quiet' },
      { value: 'gift', label: "It's a gift", hint: 'A clear meaning, easy to give' },
    ],
  },
];

function inBudget(price, budget) {
  if (budget === 'any' || !budget) return true;
  if (budget === 'upto50') return price <= 50;
  if (budget === '50to100') return price >= 50 && price <= 100;
  if (budget === '100to200') return price >= 100 && price <= 200;
  if (budget === 'over200') return price >= 200;
  return true;
}

function buildReason(product, answers, price) {
  const bits = [product.blurb];
  if (product.intent === answers.intent) {
    bits.push(`You asked for ${answers.intent.toLowerCase()}, and that is what this stone is for.`);
  }
  if (answers.form && answers.form !== 'any' && product.cat === answers.form) {
    bits.push(`${product.cat} matches the form you like.`);
  }
  if (answers.use === 'pocket' && product.cat === 'Tumbled Stones') {
    bits.push('Smooth enough to keep in a pocket or bag.');
  } else if (answers.use === 'desk' && (product.intent === 'Clarity' || product.intent === 'Confidence' || product.intent === 'Abundance')) {
    bits.push('A steady companion for a desk or study spot.');
  } else if (answers.use === 'bedside' && (product.intent === 'Calm' || product.intent === 'Love' || product.intent === 'Grounding')) {
    bits.push('Gentle company for a bedside or quiet corner.');
  } else if (answers.use === 'gift') {
    bits.push('Simple to gift, with a meaning you can explain in one sentence.');
  }
  if (price != null && inBudget(price, answers.budget) && answers.budget !== 'any') {
    bits.push(`${formatPeso(price)} sits in the budget you picked.`);
  } else if (price != null) {
    bits.push(`${formatPeso(price)} on Shopee.`);
  }
  return bits.join(' ');
}

export function recommendCrystals(answers) {
  const pool = products.filter((p) => p.stock !== 'Sold out');
  const scored = pool.map((product) => {
    const price = knownPrice(product.price);
    let score = 0;
    if (product.intent === answers.intent) score += 50;
    if (!answers.form || answers.form === 'any') score += 4;
    else if (product.cat === answers.form) score += 22;
    else score -= 6;

    if (!answers.budget || answers.budget === 'any') {
      score += 4;
    } else if (price == null) {
      score -= 8;
    } else if (inBudget(price, answers.budget)) {
      score += 22;
    } else {
      score -= 14;
    }

    if (answers.use === 'pocket' && product.cat === 'Tumbled Stones') score += 8;
    if (answers.use === 'desk' && (product.intent === 'Clarity' || product.intent === 'Confidence')) score += 6;
    if (answers.use === 'bedside' && (product.intent === 'Calm' || product.intent === 'Love')) score += 6;
    if (answers.use === 'gift') score += 2;
    if (product.tag === 'Bestseller') score += 3;

    return {
      product,
      price,
      score,
      reason: buildReason(product, answers, price),
    };
  });

  scored.sort((a, b) => b.score - a.score || (a.price ?? 99999) - (b.price ?? 99999) || a.product.name.localeCompare(b.product.name));
  return scored.slice(0, 3);
}
