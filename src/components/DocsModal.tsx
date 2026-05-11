import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { LAYER_CONFIG, EDGE_CONFIG } from '../config/layers';
import { NodeLayer, EdgeType } from '../types/argument';
import { X } from 'lucide-react';

interface DocsModalProps {
  onClose: () => void;
}

export default function DocsModal({ onClose }: DocsModalProps) {
  const { theme } = useStore();
  const isDark = theme === 'dark';
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}
    >
      <div
        className={`w-full max-w-2xl max-h-[85vh] rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${
          isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-lg font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Documentation
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Node Layers */}
          <section className="mb-8">
            <h3 className={`text-sm font-bold uppercase tracking-wide mb-3 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Node Layers
            </h3>
            <div className="space-y-2">
              {(Object.entries(LAYER_CONFIG) as [NodeLayer, typeof LAYER_CONFIG[NodeLayer]][]).map(([, cfg]) => (
                <div
                  key={cfg.label}
                  className={`flex items-start gap-3 p-3 rounded-lg border ${
                    isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'
                  }`}
                >
                  <div className="w-8 text-center shrink-0">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                      style={{ background: cfg.dot }}
                    >
                      <span className="text-white text-[10px] font-bold">{cfg.prefix}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`font-semibold text-sm ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>
                        {cfg.label}
                      </span>
                      <span className={`font-mono text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        [{cfg.prefix}n]
                      </span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {cfg.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Edge Types */}
          <section className="mb-8">
            <h3 className={`text-sm font-bold uppercase tracking-wide mb-3 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Edge Types
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(EDGE_CONFIG) as [EdgeType, typeof EDGE_CONFIG[EdgeType]][]).map(([, cfg]) => (
                <div
                  key={cfg.label}
                  className={`flex items-center gap-2 p-2 rounded-lg border ${
                    isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'
                  }`}
                >
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ background: cfg.hex }}
                  />
                  <div className="min-w-0">
                    <span className={`font-medium text-xs ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                      {cfg.label}
                    </span>
                    <p className={`text-[10px] truncate ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {cfg.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Syntax Reference */}
          <section>
            <h3 className={`text-sm font-bold uppercase tracking-wide mb-3 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Syntax Reference
            </h3>
            <div className="space-y-1">
              {[
                ['[Xn]', 'Reference a node (e.g., [P1], [S2])', 'text-violet-400', 'bg-violet-900/30'],
                ['// text', 'Inline comment (single line)', 'text-gray-400', 'bg-gray-700'],
                ['/* ... */', 'Block comment (multi-line)', 'text-gray-400', 'bg-gray-700'],
                ['text: ...', 'Node main text content', 'text-emerald-400', 'bg-emerald-900/30'],
                ['derived_from:', 'Internal dependencies [X1, X2]', 'text-blue-400', 'bg-blue-900/30'],
                ['refs:', 'External URLs [https://...]', 'text-orange-400', 'bg-orange-900/30'],
                ['target:', 'Attack/defend target [X1]', 'text-rose-400', 'bg-rose-900/30'],
                ['targets:', 'Multi-target [X1, X2]', 'text-rose-400', 'bg-rose-900/30'],
                ['answers:', 'Closes a question [Q1]', 'text-indigo-400', 'bg-indigo-900/30'],
                ['tags:', 'Node labels [tag1, tag2]', 'text-amber-400', 'bg-amber-900/30'],
                ['type:', 'Objection type (epistemic, logical...)', 'text-rose-400', 'bg-rose-900/30'],
              ].map(([syn, desc, textColor, bgColor]) => (
                <div
                  key={syn}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
                    isDark ? 'bg-gray-800/50' : 'bg-gray-50'
                  }`}
                >
                  <code
                    className={`font-mono text-xs px-1.5 py-0.5 rounded shrink-0 ${bgColor} ${textColor}`}
                  >
                    {syn}
                  </code>
                  <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {desc}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}