import React, { memo } from 'react';
import { X } from 'lucide-react';
import { SHORTCUTS } from '../utils/constants';

export const HelpModal = ({
    isOpen,
    onClose,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[50]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
            <div className="bg-white rounded-3xl p-5 sm:p-7 w-[min(30rem,calc(100vw-1.5rem))] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Keyboard shortcuts</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-400 hover:text-gray-600"
                        aria-label="Close"
                    >
                        <X size={16} />
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                    {SHORTCUTS.map((item) => (
                        <div key={item.keys} className="flex justify-between items-center py-2 border-b border-gray-100/50">
                            <span className="text-[10px] font-mono font-bold bg-gray-100 px-2 py-1 rounded text-gray-600">{item.keys}</span>
                            <span className="text-xs text-gray-600 font-semibold">{item.desc}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default memo(HelpModal);
