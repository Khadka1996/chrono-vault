/**
 * Image Upload Utility
 * Handles converting image files to base64 and creating proper image objects
 */

/**
 * Convert File to base64 data URL
 */
export async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Convert File to base64 string (without data URL prefix)
 */
export async function fileToBase64String(file) {
  const dataUrl = await fileToBase64(file);
  return dataUrl.split(',')[1];
}

/**
 * Create image object from File
 * For now, uses base64 encoding since we don't have file upload endpoint
 */
export async function createImageObject(file, type = 'primary') {
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be less than 5MB');
  }

  const base64 = await fileToBase64(file);
  
  return {
    key: file.name,
    data: base64, // Include base64 data for now
    type: file.type,
    size: file.size,
    name: file.name
  };
}

/**
 * Validate image file
 */
export function validateImageFile(file) {
  const errors = [];

  if (!file) {
    errors.push('File is required');
    return errors;
  }

  if (!file.type.startsWith('image/')) {
    errors.push('File must be an image (JPG, PNG, GIF, etc.)');
  }

  if (file.size > 5 * 1024 * 1024) {
    errors.push('Image must be less than 5MB');
  }

  return errors;
}

/**
 * Create FormData object for product with images
 */
export async function createProductFormData(productData) {
  const formData = new FormData();

  // Add all text fields
  for (const [key, value] of Object.entries(productData)) {
    if (key === 'primaryImage' || key === 'secondaryImages') {
      // Handle images separately
      continue;
    }

    if (key === 'tags' && Array.isArray(value)) {
      value.forEach((tag, idx) => {
        formData.append(`tags[${idx}]`, tag);
      });
    } else if (value !== null && value !== undefined && value !== '') {
      formData.append(key, value);
    }
  }

  // Add primary image
  if (productData.primaryImage?.file) {
    formData.append('primaryImage', productData.primaryImage.file);
  }

  // Add secondary images
  if (productData.secondaryImages?.length > 0) {
    productData.secondaryImages.forEach((img, idx) => {
      if (img.file) {
        formData.append(`secondaryImages[${idx}]`, img.file);
      }
    });
  }

  return formData;
}
