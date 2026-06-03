import React, { memo, useCallback, useRef, useState } from 'react';
import { normalizeHexColor } from './utils/sanitizer';

// BUG-16 fix: full keyboard accessibility — arrow key navigation + Enter/Space select
export const ColorSwatches = memo(function ColorSwatches({ activeColor, onSelect, colors }) {
    const [customColor, setCustomColor] = useState(() => normalizeHexColor(activeColor) || '#000000');
    const [prevActive, setPrevActive] = useState(activeColor);
    const gridRef = useRef(null);

    if (prevActive !== activeColor) {
        setPrevActive(activeColor);
        setCustomColor(normalizeHexColor(activeColor) || '#000000');
    }

    const applyCustomColor = () => {
        const normalized = normalizeHexColor(customColor);
        if (!normalized) return;
        onSelect(normalized);
    };

    // Arrow-key navigation through color grid
    const handleGridKeyDown = useCallback((e, currentIndex) => {
        const COLS = 5;
        const total = colors.length;
        let nextIndex = currentIndex;

        if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % total;
        else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + total) % total;
        else if (e.key === 'ArrowDown') nextIndex = Math.min(currentIndex + COLS, total - 1);
        else if (e.key === 'ArrowUp') nextIndex = Math.max(currentIndex - COLS, 0);
        else return;

        e.preventDefault();
        const buttons = gridRef.current?.querySelectorAll('[data-color-btn]');
        buttons?.[nextIndex]?.focus();
    }, [colors.length]);

    return (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 mb-2 p-3 w-[min(300px,calc(100vw-1rem))] bg-white border border-gray-200 shadow-[0_24px_50px_rgba(0,0,0,0.18)] rounded-2xl z-[18] ring-1 ring-black/5">
            {/* Hidden auto-focus target so popup steals focus on open */}
            <div tabIndex={-1} className="sr-only" autoFocus />
            <div
                ref={gridRef}
                className="grid grid-cols-5 gap-1.5"
                role="listbox"
                aria-label="Color palette"
            >
                {colors.map((c, i) => (
                    <button
                        key={c}
                        type="button"
                        role="option"
                        aria-selected={activeColor === c}
                        data-color-btn
                        tabIndex={activeColor === c ? 0 : -1}
                        onMouseDown={(e) => { e.preventDefault(); onSelect(c); }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelect(c);
                            } else {
                                handleGridKeyDown(e, i);
                            }
                        }}
                        className={`w-8 h-8 rounded-lg border border-gray-100 transition-all hover:scale-110 hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 ${activeColor === c ? 'ring-2 ring-slate-400 ring-offset-2 scale-110' : ''}`}
                        style={{ backgroundColor: c }}
                        title={c}
                        aria-label={`Apply color ${c}${activeColor === c ? ' (selected)' : ''}`}
                    />
                ))}
            </div>
            <div className="col-span-5 mt-2 pt-2 border-t border-gray-200">
                <div className="grid grid-cols-[2rem_minmax(0,1fr)] sm:grid-cols-[2rem_minmax(0,1fr)_auto] gap-2 items-center">
                    <input
                        type="color"
                        value={normalizeHexColor(customColor) || '#000000'}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="h-8 w-8 rounded border border-gray-300 bg-white cursor-pointer"
                        title="Custom color"
                        aria-label="Pick custom color"
                    />
                    <input
                        type="text"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustomColor(); } }}
                        placeholder="#000000"
                        className="h-8 w-full min-w-0 px-2 text-xs border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-blue-400"
                        aria-label="Hex color value"
                    />
                    <button
                        type="button"
                        onMouseDown={(e) => { e.preventDefault(); applyCustomColor(); }}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyCustomColor(); } }}
                        className="h-8 px-2.5 text-xs rounded-lg bg-blue-600 text-white hover:bg-blue-700 col-span-2 sm:col-span-1 cursor-pointer font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </div>
    );
});

export default ColorSwatches;

