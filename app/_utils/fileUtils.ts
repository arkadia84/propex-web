// File utility functions for better browser compatibility

export interface FileInfo {
  file: File;
  url: string;
  size: number;
  type: string;
  name: string;
}

/**
 * Create a File object from various sources with better browser compatibility
 */
export const createFileFromSource = async (
  source: File | Blob | string,
  filename: string = 'file.jpg',
  mimeType: string = 'image/jpeg'
): Promise<File> => {
  try {
    // If it's already a File object
    if (source instanceof File) {
      return source;
    }

    // If it's a Blob
    if (source instanceof Blob) {
      return new File([source], filename, { type: mimeType });
    }

    // If it's a string (URL or base64)
    if (typeof source === 'string') {
      // Handle base64 data URL
      if (source.startsWith('data:')) {
        const response = await fetch(source);
        const blob = await response.blob();
        return new File([blob], filename, { type: mimeType });
      }

      // Handle URL
      if (source.startsWith('http://') || source.startsWith('https://')) {
        const response = await fetch(source);
        const blob = await response.blob();
        return new File([blob], filename, { type: mimeType });
      }

      // Handle base64 string without data URL prefix
      try {
        const binaryString = atob(source);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mimeType });
        return new File([blob], filename, { type: mimeType });
      } catch {
        throw new Error('Invalid base64 string');
      }
    }

    throw new Error('Unsupported source type');
  } catch (error) {
    console.error('Error creating file from source:', error);
    throw error;
  }
};

/**
 * Create object URL with proper cleanup
 */
export const createObjectURL = (file: File | Blob): string => {
  try {
    return URL.createObjectURL(file);
  } catch (error) {
    console.error('Error creating object URL:', error);
    throw error;
  }
};

/**
 * Revoke object URL to prevent memory leaks
 */
export const revokeObjectURL = (url: string): void => {
  try {
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error revoking object URL:', error);
  }
};

/**
 * Get file info including preview URL
 */
export const getFileInfo = (file: File): FileInfo => {
  const url = createObjectURL(file);
  return {
    file,
    url,
    size: file.size,
    type: file.type,
    name: file.name,
  };
};

/**
 * Validate file size
 */
export const validateFileSize = (file: File, maxSize: number): boolean => {
  return file.size <= maxSize;
};

/**
 * Validate file type
 */
export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

/**
 * Compress image file to reduce size
 */
export const compressImage = (
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      try {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          file.type,
          quality
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Convert File to base64 string (fallback method)
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};

/**
 * Convert base64 string to File
 */
export const base64ToFile = async (
  base64String: string,
  filename: string = 'file.jpg',
  mimeType: string = 'image/jpeg'
): Promise<File> => {
  return createFileFromSource(base64String, filename, mimeType);
}; 