// Returns the image URL to show.
// Cloudinary resizes and compresses photos on the fly (f_auto,q_auto,w_...), so pages load fast.
// This needs "Strict transformations" to stay DISABLED in Cloudinary (Settings -> Security).
// If photos ever stop showing, set ENABLE_TRANSFORMS to false to use the original files.
const ENABLE_TRANSFORMS = true;

export const optimizeImage = (url, width = '') => {
  if (!url || !ENABLE_TRANSFORMS || !url.includes('res.cloudinary.com')) return url;
  const transformation = `f_auto,q_auto${width ? `,w_${width},c_limit` : ''}`;
  if (url.includes('/upload/') && !url.includes('/upload/f_auto')) {
    return url.replace('/upload/', `/upload/${transformation}/`);
  }
  return url;
};
