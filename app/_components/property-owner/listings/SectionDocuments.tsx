"use client";
import { DocumentType, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { documentStorage } from "@/app/_utils/documentStorage";
import { validateDocuments } from "@/app/_utils/validation";
import React, { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FaRegFolder, FaRegTrashAlt } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { IoDocumentTextOutline } from "react-icons/io5";
import { MdTitle } from "react-icons/md";
import { Input } from "../../Input";
import { Label } from "../../Label";

interface DocumentInfo {
  url: string;
  name: string;
  type: string;
  file?: File;
  isUploaded: boolean; // Track if file is uploaded vs URL
  size?: number;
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
  const [urlInputs, setUrlInputs] = useState<string[]>([]);

  // Get file type from MIME type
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

  // Get file extension from filename
  const getFileExtension = (filename: string): string => {
    const ext = filename.split(".").pop()?.toUpperCase();
    return ext || "FILE";
  };

  // Parse Google Drive link to get file info (legacy support)
  const parseGoogleDriveLink = async (url: string): Promise<DocumentInfo | null> => {
    try {
      if (!url.includes("drive.google.com")) {
        return null;
      }

      let fileId = "";
      if (url.includes("/file/d/")) {
        fileId = url.split("/file/d/")[1].split("/")[0];
      } else if (url.includes("id=")) {
        fileId = url.split("id=")[1].split("&")[0];
      }

      if (!fileId) return null;

      // Only try to fetch metadata if API key is available
      if (process.env.NEXT_PUBLIC_GOOGLE_API_KEY) {
        const response = await fetch(
          `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`
        );

        if (response.ok) {
          const data = await response.json();
          if (data.name) {
            return {
              url,
              name: data.name,
              type: getFileTypeFromMime(data.mimeType),
              isUploaded: false,
            };
          }
        }
      }

      // Fallback for Google Drive links without API
      return {
        url,
        name: "Google Drive Document",
        type: "FILE",
        isUploaded: false,
      };
    } catch (error) {
      console.error("Error parsing Google Drive link:", error);
      return {
        url,
        name: "Document",
        type: "FILE",
        isUploaded: false,
      };
    }
  };

  // Add new document
  const handleAddDocument = () => {
    if (disabledProps) return;
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[]), { url: "", title: "" }];
    setForm({ ...form, documents: newDocs });
    setDocInfos([...docInfos, { url: "", name: "", type: "", isUploaded: false }]);
    setUrlInputs([...urlInputs, ""]);
  };

  // Remove document by index
  const handleRemoveDocument = async (idx: number) => {
    if (disabledProps) return;
    const doc = form.documents[idx];
    const docInfo = docInfos[idx];

    // Clean up from document storage if it's an uploaded file
    if (docInfo?.isUploaded) {
      const storageId = `document_${idx}`;
      await documentStorage.cleanupDocument(storageId, docInfo.url);
    }

    // Clean up object URL if it exists
    if (docInfo?.url && docInfo.url.startsWith("blob:")) {
      URL.revokeObjectURL(docInfo.url);
    }

    // Call parent remove handler if document has an ID
    if (doc && typeof doc === "object" && "id" in doc && doc.id && onRemoveDocumentWithId) {
      onRemoveDocumentWithId(doc.id);
    }

    const newDocs = form.documents.filter((_, i) => i !== idx);
    const newDocInfos = docInfos.filter((_, i) => i !== idx);
    const newUrlInputs = urlInputs.filter((_, i) => i !== idx);

    setForm({ ...form, documents: newDocs });
    setDocInfos(newDocInfos);
    setUrlInputs(newUrlInputs);

    // Clear errors for this document
    setErrors((prev) => ({
      ...prev,
      perDoc: Object.keys(prev.perDoc || {}).reduce(
        (acc, key) => {
          const keyIdx = parseInt(key);
          if (keyIdx < idx) {
            acc[keyIdx] = prev.perDoc![keyIdx];
          } else if (keyIdx > idx) {
            acc[keyIdx - 1] = prev.perDoc![keyIdx];
          }
          return acc;
        },
        {} as Record<number, string>
      ),
    }));
  };

  // Handle file upload
  const handleFileUpload = async (idx: number, file: File) => {
    if (disabledProps) return;

    const storageId = `document_${idx}`;

    try {
      // Save file to document storage
      await documentStorage.saveDocumentWithFallback(storageId, file);

      // Create object URL for preview
      const objectUrl = URL.createObjectURL(file);

      // Update form - store file reference or placeholder
      const newDocs: DocumentType[] = [...(form.documents as DocumentType[])];
      const prevDoc = newDocs[idx];

      // For S3 integration, you might want to store a reference to the uploaded file
      // This depends on your backend implementation
      newDocs[idx] = {
        ...prevDoc,
        url: "", // Will be set when uploaded to S3
        // Add file reference for later upload to S3
        fileReference: storageId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      };

      // Update document info
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = {
        url: objectUrl,
        name: file.name,
        type: getFileTypeFromMime(file.type),
        file: file,
        isUploaded: true,
        size: file.size,
      };

      setForm({ ...form, documents: newDocs });
      setDocInfos(newDocInfos);

      // Clear any existing URL input
      const newUrlInputs = [...urlInputs];
      newUrlInputs[idx] = "";
      setUrlInputs(newUrlInputs);
    } catch (error) {
      console.error("Error saving document:", error);
      setErrors((prev) => ({
        ...prev,
        perDoc: { ...prev.perDoc, [idx]: "Failed to save document" },
      }));
    }
  };

  // Handle URL input
  const handleUrlInput = async (idx: number, url: string) => {
    if (disabledProps) return;

    // Update URL input state
    const newUrlInputs = [...urlInputs];
    newUrlInputs[idx] = url;
    setUrlInputs(newUrlInputs);

    // Update form
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[])];
    const prevDoc = newDocs[idx];
    newDocs[idx] = { ...prevDoc, url: url.trim() };
    setForm({ ...form, documents: newDocs });

    // Clear any uploaded file from storage
    const docInfo = docInfos[idx];
    if (docInfo?.isUploaded) {
      const storageId = `document_${idx}`;
      await documentStorage.cleanupDocument(storageId, docInfo.url);
    }

    // Parse the URL if it's provided
    if (url.trim()) {
      const docInfo = await parseGoogleDriveLink(url.trim());
      if (docInfo) {
        const newDocInfos = [...docInfos];
        newDocInfos[idx] = docInfo;
        setDocInfos(newDocInfos);
      } else {
        // Handle other URL types or show generic info
        const newDocInfos = [...docInfos];
        newDocInfos[idx] = {
          url: url.trim(),
          name: "External Document",
          type: "LINK",
          isUploaded: false,
        };
        setDocInfos(newDocInfos);
      }
    } else {
      // Clear document info if URL is empty
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = { url: "", name: "", type: "", isUploaded: false };
      setDocInfos(newDocInfos);
    }

    // Clear error when user types
    setErrors((prev) => ({
      ...prev,
      perDoc: { ...prev.perDoc, [idx]: "" },
    }));
  };

  // Handle title change
  const handleTitleChange = (idx: number, title: string) => {
    if (disabledProps) return;

    const newDocs: DocumentType[] = [...(form.documents as DocumentType[])];
    const prevDoc = newDocs[idx];
    newDocs[idx] = { ...prevDoc, title };
    setForm({ ...form, documents: newDocs });
  };

  // Handle dropzone file drop
  const handleDropDocument = (idx: number, files: File[]) => {
    if (files && files[0]) {
      handleFileUpload(idx, files[0]);
    }
  };

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }

    const result = validateDocuments(form);
    if (!result.success) {
      const perDoc: Record<number, string> = {};
      let global = "";

      if (result.errors.documents) {
        global = result.errors.documents;
      }

      // Map document-specific errors
      Object.keys(result.errors).forEach((key) => {
        if (key.startsWith("documents.")) {
          const idx = parseInt(key.split(".")[1]);
          if (!isNaN(idx)) {
            perDoc[idx] = result.errors[key];
          }
        }
      });

      setErrors({ global, perDoc });
      return;
    }

    setErrors({});
    onNext(form);
  };

  // Initialize document info on mount
  useEffect(() => {
    const initializeDocuments = async () => {
      if (disabledProps) return;

      const newDocInfos: DocumentInfo[] = [];
      const newUrlInputs: string[] = [];

      for (let i = 0; i < form.documents.length; i++) {
        const doc = form.documents[i];
        const url = typeof doc === "string" ? doc : doc?.url || "";

        if (url) {
          newUrlInputs.push(url);

          // Check if this is a Google Drive link
          const docInfo = await parseGoogleDriveLink(url);
          if (docInfo) {
            newDocInfos.push(docInfo);
          } else {
            // Handle other URLs or existing S3 URLs
            newDocInfos.push({
              url,
              name: "Document",
              type: getFileExtension(url) || "FILE",
              isUploaded: false,
            });
          }
        } else {
          newUrlInputs.push("");

          // Check if there's a file in storage (for edit mode)
          const storageId = `document_${i}`;
          const hasStoredFile = await documentStorage.hasDocument(storageId);

          if (hasStoredFile) {
            const storedDoc = await documentStorage.getDocumentWithFallback(storageId);
            if (storedDoc) {
              const objectUrl = URL.createObjectURL(storedDoc.file);
              newDocInfos.push({
                url: objectUrl,
                name: storedDoc.fileName,
                type: getFileTypeFromMime(storedDoc.fileType),
                file: storedDoc.file,
                isUploaded: true,
                size: storedDoc.fileSize,
              });
            } else {
              newDocInfos.push({ url: "", name: "", type: "", isUploaded: false });
            }
          } else {
            newDocInfos.push({ url: "", name: "", type: "", isUploaded: false });
          }
        }
      }

      setDocInfos(newDocInfos);
      setUrlInputs(newUrlInputs);
    };

    initializeDocuments();
  }, [form.documents.length]); // Only run when documents array length changes

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      docInfos.forEach((docInfo) => {
        if (docInfo.url && docInfo.url.startsWith("blob:")) {
          URL.revokeObjectURL(docInfo.url);
        }
      });
    };
  }, []);

  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Documents</h2>
      {errors.global && <p className="mb-2 text-sm text-red-500">{errors.global}</p>}

      {form.documents.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {(form.documents as DocumentType[]).map((doc, idx) => {
            const title = typeof doc === "object" && "title" in doc ? doc.title || "" : "";
            const docInfo = docInfos[idx] || { url: "", name: "", type: "", isUploaded: false };

            return (
              <div
                key={idx}
                className={`rounded-lg bg-[#F2F2F280] p-3 ${disabledProps ? "opacity-60" : ""}`}
              >
                {/* Header with label and delete button */}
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

                {/* Title input */}
                <div
                  className={`rounded-lg border px-4 py-2 ${errors.perDoc?.[idx] ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 mb-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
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
                        disabledProps ? () => {} : (e) => handleTitleChange(idx, e.target.value)
                      }
                      className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                      disabled={disabledProps}
                    />
                  </div>
                </div>

                {/* Document source section */}
                <div
                  className={`rounded-lg border px-4 py-4 ${errors.perDoc?.[idx] ? "border-red-500" : "border-[#D9DFDF]"} space-y-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
                >
                  <Label className="mb-2 block text-xs text-[#6D6D6D]">Document Source</Label>

                  {/* Show uploaded file info */}
                  {docInfo.isUploaded ? (
                    <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-green-600 p-2">
                          <IoDocumentTextOutline className="text-white" size={14} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{docInfo.name}</p>
                          <p className="text-xs text-gray-500">
                            {docInfo.type} {docInfo.size ? `• ${formatFileSize(docInfo.size)}` : ""}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          // Clear the uploaded file and show upload/URL options
                          handleUrlInput(idx, "");
                        }}
                        className="text-sm cursor-pointer text-red-600 hover:text-red-800"
                        disabled={disabledProps}
                      >
                       <FaRegTrashAlt className="text-sm text-[#FF4C0D]" size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* File upload dropzone */}
                      <DocumentDropzone
                        idx={idx}
                        handleDropDocument={handleDropDocument}
                        showError={!!errors.perDoc?.[idx]}
                        disabled={disabledProps}
                      />
                    </>
                  )}
                </div>

                {/* Show document preview for URLs */}
                {!docInfo.isUploaded && docInfo.url && docInfo.name && (
                  <div
                    className={`mt-2 flex items-center gap-[12px] rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${disabledProps ? "opacity-60" : ""}`}
                  >
                    <div className="h-[30px] w-[30px] rounded-lg bg-[#00272C] p-2">
                      <FaRegFolder className="text-white" size={14} />
                    </div>
                    <div className="w-full flex-1">
                      <Label className="text-xs font-semibold text-[#222222]">{docInfo.name}</Label>
                      <Label className="text-[10px] text-[#6D6D6D]">{docInfo.type}</Label>
                    </div>
                  </div>
                )}

                {/* Error message */}
                {errors.perDoc?.[idx] && (
                  <p className="mt-1 text-sm text-red-500">{errors.perDoc[idx]}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add document button */}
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

      {/* Navigation buttons */}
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

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const DocumentDropzone = ({
  idx,
  handleDropDocument,
  showError,
  disabled,
}: {
  idx: number;
  handleDropDocument: (idx: number, files: File[]) => void;
  showError: boolean;
  disabled?: boolean;
}) => {
  const [fileSizeError, setFileSizeError] = React.useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[], fileRejections) => {
      if (disabled) return;

      if (acceptedFiles && acceptedFiles[0]) {
        if (acceptedFiles[0].size > MAX_FILE_SIZE) {
          setFileSizeError("File size must be less than 10MB");
          return;
        }
        setFileSizeError(null);
        handleDropDocument(idx, acceptedFiles);
      } else if (fileRejections && fileRejections.length > 0) {
        const rejection = fileRejections[0];
        if (rejection.errors.some((error) => error.code === "file-too-large")) {
          setFileSizeError("File size must be less than 10MB");
        } else if (rejection.errors.some((error) => error.code === "file-invalid-type")) {
          setFileSizeError("File type not supported");
        }
      }
    },
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
    noClick: disabled,
    noKeyboard: disabled,
    disabled: !!disabled,
  });

  return (
    <div className="flex flex-col gap-2">
      <div
        {...getRootProps()}
        className={`relative flex h-[120px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-white transition-colors ${
          isDragActive ? "border-blue-400 bg-gray-100" : ""
        } ${showError || fileSizeError ? "border-red-500" : "border-[#CFD3D4]"} ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <input {...getInputProps()} disabled={disabled} />
        <div
          className={`flex h-full w-full cursor-pointer flex-col items-center justify-center ${disabled ? "cursor-not-allowed" : ""}`}
        >
          <IoDocumentTextOutline className="mb-2 text-[#6D6D6D]" size={24} />
          <span className="px-2 text-center text-xs text-gray-400">
            {isDragActive ? "Drop file here" : "Drop file here or click to upload"}
          </span>
          <span className="text-xs text-gray-400">{idx < 3 ? "(Required)" : "(Optional)"}</span>
          <span className="mt-1 px-2 text-[8px] text-gray-400 max-md:text-center">
            Supported: PDF, JPEG, PNG, DOCX, DOC (Max 10MB)
          </span>
        </div>
      </div>

      {fileSizeError && <span className="text-xs text-red-500">{fileSizeError}</span>}
      {showError && !fileSizeError && (
        <span className="text-xs text-red-500">Document is required</span>
      )}
    </div>
  );
};
