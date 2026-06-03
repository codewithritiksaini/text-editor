import React, { memo } from 'react';

export const EmbedModal = ({
    isOpen,
    embedType,
    setEmbedType,
    embedUrl,
    setEmbedUrl,
    onClose,
    onSubmit,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[20]" onClick={onClose} role="dialog" aria-modal="true">
            <div className="bg-white rounded-2xl p-4 sm:p-6 w-[min(28rem,calc(100vw-1rem))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-4">Insert media</h3>
                <div className="flex gap-2 mb-4">
                    <button
                        type="button"
                        className={`px-3 py-1 rounded-xl cursor-pointer text-sm font-semibold transition-all ${embedType === 'youtube' ? 'bg-gray-800 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        onClick={() => setEmbedType('youtube')}
                    >
                        YouTube
                    </button>
                    <button
                        type="button"
                        className={`px-3 py-1 rounded-xl cursor-pointer text-sm font-semibold transition-all ${embedType === 'twitter' ? 'bg-gray-800 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        onClick={() => setEmbedType('twitter')}
                    >
                        Twitter / X
                    </button>
                </div>
                <input
                    type="url"
                    placeholder="Enter URL"
                    className="w-full border border-gray-200 focus:border-blue-500 rounded-xl p-3 mb-4 outline-none font-medium text-sm transition-all focus:ring-2 focus:ring-blue-100"
                    value={embedUrl}
                    onChange={(e) => setEmbedUrl(e.target.value)}
                    aria-label="Embed URL"
                    autoFocus
                />
                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 active:scale-95 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onSubmit}
                        className="px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 active:scale-95 transition-all rounded-xl text-sm font-semibold"
                    >
                        Insert
                    </button>
                </div>
            </div>
        </div>
    );
};

export default memo(EmbedModal);
