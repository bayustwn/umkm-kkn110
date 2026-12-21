import { useEffect, useRef } from 'react';
import { getNewsText, newsContentToHtml, sanitizeNewsHtml } from '@/utils/newsContent';

interface RichTextEditorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

type ListTag = 'UL' | 'OL';

interface ToolbarAction {
  label: string;
  title: string;
  command?: string;
  value?: string;
  listTag?: ListTag;
  className?: string;
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { label: 'B', title: 'Tebal', command: 'bold', className: 'font-extrabold' },
  { label: 'I', title: 'Miring', command: 'italic', className: 'italic' },
  { label: 'U', title: 'Garis bawah', command: 'underline', className: 'underline' },
  { label: 'H2', title: 'Judul bagian', command: 'formatBlock', value: 'h2' },
  { label: 'H3', title: 'Subjudul', command: 'formatBlock', value: 'h3' },
  { label: '•', title: 'Daftar poin', listTag: 'UL' },
  { label: '1.', title: 'Daftar bernomor', listTag: 'OL' },
  { label: '“', title: 'Kutipan', command: 'formatBlock', value: 'blockquote' },
];

const BLOCK_SELECTOR = 'p, h2, h3, blockquote, div';
const LIST_BLOCK_TAGS = new Set(['P', 'H2', 'H3', 'BLOCKQUOTE', 'DIV']);

function getEditorRange(editor: HTMLElement): Range | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  const range = selection.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return null;
  return range;
}

function closestWithin<T extends Element>(
  node: Node,
  editor: HTMLElement,
  selector: string,
): T | null {
  let current: Node | null = node;

  while (current && current !== editor) {
    if (current instanceof Element && current.matches(selector)) return current as T;
    current = current.parentNode;
  }

  return null;
}

interface SelectionSnapshot {
  startContainer: Node;
  startOffset: number;
  endContainer: Node;
  endOffset: number;
}

function snapshotSelection(range: Range): SelectionSnapshot {
  return {
    startContainer: range.startContainer,
    startOffset: range.startOffset,
    endContainer: range.endContainer,
    endOffset: range.endOffset,
  };
}

function clampOffset(node: Node, offset: number): number {
  const max =
    node.nodeType === Node.TEXT_NODE ? (node.textContent?.length ?? 0) : node.childNodes.length;
  return Math.max(0, Math.min(offset, max));
}

function restoreSelection(editor: HTMLElement, snapshot: SelectionSnapshot): boolean {
  if (!editor.contains(snapshot.startContainer) || !editor.contains(snapshot.endContainer)) {
    return false;
  }

  const selection = window.getSelection();
  if (!selection) return false;

  try {
    const range = document.createRange();
    range.setStart(
      snapshot.startContainer,
      clampOffset(snapshot.startContainer, snapshot.startOffset),
    );
    range.setEnd(snapshot.endContainer, clampOffset(snapshot.endContainer, snapshot.endOffset));
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  } catch {
    return false;
  }
}

function placeCaret(element: HTMLElement) {
  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(!element.textContent?.trim());
  selection.removeAllRanges();
  selection.addRange(range);
}

function getSelectedBlocks(editor: HTMLElement, range: Range): HTMLElement[] {
  if (range.collapsed) {
    const block = closestWithin<HTMLElement>(range.startContainer, editor, BLOCK_SELECTOR);
    return block && block.parentElement === editor ? [block] : [];
  }

  const startBlock = closestWithin<HTMLElement>(range.startContainer, editor, BLOCK_SELECTOR);
  const endBlock = closestWithin<HTMLElement>(range.endContainer, editor, BLOCK_SELECTOR);

  if (
    startBlock &&
    endBlock &&
    startBlock.parentElement === editor &&
    endBlock.parentElement === editor
  ) {
    const children = Array.from(editor.children) as HTMLElement[];
    const startIndex = children.indexOf(startBlock);
    const endIndex = children.indexOf(endBlock);

    if (startIndex !== -1 && endIndex !== -1) {
      return children
        .slice(Math.min(startIndex, endIndex), Math.max(startIndex, endIndex) + 1)
        .filter((child) => LIST_BLOCK_TAGS.has(child.tagName));
    }
  }

  return (Array.from(editor.children) as HTMLElement[]).filter(
    (child) => LIST_BLOCK_TAGS.has(child.tagName) && range.intersectsNode(child),
  );
}

export default function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Tulis konten berita...',
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastValueRef = useRef<string | null>(null);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || lastValueRef.current === value) return;

    lastValueRef.current = value;
    if (document.activeElement === editor) return;

    const html = newsContentToHtml(value) || '<p><br></p>';
    if (editor.innerHTML !== html) editor.innerHTML = html;
  }, [value]);

  const syncValue = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const isEmpty = !editor.textContent?.trim() && !editor.querySelector('a');
    const html = isEmpty ? '' : editor.innerHTML;
    lastValueRef.current = html;
    onChange(html);
  };

  const runCommand = (command: string, commandValue?: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    document.execCommand(command, false, commandValue);
    syncValue();
  };

  const applyList = (tag: ListTag) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const range = getEditorRange(editor);
    if (!range) return;

    const savedSelection = snapshotSelection(range);
    const listItem = closestWithin<HTMLLIElement>(range.commonAncestorContainer, editor, 'li');

    if (listItem) {
      const list = listItem.parentElement;
      if (!list || (list.tagName !== 'UL' && list.tagName !== 'OL')) return;

      if (list.tagName === tag) {
        const paragraph = document.createElement('p');
        while (listItem.firstChild) paragraph.appendChild(listItem.firstChild);
        if (!paragraph.firstChild) paragraph.appendChild(document.createElement('br'));

        const items = Array.from(list.children);
        const index = items.indexOf(listItem);
        const before = items.slice(0, index);
        const after = items.slice(index + 1);
        const fragment = document.createDocumentFragment();

        if (before.length) {
          const beforeList = list.cloneNode(false) as HTMLElement;
          before.forEach((item) => beforeList.appendChild(item));
          fragment.appendChild(beforeList);
        }
        fragment.appendChild(paragraph);
        if (after.length) {
          const afterList = list.cloneNode(false) as HTMLElement;
          after.forEach((item) => afterList.appendChild(item));
          fragment.appendChild(afterList);
        }

        list.replaceWith(fragment);
        if (!restoreSelection(editor, savedSelection)) placeCaret(paragraph);
      } else {
        const nextList = document.createElement(tag.toLowerCase()) as HTMLElement;
        while (list.firstChild) nextList.appendChild(list.firstChild);
        list.replaceWith(nextList);
        restoreSelection(editor, savedSelection);
      }

      syncValue();
      return;
    }

    const blocks = getSelectedBlocks(editor, range);
    if (blocks.length === 0) return;

    const list = document.createElement(tag.toLowerCase()) as HTMLElement;
    editor.insertBefore(list, blocks[0]);

    blocks.forEach((block) => {
      const item = document.createElement('li');
      while (block.firstChild) item.appendChild(block.firstChild);
      if (!item.firstChild) item.appendChild(document.createElement('br'));
      list.appendChild(item);
      block.remove();
    });

    if (!restoreSelection(editor, savedSelection)) {
      const lastItem = list.lastElementChild as HTMLElement | null;
      if (lastItem) placeCaret(lastItem);
    }
    syncValue();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return;

    const editor = editorRef.current;
    if (!editor) return;

    const range = getEditorRange(editor);
    if (!range) return;

    const quote = closestWithin<HTMLElement>(range.startContainer, editor, 'blockquote');
    if (!quote || quote.textContent?.trim()) return;

    event.preventDefault();
    const paragraph = document.createElement('p');
    paragraph.appendChild(document.createElement('br'));
    quote.replaceWith(paragraph);
    placeCaret(paragraph);
    syncValue();
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();

    const clipboard = event.clipboardData;
    const html = clipboard.getData('text/html');
    const text = clipboard.getData('text/plain');

    if (html) {
      const pastedContent = sanitizeNewsHtml(newsContentToHtml(html));
      if (pastedContent) {
        document.execCommand('insertHTML', false, pastedContent);
        syncValue();
        return;
      }
    }

    if (!text) return;

    if (!/[\r\n]/.test(text)) {
      document.execCommand('insertText', false, text);
    } else {
      document.execCommand('insertHTML', false, newsContentToHtml(text));
    }
    syncValue();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-site-line-strong bg-white transition-[border-color,box-shadow] focus-within:border-site-blue-500 focus-within:ring-4 focus-within:ring-site-blue-500/15">
      <div
        className="flex flex-wrap items-center gap-1 border-b border-site-line bg-site-surface-soft px-2 py-2"
        role="toolbar"
        aria-label="Format konten berita"
      >
        {TOOLBAR_ACTIONS.map((action, index) => (
          <span key={action.title} className="contents">
            {index === 3 && <span className="mx-1 h-5 w-px bg-site-line" aria-hidden="true" />}
            {index === 5 && <span className="mx-1 h-5 w-px bg-site-line" aria-hidden="true" />}
            <button
              type="button"
              title={action.title}
              aria-label={action.title}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (action.listTag) {
                  applyList(action.listTag);
                } else if (action.command) {
                  runCommand(action.command, action.value);
                }
              }}
              className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold text-site-slate transition-colors hover:bg-white hover:text-site-blue-600 ${action.className ?? ''}`}
            >
              {action.label}
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <div
          id={id}
          ref={editorRef}
          className="rte-content px-4 py-3 text-site-navy"
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-labelledby={ariaLabelledBy}
          aria-label={ariaLabelledBy ? undefined : 'Konten berita'}
          aria-describedby={ariaDescribedBy}
          spellCheck
          onFocus={() => {
            document.execCommand('defaultParagraphSeparator', false, 'p');
            document.execCommand('styleWithCSS', false, 'false');
          }}
          onInput={syncValue}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
        {!getNewsText(value) && (
          <span className="pointer-events-none absolute top-3 left-4 text-sm text-site-muted-light">
            {placeholder}
          </span>
        )}
      </div>
    </div>
  );
}
