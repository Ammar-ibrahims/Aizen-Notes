// Works out whether a product is for him or for her from its category / name.
export const audienceOf = (p) => {
  const text = `${p.category || ''} ${p.name || ''}`.toLowerCase();
  if (/\b(female|women|woman|her|ladies)\b/.test(text)) return 'women';
  if (/\b(male|men|man|him|gents)\b/.test(text)) return 'men';
  return 'all';
};
export const matchesAudience = (p, filter) => filter === 'all' || audienceOf(p) === filter || audienceOf(p) === 'all';
