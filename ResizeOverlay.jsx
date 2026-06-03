import React, { memo } from 'react';
import { Trash2 } from 'lucide-react';

export const ResizeOverlay = React.forwardRef(function ResizeOverlay({
    element,
    resizing,
    onStart,
    onDelete,
}, ref) {
    if (!element) return null;

    // BUG-07 fix: use getBoundingClientRect relative to the nearest positioned
    // parent so position stays correct even when the editor content is scrolled.
    const elRect = element.getBoundingClientRect();
    const parentRect = element.offsetParent
        ? element.offsetParent.getBoundingClientRect()
        : { left: 0, top: 0 };

    const style = {
        left: elRect.left - parentRect.left,
        top: elRect.top - parentRect.top,
        width: elRect.width,
        height: elRect.height,
        transition: resizing ? 'none' : 'all 0.1s',
    };

    return (
        <div
            ref={ref}
            className="absolute pointer-events-none border-2 border-gray-700 z-[15]"
            style={style}
        >
            <div
                onMouseDown={(e) => onStart(e, 'se')}
                className="absolute bottom-[-6px] right-[-6px] w-3 h-3 bg-gray-800 rounded-full cursor-se-resize pointer-events-auto shadow-md border-2 border-white"
            />
            <div
                onMouseDown={(e) => onStart(e, 'sw')}
                className="absolute bottom-[-6px] left-[-6px] w-3 h-3 bg-gray-800 rounded-full cursor-sw-resize pointer-events-auto shadow-md border-2 border-white"
            />
            <div
                onMouseDown={(e) => onStart(e, 'e')}
                className="absolute top-1/2 right-[-5px] -translate-y-1/2 w-2.5 h-6 bg-gray-800 rounded-full cursor-e-resize pointer-events-auto shadow-md border-2 border-white"
            />
            <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-[10px] font-bold rounded-md shadow-lg pointer-events-auto flex items-center gap-2">
                <span>{Math.round(element.offsetWidth)} × {Math.round(element.offsetHeight)}</span>
                <button
                    type="button"
                    onClick={onDelete}
                    className="hover:text-red-300 cursor-pointer"
                    aria-label="Delete element"
                >
                    <Trash2 size={12} />
                </button>
            </div>
        </div>
    );
});

export default memo(ResizeOverlay);
