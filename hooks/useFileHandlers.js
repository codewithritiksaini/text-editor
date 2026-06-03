import { useCallback, useRef, useState } from 'react';
import { MAX_IMAGE_BYTES } from '../utils/constants';
import { escapeHtml } from '../utils/sanitizer';

export const useFileHandlers = (editorRef, runCommand, onFileAttach) => {
    const fileInputRef = useRef(null);
    const attachmentInputRef = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const insertImageFromFile = useCallback((file, sourceLabel = 'image') => {
        if (!file) return;
        if (!file.type.startsWith('image/')) return;
        if (file.size > MAX_IMAGE_BYTES) {
            window.alert(`Image is too large (max ${MAX_IMAGE_BYTES / 1024 / 1024}MB).`);
            return;
        }
        const altText = escapeHtml(file.name?.replace(/\.[^.]+$/, '') || sourceLabel);
        const reader = new FileReader();
        reader.onload = (evt) => {
            const safeSrc = evt.target?.result;
            if (typeof safeSrc !== 'string' || !safeSrc.startsWith('data:image/')) return;
            const html = `<img src="${safeSrc}" alt="${altText}" style="max-width:100%;" />`;
            runCommand?.('insertHTML', html);
        };
        reader.readAsDataURL(file);
    }, [runCommand]);

    const handleImageUpload = useCallback((e) => {
        const file = e.target.files?.[0];
        insertImageFromFile(file, 'image');
        if (fileInputRef.current) fileInputRef.current.value = '';
    }, [insertImageFromFile]);

    const handleAttachmentUpload = useCallback(async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const safeFileName = escapeHtml(file.name);
        const chip = `<span contenteditable="false" data-attachment="${safeFileName}" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;margin:2px 0;border:1px solid #d1d5db;border-radius:9999px;background:#f8fafc;font-size:13px;color:#1e293b;font-weight:500;">📎 ${safeFileName}</span>&nbsp;`;
        runCommand?.('insertHTML', chip);
        if (typeof onFileAttach === 'function') {
            try { onFileAttach(file); } catch (err) { console.error('onFileAttach failed', err); }
        }
        if (attachmentInputRef.current) attachmentInputRef.current.value = '';
    }, [runCommand, onFileAttach]);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith('image/')) {
            insertImageFromFile(file, 'dropped image');
        }
    }, [insertImageFromFile]);

    // BUG-12 fix: use functional updater instead of reading isDragOver in
    // the closure — keeps handleDragOver stable with no dependency on state.
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragOver((prev) => prev ? prev : true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    return {
        fileInputRef,
        attachmentInputRef,
        isDragOver,
        setIsDragOver,
        insertImageFromFile,
        handleImageUpload,
        handleAttachmentUpload,
        handleDrop,
        handleDragOver,
        handleDragLeave,
    };
};
export default useFileHandlers;
