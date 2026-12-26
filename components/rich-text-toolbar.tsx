"use client";

import { Editor } from "@tiptap/react";
import { Bold, Heading2, Italic, List, ListOrdered } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

const TOOLS = [
  {
    name: "Heading",
    Icon: Heading2,
    active: "heading",
    use: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    name: "Bold",
    Icon: Bold,
    active: "bold",
    use: (editor: Editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    name: "Italic",
    Icon: Italic,
    active: "italic",
    use: (editor: Editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    name: "List",
    Icon: List,
    active: "bulletList",
    use: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: "Numbered list",
    Icon: ListOrdered,
    active: "orderedList",
    use: (editor: Editor) => editor.chain().focus().toggleOrderedList().run(),
  },
];

const RichTextToolbar = ({ editor }: { editor: Editor }) => (
  <div role="toolbar" aria-label="Text style" className="flex gap-1 border-b border-line p-1.5">
    {TOOLS.map(({ name, Icon, active, use }) => (
      <Toggle
        key={name}
        aria-label={name}
        pressed={editor.isActive(active)}
        onPressedChange={() => use(editor)}
      >
        <Icon className="size-[18px]" />
      </Toggle>
    ))}
  </div>
);

export default RichTextToolbar;
