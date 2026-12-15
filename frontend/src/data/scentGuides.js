// Long-form "about this impression" text + FAQs for each perfume, matched by the scent it is inspired by.
// Used by the product page (React) and by the Cloudflare Worker (first HTML + FAQ schema for Google).
//
// To add a new perfume: copy one block in GUIDES, change `match` (words from the product name),
// `original` (the designer perfume's full name) and the text. {name} becomes the product's short name.

const GUIDES = [
  {
    match: /tuscan leather/i,
    original: 'Tom Ford Tuscan Leather',
    story: '{name} is the Aizen Notes impression of Tom Ford Tuscan Leather — one of the most loved leather fragrances in the world. If you have been searching for a Tuscan Leather inspired perfume in Lahore or anywhere in Pakistan, this is our take on it: a rich, smoky leather scent made to last from morning to night.',
    notes: { top: 'raspberry and saffron', heart: 'soft leather and jasmine', base: 'amber, woods and smooth suede' },
    when: 'The result is bold and confident, with the dark, luxurious leather character that made the original famous — at a fraction of the price. It shines in the evening and in cooler weather.',
    smell: 'It smells of fresh raspberry and spicy saffron on top, soft leather and jasmine in the heart, and warm amber, woods and suede in the base. It is dark, smoky and luxurious, and works best in the evening and in cooler weather.',
  },
  {
    match: /aventus/i,
    original: 'Creed Aventus',
    story: '{name} is the Aizen Notes impression of Creed Aventus, the fruity-smoky fragrance that became a modern symbol of success and confidence. If you want the Aventus vibe in Pakistan without paying designer prices, this is our version — fresh, smoky and made for men who lead.',
    notes: { top: 'juicy pineapple, blackcurrant and crisp apple', heart: 'smoky birch, patchouli and jasmine', base: 'oakmoss, ambergris and musk' },
    when: 'It works in every season — office, events and evenings — and gets compliments wherever you go.',
    smell: 'It opens with fresh pineapple, blackcurrant and apple, turns smoky and woody with birch and patchouli, and dries down to oakmoss, ambergris and musk. Fresh, fruity and smoky at the same time.',
    lasting: '7–8+ hours',
  },
  {
    match: /bomb\s?shell/i,
    original: "Victoria's Secret Bombshell",
    story: "{name} is the Aizen Notes impression of Victoria's Secret Bombshell — the bright, fruity-floral scent that women around the world reach for every day. If you love Bombshell and want a long-lasting version in Pakistan, {name} is made for you.",
    notes: { top: 'passionfruit, grapefruit and pineapple', heart: 'peony, jasmine and lily-of-the-valley', base: 'soft musk and woods' },
    when: 'It is fresh, feminine and playful — perfect for daytime, university, office and summer evenings.',
    smell: 'It smells juicy and fruity on top with passionfruit, grapefruit and pineapple, then turns soft and floral with peony and jasmine, and settles on clean musk and woods. Sweet, fresh and feminine.',
    lasting: '7–8+ hours',
  },
  {
    match: /versace/i,
    original: 'Versace Bright Crystal',
    aka: 'Versace Pink',
    story: '{name} is the Aizen Notes impression of Versace Bright Crystal — the famous pink Versace perfume, often called simply "Versace Pink". If you have been looking for a Versace pink inspired perfume in Lahore or anywhere in Pakistan, {name} brings you the same fresh, floral feel with long-lasting performance.',
    notes: { top: 'yuzu, pomegranate and fresh water notes', heart: 'peony, magnolia and lotus', base: 'amber, mahogany and musk' },
    when: 'It is light, elegant and easy to wear — lovely for daytime, office, gatherings and warm weather.',
    smell: 'It opens fresh and fruity with yuzu and pomegranate, blooms into soft flowers like peony, magnolia and lotus, and finishes warm with amber, mahogany and musk. Fresh, clean and feminine.',
    lasting: '7–8+ hours',
  },
  {
    match: /burberry/i,
    original: 'Burberry Her',
    aka: 'Burberry red',
    story: '{name} is the Aizen Notes impression of Burberry Her — the berry-sweet Burberry perfume in the red-toned bottle. If you love Burberry Her and want a long-lasting alternative in Pakistan, {name} is our take on it: fruity, sweet and warm.',
    notes: { top: 'red berries and strawberry', heart: 'jasmine and a soft floral accord', base: 'vanilla, amber and musk' },
    when: 'It is sweet and cosy, perfect for outings, dinners, gifting and cooler evenings.',
    smell: 'It smells like fresh red berries and strawberry at first, softens with jasmine and gentle florals, and settles into warm vanilla, amber and musk. Fruity, sweet and comforting.',
    lasting: '7–8+ hours',
  },
  {
    match: /ysl|yves saint laurent|myslf|myself/i,
    original: 'YSL MYSLF',
    aka: 'YSL Myself',
    story: '{name} is the Aizen Notes impression of YSL MYSLF (Yves Saint Laurent Myself) — the modern, clean floral-woody scent. If you want the MYSLF feel in Pakistan with long-lasting performance, {name} is made for you.',
    notes: { top: 'bergamot and fresh citrus', heart: 'orange blossom', base: 'woods, musk and amber' },
    when: 'It is fresh, clean and versatile — great for office, daytime and everyday wear.',
    smell: 'It opens with bright bergamot and citrus, moves into a soft orange blossom heart, and dries down to smooth woods, musk and amber. Clean, fresh and modern.',
    lasting: '7–8+ hours',
  },
  {
    match: /beckh/i,
    original: 'David Beckham',
    story: '{name} is the Aizen Notes impression of a David Beckham fragrance — fresh, aromatic and easy to wear every day. If you like David Beckham perfumes and want a long-lasting version in Pakistan, {name} is our take on that style.',
    notes: { top: 'fresh citrus, crisp aromatic notes and light green freshness', heart: 'soft spices, aromatic herbs and smooth warm accords', base: 'deep woods, clean musk and subtle amber' },
    when: 'It is clean and confident — ideal for office, university, gym bag and daily use.',
    smell: 'It starts fresh and citrusy with green, aromatic notes, warms up with soft spices and herbs, and settles on woods, clean musk and a little amber. Fresh, clean and masculine.',
    lasting: '7–8+ hours',
  },
];

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));

const shortName = (name) => name
  .replace(/\s*[-–—]?\s*inspired by.*$/i, '')
  .replace(/\s*\(?\s*for\s+(him|her|men|women)\s*\)?\s*$/i, '')
  .trim() || name;

// p = product row; price = number. Returns null when no guide matches.
export function scentGuideFor(p, price) {
  const name = String(p?.name || '');
  const g = GUIDES.find((x) => x.match.test(name));
  if (!g) return null;
  const sizes = (Array.isArray(p.variants) ? p.variants : []).map((v) => v && v.ml).filter(Boolean);
  const vars = {
    name: shortName(name),
    price: Number(price || 0).toLocaleString('en-PK'),
    size: sizes.length === 1 ? `${sizes[0]} ml` : '',
    sizes: sizes.map((m) => `${m} ml`).join(' and '),
  };
  const { top, heart, base } = g.notes;
  const intro = [
    g.story,
    `It opens with ${top}, moves into a heart of ${heart}, and settles on ${base}. ${g.when}`,
    `{name} is blended at a 40% perfume oil concentration — much higher than most perfumes — so it projects well${g.lasting ? ` and lasts ${g.lasting} on skin` : ' and stays on skin and clothes for hours'}. ${sizes.length > 1 ? 'It comes in {sizes} bottles, starting at {price} PKR' : vars.size ? 'It comes in a {size} bottle for {price} PKR' : 'It costs {price} PKR'}, with free delivery in Lahore and all over Pakistan.`,
  ];
  const faqs = [
    { q: 'What is {name}?', a: `{name} is an Aizen Notes perfume inspired by ${g.original}. It is our own fragrance that recreates the scent profile of ${g.original}${g.aka ? ` (also known as ${g.aka})` : ''}.` },
    { q: `Is this the original ${g.original}?`, a: `No. {name} is an impression (sometimes called an inspired perfume or dupe) made by Aizen Notes. We are not affiliated with the original brand; the name is only used to describe the scent.` },
    { q: `What does ${g.original} smell like?`, a: g.smell },
    { q: `What is the price of the ${g.original} impression in Pakistan?`, a: `{name} costs ${sizes.length > 1 ? 'from {price} PKR ({sizes} available)' : `{price} PKR${vars.size ? ' for {size}' : ''}`}, and delivery is free anywhere in Pakistan.` },
    { q: 'How long does {name} last?', a: g.lasting ? `It is made with a 40% perfume oil concentration and lasts ${g.lasting} on skin, with strong projection. Spray it on pulse points and clothes for the best results.` : 'It is made with a 40% perfume oil concentration for strong projection and all-day wear. Spray it on pulse points and clothes for the best longevity.' },
    { q: 'Do you deliver in Lahore and the rest of Pakistan?', a: 'Yes. Aizen Notes is based in Lahore and delivers free to every city in Pakistan.' },
  ];
  return {
    heading: `${g.original} impression in Pakistan`,
    intro: intro.map((t) => fill(t, vars)),
    faqs: faqs.map((f) => ({ q: fill(f.q, vars), a: fill(f.a, vars) })),
  };
}

// Full name of the designer perfume a product is inspired by (used in page titles).
export function originalFor(name = '') {
  const g = GUIDES.find((x) => x.match.test(String(name)));
  return g ? g.original : '';
}
