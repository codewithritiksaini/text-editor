import React, { memo } from 'react';

export const ToolbarButton = ({
    children,
    active,
    onClick,
    title,
    disabled,
    darkMode = false,
    ariaExpanded,
    ariaHaspopup,
    'aria-expanded': ariaExpandedAlt,
    'aria-haspopup': ariaHaspopupAlt,
}) => {
    return (
        <button
            type="button"
            onMouseDown={(e) => {
                if (disabled) return;
                e.preventDefault();
                onClick?.();
            }}
            disabled={disabled}
            className={`p-1.5 sm:p-2 rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                disabled ? 'opacity-40 cursor-not-allowed' : (active
                ? (darkMode ? 'bg-gray-700 text-white ring-1 ring-gray-500 shadow-inner' : 'bg-gray-200 text-gray-900 ring-1 ring-gray-300 shadow-inner')
                : (darkMode ? 'text-gray-200 hover:bg-gray-600 hover:text-white active:scale-95' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800 active:scale-95'))
            }`}
            title={title}
            aria-label={title}
            aria-expanded={ariaExpanded ?? ariaExpandedAlt}
            aria-haspopup={ariaHaspopup ?? ariaHaspopupAlt}
        >
            {children}
        </button>
    );
};

export default memo(ToolbarButton);
