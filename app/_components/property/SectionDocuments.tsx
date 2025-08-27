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
}

export default function SectionDocuments({ documents }: SectionDocumentsProps) {
  const [docInfos, setDocInfos] = useState<DocumentInfo[]>([]);

  // Get file extension from filename
  const getFileExtension = (filename: string): string => {
    const ext = filename.split(".").pop()?.toUpperCase();
    return ext || "FILE";
  };

  // Get file type from URL
  const getFileTypeFromUrl = (url: string): string => {
    const filename = url.split("/").pop() || "";
    return getFileExtension(filename);
  };

  useEffect(() => {
    if (documents?.length > 0 && docInfos.length === 0) {
      const newDocInfos = documents.map((doc) => {
        const url = typeof doc === "string" ? doc : doc?.url || "";
        const title = typeof doc === "object" && doc.title ? doc.title : "Document";

        if (url) {
          return {
            url,
            name: "Document",
            type: getFileTypeFromUrl(url),
            title,
          };
        }

        return {
          url: "",
          name: "Document",
          type: "FILE",
          title,
        };
      });

      setDocInfos(newDocInfos);
    }
  }, [documents]);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">Documents</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {docInfos.map((doc, i) => (
          <Link
            href={doc?.url || ""}
            target="_blank"
            key={i}
            className="flex max-w-[144px] min-w-[132px] flex-col items-start rounded-xl border border-[#E7E7E7] bg-white px-3 py-3 shadow-sm"
          >
            <div className="mb-4 rounded-lg bg-[#00272C] p-2">
              <FiFileText className="text-white" size={24} />
            </div>
            <div className="mb-1 max-w-[120px] text-sm font-semibold text-[#222]">{doc.title}</div>
            <div className="text-xs text-[#6D6D6D]">{doc.type}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
