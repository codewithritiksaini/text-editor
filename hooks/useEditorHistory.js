import { useCallback, useEffect, useRef, useState } from 'react';
import { HISTORY_DEBOUNCE_MS, MAX_HISTORY } from '../utils/constants';

export const useEditorHistory = (editorRef, value, handleInput) => {
    // BUG-10 fix: use real state for canUndo/canRedo so React re-renders toolbar
    const [navState, setNavState] = useState({ canUndo: false, canRedo: false });
    const historyRef = useRef({ stack: [value || ''], index: 0, replaying: false });
    const timerRef = useRef(null);

    const syncNavState = useCallback(() => {
        const h = historyRef.current;
        setNavState({
            canUndo: h.index > 0,
            canRedo: h.index < h.stack.length - 1,
        });
    }, []);

    useEffect(() => {
        if (value && historyRef.current.stack.length === 1 && historyRef.current.stack[0] === '') {
            historyRef.current.stack[0] = value;
            syncNavState();
        }
    }, [value, syncNavState]);

    const commitSnapshot = useCallback(() => {
        if (historyRef.current.replaying) return;
        const root = editorRef.current;
        if (!root) return;
        const html = root.innerHTML;
        const h = historyRef.current;
        if (html === h.stack[h.index]) return;

        const nextStack = h.stack.slice(0, h.index + 1);
        nextStack.push(html);
        if (nextStack.length > MAX_HISTORY) nextStack.shift();

        h.stack = nextStack;
        h.index = nextStack.length - 1;
        syncNavState();
    }, [editorRef, syncNavState]);

    const commitSnapshotDebounced = useCallback(() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            commitSnapshot();
        }, HISTORY_DEBOUNCE_MS);
    }, [commitSnapshot]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    // BUG-03 fix: do NOT call handleInput during replay — it triggers
    // commitSnapshotDebounced which corrupts history after undo/redo.
    // Instead, call onChange directly via handleInput ONLY to sync the
    // value prop; commitSnapshot is guarded by replaying flag already.
    const replayFromHistory = useCallback((i) => {
        const h = historyRef.current;
        if (i < 0 || i >= h.stack.length) return;
        h.replaying = true;
        h.index = i;
        const root = editorRef.current;
        if (root) {
            root.innerHTML = h.stack[i];
        }
        // Sync navState synchronously before clearing replaying flag
        syncNavState();
        // Use setTimeout(0) so any queued input events fire first,
        // THEN clear the replaying guard — prevents commitSnapshot from
        // accidentally saving a new snapshot right after undo/redo.
        setTimeout(() => {
            h.replaying = false;
            // Now safe to emit change (won't trigger history commit)
            handleInput?.();
        }, 0);
    }, [editorRef, syncNavState, handleInput]);

    const undo = useCallback(() => {
        replayFromHistory(historyRef.current.index - 1);
    }, [replayFromHistory]);

    const redo = useCallback(() => {
        replayFromHistory(historyRef.current.index + 1);
    }, [replayFromHistory]);

    const jumpToHistory = useCallback((i) => {
        replayFromHistory(i);
    }, [replayFromHistory]);

    const historyStack = historyRef.current.stack;
    const historyIndex = historyRef.current.index;

    return {
        stack: historyStack,
        index: historyIndex,
        canUndo: navState.canUndo,
        canRedo: navState.canRedo,
        undo,
        redo,
        jumpToHistory,
        commitSnapshot,
        commitSnapshotDebounced,
    };
};
export default useEditorHistory;
