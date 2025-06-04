import { DocumentType } from '@/app/_types/property-owner-listing';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { FiFileText } from 'react-icons/fi';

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

  // Parse Google Drive link to get file info
  const parseGoogleDriveLink = async (url: string): Promise<DocumentInfo | null> => {
    try {
      // Check if it's a Google Drive link
      if (!url.includes('drive.google.com')) {
        return null;
      }

      // Extract file ID from various Google Drive URL formats
      let fileId = '';
      if (url.includes('/file/d/')) {
        fileId = url.split('/file/d/')[1].split('/')[0];
      } else if (url.includes('id=')) {
        fileId = url.split('id=')[1].split('&')[0];
      }

      if (!fileId) return null;

      // Get file metadata from Google Drive API
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`);
      const data = await response.json();

      if (!data.name) return null;

      // Determine document type based on filename
      let docType = 'Other Documents';
      const nameLower = data.name.toLowerCase();
      if (nameLower.includes('lease') || nameLower.includes('contract')) {
        docType = 'Leasehold Contract';
      } else if (nameLower.includes('certificate') || nameLower.includes('title')) {
        docType = 'Land Certificate/Title';
      } else if (nameLower.includes('appraisal') || nameLower.includes('report')) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        docType = 'Appraisal Report';
      }

      // Get file extension from MIME type
      const mimeToExt: { [key: string]: string } = {
        'application/pdf': 'PDF',
        'image/jpeg': 'JPG',
        'image/png': 'PNG',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
        'application/msword': 'DOC',
      };
      const fileType = mimeToExt[data.mimeType] || 'FILE';

      return {
        url,
        name: data.name,
        type: fileType,
        title: data.title
      };
    } catch (error) {
      console.error('Error parsing Google Drive link:', error);
      return null;
    }
  };

  useEffect(() => {
    console.log(documents, "ini documentes")
    if (documents?.length > 0 && docInfos.length === 0) {
      const tempParsedDocInfos = documents.map(async (doc) => {
        if (typeof doc === 'string') {
          return parseGoogleDriveLink(doc);
        } else if (doc && typeof doc === 'object') {
          return parseGoogleDriveLink(doc.url);
        }
      });

      Promise.all(tempParsedDocInfos).then((parsedDocInfos) => {
        const newDocInfos = parsedDocInfos.map((docInfo, idx) => {
          if (docInfo) {
            return {...docInfo, title: documents[idx].title};
          };
          const fallbackUrl = typeof documents[idx] === 'string' ? documents[idx] : documents[idx].url;
          return { url: fallbackUrl, name: 'Document', type: 'Other Documents', title: documents[idx].title };
        });
        setDocInfos(newDocInfos);
      });
    }
  }, [documents]);

  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Documents</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {docInfos.map((doc, i) => (
          <Link
            href={doc?.url || ''}
            target="_blank"
            key={i}
            className="bg-white border border-[#E7E7E7] rounded-xl px-3 py-3 min-w-[132px] max-w-[144px] flex flex-col items-start shadow-sm"
          >
            <div className="bg-[#00272C] rounded-lg p-2 mb-4">
              <FiFileText className="text-white" size={24} />
            </div>
            <div className="font-semibold mb-1 text-[#222] text-sm max-w-[120px]">{doc.title}</div>
            <div className="text-xs text-[#6D6D6D]">{doc.type}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
