// Photo storage utility using IndexedDB
class PhotoStorage {
  private dbName = 'PropertyPhotosDB';
  private dbVersion = 1;
  private storeName = 'photos';

  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
    });
  }

  async savePhoto(id: string, file: File): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      await new Promise((resolve, reject) => {
        const request = store.put({ id, file, timestamp: Date.now() });
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error saving photo to IndexedDB:', error);
      throw error;
    }
  }

  async getPhoto(id: string): Promise<File | null> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.get(id);
        request.onsuccess = () => {
          const result = request.result;
          resolve(result ? result.file : null);
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error getting photo from IndexedDB:', error);
      return null;
    }
  }

  async deletePhoto(id: string): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      await new Promise((resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error deleting photo from IndexedDB:', error);
      throw error;
    }
  }

  async clearAllPhotos(): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      await new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error clearing photos from IndexedDB:', error);
      throw error;
    }
  }

  // Handle existing photos from server (for edit mode)
  async saveExistingPhoto(id: string, photoUrl: string): Promise<void> {
    try {
      // Convert URL to File object
      const response = await fetch(photoUrl);
      const blob = await response.blob();
      const file = new File([blob], `photo_${id}.jpg`, { type: 'image/jpeg' });
      
      // Save to IndexedDB
      await this.savePhoto(id, file);
    } catch (error) {
      console.error('Error saving existing photo:', error);
      throw error;
    }
  }

  // Fallback to localStorage if IndexedDB is not available
  private savePhotoToLocalStorage(id: string, file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const base64String = e.target?.result as string;
          localStorage.setItem(id, base64String);
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private getPhotoFromLocalStorage(id: string): Promise<File | null> {
    return new Promise((resolve) => {
      try {
        const base64String = localStorage.getItem(id);
        if (!base64String) {
          resolve(null);
          return;
        }

        // Convert base64 to File
        fetch(base64String)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], `photo_${id}.jpg`, { type: 'image/jpeg' });
            resolve(file);
          })
          .catch(() => resolve(null));
      } catch (error) {
        console.error('Error getting photo from localStorage:', error);
        resolve(null);
      }
    });
  }

  // Main methods with fallback
  async savePhotoWithFallback(id: string, file: File): Promise<void> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== 'undefined') {
        await this.savePhoto(id, file);
      } else {
        // Fallback to localStorage
        await this.savePhotoToLocalStorage(id, file);
      }
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage:', error);
      await this.savePhotoToLocalStorage(id, file);
    }
  }

  async saveExistingPhotoWithFallback(id: string, photoUrl: string): Promise<void> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== 'undefined') {
        await this.saveExistingPhoto(id, photoUrl);
      } else {
        // Fallback: store URL in localStorage
        localStorage.setItem(id, photoUrl);
      }
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage:', error);
      localStorage.setItem(id, photoUrl);
    }
  }

  async getPhotoWithFallback(id: string): Promise<File | null> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== 'undefined') {
        const photo = await this.getPhoto(id);
        if (photo) return photo;
      }
      
      // Fallback to localStorage
      return await this.getPhotoFromLocalStorage(id);
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage:', error);
      return await this.getPhotoFromLocalStorage(id);
    }
  }

  async deletePhotoWithFallback(id: string): Promise<void> {
    try {
      if (typeof indexedDB !== 'undefined') {
        await this.deletePhoto(id);
      }
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage:', error);
    }
    
    // Always clear from localStorage as fallback
    localStorage.removeItem(id);
  }

  async clearAllPhotosWithFallback(): Promise<void> {
    try {
      if (typeof indexedDB !== 'undefined') {
        await this.clearAllPhotos();
      }
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage:', error);
    }
    
    // Clear all photo-related items from localStorage
    for (let i = 0; i < 7; i++) {
      localStorage.removeItem(`property_photo_${i}`);
    }
  }

  // Check if photo exists in storage
  async hasPhoto(id: string): Promise<boolean> {
    try {
      if (typeof indexedDB !== 'undefined') {
        const photo = await this.getPhoto(id);
        return photo !== null;
      } else {
        return localStorage.getItem(id) !== null;
      }
    } catch (error) {
      console.warn('Error checking photo existence:', error);
      return localStorage.getItem(id) !== null;
    }
  }

  // Get all stored photo IDs
  async getAllPhotoIds(): Promise<string[]> {
    try {
      if (typeof indexedDB !== 'undefined') {
        const db = await this.openDB();
        const transaction = db.transaction([this.storeName], 'readonly');
        const store = transaction.objectStore(this.storeName);
        
        return new Promise((resolve, reject) => {
          const request = store.getAllKeys();
          request.onsuccess = () => {
            const keys = request.result as string[];
            resolve(keys);
          };
          request.onerror = () => reject(request.error);
        });
      } else {
        // For localStorage, return all photo keys
        const keys: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('property_photo_')) {
            keys.push(key);
          }
        }
        return keys;
      }
    } catch (error) {
      console.warn('Error getting photo IDs:', error);
      return [];
    }
  }

  // Cleanup specific photo with URL revocation
  async cleanupPhoto(id: string, objectUrl?: string): Promise<void> {
    try {
      // Revoke object URL if provided
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      
      // Delete from storage
      await this.deletePhotoWithFallback(id);
    } catch (error) {
      console.error('Error cleaning up photo:', error);
    }
  }

  // Complete cleanup with URL revocation
  async completeCleanup(): Promise<void> {
    try {
      // Get all photo IDs
      const photoIds = await this.getAllPhotoIds();
      
      // Clear all photos
      await this.clearAllPhotosWithFallback();
      
      // Note: Object URLs should be revoked by the components that created them
      // This is just a safety measure for the storage cleanup
      console.log(`Cleaned up ${photoIds.length} photos from storage`);
    } catch (error) {
      console.error('Error during complete cleanup:', error);
    }
  }
}

export const photoStorage = new PhotoStorage(); 