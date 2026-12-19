export const MAX_NEWS_CONTENT_LENGTH = 20_000;

const HTML_TAG_PATTERN =
  /<\/?(?:p|br|strong|b|em|i|u|s|h[1-6]|ul|ol|li|blockquote|a|div|span)\b[^>]*>/i;

const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'H2',
  'H3',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'A',
]);

const DROPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'LINK',
  'META',
  'SVG',
  'MATH',
  'FORM',
  'INPUT',
  'BUTTON',
  'TEXTAREA',
  'SELECT',
  'OPTION',
]);

const ALLOWED_ATTRIBUTES: Record<string, Set<string>> = {
  A: new Set(['href', 'title']),
};

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'UL',
  'OL',
  'BLOCKQUOTE',
]);

const SAFE_LINK_PATTERN = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

export function hasNewsMarkup(content: string): boolean {
  return HTML_TAG_PATTERN.test(content);
}

export function newsContentToHtml(content: string): string {
  if (hasNewsMarkup(content)) return content;

  return content
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function getNewsText(content: string): string {
  if (!content) return '';

  const text = hasNewsMarkup(content)
    ? new DOMParser().parseFromString(
        content.replace(/<\/(?:p|div|h[1-6]|li|blockquote)>|<br\s*\/?>/gi, '$& '),
        'text/html',
      ).body.textContent ?? ''
    : content;

  return text.replace(/\s+/g, ' ').trim();
}

function sanitizeNode(node: Node, document: Document): void {
  if (node.nodeType === Node.TEXT_NODE) return;

  if (node.nodeType !== Node.ELEMENT_NODE) {
    node.parentNode?.removeChild(node);
    return;
  }

  const element = node as HTMLElement;
  const tag = element.tagName;

  if (DROPPED_TAGS.has(tag)) {
    element.remove();
    return;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    Array.from(element.childNodes).forEach((child) => sanitizeNode(child, document));

    if (tag === 'DIV') {
      const fragment = document.createDocumentFragment();
      let paragraph: HTMLParagraphElement | null = null;

      const flush = () => {
        if (!paragraph) return;
        fragment.appendChild(paragraph);
        paragraph = null;
      };

      Array.from(element.childNodes).forEach((child) => {
        const isBlock =
          child.nodeType === Node.ELEMENT_NODE &&
          BLOCK_TAGS.has((child as HTMLElement).tagName);

        if (isBlock) {
          flush();
          fragment.appendChild(child);
        } else {
          if (!paragraph) paragraph = document.createElement('p');
          paragraph.appendChild(child);
        }
      });
      flush();
      element.replaceWith(fragment);
      return;
    }

    element.replaceWith(...Array.from(element.childNodes));
    return;
  }

  const allowedAttributes = ALLOWED_ATTRIBUTES[tag];
  Array.from(element.attributes).forEach((attribute) => {
    if (!allowedAttributes?.has(attribute.name.toLowerCase())) {
      element.removeAttribute(attribute.name);
    }
  });

  if (tag === 'A') {
    const href = element.getAttribute('href')?.trim() ?? '';

    if (!SAFE_LINK_PATTERN.test(href)) {
      element.removeAttribute('href');
    } else if (/^https?:\/\//i.test(href)) {
      element.setAttribute('target', '_blank');
      element.setAttribute('rel', 'noopener noreferrer');
    }
  }

  Array.from(element.childNodes).forEach((child) => sanitizeNode(child, document));
}

export function sanitizeNewsHtml(content: string): string {
  if (!content) return '';

  const document = new DOMParser().parseFromString(content, 'text/html');
  Array.from(document.body.childNodes).forEach((node) => sanitizeNode(node, document));

  const normalized = document.createDocumentFragment();
  let paragraph: HTMLParagraphElement | null = null;

  const flushParagraph = () => {
    if (!paragraph) return;
    if (paragraph.textContent?.trim() || paragraph.querySelector('br, a')) {
      normalized.appendChild(paragraph);
    }
    paragraph = null;
  };

  Array.from(document.body.childNodes).forEach((node) => {
    const isBlock =
      node.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((node as HTMLElement).tagName);

    if (isBlock) {
      flushParagraph();
      normalized.appendChild(node);
      return;
    }

    if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim() && !paragraph) return;
    if (!paragraph) paragraph = document.createElement('p');
    paragraph.appendChild(node);
  });
  flushParagraph();
  document.body.replaceChildren(normalized);

  document.body.querySelectorAll('p, h2, h3, li, blockquote').forEach((element) => {
    if (!element.textContent?.trim() && !element.querySelector('br, a')) {
      element.remove();
    }
  });

  return document.body.innerHTML;
}
