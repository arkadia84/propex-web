import { DocumentType } from "@/app/_types/property-owner-listing";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FiFileText } from "react-icons/fi";

interface SectionDocumentsProps {
  documents: DocumentType[];
}

interface DocumentInfo {
  url: string;
  name: string;
  type: string;
  title: string;
  isValidUrl: boolean;
}

export default function SectionDocuments({ documents }: SectionDocumentsProps) {
  const [docInfos, setDocInfos] = useState<DocumentInfo[]>([]);

  // Get file extension from filename
  const getFileExtension = (filename: string): string => {
    const ext = filename.split(".").pop()?.toUpperCase();
    return ext || "FILE";
  };

  const getFileTypeFromMime = (mimeType: string): string => {
    const mimeToType: { [key: string]: string } = {
      "application/pdf": "PDF",
      "image/jpeg": "JPEG",
      "image/jpg": "JPEG",
      "image/png": "PNG",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
      "application/msword": "DOC",
    };
    return mimeToType[mimeType] || "FILE";
  };

  // Get file type from URL
  const getFileTypeFromUrl = (url: string): string => {
    const filename = url.split("/").pop() || "";
    return getFileExtension(filename);
  };

  // Validate if URL is valid
  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (documents?.length > 0) {
      const newDocInfos = documents.map((doc) => {
        let url = "";
        let title = "Document";
        let fileType = "";
        // Handle different document formats
        if (typeof doc === "string") {
          url = doc;
          title = "Document";
        } else if (doc && typeof doc === "object") {
          if (doc.file instanceof File) {
            url = URL.createObjectURL(doc.file);
            title = doc.title || doc.file.name || "Document";
            fileType = getFileTypeFromMime(doc.file.type);
          } else if (doc.url) {
            url = doc.url;
            title = doc.title || "Document";
            fileType = getFileTypeFromUrl(doc.url);
          }
        }

        const isValidUrlResult = isValidUrl(url);

        return {
          url,
          name: "Document",
          type: fileType,
          title,
          isValidUrl: isValidUrlResult,
        };
      });

      setDocInfos(newDocInfos);
    }
  }, [documents]);

  // Cleanup object URLs when component unmounts
  useEffect(() => {
    return () => {
      docInfos.forEach((doc) => {
        if (doc.url.startsWith("blob:")) {
          URL.revokeObjectURL(doc.url);
        }
      });
    };
  }, [docInfos]);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">Documents</h2>
      <div className="flex flex-wrap items-center gap-4">
        {docInfos.map((doc, i) => (
          <div key={i}>
            {doc.isValidUrl ? (
              <Link
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex max-w-[144px] min-w-[132px] flex-col items-start rounded-xl border border-border-200 bg-white px-3 py-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 rounded-lg bg-primary p-2">
                  <FiFileText className="text-white" size={24} />
                </div>
                <div className="mb-1 max-w-[120px] truncate text-sm font-semibold text-foreground">
                  {doc.title}
                </div>
                <div className="w-full">
                  <div className="line-clamp-1 text-xs text-secondary">{doc.type}</div>
                </div>
              </Link>
            ) : (
              <div className="flex max-w-[144px] min-w-[132px] flex-col items-start rounded-xl border border-border-200 bg-gray-50 px-3 py-3 opacity-50">
                <div className="mb-4 rounded-lg bg-gray-400 p-2">
                  <FiFileText className="text-white" size={24} />
                </div>
                <div className="mb-1 max-w-[120px] truncate text-sm font-semibold text-foreground">
                  {doc.title}
                </div>
                <div className="w-full">
                  <div className="line-clamp-1 text-xs text-secondary">{doc.type}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
