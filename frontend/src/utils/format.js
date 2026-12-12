export const formatPKR = (value) => {
  const n = Number(value) || 0;
  return n.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

export const FALLBACK_IMG = 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=800&q=80';

// Lowest price across variants (or the base price)
export const fromPrice = (product) => {
  const variants = Array.isArray(product?.variants) ? product.variants.filter(v => v && v.price !== '' && v.price != null) : [];
  if (variants.length === 0) return { price: Number(product?.price) || 0, hasRange: false };
  const prices = variants.map(v => Number(v.price)).filter(n => !isNaN(n));
  return { price: Math.min(...prices), hasRange: new Set(prices).size > 1 };
};

export const STORE = {
  instagram: 'https://www.instagram.com/aizennotes.pk/',
  instagramHandle: '@aizennotes.pk',
  // Set VITE_WHATSAPP_NUMBER in Netlify (e.g. 923001234567) to show the WhatsApp button
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
};
