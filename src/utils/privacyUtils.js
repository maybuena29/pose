/**
 * POSE. Privacy & Client-Side Memory Management
 * 
 * Strict Privacy Guarantee:
 * - 100% Client-Side. Zero server uploads.
 * - No localStorage / sessionStorage / IndexedDB for user images.
 * - All images exist purely in RAM via temporary Object URLs and Canvas elements.
 * - Instant and automatic cleanup on reset or unload.
 */

// Strict raster-only MIME whitelist (blocks active formats like image/svg+xml)
export const ALLOWED_RASTER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

/**
 * Validates that an uploaded/dropped File is a safe raster image format
 */
export function isAllowedRasterImageFile(file) {
  if (!file) return false;
  const mime = typeof file.type === 'string' ? file.type.toLowerCase().trim() : '';
  if (mime) {
    return ALLOWED_RASTER_MIME_TYPES.includes(mime);
  }
  return /\.(jpe?g|png|webp)$/i.test(file.name || '');
}

// Track allocated Object URLs in current session for complete revocation
const activeObjectUrls = new Set();

/**
 * Creates an in-memory Object URL for a Blob or File and tracks it for cleanup
 */
export function createTrackedBlobUrl(blobOrFile) {
  if (!blobOrFile) return null;
  const url = URL.createObjectURL(blobOrFile);
  activeObjectUrls.add(url);
  return url;
}

/**
 * Revokes a specific Object URL to free browser memory
 */
export function revokeTrackedBlobUrl(url) {
  if (url && activeObjectUrls.has(url)) {
    URL.revokeObjectURL(url);
    activeObjectUrls.delete(url);
  }
}

/**
 * Revokes all allocated Object URLs in memory
 */
export function purgeAllMemoryUrls() {
  activeObjectUrls.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch (e) {
      console.warn('Error revoking URL:', e);
    }
  });
  activeObjectUrls.clear();
}

/**
 * Privacy statement text for user reassurance
 */
export const PRIVACY_STATEMENT = {
  short: "Your photos stay yours. All processing is 100% private in your browser.",
  banner: "Your photos stay yours. All image processing happens directly in your browser. POSE. does not upload or store your photos on its servers. When you leave or reset your session, temporary editing data is cleared.",
  badge: "100% In-Browser Privacy"
};

// Automatic cleanup on page unload / refresh
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    purgeAllMemoryUrls();
  });
}
