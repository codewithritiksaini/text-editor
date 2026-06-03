export const BLOCK_SELECTOR = 'p, div, li, blockquote, h1, h2, h3, h4, h5, h6, pre, td, th';
export const LINE_SPACING_OPTIONS = ['1', '1.15', '1.3', '1.5', '1.75', '2', '2.5', '3'];
export const FONT_FAMILIES = [
    'Arial', 'Verdana', 'Helvetica', 'Times New Roman', 'Georgia',
    'Courier New', 'Tahoma', 'Trebuchet MS', 'Impact', 'Comic Sans MS',
];
export const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '30px', '36px', '48px', '60px', '72px'];
export const HEADING_OPTIONS = [
    { tag: 'p', label: 'Normal text', style: { fontSize: '14px', fontWeight: 'normal' } },
    { tag: 'h1', label: 'Heading 1', style: { fontSize: '24px', fontWeight: '800' } },
    { tag: 'h2', label: 'Heading 2', style: { fontSize: '20px', fontWeight: '700' } },
    { tag: 'h3', label: 'Heading 3', style: { fontSize: '17px', fontWeight: '600' } },
    { tag: 'h4', label: 'Heading 4', style: { fontSize: '15px', fontWeight: '600' } },
    { tag: 'h5', label: 'Heading 5', style: { fontSize: '13px', fontWeight: '600' } },
    { tag: 'h6', label: 'Heading 6', style: { fontSize: '11px', fontWeight: '600' } },
];
export const EMOJIS = [
    '😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊',
    '😋', '😎', '😍', '😘', '🥰', '😗', '😙', '😚', '🙂', '🤗',
    '🤔', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐',
    '😯', '😪', '😫', '😴', '😌', '😛', '😜', '😝', '🤤', '😒',
    '😓', '😔', '😕', '🙃', '🤑', '😲', '☹️', '🙁', '😖', '😞',
    '😟', '😤', '😢', '😭', '😦', '😧', '😨', '😩', '🤯', '😬',
];
export const SHORTCUTS = [
    { keys: 'Ctrl+B', desc: 'Bold' },
    { keys: 'Ctrl+I', desc: 'Italic' },
    { keys: 'Ctrl+U', desc: 'Underline' },
    { keys: 'Ctrl+Z', desc: 'Undo' },
    { keys: 'Ctrl+Y', desc: 'Redo' },
    { keys: 'Ctrl+K', desc: 'Insert Link' },
    { keys: 'Ctrl+Shift+7', desc: 'Numbered List' },
    { keys: 'Ctrl+Shift+8', desc: 'Bullet List' },
    { keys: 'Ctrl+Shift+9', desc: 'Blockquote' },
    { keys: 'Ctrl+Shift+C', desc: 'Code Block' },
    { keys: 'Ctrl+Shift+H', desc: 'Horizontal Rule' },
    { keys: 'Ctrl+Shift+S', desc: 'Save snapshot' },
    { keys: 'Ctrl+Shift+Z', desc: 'Redo' },
    { keys: 'Tab', desc: 'Indent list item (child)' },
    { keys: 'Shift+Tab', desc: 'Outdent list item (parent)' },
];
export const COLOR_PALETTE = [
    '#000000', '#4b5563', '#9ca3af', '#ffffff',
    '#ef4444', '#f97316', '#f59e0b', '#10b981',
    '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef',
    '#fecaca', '#fed7aa', '#fef08a', '#bbf7d0',
    '#bfdbfe', '#c7d2fe', '#ddd6fe', '#fae8ff',
];

export const MAX_HISTORY = 100;
export const HISTORY_DEBOUNCE_MS = 600;
export const STATS_DEBOUNCE_MS = 200;
export const CHANGE_DEBOUNCE_MS = 150;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
