import React, { lazy, Suspense, useState } from "react";
import { useAdmin } from "../context/AdminContext";

const WritingEditor = lazy(() => import("./WritingEditor"));

// Render only known document nodes, never stored HTML or arbitrary attributes.
const blocks = {
  paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li",
  blockquote: "blockquote", codeBlock: "pre",
};
const styles = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code" };

function renderNode(node, key) {
  if (node.type === "text") {
    return (node.marks || []).reduce((child, mark) => {
      if (mark.type === "link" && /^(https?:\/\/|mailto:)/i.test(mark.attrs?.href)) {
        return <a href={mark.attrs.href} rel="noopener noreferrer">{child}</a>;
      }
      const Tag = Object.hasOwn(styles, mark.type) && styles[mark.type];
      return Tag ? <Tag>{child}</Tag> : child;
    }, node.text);
  }
  if (node.type === "hardBreak") return <br key={key} />;
  const Tag = node.type === "heading" ? (node.attrs.level === 2 ? "h2" : "h3")
    : Object.hasOwn(blocks, node.type) && blocks[node.type];
  if (!Tag) return null;
  const start = Tag === "ol" ? node.attrs?.start : undefined;
  return <Tag key={key} start={start}>{node.content?.map((part, i) =>
    <React.Fragment key={i}>{renderNode(part, i)}</React.Fragment>
  )}</Tag>;
}

export default function InlineWriting({ label, text, writing, resume, save, children }) {
  const { isAuthenticated, loading, loadFailed } = useAdmin();
  const [editing, setEditing] = useState(false);
  // A plain-text change in the older admin form supersedes the rich version.
  const doc = writing?.text === text ? writing?.doc : null;
  const allowed = isAuthenticated && !loading && !loadFailed;
  if (allowed && editing) {
    return (
      <Suspense fallback={<p role="status">Opening editor…</p>}>
        <WritingEditor {...{ label, text, doc, resume, save }} close={() => setEditing(false)} />
      </Suspense>
    );
  }
  return (
    <>
      {allowed && (
        <button className="writing-edit" onClick={() => setEditing(true)}>
          Edit {label}
        </button>
      )}
      {doc ? <div className="writing">{doc.content?.map(renderNode)}</div> : children}
    </>
  );
}
