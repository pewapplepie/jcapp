import { useEffect, useRef, useState } from "react";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

// Import the old CV syntax only when editing an unconverted section.
function importText(text, resume) {
  const content = [];
  let entry = true;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() && resume) {
      entry = true;
      continue;
    }
    const bullet = resume && /^\s*•/.test(line);
    const heading = resume && line.match(/^\s*(#{1,3})\s+/);
    const value = resume ? line.replace(/^\s*(?:•\s*|#{1,3}\s+)/, "") : line;
    const parts = resume ? value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g) : [value];
    const block = {
      type: "paragraph",
      content: parts.flatMap((part, i) => {
        if (!part) return [];
        if (i % 2 === 0) return [{ type: "text", text: part }];
        const n = part.startsWith("**") ? 2 : 1;
        return [{ type: "text", text: part.slice(n, -n), marks: [{ type: n === 2 ? "bold" : "italic" }] }];
      }),
    };
    if (bullet) {
      if (content.at(-1)?.type !== "bulletList") content.push({ type: "bulletList", content: [] });
      content.at(-1).content.push({ type: "listItem", content: [block] });
    } else {
      if (resume && (heading || entry)) {
        block.type = "heading";
        block.attrs = { level: heading && heading[1].length < 3 ? 2 : 3 };
      }
      content.push(block);
    }
    entry = false;
  }
  return { type: "doc", content };
}

const actions = [
  ["Bold", "B", "bold", c => c.toggleBold()],
  ["Italic", "I", "italic", c => c.toggleItalic()],
  ["Heading", "H2", "heading", c => c.toggleHeading({ level: 2 }), { level: 2 }],
  ["Subheading", "H3", "heading", c => c.toggleHeading({ level: 3 }), { level: 3 }],
  ["Bullet list", "• List", "bulletList", c => c.toggleBulletList()],
  ["Numbered list", "1. List", "orderedList", c => c.toggleOrderedList()],
  ["Quote", "“ ”", "blockquote", c => c.toggleBlockquote()],
  ["Link", "Link", "link", (c, editor) => {
    const url = window.prompt("Link URL (clear to remove)", editor.getAttributes("link").href || "");
    if (url === null) return c;
    if (!url.trim()) return c.extendMarkRange("link").unsetLink();
    if (!/^(https?:\/\/|mailto:)/i.test(url.trim())) {
      window.alert("Use an https:// or mailto: address.");
      return c;
    }
    return c.extendMarkRange("link").setLink({ href: url.trim() });
  }],
  ["Undo", "↶", null, c => c.undo()],
  ["Redo", "↷", null, c => c.redo()],
];

export default function WritingEditor({ label, doc, text, resume, save, close }) {
  const host = useRef(null);
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [, refresh] = useState(0);

  useEffect(() => {
    const instance = new Editor({
      element: host.current,
      extensions: [StarterKit.configure({
        heading: { levels: [2, 3] }, horizontalRule: false, trailingNode: false,
        link: { openOnClick: false, autolink: false },
      })],
      content: doc || importText(text, resume),
      editorProps: { attributes: { class: "writing", role: "textbox", "aria-label": label, "aria-multiline": "true" } },
      onTransaction: () => refresh(n => n + 1),
      autofocus: "start",
    });
    setEditor(instance);
    const warn = event => {
      if (instance.state.doc.eq(original)) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const original = instance.state.doc;
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      instance.destroy();
    };
  }, [doc, text, resume, label]);

  async function publish() {
    const plain = editor.getText({ blockSeparator: "\n" });
    if (!plain.trim()) return setError("Add some text before saving.");
    setBusy(true);
    editor.setEditable(false);
    try {
      await save({ text: plain, doc: editor.getJSON() });
      close();
    } catch {
      editor.setEditable(true);
      setBusy(false);
      setError("Couldn’t save. Your edits are still here. Check your connection and try again.");
    }
  }

  return (
    <div className="writing-session">
      <div className="writing-tools" role="group" aria-label="Formatting">
        {editor && actions.map(([name, icon, type, run, attrs]) => (
          <button key={name} title={name} aria-label={name} disabled={busy}
            aria-pressed={type ? editor.isActive(type, attrs) : undefined}
            onMouseDown={e => e.preventDefault()}
            onClick={() => run(editor.chain().focus(), editor).run()}>{icon}</button>
        ))}
        <button disabled={busy} onClick={close}>Cancel</button>
        <button className="writing-save" disabled={!editor || busy} onClick={publish}>
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div ref={host} />
    </div>
  );
}
