"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Toolbar from "@/components/rich-text-toolbar";
import { RICH_TEXT } from "@/components/rich-text";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  label: string;
  value: string;
  onChange: (html: string) => void;
};

const RichTextEditor = ({ label, value, onChange }: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2] } })],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: cn(RICH_TEXT, "min-h-44 px-3.5 py-3 text-base outline-none"),
      },
    },
    // An emptied editor still holds one empty paragraph.
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className="overflow-hidden rounded-[10px] border-[1.5px] border-line bg-card transition-colors focus-within:border-ink">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
