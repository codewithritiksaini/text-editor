const SANITIZE_TAG_ALLOWLIST = new Set([
    'A', 'ABBR', 'B', 'BLOCKQUOTE', 'BR', 'CAPTION', 'CODE', 'COL', 'COLGROUP',
    'DD', 'DEL', 'DETAILS', 'DFN', 'DIV', 'DL', 'DT', 'EM', 'FIGCAPTION', 'FIGURE',
    'FONT', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HR', 'I', 'IFRAME', 'IMG', 'INS',
    'KBD', 'LI', 'MARK', 'OL', 'P', 'PRE', 'Q', 'S', 'SMALL', 'SPAN', 'STRONG',
    'SUB', 'SUMMARY', 'SUP', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD',
    'TR', 'U', 'UL', 'VAR',
]);
const SANITIZE_ATTR_ALLOWLIST = new Set([
    'href', 'src', 'alt', 'title', 'style', 'colspan', 'rowspan', 'width', 'height',
    'target', 'rel', 'class', 'color', 'size', 'face', 'align', 'start', 'type',
    'cellpadding', 'cellspacing', 'border', 'allowfullscreen', 'frameborder',
    'data-embed',
]);
const SANITIZE_IFRAME_HOST_ALLOWLIST = new Set([
    'www.youtube.com',
    'www.youtube-nocookie.com',
    'youtube.com',
    'player.vimeo.com',
]);
const HARD_STRIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'OPTION']);
const URL_ATTRIBUTES = new Set(['href', 'src']);
const UNSAFE_URL_RE = /^\s*(javascript:|vbscript:|data:text\/html|data:application)/i;
const UNSAFE_STYLE_RE_SRC = /(expression\s*\(|javascript:|behaviou?r\s*:|@import|url\s*\(\s*['"]?\s*(javascript:|data:text\/html))/i;
// NOTE: We use a factory to avoid the /g lastIndex state-leak bug.

export const sanitizeStyleAttr = (raw) => {
    if (!raw) return '';
    // Use a fresh regex each time to avoid /g lastIndex state-leak (BUG-02)
    if (UNSAFE_STYLE_RE_SRC.test(raw)) {
        return raw.replace(/(expression\s*\(|javascript:|behaviou?r\s*:|@import|url\s*\(\s*['"]?\s*(javascript:|data:text\/html))/gi, '');
    }
    return raw;
};

export const sanitizeNode = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
        if (child.nodeType === Node.COMMENT_NODE) {
            child.remove();
            continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE) continue;

        const tag = child.tagName;

        if (HARD_STRIP_TAGS.has(tag)) {
            child.remove();
            continue;
        }

        if (!SANITIZE_TAG_ALLOWLIST.has(tag)) {
            const parent = child.parentNode;
            while (child.firstChild) parent.insertBefore(child.firstChild, child);
            child.remove();
            continue;
        }

        if (tag === 'IFRAME') {
            const src = child.getAttribute('src') || '';
            let host = '';
            try {
                host = new URL(src, typeof window !== 'undefined' ? window.location.origin : 'http://localhost').hostname;
            } catch {
                child.remove();
                continue;
            }
            if (!SANITIZE_IFRAME_HOST_ALLOWLIST.has(host)) {
                child.remove();
                continue;
            }
        }

        const attrs = Array.from(child.attributes);
        for (const attr of attrs) {
            const name = attr.name.toLowerCase();
            if (name.startsWith('on')) {
                child.removeAttribute(attr.name);
                continue;
            }
            if (!SANITIZE_ATTR_ALLOWLIST.has(name) && !name.startsWith('data-')) {
                child.removeAttribute(attr.name);
                continue;
            }
            if (URL_ATTRIBUTES.has(name) && UNSAFE_URL_RE.test(attr.value)) {
                child.removeAttribute(attr.name);
                continue;
            }
            if (name === 'style') {
                child.setAttribute('style', sanitizeStyleAttr(attr.value));
            }
        }

        if (tag === 'A' && child.getAttribute('target') === '_blank') {
            child.setAttribute('rel', 'noopener noreferrer');
        }

        sanitizeNode(child);
    }
};

export const sanitizeHtml = (rawHtml) => {
    if (!rawHtml || typeof rawHtml !== 'string') return '';
    if (typeof window === 'undefined' || typeof DOMParser === 'undefined') return rawHtml;
    const doc = new DOMParser().parseFromString(`<div id="__bimi-root">${rawHtml}</div>`, 'text/html');
    const root = doc.getElementById('__bimi-root');
    if (!root) return '';
    sanitizeNode(root);
    return root.innerHTML;
};

export const cleanWordHtml = (html) => {
    if (!html) return '';
    return html
        .replace(/<!--\[if[\s\S]*?endif\]-->/gi, '')
        .replace(/<\/?o:p[^>]*>/gi, '')
        .replace(/<\/?w:[^>]+>/gi, '')
        .replace(/<\/?xml[^>]*>/gi, '')
        .replace(/\sclass="?Mso[^"\s>]*"?/gi, '')
        // BUG-13 fix: strip mso- styles with double, single, or no quotes
        .replace(/\sstyle="[^"]*mso-[^"]*"/gi, '')
        .replace(/\sstyle='[^']*mso-[^']*'/gi, '')
        .replace(/\sstyle=(?!["'])[^\s>]*mso-[^\s>]*/gi, '')
        .replace(/\slang="[^"]*"/gi, '')
        .replace(/\slang='[^']*'/gi, '');
};

export const clampFontSizeValue = (rawSize) => {
    const parsed = parseInt(String(rawSize).replace('px', '').trim(), 10);
    const safe = Number.isFinite(parsed) ? Math.max(8, Math.min(120, parsed)) : 16;
    return `${safe}px`;
};

export const normalizeHexColor = (rawColor) => {
    if (!rawColor) return null;
    const color = String(rawColor).trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/i.test(color)) return color;
    if (/^#[0-9a-f]{3}$/i.test(color)) {
        return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
    }
    return null;
};

export const rgbStringToHex = (rawColor) => {
    const normalizedHex = normalizeHexColor(rawColor);
    if (normalizedHex) return normalizedHex;
    if (!rawColor) return null;
    const matches = String(rawColor).match(/\d+(\.\d+)?/g);
    if (!matches || matches.length < 3) return null;
    const [r, g, b] = matches.slice(0, 3).map((value) => {
        const parsed = Number.parseFloat(value);
        if (!Number.isFinite(parsed)) return 0;
        return Math.max(0, Math.min(255, Math.round(parsed)));
    });
    return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};

export const shallowEqual = (a, b) => {
    if (a === b) return true;
    if (!a || !b) return false;
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) if (a[k] !== b[k]) return false;
    return true;
};

export const escapeHtml = (str) =>
    String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

export const extractYoutubeId = (url) => {
    if (!url) return null;
    const match = String(url).match(/(?:youtube\.com\/(?:.*[?&]v=|embed\/|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
};

export const sanitizeHttpUrl = (url) => {
    if (!url) return null;
    const trimmed = String(url).trim();
    if (UNSAFE_URL_RE.test(trimmed)) return null;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/') && !trimmed.startsWith('#') && !trimmed.startsWith('mailto:')) {
        return `https://${trimmed}`;
    }
    return trimmed;
};
