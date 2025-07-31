/**
 * Check if Quill content has actual text content
 */
export function hasQuillContent(content: string): boolean {
  if (!content) return false;
  
  try {
    const delta = JSON.parse(content);
    return delta.ops && delta.ops.some((op: { insert?: string }) => 
      op.insert && typeof op.insert === 'string' && op.insert.trim() !== ''
    );
  } catch {
    // If not valid JSON, check if it's plain text
    return content.trim() !== '';
  }
}

/**
 * Convert Quill content to plain text (SSR-safe)
 */
export function quillToText(content: string): string {
  if (!content) return '';
  
  try {
    const delta = JSON.parse(content);
    let text = '';
    
    if (delta.ops) {
      delta.ops.forEach((op: { insert?: string }) => {
        if (op.insert && typeof op.insert === 'string') {
          text += op.insert;
        }
      });
    }
    
    return text;
  } catch {
    // If not valid JSON, return as is
    return content;
  }
}

/**
 * Get empty Quill content
 */
export function getEmptyQuillContent(): string {
  return JSON.stringify({ ops: [{ insert: '\n' }] });
} 