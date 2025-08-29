// Document storage utility using IndexedDB
class DocumentStorage {
  private dbName = "PropertyDocumentsDB";
  private dbVersion = 1;
  private storeName = "documents";

  // Supported file types
  private supportedTypes = {
    images: ["image/jpeg", "image/jpg", "image/png"],
    documents: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ],
    extensions: [".pdf", ".jpeg", ".jpg", ".png", ".docx", ".doc"],
  };

  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: "id" });
        }
      };
    });
  }

  // Validate file type
  private isValidFileType(file: File): boolean {
    const isValidMimeType =
      this.supportedTypes.images.includes(file.type) ||
      this.supportedTypes.documents.includes(file.type);

    const isValidExtension = this.supportedTypes.extensions.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );

    return isValidMimeType || isValidExtension;
  }

  // Get file category
  private getFileCategory(file: File): "image" | "document" {
    if (
      this.supportedTypes.images.includes(file.type) ||
      file.name.toLowerCase().match(/\.(jpeg|jpg|png)$/)
    ) {
      return "image";
    }
    return "document";
  }

  async saveDocument(id: string, file: File): Promise<void> {
    try {
      if (!this.isValidFileType(file)) {
        throw new Error(
          `Unsupported file type. Supported types: ${this.supportedTypes.extensions.join(", ")}`
        );
      }

      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);

      const documentData = {
        id,
        file,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        category: this.getFileCategory(file),
        timestamp: Date.now(),
      };

      await new Promise((resolve, reject) => {
        const request = store.put(documentData);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error("Error saving document to IndexedDB:", error);
      throw error;
    }
  }

  async getDocument(id: string): Promise<{
    file: File;
    fileName: string;
    fileType: string;
    fileSize: number;
    category: string;
  } | null> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], "readonly");
      const store = transaction.objectStore(this.storeName);

      return new Promise((resolve, reject) => {
        const request = store.get(id);
        request.onsuccess = () => {
          const result = request.result;
          resolve(result || null);
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error("Error getting document from IndexedDB:", error);
      return null;
    }
  }

  async deleteDocument(id: string): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);

      await new Promise((resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error("Error deleting document from IndexedDB:", error);
      throw error;
    }
  }

  async clearAllDocuments(): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);

      await new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error("Error clearing documents from IndexedDB:", error);
      throw error;
    }
  }

  // Handle existing documents from server (for edit mode)
  async saveExistingDocument(id: string, documentUrl: string, fileName?: string): Promise<void> {
    try {
      // Convert URL to File object
      const response = await fetch(documentUrl);
      const blob = await response.blob();

      // Determine file type from URL or default to PDF
      const urlParts = documentUrl.split(".");
      const extension = urlParts[urlParts.length - 1]?.toLowerCase();
      let mimeType = "application/pdf"; // default

      if (["jpeg", "jpg"].includes(extension)) mimeType = "image/jpeg";
      else if (extension === "png") mimeType = "image/png";
      else if (extension === "docx")
        mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      else if (extension === "doc") mimeType = "application/msword";

      const file = new File([blob], fileName || `document_${id}.${extension || "pdf"}`, {
        type: mimeType,
      });

      // Save to IndexedDB
      await this.saveDocument(id, file);
    } catch (error) {
      console.error("Error saving existing document:", error);
      throw error;
    }
  }

  // Fallback to localStorage if IndexedDB is not available
  private saveDocumentToLocalStorage(id: string, file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const base64String = e.target?.result as string;
          const documentData = {
            base64: base64String,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            category: this.getFileCategory(file),
            timestamp: Date.now(),
          };
          localStorage.setItem(id, JSON.stringify(documentData));
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private getDocumentFromLocalStorage(id: string): Promise<{
    file: File;
    fileName: string;
    fileType: string;
    fileSize: number;
    category: string;
  } | null> {
    return new Promise((resolve) => {
      try {
        const storedData = localStorage.getItem(id);
        if (!storedData) {
          resolve(null);
          return;
        }

        const documentData = JSON.parse(storedData);

        // Convert base64 to File
        fetch(documentData.base64)
          .then((res) => res.blob())
          .then((blob) => {
            const file = new File([blob], documentData.fileName, { type: documentData.fileType });
            resolve({
              file,
              fileName: documentData.fileName,
              fileType: documentData.fileType,
              fileSize: documentData.fileSize,
              category: documentData.category,
            });
          })
          .catch(() => resolve(null));
      } catch (error) {
        console.error("Error getting document from localStorage:", error);
        resolve(null);
      }
    });
  }

  // Main methods with fallback
  async saveDocumentWithFallback(id: string, file: File): Promise<void> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== "undefined") {
        await this.saveDocument(id, file);
      } else {
        // Fallback to localStorage
        await this.saveDocumentToLocalStorage(id, file);
      }
    } catch (error) {
      console.warn("IndexedDB failed, falling back to localStorage:", error);
      await this.saveDocumentToLocalStorage(id, file);
    }
  }

  async saveExistingDocumentWithFallback(
    id: string,
    documentUrl: string,
    fileName?: string
  ): Promise<void> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== "undefined") {
        await this.saveExistingDocument(id, documentUrl, fileName);
      } else {
        // Fallback: store URL in localStorage
        const documentData = {
          url: documentUrl,
          fileName: fileName || `document_${id}`,
          timestamp: Date.now(),
        };
        localStorage.setItem(id, JSON.stringify(documentData));
      }
    } catch (error) {
      console.warn("IndexedDB failed, falling back to localStorage:", error);
      const documentData = {
        url: documentUrl,
        fileName: fileName || `document_${id}`,
        timestamp: Date.now(),
      };
      localStorage.setItem(id, JSON.stringify(documentData));
    }
  }

  async getDocumentWithFallback(id: string): Promise<{
    file: File;
    fileName: string;
    fileType: string;
    fileSize: number;
    category: string;
  } | null> {
    try {
      // Try IndexedDB first
      if (typeof indexedDB !== "undefined") {
        const document = await this.getDocument(id);
        if (document) return document;
      }

      // Fallback to localStorage
      return await this.getDocumentFromLocalStorage(id);
    } catch (error) {
      console.warn("IndexedDB failed, falling back to localStorage:", error);
      return await this.getDocumentFromLocalStorage(id);
    }
  }

  async deleteDocumentWithFallback(id: string): Promise<void> {
    try {
      if (typeof indexedDB !== "undefined") {
        await this.deleteDocument(id);
      }
    } catch (error) {
      console.warn("IndexedDB failed, falling back to localStorage:", error);
    }

    // Always clear from localStorage as fallback
    localStorage.removeItem(id);
  }

  async clearAllDocumentsWithFallback(): Promise<void> {
    try {
      if (typeof indexedDB !== "undefined") {
        await this.clearAllDocuments();
      }
    } catch (error) {
      console.warn("IndexedDB failed, falling back to localStorage:", error);
    }

    // Clear all document-related items from localStorage
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("property_photo_") || key.startsWith("property_document_"))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  }

  // Check if document exists in storage
  async hasDocument(id: string): Promise<boolean> {
    try {
      if (typeof indexedDB !== "undefined") {
        const document = await this.getDocument(id);
        return document !== null;
      } else {
        return localStorage.getItem(id) !== null;
      }
    } catch (error) {
      console.warn("Error checking document existence:", error);
      return localStorage.getItem(id) !== null;
    }
  }

  // Get all stored document IDs
  async getAllDocumentIds(): Promise<string[]> {
    try {
      if (typeof indexedDB !== "undefined") {
        const db = await this.openDB();
        const transaction = db.transaction([this.storeName], "readonly");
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
        // For localStorage, return all document keys
        const keys: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("property_photo_") || key.startsWith("property_document_"))) {
            keys.push(key);
          }
        }
        return keys;
      }
    } catch (error) {
      console.warn("Error getting document IDs:", error);
      return [];
    }
  }

  // Get documents by category
  async getDocumentsByCategory(
    category: "image" | "document"
  ): Promise<{ id: string; fileName: string; fileType: string; fileSize: number }[]> {
    try {
      if (typeof indexedDB !== "undefined") {
        const db = await this.openDB();
        const transaction = db.transaction([this.storeName], "readonly");
        const store = transaction.objectStore(this.storeName);

        return new Promise((resolve, reject) => {
          const request = store.getAll();
          request.onsuccess = () => {
            const documents = request.result as Array<{
              id: string;
              fileName: string;
              fileType: string;
              fileSize: number;
              category: string;
            }>;
            const filtered = documents
              .filter((doc) => doc.category === category)
              .map((doc) => ({
                id: doc.id,
                fileName: doc.fileName,
                fileType: doc.fileType,
                fileSize: doc.fileSize,
              }));
            resolve(filtered);
          };
          request.onerror = () => reject(request.error);
        });
      } else {
        // For localStorage, filter by category
        const documents: { id: string; fileName: string; fileType: string; fileSize: number }[] =
          [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("property_photo_") || key.startsWith("property_document_"))) {
            try {
              const storedData = localStorage.getItem(key);
              if (storedData) {
                const documentData = JSON.parse(storedData);
                if (documentData.category === category) {
                  documents.push({
                    id: key,
                    fileName: documentData.fileName,
                    fileType: documentData.fileType,
                    fileSize: documentData.fileSize,
                  });
                }
              }
            } catch (error) {
              console.warn(`Error parsing document data for key ${key}:`, error);
            }
          }
        }
        return documents;
      }
    } catch (error) {
      console.warn("Error getting documents by category:", error);
      return [];
    }
  }

  // Cleanup specific document with URL revocation
  async cleanupDocument(id: string, objectUrl?: string): Promise<void> {
    try {
      // Revoke object URL if provided
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

      // Delete from storage
      await this.deleteDocumentWithFallback(id);
    } catch (error) {
      console.error("Error cleaning up document:", error);
    }
  }

  // Complete cleanup with URL revocation
  async completeCleanup(): Promise<void> {
    try {
      // Get all document IDs
      const documentIds = await this.getAllDocumentIds();

      // Clear all documents
      await this.clearAllDocumentsWithFallback();

      // Note: Object URLs should be revoked by the components that created them
      // This is just a safety measure for the storage cleanup
      console.log(`Cleaned up ${documentIds.length} documents from storage`);
    } catch (error) {
      console.error("Error during complete cleanup:", error);
    }
  }

  // Get storage usage information
  async getStorageInfo(): Promise<{
    totalDocuments: number;
    totalSize: number;
    categories: { image: number; document: number };
  }> {
    try {
      const documents = await this.getAllDocumentIds();
      let totalSize = 0;
      const categories = { image: 0, document: 0 };

      for (const id of documents) {
        const document = await this.getDocumentWithFallback(id);
        if (document) {
          totalSize += document.fileSize;
          categories[document.category as keyof typeof categories]++;
        }
      }

      return {
        totalDocuments: documents.length,
        totalSize,
        categories,
      };
    } catch (error) {
      console.error("Error getting storage info:", error);
      return { totalDocuments: 0, totalSize: 0, categories: { image: 0, document: 0 } };
    }
  }
}

export const documentStorage = new DocumentStorage();