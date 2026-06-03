import React, { memo } from 'react';
import { Link as LinkIcon, Trash2, X } from 'lucide-react';

export const LinkModal = ({
    isOpen,
    data,
    onChange,
    onClose,
    onSubmit,
    onUnlink,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[50]" onClick={onClose} role="dialog" aria-modal="true">
            <div className="bg-white rounded-3xl p-5 sm:p-7 w-[min(30rem,calc(100vw-1.5rem))] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <LinkIcon size={20} className="text-blue-500" />
                        {data.isEditing ? 'Edit Link' : 'Insert Link'}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-400 hover:text-gray-600"
                        aria-label="Close modal"
                    >
                        <X size={16} />
                    </button>
                </div>
                
                <div className="flex flex-col gap-4 mt-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Link URL</label>
                        <input
                            type="url"
                            placeholder="https://example.com"
                            className="w-full bg-gray-50/50 border border-gray-200 focus:border-blue-500 focus:bg-white rounded-xl py-3 px-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all focus:ring-4 focus:ring-blue-500/10 font-medium"
                            value={data.url}
                            onChange={(e) => onChange(p => ({ ...p, url: e.target.value }))}
                            aria-label="Link URL"
                            required
                            autoFocus
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Link Text</label>
                        <input
                            type="text"
                            placeholder="Enter link text (optional)"
                            className="w-full bg-gray-50/50 border border-gray-200 focus:border-blue-500 focus:bg-white rounded-xl py-3 px-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all focus:ring-4 focus:ring-blue-500/10 font-medium"
                            value={data.text}
                            onChange={(e) => onChange(p => ({ ...p, text: e.target.value }))}
                            aria-label="Link text"
                        />
                    </div>

                    <div className="flex flex-col gap-3 p-3 bg-gray-50/60 rounded-2xl border border-gray-100/50 mt-1">
                        <label className="flex items-center justify-between cursor-pointer select-none">
                            <span className="text-sm font-semibold text-gray-700">Open in a new tab</span>
                            <input
                                type="checkbox"
                                className="w-4.5 h-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                checked={data.openInNewTab}
                                onChange={(e) => onChange(p => ({ ...p, openInNewTab: e.target.checked }))}
                            />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer select-none border-t border-gray-200/50 pt-2.5">
                            <span className="text-sm font-semibold text-gray-700">Underline link</span>
                            <input
                                type="checkbox"
                                className="w-4.5 h-4.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                checked={data.underline}
                                onChange={(e) => onChange(p => ({ ...p, underline: e.target.checked }))}
                            />
                        </label>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between mt-4 gap-2 border-t border-gray-100 pt-4">
                    {data.isEditing ? (
                        <button
                            type="button"
                            onClick={onUnlink}
                            className="px-4 py-2.5 bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                        >
                            <Trash2 size={14} />
                            Remove Link
                        </button>
                    ) : (
                        <div />
                    )}
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 hover:bg-gray-50 active:scale-95 text-gray-500 hover:text-gray-700 rounded-xl text-xs font-bold transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={!data.url}
                            onClick={() => onSubmit(data)}
                            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 disabled:pointer-events-none text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 active:scale-95 hover:scale-[1.02] transition-all"
                        >
                            {data.isEditing ? 'Save Changes' : 'Insert Link'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(LinkModal);
