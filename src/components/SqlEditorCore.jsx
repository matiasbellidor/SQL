import { useEffect, useRef } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { bracketMatching, syntaxHighlighting } from '@codemirror/language';
import { classHighlighter } from '@lezer/highlight';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { SQLite, sql } from '@codemirror/lang-sql';

const sqlLanguage = (schema) => sql({ dialect: SQLite, schema: schema || {}, upperCaseKeywords: true });

/** SQL editor (CodeMirror 6). Bundled with the app: works offline. */
export default function SqlEditorCore({ value, onChange, onRun, schema, minHeight = 168, maxHeight = 360, ariaLabel, placeholderText }) {
  const host = useRef(null);
  const view = useRef(null);
  const langSlot = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        syntaxHighlighting(classHighlighter),
        langSlot.current.of(sqlLanguage(schema)),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel || 'Editor de consultas SQL', 'aria-multiline': 'true' }),
        EditorView.theme({
          '&': { minHeight: `${minHeight}px`, maxHeight: `${maxHeight}px` },
          '.cm-scroller': { overflow: 'auto', minHeight: `${minHeight}px` },
        }),
        ...(placeholderText ? [placeholder(placeholderText)] : []),
        keymap.of([
          { key: 'Mod-Enter', preventDefault: true, run: () => (onRunRef.current?.(), true) },
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...completionKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current?.(update.state.doc.toString());
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // The editor is created once; the remaining props are synced in the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Text changes coming from outside (another exercise, the "Probar" button, reset).
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
    }
  }, [value]);

  // Autocomplete with the tables and columns of the current database.
  useEffect(() => {
    view.current?.dispatch({ effects: langSlot.current.reconfigure(sqlLanguage(schema)) });
  }, [schema]);

  return <div ref={host} />;
}
