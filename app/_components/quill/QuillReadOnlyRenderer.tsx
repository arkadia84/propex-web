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

      // Set initial content
      if (value) {
        try {
          const delta = JSON.parse(value);
          quillRef.current.setContents(delta);
        } catch {
          quillRef.current.setText(value);
        }
      }

      // Ensure read-only state
      quillRef.current.enable(false);

      setIsInitialized(true);

    } catch (error) {
      console.error('Failed to initialize read-only Quill:', error);
    }
  }, [editorNode, value]);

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
      try {
        const delta = JSON.parse(value);
        const currentDelta = quillRef.current.getContents();
        
        // Only update if content is different
        if (JSON.stringify(delta) !== JSON.stringify(currentDelta)) {
          quillRef.current.setContents(delta);
        }
      } catch {
        // If not valid JSON, ignore
      }
    }
  }, [value, isInitialized]);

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