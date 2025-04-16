import React from 'react'
import { FiFileText } from 'react-icons/fi';

export default function SectionDocuments() {
  const documents = [
    {
      title: "Leasehold Contract",
      type: "JPG",
    },
    {
      title: "Due Diligence Document",
      type: "PDF",
    },
    {
      title: "Property Certificate",
      type: "PDF",
    },
    {
      title: "Land Ownership Certificate",
      type: "PDF",
    },
  ];

  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Documents</h2>
      <div className="flex flex-wrap gap-3">
        {documents.map((doc, i) => (
          <div
            key={i}
            className="bg-white border border-[#E7E7E7] rounded-xl px-3 py-3 max-w-[144px] flex flex-col items-start shadow-sm"
          >
            <div className="bg-[#00272C] rounded-lg p-2 mb-4">
              <FiFileText className="text-white" size={24} />
            </div>
            <div className="font-semibold mb-1 text-[#222] text-sm max-w-[120px]">{doc.title}</div>
            <div className="text-xs text-[#6D6D6D]">{doc.type}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
