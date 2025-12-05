"use client";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/app/_libs/utils';
import './QuillReadOnlyRenderer.css';

interface QuillReadOnlyRendererProps {
  value: string;
  className?: string;
}

export const QuillReadOnlyRenderer: React.FC<QuillReadOnlyRendererProps> = ({
  value,
  className,
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const quillRef = useRef<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [editorNode, setEditorNode] = useState<HTMLDivElement | null>(null);
  const mountedRef = useRef(false);

  // Handler for ref
  const handleEditorRef = useCallback((node: HTMLDivElement | null) => {
    setEditorNode(node);
  }, []);

  // Helper function to determine content type and set it properly
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setContent = useCallback((quillInstance: { setContents: (delta: any) => void; setText: (text: string) => void }, content: string) => {
    if (!content || content.trim() === '') {
      quillInstance.setText('');
      return;
    }

    // Try to parse as JSON (Quill Delta format)
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === 'object' && parsed.ops && Array.isArray(parsed.ops)) {
        // Valid Quill Delta format
        quillInstance.setContents(parsed);
      } else {
        // Invalid JSON or not Quill format, treat as plain text
        quillInstance.setText(content);
      }
    } catch {
      // Not valid JSON, treat as plain text
      quillInstance.setText(content);
    }
  }, []);

  // Initialize Quill editor
  const initializeQuill = useCallback(async () => {
    if (!editorNode || !mountedRef.current) return;

    try {
      // Clear any existing content
      editorNode.innerHTML = '';
      
      // Dynamic import to avoid SSR issues
      const Quill = (await import('quill')).default;
      
      // Create new Quill instance - READ ONLY
      quillRef.current = new Quill(editorNode, {
        theme: 'snow',
        readOnly: true, // Ensure read-only
        modules: {
          toolbar: false, // No toolbar for read-only
        },
      });

      // Set initial content using helper function
      if (value) {
        setContent(quillRef.current, value);
      }

      // Ensure read-only state
      quillRef.current.enable(false);

      setIsInitialized(true);

    } catch (error) {
      console.error('Failed to initialize read-only Quill:', error);
    }
  }, [editorNode, value, setContent]);

  // Cleanup function
  const cleanupQuill = useCallback(() => {
    if (quillRef.current) {
      try {
        quillRef.current.off('text-change');
        quillRef.current = null;
      } catch (error) {
        console.error('Error cleaning up Quill:', error);
      }
    }
    setIsInitialized(false);
  }, []);

  // Component mount/unmount
  useEffect(() => {
    mountedRef.current = true;
    
    return () => {
      mountedRef.current = false;
      cleanupQuill();
    };
  }, []); // Empty dependency array

  // Initialize when editor node is available
  useEffect(() => {
    if (editorNode && !isInitialized && mountedRef.current) {
      initializeQuill();
    }
  }, [editorNode, isInitialized, initializeQuill]);

  // Update value when it changes externally
  useEffect(() => {
    if (isInitialized && quillRef.current && value && mountedRef.current) {
      setContent(quillRef.current, value);
    }
  }, [value, isInitialized, setContent]);

  return (
    <div className={cn(
      "quill-readonly-container",
      className
    )}>
      <div 
        ref={handleEditorRef}
        className="min-h-[120px] overflow-y-auto font-openSans"
      />
    </div>
  );
}; 