import React, { memo } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const AccessibilityPanel = ({
    isOpen,
    warnings,
    onClose,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed md:absolute top-16 md:top-[110px] left-1/2 md:left-auto right-auto md:right-4 -translate-x-1/2 md:translate-x-0 z-[20] bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 w-[min(20rem,calc(100vw-1rem))] animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold flex items-center gap-1.5 text-gray-800">
                    <AlertTriangle size={15} className="text-amber-500 shrink-0" />
                    Accessibility check
                </span>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-1 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close"
                >
                    <X size={16} />
                </button>
            </div>
            {warnings.length > 0 ? (
                <ul className="text-xs space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {warnings.map((warn, i) => (
                        <li key={i} className="text-orange-600 font-semibold flex gap-1 items-start leading-relaxed">
                            <span className="shrink-0">⚠️</span>
                            <span>{warn}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-xs text-green-600 font-semibold flex items-center gap-1">
                    <span>✓</span> No accessibility issues found.
                </p>
            )}
        </div>
    );
};

export default memo(AccessibilityPanel);
