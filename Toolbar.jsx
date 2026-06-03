import React, { memo } from 'react';
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    IndentDecrease,
    IndentIncrease,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Lock,
    Image as ImageIcon,
    MoreVertical,
    Palette,
    Paperclip,
    PenLine,
    Redo,
    Smile,
    Sparkles,
    Trash2,
    Triangle,
    Type,
    Underline,
    Undo,
} from 'lucide-react';

import ToolbarButton from './ToolbarButton';
import MenuItem from './MenuItem';
import ColorSwatches from './ColorSwatches';
import {
    LINE_SPACING_OPTIONS,
    FONT_FAMILIES,
    FONT_SIZES,
    HEADING_OPTIONS,
    EMOJIS,
    COLOR_PALETTE,
} from './utils/constants';

const Divider = memo(function Divider({ darkMode }) {
    return <div className={`hidden sm:block w-px h-6 mx-1 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`} />;
});

export const Toolbar = ({
    toolbarRef,
    fileInputRef,
    attachmentInputRef,
    darkMode,
    popup,
    activeHeading,
    activeStyles,
    activeColor,
    activeFont,
    activeFontSize,
    customFontSizeInput,
    setCustomFontSizeInput,
    lineSpacing,
    showFormattingBar,
    setShowFormattingBar,
    confidentialMode,
    toggleConfidential,
    undo,
    redo,
    canUndo,
    canRedo,
    togglePopup,
    closeAllPopups,
    setFontFamily,
    setFontSize,
    applyCustomFontSize,
    updateFontSizeByStep,
    toggleBold,
    runCommand,
    handleColorPick,
    handleAlign,
    setLineSpacingValue,
    insertBlockquote,
    insertCodeBlock,
    insertHR,
    applyInlineHeading,
    applyBlockHeading,
    helpMeWrite,
    showLinkPrompt,
    insertEmoji,
    insertDriveLink,
    insertSignature,
    clearEditorContent,
    exportToPDF,
    htmlMode,
    setHtmlMode,
    saveToHistoryNow,
    setShowHistorySlider,
    setShowHelp,
    checkAccessibility,
    setShowEmbedModal,
    handleImageUpload,
    handleAttachmentUpload,
}) => {
    return (
        <div
            ref={toolbarRef}
            role="toolbar"
            aria-label="Editor toolbar"
            className={`sticky bottom-0 z-[10] flex flex-col border-t overflow-visible p-1.5 md:p-2 gap-1.5 md:gap-2 backdrop-blur-md rounded-b-3xl ${darkMode ? 'bg-gray-800/95 border-gray-700' : 'bg-white/95 border-gray-100'}`}
        >
            {showFormattingBar && (
            <div className={`relative overflow-visible flex flex-wrap items-center gap-1 md:gap-1.5 rounded-2xl md:rounded-[28px] border px-1.5 sm:px-2 md:px-2.5 py-1.5 shadow-sm ${darkMode ? 'border-gray-700 bg-gray-700/80' : 'border-[#d9dfea] bg-[#e9edf5]'}`}>
                <ToolbarButton darkMode={darkMode} onClick={undo} disabled={!canUndo} title="Undo"><Undo size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={redo} disabled={!canRedo} title="Redo"><Redo size={17} /></ToolbarButton>
                <Divider darkMode={darkMode} />

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('heading')}
                        title="Heading Style"
                        aria-haspopup="listbox"
                        aria-expanded={popup === 'heading'}
                    >
                        <span className="text-xs sm:text-sm font-medium min-w-[56px] max-w-[88px] sm:min-w-[72px] sm:max-w-[120px] text-left truncate">
                            {HEADING_OPTIONS.find(opt => opt.tag === activeHeading)?.label || 'Normal text'}
                        </span>
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'heading' && (
                        <div role="listbox" className={`absolute bottom-full left-0 max-md:left-1/2 max-md:-translate-x-1/2 mb-2 w-[min(14rem,calc(100vw-1rem))] border shadow-xl rounded-2xl z-[16] p-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <div className="max-h-[220px] overflow-y-auto pr-1">
                                {HEADING_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.tag}
                                        type="button"
                                        role="option"
                                        aria-selected={activeHeading === opt.tag}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            applyBlockHeading(opt.tag);
                                            closeAllPopups();
                                        }}
                                        className={`block w-full text-left px-3 py-2 text-sm rounded-xl cursor-pointer transition-colors ${activeHeading === opt.tag ? (darkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-800') : (darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50')}`}
                                    >
                                        <span style={opt.style} className={`block leading-tight ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                                            {opt.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <Divider darkMode={darkMode} />

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('font')}
                        title="Font family"
                        aria-haspopup="listbox"
                        aria-expanded={popup === 'font'}
                    >
                        <span className="text-xs sm:text-sm font-medium min-w-[56px] max-w-[88px] sm:min-w-[72px] sm:max-w-[120px] text-left truncate">
                            {activeFont === 'Arial' ? 'Sans Serif' : activeFont}
                        </span>
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'font' && (
                        <div role="listbox" className={`absolute bottom-full right-0 max-md:left-1/2 max-md:right-auto max-md:-translate-x-1/2 mb-2 w-[min(13rem,calc(100vw-1rem))] border shadow-xl rounded-2xl z-[16] p-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            {FONT_FAMILIES.map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    role="option"
                                    aria-selected={activeFont === f}
                                    onMouseDown={(e) => { e.preventDefault(); setFontFamily(f); closeAllPopups(); }}
                                    className={`block w-full text-left px-3 py-2 text-sm rounded-xl cursor-pointer ${activeFont === f ? (darkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-800') : (darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50')}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('fontSize')}
                        title="Font size"
                        aria-haspopup="listbox"
                        aria-expanded={popup === 'fontSize'}
                    >
                        <Type size={16} />
                        <span className="ml-1 text-xs font-medium min-w-[20px] text-center leading-none">
                            {parseInt(activeFontSize, 10) || 16}
                        </span>
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'fontSize' && (
                        <div className={`absolute bottom-full left-0 max-md:left-1/2 max-md:-translate-x-1/2 mb-2 p-2 border shadow-xl rounded-2xl z-[15] min-w-[220px] max-w-[calc(100vw-1rem)] ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <div className="max-h-[180px] overflow-y-auto pr-1" role="listbox">
                                {FONT_SIZES.map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        role="option"
                                        aria-selected={activeFontSize === s}
                                        onMouseDown={(e) => { e.preventDefault(); setFontSize(s); closeAllPopups(); }}
                                        className={`block w-full text-left px-3 py-2 text-sm rounded-xl cursor-pointer ${activeFontSize === s ? (darkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-800') : (darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50')}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                            <div className={`mt-2 border-t pt-2 space-y-2 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                                <div className="flex items-center gap-1">
                                    <button type="button" onMouseDown={(e) => { e.preventDefault(); updateFontSizeByStep(-1); }} className={`px-2 py-1 text-xs rounded-lg border cursor-pointer ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : 'border-gray-300 hover:bg-gray-50'}`}>A-</button>
                                    <button type="button" onMouseDown={(e) => { e.preventDefault(); updateFontSizeByStep(1); }} className={`px-2 py-1 text-xs rounded-lg border cursor-pointer ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : 'border-gray-300 hover:bg-gray-50'}`}>A+</button>
                                    <span className={`text-xs ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Current: {activeFontSize}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <input
                                        type="number"
                                        min="8"
                                        max="120"
                                        value={customFontSizeInput}
                                        onChange={(e) => setCustomFontSizeInput(e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustomFontSize(); } }}
                                        className={`w-20 px-2 py-1 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-blue-400 font-medium ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-100' : 'border-gray-300'}`}
                                        placeholder="px"
                                        aria-label="Custom font size in pixels"
                                    />
                                    <span className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>px</span>
                                    <button type="button" onMouseDown={(e) => { e.preventDefault(); applyCustomFontSize(); }} className="px-2 py-1 text-xs rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer font-bold">Apply</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <Divider darkMode={darkMode} />

                <ToolbarButton darkMode={darkMode} active={activeStyles.bold} onClick={toggleBold} title="Bold (Ctrl+B)"><Bold size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} active={activeStyles.italic} onClick={() => runCommand('italic')} title="Italic (Ctrl+I)"><Italic size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} active={activeStyles.underline} onClick={() => runCommand('underline')} title="Underline (Ctrl+U)"><Underline size={17} /></ToolbarButton>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('color')}
                        title="Text color"
                        aria-haspopup="dialog"
                        aria-expanded={popup === 'color'}
                    >
                        <Palette size={17} style={{ color: activeColor }} />
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'color' && (
                        <ColorSwatches
                            activeColor={activeColor}
                            onSelect={handleColorPick}
                            colors={COLOR_PALETTE}
                        />
                    )}
                </div>

                <Divider darkMode={darkMode} />

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('align')}
                        title="Alignment"
                        aria-haspopup="menu"
                        aria-expanded={popup === 'align'}
                    >
                        <AlignLeft size={17} />
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'align' && (
                        <div role="menu" className={`absolute bottom-full left-0 max-md:left-1/2 max-md:-translate-x-1/2 mb-2 p-1.5 border shadow-xl rounded-xl z-[15] max-w-[calc(100vw-1rem)] ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <div className="flex items-center gap-1">
                                <ToolbarButton darkMode={darkMode} active={activeStyles.justifyLeft} onClick={() => handleAlign('justifyLeft')} title="Align left"><AlignLeft size={15} /></ToolbarButton>
                                <ToolbarButton darkMode={darkMode} active={activeStyles.justifyCenter} onClick={() => handleAlign('justifyCenter')} title="Align center"><AlignCenter size={15} /></ToolbarButton>
                                <ToolbarButton darkMode={darkMode} active={activeStyles.justifyRight} onClick={() => handleAlign('justifyRight')} title="Align right"><AlignRight size={15} /></ToolbarButton>
                                <ToolbarButton darkMode={darkMode} active={activeStyles.justifyFull} onClick={() => handleAlign('justifyFull')} title="Justify"><AlignJustify size={15} /></ToolbarButton>
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('spacing')}
                        title="Line spacing"
                        aria-haspopup="listbox"
                        aria-expanded={popup === 'spacing'}
                    >
                        <span className="text-[11px] sm:text-xs font-medium min-w-[30px] sm:min-w-[38px]">{lineSpacing}x</span>
                        <ChevronDown size={13} className="ml-1 opacity-70" />
                    </ToolbarButton>
                    {popup === 'spacing' && (
                        <div role="listbox" className={`absolute bottom-full left-0 max-md:left-1/2 max-md:-translate-x-1/2 mb-2 p-2 border shadow-xl rounded-2xl z-[15] min-w-[130px] max-w-[calc(100vw-1rem)] ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            {LINE_SPACING_OPTIONS.map((v) => (
                                <button
                                    key={v}
                                    type="button"
                                    role="option"
                                    aria-selected={lineSpacing === v}
                                    onMouseDown={(e) => { e.preventDefault(); setLineSpacingValue(v); }}
                                    className={`block w-full text-left px-3 py-2 text-sm rounded-xl cursor-pointer ${lineSpacing === v ? (darkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-800') : (darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50')}`}
                                >
                                    {v}x
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <ToolbarButton darkMode={darkMode} active={activeStyles.insertOrderedList} onClick={() => runCommand('insertOrderedList')} title="Numbered list"><ListOrdered size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} active={activeStyles.insertUnorderedList} onClick={() => runCommand('insertUnorderedList')} title="Bulleted list"><List size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={() => runCommand('indent')} title="Increase indent (Tab)"><IndentIncrease size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={() => runCommand('outdent')} title="Decrease indent (Shift+Tab)"><IndentDecrease size={17} /></ToolbarButton>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('more')}
                        title="More"
                        aria-haspopup="menu"
                        aria-expanded={popup === 'more'}
                    >
                        <ChevronDown size={16} />
                    </ToolbarButton>
                    {popup === 'more' && (
                        <div role="menu" className={`absolute bottom-full right-0 max-md:left-1/2 max-md:right-auto max-md:-translate-x-1/2 mb-2 w-[min(13rem,calc(100vw-1rem))] border shadow-xl rounded-2xl z-[16] p-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <MenuItem onSelect={insertBlockquote} darkMode={darkMode}>Blockquote</MenuItem>
                            <MenuItem onSelect={insertCodeBlock} darkMode={darkMode}>Code block</MenuItem>
                            <MenuItem onSelect={insertHR} darkMode={darkMode}>Horizontal line</MenuItem>
                        </div>
                    )}
                </div>
            </div>
            )}

            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 px-1">
                <button
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); setShowFormattingBar((p) => !p); }}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base font-semibold transition-colors cursor-pointer flex items-center justify-center ${showFormattingBar ? 'bg-[#d7e3f8] text-gray-700 hover:bg-[#c7d7f6]' : 'bg-[#eef2f9] text-gray-600 hover:bg-[#e3eaf7]'}`}
                    title="Toggle formatting bar"
                    aria-pressed={showFormattingBar}
                >
                    Aa
                </button>
                <ToolbarButton darkMode={darkMode} onClick={helpMeWrite} title="Help me write"><Sparkles size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={() => attachmentInputRef.current?.click()} title="Attach files"><Paperclip size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={showLinkPrompt} title="Insert link (Ctrl+K)"><LinkIcon size={17} /></ToolbarButton>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('emoji')}
                        title="Emoji"
                        aria-haspopup="dialog"
                        aria-expanded={popup === 'emoji'}
                    >
                        <Smile size={17} />
                    </ToolbarButton>
                    {popup === 'emoji' && (
                        <div className="absolute bottom-full left-0 max-md:left-1/2 max-md:-translate-x-1/2 mb-2 p-3 bg-white border border-gray-200 shadow-xl rounded-2xl z-[15] grid grid-cols-8 gap-1 w-[min(320px,calc(100vw-1rem))] max-h-[260px] overflow-y-auto">
                            {EMOJIS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    onMouseDown={(e) => { e.preventDefault(); insertEmoji(emoji); }}
                                    className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 rounded-lg cursor-pointer transition-all hover:scale-110"
                                    aria-label={`Insert emoji ${emoji}`}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <ToolbarButton darkMode={darkMode} onClick={insertDriveLink} title="Insert Drive link"><Triangle size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={() => fileInputRef.current?.click()} title="Insert image"><ImageIcon size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} active={confidentialMode} onClick={toggleConfidential} title="Confidential mode"><Lock size={17} /></ToolbarButton>
                <ToolbarButton darkMode={darkMode} onClick={insertSignature} title="Insert signature"><PenLine size={17} /></ToolbarButton>

                <div className="relative">
                    <ToolbarButton
                        darkMode={darkMode}
                        onClick={() => togglePopup('composeMore')}
                        title="More options"
                        aria-haspopup="menu"
                        aria-expanded={popup === 'composeMore'}
                    >
                        <MoreVertical size={17} />
                    </ToolbarButton>
                    {popup === 'composeMore' && (
                        <div role="menu" className={`absolute bottom-full right-0 max-md:left-1/2 max-md:right-auto max-md:-translate-x-1/2 mb-2 w-[min(15rem,calc(100vw-1rem))] border shadow-xl rounded-2xl z-[16] p-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            {/* BUG-04 fix (Toolbar side): was `insertSpecialChar => runCommand(...)` */}
                            <MenuItem onSelect={() => runCommand('removeFormat')} darkMode={darkMode}>Remove formatting</MenuItem>
                            <MenuItem onSelect={() => runCommand('insertHTML', '&copy;')} darkMode={darkMode}>Insert © symbol</MenuItem>
                            <MenuItem onSelect={saveToHistoryNow} darkMode={darkMode}>Save snapshot</MenuItem>
                            <MenuItem onSelect={() => { closeAllPopups(); setShowHistorySlider(true); }} darkMode={darkMode}>Version history</MenuItem>
                            <MenuItem onSelect={() => { closeAllPopups(); setShowHelp(true); }} darkMode={darkMode}>Keyboard shortcuts</MenuItem>
                            <MenuItem onSelect={() => { closeAllPopups(); checkAccessibility(); }} darkMode={darkMode}>Check content</MenuItem>
                            <MenuItem onSelect={() => setShowEmbedModal(true)} darkMode={darkMode}>Insert embed</MenuItem>
                            <MenuItem onSelect={exportToPDF} darkMode={darkMode}>Export as PDF</MenuItem>
                            <MenuItem onSelect={() => setHtmlMode((p) => !p)} darkMode={darkMode}>{htmlMode ? 'Visual editor' : 'View HTML source'}</MenuItem>
                            <MenuItem onSelect={clearEditorContent} danger darkMode={darkMode}>Clear editor</MenuItem>
                        </div>
                    )}
                </div>

                <ToolbarButton darkMode={darkMode} onClick={clearEditorContent} title="Clear all"><Trash2 size={17} /></ToolbarButton>
            </div>
            
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
                aria-label="Image upload input"
            />
            <input
                type="file"
                ref={attachmentInputRef}
                onChange={handleAttachmentUpload}
                className="hidden"
                aria-label="Attachment upload input"
            />
        </div>
    );
};

export default memo(Toolbar);
