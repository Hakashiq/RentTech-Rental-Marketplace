/**
 * Resolves a listing image path/URL to support both local uploads and absolute Cloudinary URLs,
 * and dynamically injects Cloudinary fetch transformations (quality auto, format auto, resize)
 * for maximum performance.
 *
 * @param {string} url - The raw URL or path stored in the database
 * @param {number} width - The target thumbnail width for resizing
 * @returns {string} The optimized absolute URL
 */
export const resolveImageUrl = (url, width = 800) => {
  if (!url) return '';

  let absoluteUrl = url;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    // Relative path, prepend the backend API base url
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    // Ensure correct slashes
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    absoluteUrl = `${baseUrl}${cleanPath}`;
  }

  // If this is a Cloudinary URL, inject performance transformations
  if (absoluteUrl.includes('cloudinary.com') && absoluteUrl.includes('/upload/')) {
    // Replace "/upload/" with "/upload/f_auto,q_auto,w_X/"
    return absoluteUrl.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }

  return absoluteUrl;
};
