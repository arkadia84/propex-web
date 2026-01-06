"use client";
import React, { useEffect, useRef, useState } from "react";
import { quillContentToHtml } from "@/app/_utils/quillDeltaParser";
import "./QuillContentRenderer.css";

interface QuillContentRendererProps {
  content: string;
  className?: string;
  placeholder?: string;
}

// Simple function to check if content has actual text (SSR-safe)
function hasContent(content: string): boolean {
  if (!content) return false;

  try {
    const delta = JSON.parse(content);
    return (
      delta.ops &&
      delta.ops.some(
        (op: { insert?: string }) =>
          op.insert && typeof op.insert === "string" && op.insert.trim() !== ""
      )
    );
  } catch {
    // If not valid JSON, check if it's plain text
    return content.trim() !== "";
  }
}

export const QuillContentRenderer: React.FC<QuillContentRendererProps> = ({
  content,
  className = "",
  placeholder = "No content available",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Handle SSR - only run effects after component mounts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    if (!content || !hasContent(content)) {
      setHtmlContent("");
      setIsLoading(false);
      return;
    }

    // Convert Quill content to HTML
    try {
      const html = quillContentToHtml(content);
      setHtmlContent(html);
    } catch (error) {
      setHtmlContent(content); // Fallback to original content
    } finally {
      setIsLoading(false);
    }
  }, [content, isMounted]);

  // Show loading state during SSR or while processing
  if (!isMounted || isLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="mb-2 h-6 w-full rounded bg-gray-200"></div>
        <div className="h-4 w-3/4 rounded bg-gray-200"></div>
      </div>
    );
  }

  if (!htmlContent) {
    return <div className={`text-gray-500 italic ${className}`}>{placeholder}</div>;
  }

  return (
    <div
      ref={containerRef}
      className={`ql-editor ${className}`}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{
        padding: 0,
        border: "none",
        backgroundColor: "transparent",
      }}
    />
  );
};
