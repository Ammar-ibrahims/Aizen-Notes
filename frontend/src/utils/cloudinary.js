// Returns the image URL to show.
// This Cloudinary account has "Strict transformations" turned on, so resized/auto-format
// versions (e.g. /upload/w_800/...) are refused with a 401. We therefore use the original
// uploaded image. If you turn strict transformations OFF in Cloudinary
// (Settings -> Security), set ENABLE_TRANSFORMS to true for faster-loading, resized photos.
const ENABLE_TRANSFORMS = false;

export const optimizeImage = (url, width = '') => {
  if (!url || !ENABLE_TRANSFORMS || !url.includes('res.cloudinary.com')) return url;
  const transformation = `f_auto,q_auto${width ? `,w_${width},c_limit` : ''}`;
  if (url.includes('/upload/') && !url.includes('/upload/f_auto')) {
    return url.replace('/upload/', `/upload/${transformation}/`);
  }
  return url;
};
