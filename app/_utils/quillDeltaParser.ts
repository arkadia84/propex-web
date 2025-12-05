/**
 * Parse Quill Delta operations and convert to HTML
 */

interface QuillOp {
  insert?: string;
  attributes?: Record<string, unknown>;
}

interface QuillDelta {
  ops: QuillOp[];
}

/**
 * Convert Quill Delta to HTML
 */
export function deltaToHtml(delta: QuillDelta): string {
  if (!delta.ops || !Array.isArray(delta.ops)) {
    return '';
  }

  let html = '';
  let currentText = '';
  let inList = false;
  let listType = '';
  let currentHeaderLevel = 0;
  let currentAlignment = '';
  let pendingIndent = 0;

  // Process each operation
  for (let i = 0; i < delta.ops.length; i++) {
    const op = delta.ops[i];
    if (!op.insert || typeof op.insert !== 'string') {
      continue;
    }

    const text = op.insert;
    const attributes = op.attributes || {};

    // Handle tab characters for indentation
    if (text === '\t') {
      pendingIndent++;
      continue;
    }

    // Handle newlines
    if (text === '\n') {
      // Check for header on this newline
      if (attributes.header && typeof attributes.header === 'number') {
        // Close any existing header
        if (currentHeaderLevel > 0) {
          html += `</h${currentHeaderLevel}>`;
          currentHeaderLevel = 0;
        }
        
        // Apply header to the current text
        if (currentText.trim()) {
          html += `<h${attributes.header}>${currentText}</h${attributes.header}>`;
          currentText = '';
        }
        pendingIndent = 0; // Reset indent for headers
      }
      // Check for list on this newline
      else if (attributes.list) {
        const newListType = attributes.list as string;
        
        // If we're starting a new list or changing list type
        if (!inList || listType !== (newListType === 'ordered' ? 'ol' : 'ul')) {
          // Close previous list if exists
          if (inList) {
            html += '</li></' + listType + '>';
          }
          
          // Start new list
          inList = true;
          listType = newListType === 'ordered' ? 'ol' : 'ul';
          html += `<${listType}><li>${currentText}`;
        } else {
          // Continue same list
          html += '</li><li>' + currentText;
        }
        currentText = '';
        pendingIndent = 0; // Reset indent for lists
      }
      // Check for alignment on this newline
      else if (attributes.align) {
        const alignment = attributes.align as string;
        if (currentAlignment) {
          html += '</div>';
        }
        currentAlignment = alignment;
        html += `<div style="text-align: ${alignment}">${currentText}`;
        currentText = '';
        pendingIndent = 0; // Reset indent for alignment
      }
      // Regular newline
      else {
        // Close any open list
        if (inList) {
          html += currentText + '</li></' + listType + '>';
          inList = false;
          listType = '';
          currentText = '';
        }
        // Close any open header
        else if (currentHeaderLevel > 0) {
          html += currentText + `</h${currentHeaderLevel}>`;
          currentHeaderLevel = 0;
          currentText = '';
        }
        // Close any open alignment
        else if (currentAlignment) {
          html += currentText + '</div>';
          currentAlignment = '';
          currentText = '';
        }
        // Regular line break with indentation
        else {
          if (currentText.trim()) {
            // Apply indentation if needed
            if (pendingIndent > 0) {
              const indentStyle = `margin-left: ${pendingIndent * 20}px;`;
              html += `<div style="${indentStyle}">${currentText}</div>`;
            } else {
              html += `<div>${currentText}</div>`;
            }
          } else {
            // Add extra spacing between paragraphs
            html += '<div style="margin-bottom: 1em;"></div>';
          }
          currentText = '';
          pendingIndent = 0; // Reset pending indent
        }
      }
    }
    // Handle regular text
    else {
      // Apply text formatting
      let formattedText = text;

      // Bold
      if (attributes.bold) {
        formattedText = `<strong>${formattedText}</strong>`;
      }

      // Italic
      if (attributes.italic) {
        formattedText = `<em>${formattedText}</em>`;
      }

      // Underline
      if (attributes.underline) {
        formattedText = `<u>${formattedText}</u>`;
      }

      // Strikethrough
      if (attributes.strike) {
        formattedText = `<del>${formattedText}</del>`;
      }

      // Text color
      if (attributes.color) {
        formattedText = `<span style="color: ${attributes.color}">${formattedText}</span>`;
      }

      // Background color
      if (attributes.background) {
        formattedText = `<span style="background-color: ${attributes.background}">${formattedText}</span>`;
      }

      currentText += formattedText;
    }
  }

  // Handle any remaining text
  if (currentText) {
    if (inList) {
      html += currentText + '</li></' + listType + '>';
    } else if (currentHeaderLevel > 0) {
      html += currentText + `</h${currentHeaderLevel}>`;
    } else if (currentAlignment) {
      html += currentText + '</div>';
    } else {
      // Apply indentation if needed
      if (pendingIndent > 0) {
        const indentStyle = `margin-left: ${pendingIndent * 20}px;`;
        html += `<div style="${indentStyle}">${currentText}</div>`;
      } else {
        html += currentText;
      }
    }
  }

  return html;
}

/**
 * Convert Quill content string to HTML
 */
export function quillContentToHtml(content: string): string {
  if (!content) return '';

  try {
    const delta = JSON.parse(content) as QuillDelta;
    return deltaToHtml(delta);
  } catch (error) {
    console.error('Error parsing Quill content:', error);
    return content; // Return original content as fallback
  }
}

/**
 * Extract plain text from Quill Delta
 */
export function deltaToText(delta: QuillDelta): string {
  if (!delta.ops || !Array.isArray(delta.ops)) {
    return '';
  }

  let text = '';
  delta.ops.forEach((op) => {
    if (op.insert && typeof op.insert === 'string') {
      text += op.insert;
    }
  });

  return text;
}

/**
 * Convert Quill content string to plain text
 */
export function quillContentToText(content: string): string {
  if (!content) return '';

  // If content is already a plain string, return it
  if (typeof content === 'string' && !content.trim().startsWith('{')) {
    return content.trim();
  }

  try {
    const delta = JSON.parse(content) as QuillDelta;
    return deltaToText(delta);
  } catch {
    // If not valid JSON, return the original content as plain text
    return content.trim();
  }
} 