import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  RemoveFormatting,
  ImagePlus,
} from "lucide-react";
import { toast } from "react-toastify";
import { RichTextContentProps, RichTextEditorProps } from "../../types";
import { COMMENTS_TEXTS, RICH_EDITOR_TEXTS } from "../../constants/uiTexts";
import { isHtmlEmpty, sanitizeHtml } from "../../utils/htmlSanitizer";

const MAX_INLINE_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const formatMentionsInHtml = (html: string): string => {
  // 1. Convert stored mention tokens @[Name](user:id) into styled @Name badges
  const withStoredMentions = html.replace(
    /@\[([^\]]+)\]\(user:([^)]+)\)/g,
    (_match, name) =>
      `<span class="inline-flex items-center bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-semibold px-1.5 py-0.5 rounded-md border border-sky-100 dark:border-sky-900/60 mx-0.5 text-[11px] align-baseline">@${name}</span>`
  );

  // 2. Highlight plain @mentions not already inside a tag/attribute
  return withStoredMentions.replace(
    /(^|[\s>])(@[A-Za-z0-9_.]{1,30})(?=[\s<,.!?;:]|$)/g,
    (match, prefix, mention) => {
      if (prefix === undefined || !mention) return match;
      return `${prefix}<span class="text-sky-600 dark:text-sky-400 font-semibold">${mention}</span>`;
    }
  );
};

export const RichTextContent: React.FC<RichTextContentProps> = ({
  html,
  className = "",
  onImageClick,
}) => {
  if (!html) return null;
  const safe = sanitizeHtml(html);
  const withMentions = /@/.test(safe) ? formatMentionsInHtml(safe) : safe;
  const isLegacyPlainText = !/<[a-z][\s\S]*>/i.test(safe);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onImageClick) return;
    const target = e.target as HTMLElement;
    if (target.tagName.toLowerCase() === "img") {
      e.stopPropagation();
      const img = target as HTMLImageElement;
      onImageClick(img.src, img.alt || "image");
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`text-xs leading-relaxed text-gray-700 dark:text-gray-300 break-words [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_li]:my-0.5 [&_blockquote]:border-l-2 [&_blockquote]:border-gray-300 [&_blockquote]:dark:border-gray-600 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:dark:text-gray-400 [&_blockquote]:my-1.5 [&_pre]:bg-gray-100 [&_pre]:dark:bg-gray-800 [&_pre]:rounded-md [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-[11px] [&_pre]:overflow-x-auto [&_pre]:my-1.5 [&_code]:bg-gray-100 [&_code]:dark:bg-gray-800 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-[11px] [&_a]:text-sky-600 [&_a]:dark:text-sky-400 [&_a]:underline hover:[&_a]:opacity-80 [&_img]:max-w-full [&_img]:max-h-72 [&_img]:rounded-lg [&_img]:border [&_img]:border-gray-200 [&_img]:dark:border-gray-800 [&_img]:my-2 [&_img]:block [&_img]:cursor-pointer ${isLegacyPlainText ? "whitespace-pre-wrap" : ""
        } ${className}`}
      dangerouslySetInnerHTML={{ __html: withMentions }}
    />
  );
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  name,
  onChange,
  onPaste,
  onAttachImage,
  placeholder = "",
  members = [],
  minHeight = "120px",
  className = "",
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const lastEmittedRef = useRef<string | null>(null);

  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredMembers = (members || []).filter((member) => {
    if (!member) return false;
    const q = mentionQuery.toLowerCase();
    return (
      (member.name || "").toLowerCase().includes(q) ||
      (member.email || "").toLowerCase().includes(q)
    );
  });

  // Sync external value changes (including initial mount)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (lastEmittedRef.current === null || value !== lastEmittedRef.current) {
      el.innerHTML = value ? sanitizeHtml(value) : "";
      lastEmittedRef.current = value || "";
    }
  }, [value]);

  // Close mention dropdown on click outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowMentions(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerHTML;
    const cleaned = isHtmlEmpty(raw) ? "" : sanitizeHtml(raw);
    lastEmittedRef.current = cleaned;
    onChange({ target: { name, value: cleaned } });
  };

  const insertImageAtCaret = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error(COMMENTS_TEXTS.ERR_IMAGE_TYPE);
      return;
    }
    if (file.size > MAX_INLINE_IMAGE_SIZE) {
      toast.error(COMMENTS_TEXTS.ERR_IMAGE_SIZE);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl || !editorRef.current) return;

      editorRef.current.focus();
      const sel = window.getSelection();
      const img = document.createElement("img");
      img.src = dataUrl;
      img.alt = file.name || "image";

      const br = document.createElement("br");

      if (sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(br);
        range.insertNode(img);
        range.setStartAfter(br);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      } else {
        editorRef.current.appendChild(img);
        editorRef.current.appendChild(br);
      }

      emitChange();
    };
    reader.onerror = () => toast.error(COMMENTS_TEXTS.ERR_IMAGE_READ);
    reader.readAsDataURL(file);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(insertImageAtCaret);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const detectMention = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !members.length) {
      setShowMentions(false);
      return;
    }
    const range = sel.getRangeAt(0);
    if (!range.collapsed || range.startContainer.nodeType !== Node.TEXT_NODE) {
      setShowMentions(false);
      return;
    }
    const textBefore = (range.startContainer.textContent || "").slice(0, range.startOffset);
    const atIdx = textBefore.lastIndexOf("@");
    if (atIdx !== -1) {
      const charBefore = atIdx > 0 ? textBefore[atIdx - 1] : " ";
      if (charBefore === " " || charBefore === "\n" || charBefore === "\u00a0") {
        const query = textBefore.slice(atIdx + 1);
        if (!query.includes("\n") && query.length < 25) {
          setMentionQuery(query);
          setActiveIndex(0);
          setShowMentions(true);
          return;
        }
      }
    }
    setShowMentions(false);
  };

  const insertMention = (member: any) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.startContainer.nodeType !== Node.TEXT_NODE) return;

    const textNode = range.startContainer as Text;
    const content = textNode.textContent || "";
    const cursorPos = range.startOffset;
    const atIdx = content.slice(0, cursorPos).lastIndexOf("@");
    if (atIdx === -1) return;

    const mentionText = `@${member.name} `;
    const before = content.slice(0, atIdx);
    const after = content.slice(cursorPos);
    textNode.textContent = before + mentionText + after;

    const newPos = atIdx + mentionText.length;
    range.setStart(textNode, newPos);
    range.setEnd(textNode, newPos);
    sel.removeAllRanges();
    sel.addRange(range);

    setShowMentions(false);
    emitChange();
  };

  const execCommand = (command: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    emitChange();
  };

  const handleInsertLink = () => {
    editorRef.current?.focus();
    const url = window.prompt(RICH_EDITOR_TEXTS.LINK_PROMPT);
    if (!url || !url.trim()) return;
    const normalized = /^https?:\/\//i.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;
    document.execCommand("createLink", false, normalized);
    emitChange();
  };

  const handleToggleBlock = (tag: "H3" | "BLOCKQUOTE" | "PRE" | "P") => {
    editorRef.current?.focus();
    const current = String(document.queryCommandValue("formatBlock") || "").toUpperCase();
    document.execCommand("formatBlock", false, current === tag ? "P" : tag);
    emitChange();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!showMentions || filteredMembers.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredMembers.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredMembers.length) % filteredMembers.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      insertMention(filteredMembers[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setShowMentions(false);
    }
  };

  const handleInput = () => {
    emitChange();
    detectMention();
  };

  const handlePasteInternal = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => Boolean(file));

    if (imageFiles.length > 0) {
      e.preventDefault();
      imageFiles.forEach(insertImageAtCaret);
      return;
    }

    if (onPaste) {
      onPaste(e);
    }
  };

  const toolbarBtn =
    "p-1.5 rounded text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer";

  const showPlaceholder = isHtmlEmpty(value);

  return (
    <div
      ref={containerRef}
      className={`relative w-full border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/15 transition-colors ${className}`}
    >
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImageFileChange}
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/40 rounded-t-lg">
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.BOLD}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("bold");
          }}
          className={toolbarBtn}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.ITALIC}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("italic");
          }}
          className={toolbarBtn}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.UNDERLINE}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("underline");
          }}
          className={toolbarBtn}
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.STRIKE}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("strikeThrough");
          }}
          className={toolbarBtn}
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

        <button
          type="button"
          title={RICH_EDITOR_TEXTS.HEADING}
          onMouseDown={(e) => {
            e.preventDefault();
            handleToggleBlock("H3");
          }}
          className={toolbarBtn}
        >
          <Heading3 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.BULLET_LIST}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("insertUnorderedList");
          }}
          className={toolbarBtn}
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.NUMBERED_LIST}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("insertOrderedList");
          }}
          className={toolbarBtn}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

        <button
          type="button"
          title={RICH_EDITOR_TEXTS.QUOTE}
          onMouseDown={(e) => {
            e.preventDefault();
            handleToggleBlock("BLOCKQUOTE");
          }}
          className={toolbarBtn}
        >
          <Quote className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.CODE}
          onMouseDown={(e) => {
            e.preventDefault();
            handleToggleBlock("PRE");
          }}
          className={toolbarBtn}
        >
          <Code className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.LINK}
          onMouseDown={(e) => {
            e.preventDefault();
            handleInsertLink();
          }}
          className={toolbarBtn}
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title={RICH_EDITOR_TEXTS.ATTACH_IMAGE}
          onMouseDown={(e) => {
            e.preventDefault();
            if (onAttachImage) {
              onAttachImage();
            } else {
              imageInputRef.current?.click();
            }
          }}
          className={toolbarBtn}
        >
          <ImagePlus className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

        <button
          type="button"
          title={RICH_EDITOR_TEXTS.CLEAR}
          onMouseDown={(e) => {
            e.preventDefault();
            execCommand("removeFormat");
            handleToggleBlock("P");
          }}
          className={toolbarBtn}
        >
          <RemoveFormatting className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Editable Area */}
      <div className="relative">
        {showPlaceholder && placeholder && (
          <div className="pointer-events-none select-none absolute top-2.5 left-3 right-3 text-xs text-gray-400 dark:text-gray-500">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onKeyUp={detectMention}
          onPaste={handlePasteInternal}
          style={{ minHeight }}
          className="w-full px-3 py-2.5 text-xs sm:text-sm text-gray-800 dark:text-gray-100 leading-relaxed focus:outline-none overflow-y-auto max-h-[420px] [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_li]:my-0.5 [&_blockquote]:border-l-2 [&_blockquote]:border-gray-300 [&_blockquote]:dark:border-gray-600 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:dark:text-gray-400 [&_blockquote]:my-1.5 [&_pre]:bg-gray-100 [&_pre]:dark:bg-gray-800 [&_pre]:rounded-md [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:overflow-x-auto [&_pre]:my-1.5 [&_a]:text-sky-600 [&_a]:dark:text-sky-400 [&_a]:underline [&_img]:max-w-full [&_img]:max-h-72 [&_img]:rounded-lg [&_img]:border [&_img]:border-gray-200 [&_img]:dark:border-gray-700 [&_img]:my-2 [&_img]:block"
        />
      </div>

      {/* Mention Dropdown */}
      {showMentions && filteredMembers.length > 0 && (
        <div className="absolute left-2 top-full mt-1 z-50 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-lg py-1 max-h-48 overflow-y-auto">
          <div className="px-2.5 py-1 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-100 dark:border-gray-800">
            {RICH_EDITOR_TEXTS.MENTION_HEADER}
          </div>
          {filteredMembers.map((member, index) => (
            <button
              key={member._id || member.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                insertMention(member);
              }}
              className={`w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 transition-colors cursor-pointer ${index === activeIndex
                ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-semibold"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60"
                }`}
            >
              <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 flex items-center justify-center font-bold text-[9px] uppercase shrink-0">
                {(member.name || "U")[0]?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{member.name}</p>
                {member.email && (
                  <p className="truncate text-[10px] text-gray-400 dark:text-gray-500">
                    {member.email}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
