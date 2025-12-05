"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/app/_libs/utils";
import "./QuillTextEditor.css";

interface QuillTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
}

export const QuillTextEditor: React.FC<QuillTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Input text here...",
  className,
  error = false,
  disabled = false,
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const quillRef = useRef<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [editorNode, setEditorNode] = useState<HTMLDivElement | null>(null);
  const mountedRef = useRef(false);
  const onChangeRef = useRef(onChange);

  // Update onChange ref when it changes
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Handler for ref
  const handleEditorRef = useCallback((node: HTMLDivElement | null) => {
    setEditorNode(node);
  }, []);

  // Initialize Quill editor
  const initializeQuill = useCallback(async () => {
    if (!editorNode || !mountedRef.current || isInitialized) return;

    try {
      // Clear any existing content
      editorNode.innerHTML = "";

      // Dynamic import to avoid SSR issues
      const Quill = (await import("quill")).default;

      // Create new Quill instance
      quillRef.current = new Quill(editorNode, {
        theme: "snow",
        placeholder,
        modules: {
          toolbar: [
            ["bold", "italic", "underline", "strike"],
            [{ list: "ordered" }, { list: "bullet" }],
            [{ header: [1, 2, 3, false] }],
            [{ align: ["", "center", "right", "justify"] }],
            ["clean"],
          ],
          clipboard: {
            matchVisual: false,
          },
        },
        readOnly: disabled,
      });

      // Simple paste handler
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      quillRef.current.clipboard.addMatcher(Node.ELEMENT_NODE, (node: HTMLElement, delta: any) => {
        if (node.tagName === "LI") {
          const text = node.innerText || node.textContent || "";
          return new delta.constructor().insert("• " + text + "\n");
        }
        return delta;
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

      // Handle text change
      quillRef.current.on("text-change", () => {
        if (quillRef.current && mountedRef.current) {
          try {
            const delta = quillRef.current.getContents();
            const deltaString = JSON.stringify(delta);
            onChangeRef.current(deltaString);
          } catch (error) {
            console.error("Error in text-change handler:", error);
          }
        }
      });

      setIsInitialized(true);
    } catch (error) {
      console.error("Failed to initialize Quill:", error);
    }
  }, [editorNode, placeholder, disabled, isInitialized, value]);

  // Cleanup function
  const cleanupQuill = useCallback(() => {
    if (quillRef.current) {
      try {
        quillRef.current.off("text-change");
        quillRef.current = null;
      } catch (error) {
        console.error("Error cleaning up Quill:", error);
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
  }, [cleanupQuill]);

  // Initialize when editor node is available
  useEffect(() => {
    if (editorNode && !isInitialized && mountedRef.current) {
      initializeQuill();
    }
  }, [editorNode, isInitialized, initializeQuill]);

  // Update disabled state
  useEffect(() => {
    if (quillRef.current && isInitialized) {
      quillRef.current.enable(!disabled);
    }
  }, [disabled, isInitialized]);

  // Update value when it changes externally
  useEffect(() => {
    if (isInitialized && quillRef.current && mountedRef.current) {
      try {
        if (value) {
          const delta = JSON.parse(value);
          const currentDelta = quillRef.current.getContents();

          // Only update if content is different
          if (JSON.stringify(delta) !== JSON.stringify(currentDelta)) {
            quillRef.current.setContents(delta);
          }
        } else {
          // Handle empty value
          const currentDelta = quillRef.current.getContents();
          if (currentDelta.ops && currentDelta.ops.length > 1) {
            quillRef.current.setText("");
          }
        }
      } catch {
        // If not valid JSON, ignore
      }
    }
  }, [value, isInitialized]);

  return (
    <div className={cn("quill-editor-container", error && "error", className)}>
      <div
        ref={handleEditorRef}
        className="font-openSans max-h-[300px] min-h-[120px] overflow-y-auto"
      />
    </div>
  );
};
