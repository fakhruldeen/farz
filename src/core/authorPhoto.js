const cachedPhotos = new Map();

/**
 * Fetch and cache the author's avatar as a base64 data URI for offline HTML/PDF exports.
 */
export async function getAuthorPhotoDataUrl(photoUrl = './fakhr-sm.jpg') {
  if (cachedPhotos.has(photoUrl)) return cachedPhotos.get(photoUrl);
  if (typeof globalThis.fetch !== 'function' || typeof globalThis.FileReader !== 'function') return '';
  try {
    const res = await globalThis.fetch(photoUrl);
    if (!res.ok) return '';
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve) => {
      const reader = new globalThis.FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
    if (dataUrl) cachedPhotos.set(photoUrl, dataUrl);
    return dataUrl;
  } catch {
    return '';
  }
}
