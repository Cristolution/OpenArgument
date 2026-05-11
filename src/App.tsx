import { useStore } from './store/useStore';
import Header from './components/Header';
import EditorPanel from './components/EditorPanel';
import LinearView from './components/LinearView';
import GraphView from './components/GraphView';
import SymbolPalette from './components/SymbolPalette';

export default function App() {
  const { theme, viewMode, visiblePanels, insertSymbol } = useStore();
  const isDark = theme === 'dark';

  const showEditor = visiblePanels.has('editor');
  const showView = visiblePanels.has('view');
  const showSymbols = visiblePanels.has('symbols');

  // Calculate panel widths
  const panelCount = [showEditor, showView, showSymbols].filter(Boolean).length;

  return (
    <div className={`flex flex-col h-screen overflow-hidden ${isDark ? 'dark bg-gray-950' : 'bg-gray-100'}`}>
      <Header />

      <main className="flex flex-1 overflow-hidden">
        {/* Editor panel */}
        {showEditor && (
          <div
            className={`flex flex-col border-r overflow-hidden ${
              isDark ? 'border-gray-800' : 'border-gray-200'
            }`}
            style={{ width: panelCount === 3 ? '30%' : panelCount === 2 ? '45%' : '100%' }}
          >
            <EditorPanel />
          </div>
        )}

        {/* Main view (Linear or Graph) */}
        {showView && (
          <div
            className="flex flex-col overflow-hidden"
            style={{ flex: 1 }}
          >
            {viewMode === 'linear' ? <LinearView /> : <GraphView />}
          </div>
        )}

        {/* Symbol palette */}
        {showSymbols && (
          <div
            className={`flex flex-col border-l overflow-hidden ${
              isDark ? 'border-gray-800' : 'border-gray-200'
            }`}
            style={{ width: '320px', minWidth: '280px' }}
          >
            <SymbolPalette onInsert={insertSymbol} />
          </div>
        )}
      </main>
    </div>
  );
}
