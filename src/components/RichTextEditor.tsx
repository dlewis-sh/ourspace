"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Code,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";

export function RichTextEditor({
  name,
  initialValue = "",
  placeholder = "Write your nostalgic journal entry...",
}: {
  name: string;
  initialValue?: string;
  placeholder?: string;
}) {
  const [html, setHtml] = useState(initialValue);
  const [sourceMode, setSourceMode] = useState(false);
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== html) {
      editorRef.current.innerHTML = html;
    }
    // Only sync when switching out of source mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceMode]);

  function exec(command: string, value?: string) {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
  }

  function handleInsertLink() {
    const url = window.prompt("Enter link URL (https://...):");
    if (!url || (!url.startsWith("https://") && !url.startsWith("http://"))) return;
    exec("createLink", url);
  }

  function handleInsertImage() {
    const url = window.prompt("Enter image URL (https://... or /api/media/...):");
    if (!url) return;
    if (!url.startsWith("https://") && !url.startsWith("http://") && !url.startsWith("/api/media/")) {
      return;
    }
    exec("insertImage", url);
  }

  return (
    <div className="border border-[#7f9db9] rounded-[2px] bg-white overflow-hidden">
      <input type="hidden" name={name} value={html} />

      {/* Classic WYSIWYG Toolbar */}
      <div className="bg-[#eef5fd] border-b border-[#b1d0f0] px-2 py-1.5 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => exec("bold")}
          disabled={sourceMode}
          title="Bold"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          disabled={sourceMode}
          title="Italic"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("underline")}
          disabled={sourceMode}
          title="Underline"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <span className="text-[#b1d0f0] mx-0.5">|</span>
        <button
          type="button"
          onClick={() => exec("formatBlock", "h3")}
          disabled={sourceMode}
          title="Heading"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          disabled={sourceMode}
          title="Bullet List"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          disabled={sourceMode}
          title="Numbered List"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "blockquote")}
          disabled={sourceMode}
          title="Quote"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Quote className="w-3.5 h-3.5" />
        </button>
        <span className="text-[#b1d0f0] mx-0.5">|</span>
        <button
          type="button"
          onClick={handleInsertLink}
          disabled={sourceMode}
          title="Insert Link"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleInsertImage}
          disabled={sourceMode}
          title="Insert Image URL"
          className="os-btn !p-1.5 disabled:opacity-40"
        >
          <ImageIcon className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setSourceMode((v) => !v)}
          className={`os-btn !py-1 !px-2 !text-[11px] ${sourceMode ? "os-btn-primary" : ""}`}
        >
          <Code className="w-3 h-3" />
          {sourceMode ? "Visual Mode" : "HTML"}
        </button>
      </div>

      {sourceMode ? (
        <textarea
          rows={10}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3 font-mono text-[12px] border-0 focus:outline-none resize-y min-h-[220px]"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => setHtml(e.currentTarget.innerHTML)}
          data-placeholder={placeholder}
          className="os-classic-html p-3 min-h-[220px] text-[13px] focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-[#999]"
        />
      )}
    </div>
  );
}
