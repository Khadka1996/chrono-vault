/**
 * Image Helper Utility
 * Handles conversion of image keys/URLs for proper display
 * Optimized for Redis-cached backend image delivery
 */

/**
 * Convert an image key or URL to a displayable image URL
 * Supports S3 keys, data URLs, and direct URLs
 * @param {string} imageKey - Image key or URL from backend
 * @param {string} type - Image type ('main', 'thumbnail', 'secondary')
 * @param {Object} opts - Options { width, quality, format }
 * @returns {string|null} Displayable image URL or null
 */
export function convertImageKey(imageKey, type = 'main', opts = {}) {
  if (!imageKey) return null;

  // Ensure imageKey is a string
  if (typeof imageKey !== 'string') {
    // If it's an object with a key property, extract it
    if (typeof imageKey === 'object' && imageKey.key) {
      imageKey = imageKey.key;
    } else {
      // If it's something else, return null
      return null;
    }
  }

  // Already a full URL (data:// or https://)
  if (imageKey.startsWith('data:') || imageKey.startsWith('http://') || imageKey.startsWith('https://')) {
    return imageKey;
  }

  // In development, serve images from backend /uploads endpoint
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (imageKey) {
    let url = `${backendUrl}/uploads/${imageKey}`;
    
    // Add responsive image query parameters if provided
    // These are handled by backend image optimization middleware
    const params = new URLSearchParams();
    if (opts.width) params.append('w', opts.width);
    if (opts.quality) params.append('q', opts.quality);
    if (opts.format) params.append('f', opts.format);
    
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    return url;
  }

  return null;
}

/**
 * Get responsive image URL with optimal sizing
 * Useful for serving different image sizes to different devices
 * @param {string} imageUrl - Base image URL
 * @param {number} width - Desired width in pixels
 * @param {number} quality - Quality 0-100 (default: 85)
 * @returns {string} Optimized image URL
 */
export function getResponsiveImageUrl(imageUrl, width = 400, quality = 85) {
  if (!imageUrl) return null;
  
  // If already has params, append to existing
  const separator = imageUrl.includes('?') ? '&' : '?';
  return `${imageUrl}${separator}w=${width}&q=${quality}`;
}

/**
 * Get all image URLs from a product
 * @param {object} product - Product object from API
 * @returns {array} Array of image URLs
 */
export function getProductImages(product) {
  if (!product) return [];

  const images = [];

  // NEW: Check for cached images from Redis (backend optimization)
  if (product._cachedImages && Array.isArray(product._cachedImages)) {
    // Use pre-cached images from backend Redis cache (faster!)
    product._cachedImages.forEach(img => {
      if (img.url) {
        images.push(img.url);
      } else if (img.thumbnail) {
        images.push(img.thumbnail);
      }
    });
    
    // If we got cached images, return them immediately
    if (images.length > 0) {
      return images;
    }
  }

  // Check primary image - prefer thumbnail (base64) data over key URLs
  if (product.primaryImage) {
    if (product.primaryImage.thumbnail) {
      // Use base64 thumbnail directly (already encoded data)
      images.push(product.primaryImage.thumbnail);
    } else if (product.primaryImage.key) {
      // Fallback to converting key to URL
      const primaryUrl = convertImageKey(product.primaryImage.key, 'main');
      if (primaryUrl) images.push(primaryUrl);
    }
  }

  // Check secondary images
  if (Array.isArray(product.secondaryImages)) {
    product.secondaryImages.forEach((img) => {
      if (img.thumbnail) {
        images.push(img.thumbnail);
      } else if (img.key) {
        const secondaryUrl = convertImageKey(img.key, 'secondary');
        if (secondaryUrl) images.push(secondaryUrl);
      }
    });
  }

  // Fallback to legacy image fields
  if (images.length === 0) {
    if (product.image) {
      const legacyUrl = convertImageKey(product.image);
      if (legacyUrl) images.push(legacyUrl);
    }
    if (Array.isArray(product.images)) {
      product.images.forEach((img) => {
        const url = convertImageKey(img);
        if (url) images.push(url);
      });
    }
  }

  return images;
}

/**
 * Get image loading priority hint
 * Use for Next.js Image component priority
 * @param {number} index - Image index in list
 * @param {number} criticalImages - Number of images to prioritize (default: 2)
 * @returns {boolean} Whether to load with priority
 */
export function shouldPrioritizeImage(index, criticalImages = 2) {
  // First 2 images should be priority loading for above-the-fold content
  return index < criticalImages;
}

/**
 * Generate srcSet for responsive images
 * @param {string} imageUrl - Base image URL
 * @param {array} sizes - Widths in pixels [240, 480, 800, 1200]
 * @returns {string} srcSet value for img element
 */
export function generateImageSrcSet(imageUrl, sizes = [240, 480, 800, 1200]) {
  if (!imageUrl) return '';
  
  return sizes
    .map(width => {
      const url = getResponsiveImageUrl(imageUrl, width, 85);
      return `${url} ${width}w`;
    })
    .join(', ');
}

