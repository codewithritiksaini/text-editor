import React, { memo } from 'react';

// BUG-09 fix: added darkMode prop so text and hover colors work in dark mode
export const MenuItem = ({
    onSelect,
    danger,
    darkMode,
    children,
}) => {
    return (
        <button
            type="button"
            role="menuitem"
            onMouseDown={(e) => { e.preventDefault(); onSelect?.(); }}
            className={`block w-full text-left px-3 py-2 text-sm rounded-lg cursor-pointer font-medium transition-colors ${
                danger
                    ? 'text-red-500 hover:bg-red-500/10 font-semibold'
                    : darkMode
                        ? 'text-gray-200 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-100'
            }`}
        >
            {children}
        </button>
    );
};

export default memo(MenuItem);
