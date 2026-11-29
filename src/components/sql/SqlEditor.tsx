"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers, placeholder, tooltips } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { SQLite, sql } from "@codemirror/lang-sql";
import { HighlightStyle, bracketMatching, syntaxHighlighting } from "@codemirror/language";
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { tags as t } from "@lezer/highlight";

export interface SqlEditorHandle {
  getValue(): string;
  setValue(text: string): void;
  insert(text: string): void;
  focus(): void;
}

interface Props {
  initialValue: string;
  schema: Record<string, string[]>;
  onChange: (value: string) => void;
  onRun: () => void;
  placeholderText: string;
  label: string;
}

const amberTheme = EditorView.theme(
  {
    // No height here: theme classes are also copied onto the body-level tooltip
    // container, where height:100% would cover the page. Height is set in CSS.
    "&": { color: "#8cc29a", backgroundColor: "transparent" },
    ".cm-content": { caretColor: "#ffd08a", padding: "10px 0" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#ffd08a", borderLeftWidth: "9px" },
    ".cm-gutters": { backgroundColor: "#0b1b13", color: "#6a9c7a", border: "none", borderRight: "1px solid #27483a" },
    ".cm-activeLine": { backgroundColor: "rgba(140,194,154,0.05)" },
    ".cm-activeLineGutter": { backgroundColor: "rgba(140,194,154,0.08)", color: "#8cc29a" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "rgba(140,194,154,0.25) !important" },
    ".cm-matchingBracket": { backgroundColor: "rgba(232,168,74,0.2)", outline: "1px solid rgba(232,168,74,0.5)" },
    ".cm-placeholder": { color: "#6a9c7a" },
    ".cm-tooltip": { backgroundColor: "#0b1b13", border: "1px solid #27483a", color: "#8cc29a" },
    ".cm-tooltip-autocomplete > ul > li": { fontFamily: "var(--font-plex), monospace", padding: "2px 8px" },
    ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "#27483a", color: "#ffd08a" },
    ".cm-completionDetail": { color: "#a87634", fontStyle: "normal", marginLeft: "1em" },
  },
  { dark: true },
);

const amberHighlight = HighlightStyle.define([
  { tag: t.keyword, color: "#ffd08a", fontWeight: "600" },
  { tag: [t.string, t.special(t.string)], color: "#cdd27e" },
  { tag: [t.number, t.bool, t.null], color: "#ff9e66" },
  { tag: [t.lineComment, t.blockComment, t.comment], color: "#6a9c7a", fontStyle: "italic" },
  { tag: [t.operator, t.compareOperator, t.logicOperator], color: "#e8a84a" },
  { tag: [t.typeName, t.standard(t.name)], color: "#e8a84a" },
  { tag: [t.propertyName, t.name, t.variableName], color: "#8cc29a" },
  { tag: [t.punctuation, t.separator, t.paren], color: "#6a9c7a" },
]);

export const SqlEditor = forwardRef<SqlEditorHandle, Props>(function SqlEditor({ initialValue, schema, onChange, onRun, placeholderText, label }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onRunRef = useRef(onRun);
  const onChangeRef = useRef(onChange);
  onRunRef.current = onRun;
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          Prec.highest(
            keymap.of([
              { key: "Mod-Enter", run: () => (onRunRef.current(), true) },
              { key: "Shift-Enter", run: () => (onRunRef.current(), true) },
            ]),
          ),
          lineNumbers(),
          history(),
          drawSelection(),
          highlightActiveLine(),
          bracketMatching(),
          closeBrackets(),
          autocompletion({ icons: false }),
          // Windows sit in containers that would offset fixed-position popups.
          tooltips({ parent: document.body }),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
          sql({ dialect: SQLite, schema, upperCaseKeywords: true }),
          syntaxHighlighting(amberHighlight),
          amberTheme,
          placeholder(placeholderText),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false" }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once; schema rarely changes within a case.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(schema), placeholderText]);

  useImperativeHandle(ref, () => ({
    getValue: () => view.current?.state.doc.toString() ?? "",
    setValue: (text) => {
      const v = view.current;
      if (!v) return;
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text }, selection: { anchor: text.length } });
      v.focus();
    },
    insert: (text) => {
      const v = view.current;
      if (!v) return;
      const { from, to } = v.state.selection.main;
      v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
      v.focus();
    },
    focus: () => view.current?.focus(),
  }));

  return <div ref={host} style={{ height: "100%" }} />;
});
