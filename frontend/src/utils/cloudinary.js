// Adds Cloudinary auto-format / auto-quality / resize to Cloudinary image URLs
export const optimizeImage = (url, width = '') => {
  if (!url || !url.includes('cloudinary.com')) return url;
  const isHeic = url.toLowerCase().endsWith('.heic');
  if (!isHeic && !width) return url;
  const transformation = `f_auto,q_auto${width ? `,w_${width},c_limit` : ''}`;
  if (url.includes('/upload/') && !url.includes('/upload/f_auto')) {
    return url.replace('/upload/', `/upload/${transformation}/`);
  }
  return url;
};
