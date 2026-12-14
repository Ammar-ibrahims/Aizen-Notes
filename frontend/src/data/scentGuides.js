// Long-form "about this impression" text + FAQs for products, matched by the scent they are inspired by.
// Used by the product page (React) and by the Cloudflare Worker (first HTML + FAQ schema for Google).
// To add a guide for another perfume, copy the Tuscan Leather block and change the match + text.
// {price} is replaced with the product's price, {name} with the product's short name (e.g. "Sage").

const GUIDES = [
  {
    match: /tuscan leather/i,
    heading: 'Tom Ford Tuscan Leather impression in Pakistan',
    intro: [
      '{name} is the Aizen Notes impression of Tom Ford Tuscan Leather — one of the most loved leather fragrances in the world. If you have been searching for a Tuscan Leather inspired perfume in Lahore or anywhere in Pakistan, this is our take on it: a rich, smoky leather scent made to last from morning to night.',
      'It opens with juicy raspberry and warm saffron, settles into a heart of soft leather and jasmine, and dries down to amber, woods and smooth suede. The result is bold and confident, with the same dark, luxurious leather character that made the original famous — at a fraction of the price.',
      '{name} is blended at a 40% perfume oil concentration, much higher than most perfumes, so it projects well and stays on skin and clothes for hours. It comes in a 50 ml bottle for {price} PKR, with free delivery in Lahore and all over Pakistan.',
    ],
    faqs: [
      {
        q: 'What is {name}?',
        a: '{name} is an Aizen Notes perfume inspired by Tom Ford Tuscan Leather. It is our own fragrance that recreates the scent profile of Tuscan Leather — raspberry, saffron, leather, jasmine, amber and suede.',
      },
      {
        q: 'Is this the original Tom Ford Tuscan Leather?',
        a: 'No. {name} is an impression (sometimes called an inspired perfume or dupe) made by Aizen Notes. We are not affiliated with Tom Ford; the name is only used to describe the scent.',
      },
      {
        q: 'What does Tom Ford Tuscan Leather smell like?',
        a: 'It smells of fresh raspberry and spicy saffron on top, soft leather and jasmine in the heart, and warm amber, woods and suede in the base. It is dark, smoky and luxurious, and works best in the evening and in cooler weather.',
      },
      {
        q: 'What is the price of the Tuscan Leather impression in Pakistan?',
        a: '{name} costs {price} PKR for 50 ml, and delivery is free anywhere in Pakistan.',
      },
      {
        q: 'How long does {name} last?',
        a: 'It is made with a 40% perfume oil concentration for strong projection and all-day wear. Spray it on pulse points and clothes for the best longevity.',
      },
      {
        q: 'Do you deliver in Lahore and the rest of Pakistan?',
        a: 'Yes. Aizen Notes is based in Lahore and delivers free to every city in Pakistan.',
      },
    ],
  },
];

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));

// p = product row; price = number. Returns null when no guide matches.
export function scentGuideFor(p, price) {
  const name = String(p?.name || '');
  const g = GUIDES.find((x) => x.match.test(name));
  if (!g) return null;
  const vars = {
    name: name.replace(/\s*[-–—]?\s*inspired by.*$/i, '').replace(/\s*\((for )?(him|her|men|women)\)\s*/i, '').trim() || name,
    price: Number(price || 0).toLocaleString('en-PK'),
  };
  return {
    heading: g.heading,
    intro: g.intro.map((t) => fill(t, vars)),
    faqs: g.faqs.map((f) => ({ q: fill(f.q, vars), a: fill(f.a, vars) })),
  };
}
