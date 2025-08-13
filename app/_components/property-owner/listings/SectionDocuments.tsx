"use client";
import React, { useEffect, useState } from "react";
import { Label } from "../../Label";
import { Input } from "../../Input";
import { DocumentType, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { FaRegFolder, FaRegTrashAlt } from "react-icons/fa";
import IconLink from "@/app/_assets/svg/IconLink";
import { FiPlus } from "react-icons/fi";
import { validateDocuments } from "@/app/_utils/validation";
import { MdTitle } from "react-icons/md";

interface DocumentInfo {
  url: string;
  name: string;
  type: string;
}

interface SectionDocumentsProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  onRemoveDocumentWithId?: (id: number | string) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

export default function SectionDocuments({
  form,
  setForm,
  onPrev,
  onNext,
  onRemoveDocumentWithId,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  }: SectionDocumentsProps) {
  const [docInfos, setDocInfos] = useState<DocumentInfo[]>([]);
  const [errors, setErrors] = useState<{ global?: string; perDoc?: Record<number, string> }>({});

  // Parse Google Drive link to get file info
  const parseGoogleDriveLink = async (url: string): Promise<DocumentInfo | null> => {
    try {
      // Check if it's a Google Drive link
      if (!url.includes("drive.google.com")) {
        return null;
      }

      // Extract file ID from various Google Drive URL formats
      let fileId = "";
      if (url.includes("/file/d/")) {
        fileId = url.split("/file/d/")[1].split("/")[0];
      } else if (url.includes("id=")) {
        fileId = url.split("id=")[1].split("&")[0];
      }

      if (!fileId) return null;

      // Get file metadata from Google Drive API
      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`
      );
      const data = await response.json();

      if (!data.name) return null;

      // Get file extension from MIME type
      const mimeToExt: { [key: string]: string } = {
        "application/pdf": "PDF",
        "image/jpeg": "JPG",
        "image/png": "PNG",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
        "application/msword": "DOC",
      };
      const fileType = mimeToExt[data.mimeType] || "FILE";

      return {
        url,
        name: data.name,
        type: fileType,
      };
    } catch (error) {
      console.error("Error parsing Google Drive link:", error);
      return null;
    }
  };

  // Add new document
  const handleAddDocument = () => {
    if (disabledProps) return;
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[]), { url: "", title: "" }];
    setForm({ ...form, documents: newDocs });
    setDocInfos([...docInfos, { url: "", name: "", type: "" }]);
  };

  // Remove document by index
  const handleRemoveDocument = (idx: number) => {
    if (disabledProps) return;
    const doc = form.documents[idx];
    if (doc && typeof doc === "object" && "id" in doc && doc.id && onRemoveDocumentWithId) {
      onRemoveDocumentWithId(doc.id);
    }
    const newDocs = form.documents.filter((_, i) => i !== idx);
    const newDocInfos = docInfos.filter((_, i) => i !== idx);
    setForm({ ...form, documents: newDocs });
    setDocInfos(newDocInfos);
    setErrors((errors) => ({ ...errors, perDoc: { ...errors.perDoc, [idx]: "" } }));
  };

  // Update document link
  const handleDocumentChange = async (idx: number, value: string) => {
    if (disabledProps) return;
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[])];
    const prevDoc = newDocs[idx];
    newDocs[idx] = { ...prevDoc, url: value };
    setForm({ ...form, documents: newDocs });

    // Clear error when user types
    const newErrors = { ...errors, perDoc: { ...errors.perDoc, [idx]: "" } };
    setErrors(newErrors);

    // Try to parse Google Drive link
    const docInfo = await parseGoogleDriveLink(value);
    if (docInfo) {
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = docInfo;
      setDocInfos(newDocInfos);
    } else {
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = { url: "", name: "", type: "" };
      setDocInfos(newDocInfos);
    }
  };

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }
    const result = validateDocuments(form);
    if (!result.success) {
      // Per-doc errors
      const perDoc: Record<number, string> = {};
      let global = "";
      if (result.errors.documents) {
        global = result.errors.documents;
      }
      // Check for per-document errors
      if (result.errors["documents.0"]) perDoc[0] = result.errors["documents.0"];
      if (result.errors["documents.1"]) perDoc[1] = result.errors["documents.1"];
      if (result.errors["documents.2"]) perDoc[2] = result.errors["documents.2"];
      if (result.errors["documents.3"]) perDoc[3] = result.errors["documents.3"];
      if (result.errors["documents.4"]) perDoc[4] = result.errors["documents.4"];
      if (result.errors["documents.5"]) perDoc[5] = result.errors["documents.5"];
      if (result.errors["documents.6"]) perDoc[6] = result.errors["documents.6"];
      setErrors({ global, perDoc });
      return;
    }
    setErrors({});
    onNext(form);
  };

  useEffect(() => {
    if (disabledProps) return;
    if (form.documents.length > 0 && docInfos.length === 0) {
      const tempParsedDocInfos = (form.documents as DocumentType[]).map(async (doc) => {
        const url = typeof doc === "string" ? doc : doc?.url || "";
        return parseGoogleDriveLink(url);
      });
      Promise.all(tempParsedDocInfos).then((parsedDocInfos) => {
        const newDocInfos = parsedDocInfos.map((docInfo) => {
          if (docInfo) {
            return docInfo;
          }
          return { url: "", name: "", type: "" };
        });
        setDocInfos(newDocInfos);
      });
    }
  }, [form.documents, disabledProps]);

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Documents</h2>
      {errors.global && <p className="mb-2 text-sm text-red-500">{errors.global}</p>}
      {form.documents.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {(form.documents as DocumentType[]).map((doc, idx) => {
            const url = typeof doc === "string" ? doc : doc?.url || "";
            const title = typeof doc === "object" && "title" in doc ? doc.title || "" : "";
            return (
              <div
                key={idx}
                className={`rounded-lg bg-[#F2F2F280] p-3 ${disabledProps ? "opacity-60" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <Label className="mb-2 text-xs font-semibold text-[#222222]">
                    {`Document ${idx + 1}`} <span className="text-red-500">*</span>
                  </Label>
                  <button
                    type="button"
                    className={`cursor-pointer ${disabledProps ? "cursor-not-allowed opacity-60" : ""}`}
                    onClick={disabledProps ? undefined : () => handleRemoveDocument(idx)}
                    disabled={disabledProps}
                  >
                    <FaRegTrashAlt className="text-sm text-[#FF4C0D]" size={14} />
                  </button>
                </div>
                <div
                  className={`rounded-lg border px-4 py-2 ${errors.perDoc && errors.perDoc[idx] ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 mb-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
                >
                  <div className="h-5 w-5">
                    <MdTitle size={20} />
                  </div>
                  <div className="w-full flex-1">
                    <Label className="text-xs text-[#6D6D6D]" htmlFor={`document-title-${idx}`}>
                      Title
                    </Label>
                    <Input
                      id={`document-title-${idx}`}
                      name={`document-title-${idx}`}
                      placeholder="Input Document Title"
                      value={title}
                      onChange={
                        disabledProps
                          ? () => {}
                          : (e) => {
                              const newDocs: DocumentType[] = [
                                ...(form.documents as DocumentType[]),
                              ];
                              const prevDoc = newDocs[idx];
                              newDocs[idx] = { ...prevDoc, title: e.target.value };
                              setForm({ ...form, documents: newDocs });
                            }
                      }
                      className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                      disabled={disabledProps}
                    />
                  </div>
                </div>
                <div
                  className={`rounded-lg border px-4 py-2 ${errors.perDoc && errors.perDoc[idx] ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 mb-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
                >
                  <div className="h-5 w-5">
                    <IconLink />
                  </div>
                  <div className="w-full flex-1">
                    <Label className="text-xs text-[#6D6D6D]" htmlFor={`document-link-${idx}`}>
                      Input Google Drive Link
                    </Label>
                    <Input
                      id={`document-link-${idx}`}
                      name={`document-link-${idx}`}
                      placeholder="Input Google Drive Link"
                      value={url}
                      onChange={
                        disabledProps ? () => {} : (e) => handleDocumentChange(idx, e.target.value)
                      }
                      className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                      disabled={disabledProps}
                    />
                  </div>
                </div>
                {errors.perDoc && errors.perDoc[idx] && (
                  <p className="mt-1 text-sm text-red-500">{errors.perDoc[idx]}</p>
                )}
                {url && docInfos[idx] && (
                  <div
                    className={`col-span-2 flex items-center gap-[12px] rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${disabledProps ? "opacity-60" : ""}`}
                  >
                    <div className="h-[30px] w-[30px] rounded-lg bg-[#00272C] p-2">
                      <FaRegFolder className="text-white" size={14} />
                    </div>
                    <div className="w-full flex-1">
                      <Label
                        className="text-xs font-semibold text-[#222222]"
                        htmlFor="propertyManager"
                      >
                        {docInfos[idx].name}
                      </Label>
                      <Label className="text-[10px] text-[#6D6D6D]">{docInfos[idx].type}</Label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="flex">
        <button
          type="button"
          className={`flex w-auto cursor-pointer items-center gap-2 rounded-lg border border-[#00272C] px-4 py-2 text-sm font-semibold text-[#00272C] disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
          onClick={disabledProps ? undefined : handleAddDocument}
          disabled={disabledProps}
        >
          <FiPlus size={14} />
          Add Document
        </button>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          className={`cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
          onClick={onPrev}
        >
          Previous
        </button>
        <div className="flex gap-2">
          {isDraft && (
          <button
            type="button"
            className="cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs"
            onClick={handleSaveAsDraft}
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save as draft"}
          </button>
          )}
          <button
            type="button"
            className={`cursor-pointer rounded-xl bg-[#00272C] px-6 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
            onClick={handleNext}
          >
            Next: Perks
          </button>
        </div>
      </div>
    </form>
  );
}
