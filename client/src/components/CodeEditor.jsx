import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";

const deskTheme = EditorView.theme(
  {
    "&": { height: "100%", backgroundColor: "#101A33", fontSize: "14px" },
    ".cm-gutters": { backgroundColor: "#101A33", border: "none" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
  },
  { dark: true }
);

export default function CodeEditor({ value, onChange, onRun }) {
  const host = useRef(null);
  const view = useRef(null);
  const handlers = useRef({ onChange, onRun });

  useEffect(() => {
    handlers.current = { onChange, onRun };
  });

  useEffect(() => {
    view.current = new EditorView({
      parent: host.current,
      doc: "",
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (handlers.current.onRun(), true) }])),
        basicSetup,
        keymap.of([indentWithTab]),
        javascript(),
        deskTheme,
        oneDark,
        EditorView.contentAttributes.of({ "aria-label": "Your solution. Press Escape then Tab to leave the editor." }),
        EditorView.updateListener.of((u) => u.docChanged && handlers.current.onChange(u.state.doc.toString())),
      ],
    });
    return () => view.current.destroy();
  }, []);

  // Outside changes (reset, loading an old attempt) replace the document.
  useEffect(() => {
    const current = view.current.state.doc.toString();
    if (value !== current) view.current.dispatch({ changes: { from: 0, to: current.length, insert: value } });
  }, [value]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden" />;
}
