import { useCallback, useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import { useStore } from '../store/useStore';
import { Play, AlertTriangle } from 'lucide-react';

// Custom light theme
const lightTheme = EditorView.theme({
  '&': { background: '#ffffff', color: '#1f2937' },
  '.cm-content': { caretColor: '#6366f1' },
  '.cm-cursor': { borderLeftColor: '#6366f1' },
  '.cm-selectionBackground': { background: '#ddd6fe' },
  '.cm-activeLine': { background: '#f5f3ff' },
  '.cm-gutters': { background: '#f9fafb', borderRight: '1px solid #e5e7eb', color: '#9ca3af' },
  '.cm-activeLineGutter': { background: '#ede9fe' },
  '.cm-lineNumbers .cm-gutterElement': { minWidth: '28px' },
});

export default function EditorPanel() {
  const { rawSource, setRawSource, parseSource, theme, document, pendingInsert, clearInsert } = useStore();
  const isDark = theme === 'dark';
  const editorViewRef = useRef<EditorView | null>(null);
  const cursorPosRef = useRef<number>(0);

  // Handle symbol insertion from palette
  useEffect(() => {
    if (!pendingInsert || !editorViewRef.current) return;
    const view = editorViewRef.current;
    const { symbol } = pendingInsert;
    const insertPos = cursorPosRef.current;
    view.dispatch({
      changes: { from: insertPos, insert: symbol },
      selection: { anchor: insertPos + symbol.length },
    });
    clearInsert();
  }, [pendingInsert, clearInsert]);

  const handleChange = useCallback((value: string) => {
    setRawSource(value);
  }, [setRawSource]);

  // Debounced real-time parsing
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      parseSource();
    }, 800);
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [rawSource, parseSource]);

  const handleParse = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    parseSource();
  };

  const extensions = [
    markdown(),
    EditorView.lineWrapping,
    EditorView.updateListener.of(update => {
      if (update.view) {
        editorViewRef.current = update.view;
        cursorPosRef.current = update.view.state.selection.main.head;
      }
    }),
  ];

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Toolbar */}
      <div className={`flex items-center justify-between px-3 py-2 border-b shrink-0 ${
        isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
      }`}>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
            Editor
          </span>
          {document?.warnings && document.warnings.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-amber-400">
              <AlertTriangle size={11} />
              {document.warnings.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleParse}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
            title="Parse document (Ctrl+Enter)"
          >
            <Play size={12} />
            Parse
          </button>
        </div>
      </div>

      {/* CodeMirror */}
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={rawSource}
          height="100%"
          extensions={extensions}
          theme={isDark ? oneDark : lightTheme}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === 'Enter') {
              e.preventDefault();
              handleParse();
            }
          }}
          style={{ height: '100%', fontSize: '13px' }}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            bracketMatching: true,
            autocompletion: true,
            indentOnInput: true,
          }}
        />
      </div>

      {/* Status bar */}
      <div className={`flex items-center justify-between px-3 py-1.5 border-t text-xs shrink-0 ${
        isDark
          ? 'border-gray-800 bg-gray-900 text-gray-500'
          : 'border-gray-200 bg-white text-gray-400'
      }`}>
        <span>{rawSource.split('\n').length} lines</span>
        <span className={`${isDark ? 'text-gray-600' : 'text-gray-300'}`}>
          Auto-parse on
        </span>
        <span>{document?.nodes.length ?? 0} nodes parsed</span>
      </div>
    </div>
  );
}