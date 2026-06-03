'use client';

import React, {
    memo,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { useEditorHistory } from './hooks/useEditorHistory';
import { useSelection } from './hooks/useSelection';
import { useFileHandlers } from './hooks/useFileHandlers';

import Toolbar from './Toolbar';
import ResizeOverlay from './ResizeOverlay';
import LinkModal from './dialogs/LinkModal';
import EmbedModal from './dialogs/EmbedModal';
import HistorySlider from './dialogs/HistorySlider';
import HelpModal from './dialogs/HelpModal';
import AccessibilityPanel from './dialogs/AccessibilityPanel';

import {
    escapeHtml,
    sanitizeHtml,
    extractYoutubeId,
    sanitizeHttpUrl,
    cleanWordHtml,
} from './utils/sanitizer';
import { SHORTCUTS } from './utils/constants';

import './styles.css';

// Simple requestAnimationFrame callback scheduler
const useRafCallback = (fn) => {
    const frame = useRef(0);
    useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);
    return useCallback((...args) => {
        if (frame.current) cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => fn(...args));
    }, [fn]);
};

export const BimiEditor = ({
    value,
    onChange,
    placeholder = 'Start typing your masterpiece...',
    className = '',
    darkMode = false,
    onFileAttach = undefined,
}) => {
    /* ---------- refs ---------- */
    const editorRef = useRef(null);
    const containerRef = useRef(null);
    const toolbarRef = useRef(null);
    const resizeOverlayRef = useRef(null);
    const savedRangeRef = useRef(null);
    const lastEmittedHtmlRef = useRef(value || '');
    const initializedRef = useRef(false);
    const selectedElementRef = useRef(null);
    const savedLinkNodeRef = useRef(null);

    /* ---------- state ---------- */
    const [htmlMode, setHtmlMode] = useState(false);
    const [isFullscreen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [stats, setStats] = useState({ words: 0, chars: 0, readingTime: 0 });
    const [confidentialMode, setConfidentialMode] = useState(false);
    const [signatureText, setSignatureText] = useState('Best regards,\nTeam');
    const [accessibilityWarnings, setAccessibilityWarnings] = useState([]);
    const [showAccessibilityPanel, setShowAccessibilityPanel] = useState(false);
    const [showHelp, setShowHelp] = useState(false);
    const [showEmbedModal, setShowEmbedModal] = useState(false);
    const [embedUrl, setEmbedUrl] = useState('');
    const [embedType, setEmbedType] = useState('youtube');
    const [showHistorySlider, setShowHistorySlider] = useState(false);
    const [popup, setPopup] = useState(null); 
    const [selectedElement, setSelectedElement] = useState(null);
    const [resizing, setResizing] = useState(false);
    const [showFormattingBar, setShowFormattingBar] = useState(true);

    /* ---------- callbacks & input ---------- */
    const computeStats = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        const text = (root.textContent || '').trim();
        const chars = text.length;
        const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
        const readingTime = Math.ceil(words / 200);
        setStats({ words, chars, readingTime });
    }, []);

    const emitChange = useCallback((html) => {
        if (html === lastEmittedHtmlRef.current) return;
        lastEmittedHtmlRef.current = html;
        if (typeof onChange === 'function') {
            try { onChange(html); } catch (err) { console.error('onChange failed', err); }
        }
    }, [onChange]);

    const handleInput = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        emitChange(root.innerHTML);
        computeStats();
        commitSnapshotDebounced();
    }, [emitChange, computeStats]);

    /* ---------- history hook ---------- */
    const history = useEditorHistory(editorRef, value, handleInput);
    const {
        stack: historyStack,
        index: historyIdx,
        canUndo,
        canRedo,
        undo,
        redo,
        jumpToHistory,
        commitSnapshot,
        commitSnapshotDebounced,
    } = history;

    /* ---------- selection hook ---------- */
    const selection = useSelection(editorRef, handleInput);
    const {
        activeHeading,
        activeStyles,
        activeColor,
        activeFont,
        activeFontSize,
        customFontSizeInput,
        setCustomFontSizeInput,
        lineSpacing,
        isSelectionInsideEditor,
        saveSelection,
        restoreSelection,
        getSelectionElement,
        recomputeActiveStyles,
        runCommand,
        toggleBold,
        applyBlockHeading,
        applyInlineHeading,
        setFontSize,
        applyCustomFontSize,
        updateFontSizeByStep,
        setLineSpacingValue,
        setFontFamily,
        handleColorPick,
    } = selection;

    const [isCtrlPressed, setIsCtrlPressed] = useState(false);
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [linkModalData, setLinkModalData] = useState({
        url: '',
        text: '',
        openInNewTab: true,
        underline: true,
        isEditing: false,
    });

    const getActiveLinkNode = useCallback(() => {
        const root = editorRef.current;
        if (!root) return null;
        const sel = window.getSelection();
        if (!sel?.rangeCount) return null;
        let node = sel.getRangeAt(0).startContainer;
        if (!node) return null;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
        while (node && node !== root) {
            if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'A') {
                return node;
            }
            node = node.parentNode;
        }
        return null;
    }, [editorRef]);

    const showLinkPrompt = useCallback(() => {
        saveSelection();
        const activeLinkNode = getActiveLinkNode();
        savedLinkNodeRef.current = activeLinkNode;
        
        let url = '';
        let text = '';
        let openInNewTab = true;
        let underline = true;
        
        if (activeLinkNode) {
            url = activeLinkNode.getAttribute('href') || '';
            text = activeLinkNode.textContent || '';
            openInNewTab = activeLinkNode.getAttribute('target') === '_blank';
            underline = activeLinkNode.style.textDecoration !== 'none';
        } else {
            const range = selection.savedRangeRef.current;
            text = range ? range.toString() : '';
        }
        
        setLinkModalData({
            url,
            text,
            openInNewTab,
            underline,
            isEditing: !!activeLinkNode,
        });
        setShowLinkModal(true);
    }, [saveSelection, getActiveLinkNode, selection.savedRangeRef]);

    const handleLinkModalSubmit = useCallback((data) => {
        const { url, text, openInNewTab, underline, isEditing } = data;
        const root = editorRef.current;
        if (!root) return;
        
        setShowLinkModal(false);
        root.focus({ preventScroll: true });
        restoreSelection();
        
        const safeUrl = sanitizeHttpUrl(url);
        if (!safeUrl) return;
        
        const range = selection.savedRangeRef.current;
        if (!range) return;
        
        if (isEditing && savedLinkNodeRef.current) {
            const linkNode = savedLinkNodeRef.current;
            linkNode.setAttribute('href', safeUrl);
            if (openInNewTab) {
                linkNode.setAttribute('target', '_blank');
                linkNode.setAttribute('rel', 'noopener noreferrer');
            } else {
                linkNode.removeAttribute('target');
                linkNode.removeAttribute('rel');
            }
            if (underline) {
                linkNode.style.textDecoration = '';
            } else {
                linkNode.style.textDecoration = 'none';
            }
            if (text !== undefined && text !== linkNode.textContent) {
                linkNode.textContent = text;
            }
        } else {
            const a = document.createElement('a');
            a.setAttribute('href', safeUrl);
            if (openInNewTab) {
                a.setAttribute('target', '_blank');
                a.setAttribute('rel', 'noopener noreferrer');
            }
            if (!underline) {
                a.style.textDecoration = 'none';
            }
            
            const linkText = text || safeUrl;
            a.textContent = linkText;
            
            try {
                range.deleteContents();
                range.insertNode(a);
                
                const nextRange = document.createRange();
                nextRange.setStartAfter(a);
                nextRange.collapse(true);
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(nextRange);
                selection.savedRangeRef.current = nextRange.cloneRange();
            } catch (err) {
                runCommand('createLink', safeUrl);
            }
        }
        
        handleInput();
        commitSnapshot();
    }, [restoreSelection, runCommand, handleInput, commitSnapshot, selection.savedRangeRef]);

    const handleUnlink = useCallback(() => {
        setShowLinkModal(false);
        const root = editorRef.current;
        if (!root) return;
        
        root.focus({ preventScroll: true });
        restoreSelection();
        
        if (savedLinkNodeRef.current) {
            const linkNode = savedLinkNodeRef.current;
            const parent = linkNode.parentNode;
            if (parent) {
                while (linkNode.firstChild) {
                    parent.insertBefore(linkNode.firstChild, linkNode);
                }
                linkNode.remove();
            }
        } else {
            document.execCommand('unlink');
        }
        
        handleInput();
        commitSnapshot();
    }, [restoreSelection, handleInput, commitSnapshot]);


    /* ---------- file upload hook ---------- */
    const fileHandlers = useFileHandlers(editorRef, runCommand, onFileAttach);
    const {
        fileInputRef,
        attachmentInputRef,
        isDragOver,
        setIsDragOver,
        handleImageUpload,
        handleAttachmentUpload,
        handleDrop,
        handleDragOver,
        handleDragLeave,
    } = fileHandlers;

    /* ---------- special actions ---------- */
    const insertSpecialChar = useCallback((char) => {
        // BUG-04 fix: was `insertSpecialChar => runCommand(...)` which returned
        // a new function instead of calling it. Now calls runCommand directly.
        runCommand('insertHTML', escapeHtml(char));
        setPopup(null);
    }, [runCommand]);

    const insertEmoji = useCallback((emoji) => {
        runCommand('insertHTML', emoji);
        // BUG-14 fix: close popup in next frame after command to avoid
        // React state batching race where popup stays open
        requestAnimationFrame(() => setPopup(null));
    }, [runCommand]);

    const insertHR = useCallback(() => runCommand('insertHorizontalRule'), [runCommand]);
    const insertBlockquote = useCallback(() => runCommand('formatBlock', '<blockquote>'), [runCommand]);
    const insertCodeBlock = useCallback(() => runCommand('formatBlock', '<pre>'), [runCommand]);

    const insertEmbed = useCallback(() => {
        let html = '';
        if (embedType === 'youtube') {
            const id = extractYoutubeId(embedUrl);
            if (id) {
                html = `<iframe width="560" height="315" src="https://www.youtube.com/embed/${encodeURIComponent(id)}" frameborder="0" allowfullscreen></iframe>`;
            }
        } else if (embedType === 'twitter') {
            const safeUrl = sanitizeHttpUrl(embedUrl);
            if (safeUrl) {
                html = `<blockquote class="twitter-tweet"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safeUrl)}</a></blockquote>`;
            }
        }
        if (html) {
            const cleaned = sanitizeHtml(html);
            if (cleaned) runCommand('insertHTML', cleaned);
        }
        setShowEmbedModal(false);
        setEmbedUrl('');
    }, [embedType, embedUrl, runCommand]);

    const exportToPDF = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        const content = sanitizeHtml(root.innerHTML);
        const win = window.open('', '_blank', 'noopener,noreferrer');
        if (!win) return;
        // BUG-15 fix: Added ul, ol, li styles so list bullets/numbers render in PDF
        win.document.write(`<!doctype html><html><head><title>Export</title>
<style>body{font-family:Arial,sans-serif;padding:2rem;color:#111;line-height:1.6;}
img{max-width:100%;height:auto;}
table{border-collapse:collapse;width:100%;}
td,th{border:1px solid #ddd;padding:8px;}
blockquote{border-left:4px solid #94a3b8;padding-left:1rem;color:#475569;font-style:italic;}
pre{background:#0f172a;color:#e2e8f0;padding:1rem;border-radius:8px;overflow:auto;}
ul{list-style-type:disc;margin-left:2rem;padding-left:1rem;margin-bottom:1rem;}
ol{list-style-type:decimal;margin-left:2rem;padding-left:1rem;margin-bottom:1rem;}
ul ul,ol ul{list-style-type:circle;margin-left:1.5rem;}
ul ul ul,ol ol ul{list-style-type:square;margin-left:1.5rem;}
ol ol{list-style-type:lower-alpha;margin-left:1.5rem;}
li{margin-bottom:0.25rem;}
</style></head><body>${content}</body></html>`);
        win.document.close();
        win.focus();
        setTimeout(() => { try { win.print(); } catch { /* ignore */ } }, 50);
    }, []);

    const checkAccessibility = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        const warnings = [];
        root.querySelectorAll('img').forEach((img, i) => {
            if (!img.getAttribute('alt')) warnings.push(`Image ${i + 1} is missing alt text.`);
        });
        if (root.querySelectorAll('h1, h2, h3').length === 0) {
            warnings.push('No headings found. Consider adding headings for structure.');
        }
        root.querySelectorAll('a').forEach((a, i) => {
            const t = (a.textContent || '').trim();
            if (!t || /^click here$|^here$|^link$/i.test(t)) {
                warnings.push(`Link ${i + 1} has non-descriptive text ("${t || '∅'}").`);
            }
        });
        setAccessibilityWarnings(warnings);
        setShowAccessibilityPanel(true);
    }, []);

    /* ---------- resizer ---------- */
    const startResize = useCallback((e, direction) => {
        e.preventDefault();
        e.stopPropagation();
        const target = selectedElementRef.current;
        if (!target) return;
        setResizing(true);
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = target.offsetWidth;
        const startHeight = target.offsetHeight;
        const aspectRatio = startHeight > 0 ? startWidth / startHeight : 1;
        const isImage = target.tagName === 'IMG';

        const onMove = (mv) => {
            const dx = mv.clientX - startX;
            const dy = mv.clientY - startY;
            let w = startWidth;
            let h = startHeight;
            if (direction.includes('e')) w = Math.max(40, startWidth + dx);
            if (direction.includes('w')) w = Math.max(40, startWidth - dx);
            if (direction.includes('s')) h = Math.max(40, startHeight + dy);
            target.style.width = `${w}px`;
            if (isImage) {
                target.style.height = direction.includes('s') ? `${h}px` : `${Math.round(w / aspectRatio)}px`;
            } else if (direction.includes('s')) {
                target.style.height = `${h}px`;
            }
        };
        const onUp = () => {
            setResizing(false);
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            handleInput();
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    }, [handleInput]);

    const clearEditorContent = useCallback(() => {
        const root = editorRef.current;
        if (!root) return;
        root.innerHTML = '';
        root.focus({ preventScroll: true });
        handleInput();
        commitSnapshot();
    }, [handleInput, commitSnapshot]);

    const helpMeWrite = useCallback(() => {
        const topic = window.prompt('What do you want to write about?');
        if (!topic) return;
        const safeTopic = escapeHtml(topic);
        const draft = `<p><strong>Subject:</strong> ${safeTopic}</p><p>Hello,</p><p>I hope you are doing well.</p><p>I am writing regarding ${safeTopic.toLowerCase()}.</p><p>Best regards,</p>`;
        runCommand('insertHTML', sanitizeHtml(draft));
    }, [runCommand]);

    const insertDriveLink = useCallback(() => {
        const rawUrl = window.prompt('Paste Google Drive file link:');
        const safeUrl = sanitizeHttpUrl(rawUrl);
        if (!safeUrl) return;
        const label = window.prompt('Link text (optional):', 'Google Drive file') || 'Google Drive file';
        const html = `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
        runCommand('insertHTML', sanitizeHtml(html));
    }, [runCommand]);

    const toggleConfidential = useCallback(() => setConfidentialMode((p) => !p), []);

    const insertSignature = useCallback(() => {
        const next = window.prompt('Enter signature text:', signatureText);
        if (!next) return;
        setSignatureText(next);
        const safe = next.split('\n').map(escapeHtml).join('<br>');
        runCommand('insertHTML', `<p><br></p><p>${safe}</p>`);
    }, [signatureText, runCommand]);

    const handleEditorClick = useCallback((e) => {
        let node = e.target;
        while (node && node !== editorRef.current) {
            if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'A') {
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    e.stopPropagation();
                    const href = node.getAttribute('href');
                    if (href) {
                        window.open(href, '_blank', 'noopener,noreferrer');
                    }
                }
                break;
            }
            node = node.parentNode;
        }
    }, []);

    /* ---------- effects & key events ---------- */
    useLayoutEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;
        const root = editorRef.current;
        if (!root) return;
        const initial = value || '<p><br></p>';
        root.innerHTML = initial;
        lastEmittedHtmlRef.current = initial;
        computeStats();
    }, [value, computeStats]);

    useEffect(() => {
        const root = editorRef.current;
        if (!root) return;
        if (value === undefined) return;
        if (value === lastEmittedHtmlRef.current) return;
        if (value === root.innerHTML) return;
        if (document.activeElement === root) return;
        root.innerHTML = value || '';
        lastEmittedHtmlRef.current = value || '';
        computeStats();
    }, [value, computeStats]);

    const scheduleStyleSync = useRafCallback(recomputeActiveStyles);

    useEffect(() => {
        const onSelectionChange = () => {
            if (!isSelectionInsideEditor()) return;
            saveSelection();
            scheduleStyleSync();
        };
        document.addEventListener('selectionchange', onSelectionChange);
        return () => document.removeEventListener('selectionchange', onSelectionChange);
    }, [isSelectionInsideEditor, saveSelection, scheduleStyleSync]);

    useEffect(() => {
        const onPointerDown = (e) => {
            const insideContainer = containerRef.current?.contains(e.target);
            const insideToolbar = toolbarRef.current?.contains(e.target);
            const insideResizeOverlay = resizeOverlayRef.current?.contains(e.target);

            if (!insideContainer) {
                setPopup(null);
                setSelectedElement(null);
                return;
            }
            if (!insideToolbar && !insideResizeOverlay) setPopup(null);

            if (editorRef.current?.contains(e.target)) {
                if (e.target.tagName === 'IMG' || e.target.tagName === 'TABLE') {
                    setSelectedElement(e.target);
                } else if (!insideResizeOverlay) {
                    setSelectedElement(null);
                }
            }
        };
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setPopup(null);
                setSelectedElement(null);
                setShowHelp(false);
                setShowEmbedModal(false);
                setShowAccessibilityPanel(false);
                setShowHistorySlider(false);
            }
        };
        const onWinResize = () => {
            setPopup(null);
            setSelectedElement(null);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', onWinResize);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onWinResize);
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Control' || e.key === 'Meta') {
                setIsCtrlPressed(true);
            }
        };
        const handleKeyUp = (e) => {
            if (e.key === 'Control' || e.key === 'Meta') {
                setIsCtrlPressed(false);
            }
        };
        const handleBlur = () => {
            setIsCtrlPressed(false);
        };
        window.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('keyup', handleKeyUp, true);
        window.addEventListener('blur', handleBlur);
        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('keyup', handleKeyUp, true);
            window.removeEventListener('blur', handleBlur);
        };
    }, []);

    useEffect(() => {
        try {
            document.execCommand('defaultParagraphSeparator', false, 'p');
        } catch (e) {
            console.warn('defaultParagraphSeparator not supported', e);
        }
    }, []);

    useEffect(() => { selectedElementRef.current = selectedElement; }, [selectedElement]);

    const handleKeyDown = useCallback((e) => {
        // ── Tab inside a list → indent / outdent ──────────────────────────
        if (e.key === 'Tab') {
            const sel = window.getSelection();
            if (sel && sel.rangeCount) {
                // Check if cursor is inside a list item
                let node = sel.getRangeAt(0).startContainer;
                if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
                let inList = false;
                let cur = node;
                const editorRoot = editorRef.current;
                while (cur && cur !== editorRoot) {
                    if (cur.tagName === 'LI') { inList = true; break; }
                    cur = cur.parentElement;
                }
                if (inList) {
                    e.preventDefault();
                    if (e.shiftKey) {
                        runCommand('outdent');
                    } else {
                        runCommand('indent');
                    }
                    return;
                }
            }
        }

        if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
            const sel = window.getSelection();
            if (sel && sel.rangeCount) {
                const range = sel.getRangeAt(0);
                const block = selection.getCurrentBlock();
                if (block && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(block.tagName)) {
                    const isAtEnd = (range.startContainer === block && range.startOffset === block.childNodes.length) ||
                                    (range.startContainer.nodeType === Node.TEXT_NODE && 
                                     range.startContainer === block.lastChild && 
                                     range.startOffset === range.startContainer.textContent.length);
                    
                    if (isAtEnd) {
                        e.preventDefault();
                        const p = document.createElement('p');
                        p.innerHTML = '<br>';
                        if (block.nextSibling) {
                            block.parentNode.insertBefore(p, block.nextSibling);
                        } else {
                            block.parentNode.appendChild(p);
                        }
                        
                        const newRange = document.createRange();
                        newRange.setStart(p, 0);
                        newRange.collapse(true);
                        sel.removeAllRanges();
                        sel.addRange(newRange);
                        
                        handleInput();
                        commitSnapshot();
                        return;
                    }
                }
            }
        }

        if (!(e.ctrlKey || e.metaKey)) return;
        const key = e.key.toLowerCase();

        // BUG-08 fix: implement Ctrl+Shift shortcuts listed in Help Modal
        if (e.shiftKey) {
            switch (key) {
                case '7': e.preventDefault(); runCommand('insertOrderedList'); return;
                case '8': e.preventDefault(); runCommand('insertUnorderedList'); return;
                case '9': e.preventDefault(); insertBlockquote(); return;
                case 'c': e.preventDefault(); insertCodeBlock(); return;
                case 'h': e.preventDefault(); insertHR(); return;
                case 'z': e.preventDefault(); redo(); return;
                case 's': e.preventDefault(); commitSnapshot(); return;
                default: break;
            }
        }

        switch (key) {
            case 'b': e.preventDefault(); toggleBold(); break;
            case 'i': e.preventDefault(); runCommand('italic'); break;
            case 'u': e.preventDefault(); runCommand('underline'); break;
            case 'z': e.preventDefault(); if (e.shiftKey) redo(); else undo(); break;
            case 'y': e.preventDefault(); redo(); break;
            case 'k': e.preventDefault(); showLinkPrompt(); break;
            case 's': if (e.shiftKey) { e.preventDefault(); commitSnapshot(); } break;
            default: break;
        }
    }, [toggleBold, runCommand, undo, redo, showLinkPrompt, commitSnapshot, handleInput, selection, editorRef, insertBlockquote, insertCodeBlock, insertHR]);

    const handlePaste = useCallback((e) => {
        e.preventDefault();
        const cd = e.clipboardData;
        if (!cd) return;
        const html = cd.getData('text/html');
        const text = cd.getData('text/plain');
        const root = editorRef.current;
        if (!root) return;
        root.focus({ preventScroll: true });

        if (html) {
            const cleaned = sanitizeHtml(cleanWordHtml(html));
            if (cleaned) {
                document.execCommand('insertHTML', false, cleaned);
                handleInput();
                return;
            }
        }
        if (text) {
            // BUG-05 fix: wrap each newline-separated paragraph in <p> tags
            // instead of converting newlines to <br>, matching browser paragraph semantics
            const paragraphs = text.split(/\r?\n\r?\n/);
            let safeHtml;
            if (paragraphs.length > 1) {
                safeHtml = paragraphs
                    .map((para) => {
                        const lines = para.split(/\r?\n/).map(escapeHtml).join('<br>');
                        return `<p>${lines}</p>`;
                    })
                    .join('');
            } else {
                // Single paragraph — inline line breaks become <br>
                safeHtml = `<p>${escapeHtml(text).replace(/\r?\n/g, '<br>')}</p>`;
            }
            document.execCommand('insertHTML', false, safeHtml);
            handleInput();
        }
    }, [handleInput]);

    // Dynamically fix any parent overflow hidden styles that break sticky toolbar layout or clip popups
    useLayoutEffect(() => {
        if (!containerRef.current) return;
        const parentsToRestore = [];
        let parent = containerRef.current.parentElement;
        
        while (parent && parent !== document.body) {
            const style = window.getComputedStyle(parent);
            if (
                style.overflow === 'hidden' || 
                style.overflowY === 'hidden' || 
                style.overflowX === 'hidden'
            ) {
                parentsToRestore.push({
                    element: parent,
                    overflow: parent.style.overflow,
                    overflowY: parent.style.overflowY,
                    overflowX: parent.style.overflowX
                });
                parent.style.setProperty('overflow', 'visible', 'important');
                parent.style.setProperty('overflow-y', 'visible', 'important');
                parent.style.setProperty('overflow-x', 'visible', 'important');
            }
            parent = parent.parentElement;
        }
        
        return () => {
            parentsToRestore.forEach(({ element, overflow, overflowY, overflowX }) => {
                try {
                    element.style.overflow = overflow;
                    element.style.overflowY = overflowY;
                    element.style.overflowX = overflowX;
                } catch (e) {
                    // ignore
                }
            });
        };
    }, []);

    /* ---------- styles & derived ---------- */
    const containerStyle = useMemo(() => ({
        minHeight: '400px',
        borderColor: isDragOver ? '#3b82f6' : (isFocused ? '#64748b' : '#e2e8f0'),
        backgroundColor: isDragOver ? '#f0f9ff' : (darkMode ? '#1f2937' : '#ffffff'),
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    }), [isDragOver, isFocused, darkMode]);

    const editorContentStyle = useMemo(() => ({
        minHeight: '360px',
        outline: 'none',
    }), []);

    const showPlaceholder = !htmlMode && !isFocused && (!value || value === '<p><br></p>' || value === '');

    return (
        <div
            ref={containerRef}
            style={containerStyle}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col rounded-3xl border shadow-sm relative overflow-visible ${className} ${isFullscreen ? 'fixed inset-0 z-50 rounded-none border-0 overflow-auto' : ''} ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
        >
            {/* ── Editor content (flex-1, sits above toolbar) ── */}
            <div className={`flex-1 flex flex-col relative ${darkMode ? 'bg-gray-900' : 'bg-white'} ${isFullscreen ? 'p-4 md:p-20' : ''}`}>
                <div className={`relative flex-1 flex flex-col ${isFullscreen ? 'max-w-5xl mx-auto w-full bg-white shadow-2xl rounded-[2rem]' : ''}`}>
                    {confidentialMode && (
                        <div className="mx-4 mt-4 md:mx-6 md:mt-6 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs md:text-sm font-medium" role="status">
                            Confidential mode is ON. Recipients may have restricted forwarding/copying based on final email settings.
                        </div>
                    )}
                    
                    <div
                        ref={editorRef}
                        contentEditable={!htmlMode}
                        suppressContentEditableWarning
                        role="textbox"
                        aria-multiline="true"
                        aria-label="Rich text editor"
                        spellCheck={!htmlMode}
                        onInput={handleInput}
                        onPaste={handlePaste}
                        onKeyDown={handleKeyDown}
                        onClick={handleEditorClick}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => {
                            setIsFocused(false);
                            // Normalize b to strong
                            const root = editorRef.current;
                            if (root) {
                                const boldNodes = root.querySelectorAll('b');
                                boldNodes.forEach((node) => {
                                    const strong = document.createElement('strong');
                                    for (const attr of node.attributes) strong.setAttribute(attr.name, attr.value);
                                    while (node.firstChild) strong.appendChild(node.firstChild);
                                    node.parentNode?.replaceChild(strong, node);
                                });
                            }
                            commitSnapshot();
                        }}
                        className={`editor-content flex-1 p-3 sm:p-4 md:p-14 outline-none text-[14px] sm:text-[15px] md:text-[16px] leading-[1.8] custom-content-styles ${darkMode ? 'text-gray-200 bg-gray-900' : 'text-gray-800 bg-white'} ${htmlMode ? 'font-mono text-[13px] bg-[#1a1a1a] text-[#d4d4d4] p-4 md:p-8' : ''} ${isCtrlPressed ? 'ctrl-pressed' : ''}`}
                        style={editorContentStyle}
                    />

                    {showPlaceholder && (
                        <div className={`absolute top-4 left-4 sm:top-6 sm:left-6 md:top-14 md:left-14 pointer-events-none italic select-none text-sm sm:text-base md:text-lg ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}>
                            {placeholder}
                        </div>
                    )}

                    {selectedElement && !htmlMode && (
                        <ResizeOverlay
                            ref={resizeOverlayRef}
                            element={selectedElement}
                            resizing={resizing}
                            onStart={startResize}
                            onDelete={() => {
                                selectedElement.remove();
                                setSelectedElement(null);
                                handleInput();
                            }}
                        />
                    )}
                </div>
            </div>

            {/* ── Toolbar ── sticky bottom, stays visible while editor is in viewport ── */}
            <Toolbar
                toolbarRef={toolbarRef}
                fileInputRef={fileInputRef}
                attachmentInputRef={attachmentInputRef}
                darkMode={darkMode}
                popup={popup}
                activeHeading={activeHeading}
                activeStyles={activeStyles}
                activeColor={activeColor}
                activeFont={activeFont}
                activeFontSize={activeFontSize}
                customFontSizeInput={customFontSizeInput}
                setCustomFontSizeInput={setCustomFontSizeInput}
                lineSpacing={lineSpacing}
                showFormattingBar={showFormattingBar}
                setShowFormattingBar={setShowFormattingBar}
                confidentialMode={confidentialMode}
                toggleConfidential={toggleConfidential}
                undo={undo}
                redo={redo}
                canUndo={canUndo}
                canRedo={canRedo}
                togglePopup={(id) => setPopup((cur) => (cur === id ? null : id))}
                closeAllPopups={() => setPopup(null)}
                setFontFamily={setFontFamily}
                setFontSize={setFontSize}
                applyCustomFontSize={applyCustomFontSize}
                updateFontSizeByStep={updateFontSizeByStep}
                toggleBold={toggleBold}
                runCommand={runCommand}
                handleColorPick={handleColorPick}
                handleAlign={(align) => runCommand(align)}
                setLineSpacingValue={setLineSpacingValue}
                insertBlockquote={insertBlockquote}
                insertCodeBlock={insertCodeBlock}
                insertHR={insertHR}
                applyInlineHeading={applyInlineHeading}
                applyBlockHeading={applyBlockHeading}
                helpMeWrite={helpMeWrite}
                showLinkPrompt={showLinkPrompt}
                insertEmoji={insertEmoji}
                insertDriveLink={insertDriveLink}
                insertSignature={insertSignature}
                clearEditorContent={clearEditorContent}
                exportToPDF={exportToPDF}
                htmlMode={htmlMode}
                setHtmlMode={setHtmlMode}
                saveToHistoryNow={commitSnapshot}
                setShowHistorySlider={setShowHistorySlider}
                setShowHelp={setShowHelp}
                checkAccessibility={checkAccessibility}
                setShowEmbedModal={setShowEmbedModal}
                handleImageUpload={handleImageUpload}
                handleAttachmentUpload={handleAttachmentUpload}
            />

            <LinkModal
                isOpen={showLinkModal}
                data={linkModalData}
                onChange={setLinkModalData}
                onClose={() => setShowLinkModal(false)}
                onSubmit={handleLinkModalSubmit}
                onUnlink={handleUnlink}
            />

            <EmbedModal
                isOpen={showEmbedModal}
                embedType={embedType}
                setEmbedType={setEmbedType}
                embedUrl={embedUrl}
                setEmbedUrl={setEmbedUrl}
                onClose={() => setShowEmbedModal(false)}
                onSubmit={insertEmbed}
            />

            <HistorySlider
                isOpen={showHistorySlider}
                historyLen={historyStack.length}
                historyIdx={historyIdx}
                onChange={jumpToHistory}
                onClose={() => setShowHistorySlider(false)}
            />

            <HelpModal
                isOpen={showHelp}
                onClose={() => setShowHelp(false)}
            />

            <AccessibilityPanel
                isOpen={showAccessibilityPanel}
                warnings={accessibilityWarnings}
                onClose={() => setShowAccessibilityPanel(false)}
            />
        </div>
    );
};

export default memo(BimiEditor);
