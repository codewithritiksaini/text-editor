import { useCallback, useRef, useState } from 'react';
import { clampFontSizeValue, rgbStringToHex, shallowEqual } from '../utils/sanitizer';
import { LINE_SPACING_OPTIONS } from '../utils/constants';

export const useSelection = (editorRef, handleInput) => {
    const savedRangeRef = useRef(null);

    const [activeStyles, setActiveStyles] = useState({});
    const [activeColor, setActiveColor] = useState('#000000');
    const [activeFont, setActiveFont] = useState('Arial');
    const [activeFontSize, setActiveFontSize] = useState('16px');
    const [customFontSizeInput, setCustomFontSizeInput] = useState('16');
    const [lineSpacing, setLineSpacing] = useState('1.5');
    const [activeHeading, setActiveHeading] = useState('p');

    const isSelectionInsideEditor = useCallback(() => {
        const root = editorRef.current;
        if (!root) return false;
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return false;
        return root.contains(sel.getRangeAt(0).commonAncestorContainer);
    }, [editorRef]);

    const saveSelection = useCallback(() => {
        if (!isSelectionInsideEditor()) return;
        const sel = window.getSelection();
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }, [isSelectionInsideEditor]);

    const restoreSelection = useCallback(() => {
        const range = savedRangeRef.current;
        const root = editorRef.current;
        if (!range || !root || !root.contains(range.commonAncestorContainer)) {
            if (!root) return;
            root.focus({ preventScroll: true });
            const fallback = document.createRange();
            fallback.selectNodeContents(root);
            fallback.collapse(false);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(fallback);
            return;
        }
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }, [editorRef]);

    const getSelectionElement = useCallback(() => {
        const root = editorRef.current;
        if (!root) return null;
        const sel = window.getSelection();
        if (!sel?.rangeCount) return root;
        let node = sel.getRangeAt(0).startContainer;
        if (!node) return root;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
        while (node && node !== root) {
            if (node.nodeType === Node.ELEMENT_NODE && root.contains(node)) return node;
            node = node.parentElement;
        }
        return root;
    }, [editorRef]);

    const getCurrentBlock = useCallback(() => {
        const root = editorRef.current;
        if (!root) return null;
        const sel = window.getSelection();
        if (!sel?.rangeCount) return null;
        const blockTags = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'TD', 'TH']);
        let node = sel.getRangeAt(0).startContainer;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
        while (node && node !== root) {
            if (node.nodeType === Node.ELEMENT_NODE && blockTags.has(node.tagName)) return node;
            node = node.parentElement;
        }
        return null;
    }, [editorRef]);

    const recomputeActiveStyles = useCallback(() => {
        if (!isSelectionInsideEditor()) return;
        const next = {
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            strikethrough: document.queryCommandState('strikethrough'),
            justifyLeft: document.queryCommandState('justifyLeft'),
            justifyCenter: document.queryCommandState('justifyCenter'),
            justifyRight: document.queryCommandState('justifyRight'),
            justifyFull: document.queryCommandState('justifyFull'),
            insertUnorderedList: document.queryCommandState('insertUnorderedList'),
            insertOrderedList: document.queryCommandState('insertOrderedList'),
            subscript: document.queryCommandState('subscript'),
            superscript: document.queryCommandState('superscript'),
        };
        setActiveStyles((prev) => (shallowEqual(prev, next) ? prev : next));

        const currentBlock = getCurrentBlock();
        const rawTag = currentBlock ? currentBlock.tagName.toLowerCase() : 'p';
        const derivedHeading = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(rawTag) ? rawTag : 'p';
        setActiveHeading(derivedHeading);

        const activeElement = getSelectionElement();
        if (!activeElement) return;
        const computed = window.getComputedStyle(activeElement);

        const derivedFontFamily = computed.fontFamily?.split(',')[0]?.replace(/["']/g, '').trim();
        if (derivedFontFamily) setActiveFont((p) => (p === derivedFontFamily ? p : derivedFontFamily));

        const derivedFontSize = clampFontSizeValue(computed.fontSize);
        setActiveFontSize((p) => (p === derivedFontSize ? p : derivedFontSize));
        setCustomFontSizeInput((p) => {
            const nextVal = String(parseInt(derivedFontSize, 10));
            return p === nextVal ? p : nextVal;
        });

        const derivedColor = rgbStringToHex(computed.color);
        if (derivedColor) setActiveColor((p) => (p === derivedColor ? p : derivedColor));

        const rawLineHeight = computed.lineHeight;
        if (rawLineHeight && rawLineHeight !== 'normal') {
            const fontPx = Number.parseFloat(computed.fontSize);
            const linePx = Number.parseFloat(rawLineHeight);
            const ratio = (Number.isFinite(fontPx) && fontPx > 0 && Number.isFinite(linePx))
                ? linePx / fontPx
                : Number.parseFloat(rawLineHeight);
            if (Number.isFinite(ratio)) {
                const nearest = LINE_SPACING_OPTIONS.reduce((best, opt) =>
                    Math.abs(Number(opt) - ratio) < Math.abs(Number(best) - ratio) ? opt : best,
                LINE_SPACING_OPTIONS[0]);
                setLineSpacing((p) => (p === nearest ? p : nearest));
            }
        }
    }, [isSelectionInsideEditor, getSelectionElement, getCurrentBlock]);

    const runCommand = useCallback((command, val = null) => {
        const root = editorRef.current;
        if (!root) return;

        // For list/indent commands we must guarantee focus + a valid selection
        const isListCommand = [
            'insertUnorderedList',
            'insertOrderedList',
            'indent',
            'outdent',
        ].includes(command);

        root.focus({ preventScroll: true });

        // Try to restore saved selection first
        const range = savedRangeRef.current;
        const sel = window.getSelection();

        if (range && root.contains(range.commonAncestorContainer)) {
            // Saved range is valid — restore it
            sel.removeAllRanges();
            sel.addRange(range);
        } else if (isListCommand) {
            // No valid saved range: place cursor at end of editor so the
            // list command has a valid anchor point inside the contentEditable
            const fallback = document.createRange();
            fallback.selectNodeContents(root);
            fallback.collapse(false);
            sel.removeAllRanges();
            sel.addRange(fallback);
            savedRangeRef.current = fallback.cloneRange();
        } else {
            restoreSelection();
        }

        document.execCommand(command, false, val);
        saveSelection();
        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const toggleBold = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();
        document.execCommand('styleWithCSS', false, false);
        document.execCommand('bold', false, null);
        saveSelection();
        
        // Normalize bold <b> to <strong> inline
        const boldNodes = root.querySelectorAll('b');
        boldNodes.forEach((node) => {
            const strong = document.createElement('strong');
            for (const attr of node.attributes) strong.setAttribute(attr.name, attr.value);
            while (node.firstChild) strong.appendChild(node.firstChild);
            node.parentNode?.replaceChild(strong, node);
        });

        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const applyInlineHeading = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();
        const sel = window.getSelection();
        if (!sel.rangeCount || sel.isCollapsed) return;
        const range = sel.getRangeAt(0);
        const span = document.createElement('span');
        span.style.fontWeight = 'bold';
        span.style.fontSize = '1.5em';
        try {
            range.surroundContents(span);
        } catch {
            document.execCommand('fontSize', false, '5');
            document.execCommand('bold', false, null);
        }
        saveSelection();
        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const applyBlockHeading = useCallback((tag) => {
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();

        // BUG-06 fix: always use execCommand('formatBlock') so real semantic
        // heading elements (<h1>–<h6>, <p>) are created, not <span> wrappers.
        // The span approach broke accessibility checks and SEO semantics.
        document.execCommand('formatBlock', false, `<${tag}>`);

        saveSelection();
        handleInput?.();
        const lowerTag = tag.toLowerCase();
        const derivedHeading = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(lowerTag) ? lowerTag : 'p';
        setActiveHeading(derivedHeading);
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const setFontSize = useCallback((size) => {
        const normalized = clampFontSizeValue(size);
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();
        const sel = window.getSelection();

        if (!sel || !sel.rangeCount) {
            root.style.fontSize = normalized;
        } else if (sel.isCollapsed) {
            // BUG-11 fix: instead of injecting a zero-width space character,
            // store the desired font size on the editor root as a data attribute
            // and apply it on the next input event via a one-shot listener.
            root.dataset.pendingFontSize = normalized;
            const applyOnNextInput = () => {
                const pending = root.dataset.pendingFontSize;
                if (!pending) return;
                delete root.dataset.pendingFontSize;
                const s = window.getSelection();
                if (!s || !s.rangeCount) return;
                const r = s.getRangeAt(0);
                if (r.collapsed) return;
                document.execCommand('styleWithCSS', false, true);
                document.execCommand('fontSize', false, '4'); // placeholder
                // Wrap newly typed chars in a span with the correct size
                const span = document.createElement('span');
                span.style.fontSize = pending;
                try {
                    span.appendChild(r.extractContents());
                    r.insertNode(span);
                } catch { /* ignore */ }
                document.execCommand('styleWithCSS', false, false);
            };
            root.addEventListener('input', applyOnNextInput, { once: true });
        } else {
            const range = sel.getRangeAt(0);
            const span = document.createElement('span');
            span.style.fontSize = normalized;
            try {
                span.appendChild(range.extractContents());
                range.insertNode(span);

                const newRange = document.createRange();
                newRange.selectNodeContents(span);
                sel.removeAllRanges();
                sel.addRange(newRange);
                savedRangeRef.current = newRange.cloneRange();
            } catch (err) {
                document.execCommand('styleWithCSS', false, false);
                document.execCommand('fontSize', false, '4');
            }
        }

        saveSelection();
        setActiveFontSize(normalized);
        setCustomFontSizeInput(String(parseInt(normalized, 10)));
        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const applyCustomFontSize = useCallback(() => {
        setFontSize(customFontSizeInput);
    }, [setFontSize, customFontSizeInput]);

    const updateFontSizeByStep = useCallback((delta) => {
        const current = parseInt(activeFontSize, 10) || 16;
        setFontSize(`${Math.max(8, Math.min(120, current + delta))}px`);
    }, [activeFontSize, setFontSize]);

    const setLineSpacingValue = useCallback((nextValue) => {
        const normalized = String(nextValue);
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();
        const sel = window.getSelection();
        let applied = false;
        const blockSelector = 'p, div, li, blockquote, h1, h2, h3, h4, h5, h6, pre, td, th';
        if (sel.rangeCount) {
            const range = sel.getRangeAt(0);
            root.querySelectorAll(blockSelector).forEach((node) => {
                try {
                    if (range.intersectsNode(node)) {
                        node.style.lineHeight = normalized;
                        applied = true;
                    }
                } catch { /* ignore */ }
            });
        }
        if (!applied) {
            const block = getCurrentBlock();
            if (block) { block.style.lineHeight = normalized; applied = true; }
        }
        if (!applied) root.style.lineHeight = normalized;

        saveSelection();
        setLineSpacing(normalized);
        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, getCurrentBlock, handleInput]);

    const setFontFamily = useCallback((font) => {
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });
        restoreSelection();
        document.execCommand('fontName', false, font);
        saveSelection();
        setActiveFont(font);
        handleInput?.();
    }, [editorRef, restoreSelection, saveSelection, handleInput]);

    const handleColorPick = useCallback((color) => {
        runCommand('foreColor', color);
        setActiveColor(color);
    }, [runCommand]);

    return {
        savedRangeRef,
        activeStyles,
        activeColor,
        activeFont,
        activeFontSize,
        customFontSizeInput,
        setCustomFontSizeInput,
        lineSpacing,
        activeHeading,
        setActiveStyles,
        setActiveHeading,
        isSelectionInsideEditor,
        saveSelection,
        restoreSelection,
        getSelectionElement,
        getCurrentBlock,
        recomputeActiveStyles,
        runCommand,
        toggleBold,
        applyInlineHeading,
        applyBlockHeading,
        setFontSize,
        applyCustomFontSize,
        updateFontSizeByStep,
        setLineSpacingValue,
        setFontFamily,
        handleColorPick,
    };
};
export default useSelection;
