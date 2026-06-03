import React, { memo } from 'react';
import { X } from 'lucide-react';

export const HistorySlider = ({
    isOpen,
    historyLen,
    historyIdx,
    onChange,
    onClose,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed md:absolute top-16 md:top-[110px] left-1/2 -translate-x-1/2 z-[20] bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 w-[min(24rem,calc(100vw-1rem))]">
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold text-gray-800">Version history</span>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-1 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close"
                >
                    <X size={16} />
                </button>
            </div>
            <input
                type="range"
                min={0}
                max={Math.max(0, historyLen - 1)}
                value={historyIdx}
                onChange={(e) => onChange(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600 cursor-pointer"
                aria-label="Version history slider"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1 font-medium">
                <span>Earliest</span>
                <span>Latest</span>
            </div>
            <div className="mt-2 text-center text-xs text-gray-500 font-semibold bg-gray-50 py-1.5 rounded-xl border border-gray-100/50">
                Version {historyIdx + 1} of {historyLen}
            </div>
        </div>
    );
};

export default memo(HistorySlider);
