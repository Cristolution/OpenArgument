import { useState } from 'react';
import { LOGIC_SYMBOLS } from '../parser/argumentParser';
import { useStore } from '../store/useStore';
import { LAYER_CONFIG } from '../config/layers';
import { NodeLayer } from '../types/argument';
import { Check } from 'lucide-react';

const CATEGORIES = ['quantifier', 'connective', 'modal', 'proof', 'relation', 'set'] as const;
const CATEGORY_LABELS: Record<string, string> = {
  quantifier: 'Quantifiers',
  connective: 'Connectives',
  modal: 'Modal',
  proof: 'Proof',
  relation: 'Relations',
  set: 'Set Theory',
};
const CATEGORY_ICONS: Record<string, string> = {
  quantifier: '∀',
  connective: '→',
  modal: '◇',
  proof: '⊢',
  relation: '≡',
  set: '∈',
};

interface SymbolPaletteProps {
  onInsert?: (symbol: string) => void;
}

export default function SymbolPalette({ onInsert }: SymbolPaletteProps) {
  const { theme } = useStore();
  const isDark = theme === 'dark';
  const [copied, setCopied] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const handleClick = (symbol: string) => {
    if (onInsert) {
      onInsert(symbol);
    } else {
      navigator.clipboard.writeText(symbol);
      setCopied(symbol);
      setTimeout(() => setCopied(null), 1500);
    }
  };

  const filtered = Object.entries(LOGIC_SYMBOLS).filter(([, info]) =>
    !activeCategory || info.category === activeCategory
  );

  return (
    <div className={`flex flex-col h-full overflow-hidden ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b shrink-0 ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
        <h2 className={`text-sm font-bold mb-1 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          Symbol Palette
        </h2>
        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Click to {onInsert ? 'insert' : 'copy'}
        </p>
      </div>

      {/* Category filter */}
      <div className={`flex flex-col gap-1 p-2 border-b shrink-0 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        <button
          onClick={() => setActiveCategory(null)}
          className={`text-left text-xs px-2 py-1.5 rounded-lg font-medium transition-colors ${
            !activeCategory
              ? isDark ? 'bg-violet-900/40 text-violet-300' : 'bg-violet-100 text-violet-700'
              : isDark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          All symbols
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            className={`flex items-center gap-2 text-left text-xs px-2 py-1.5 rounded-lg font-medium transition-colors ${
              activeCategory === cat
                ? isDark ? 'bg-violet-900/40 text-violet-300' : 'bg-violet-100 text-violet-700'
                : isDark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            <span className="font-mono w-4 text-center">{CATEGORY_ICONS[cat]}</span>
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Symbols grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-1.5">
          {filtered.map(([symbol, info]) => (
            <button
              key={symbol}
              onClick={() => handleClick(symbol)}
              title={info.meaning}
              className={`
                group relative flex items-center gap-2 px-2 py-2 rounded-lg border text-left
                transition-all hover:scale-[1.02] active:scale-[0.98]
                ${isDark
                  ? 'border-gray-800 bg-gray-900 hover:border-violet-700 hover:bg-violet-900/20'
                  : 'border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50'}
              `}
            >
              <span className={`font-mono text-lg font-bold shrink-0 ${isDark ? 'text-violet-300' : 'text-violet-600'}`}>
                {symbol}
              </span>
              <span className={`text-[10px] leading-tight ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {info.meaning.split('—')[0].trim()}
              </span>
              {copied === symbol && (
                <span className="absolute top-1 right-1">
                  <Check size={10} className="text-emerald-400" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-200'}`} />

      {/* Layer reference */}
      <div className={`p-3 border-t shrink-0 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        <p className={`text-xs font-bold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Node Layers
        </p>
        <div className="space-y-1">
          {(Object.entries(LAYER_CONFIG) as [NodeLayer, typeof LAYER_CONFIG[NodeLayer]][]).map(([, cfg]) => (
            <div key={cfg.label} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
              <span className="font-mono text-xs" style={{ color: cfg.dot }}>[{cfg.prefix}n]</span>
              <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{cfg.description.split(' ')[0]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Syntax quick-ref */}
      <div className={`p-3 border-t ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        <p className={`text-xs font-bold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Syntax Reference
        </p>
        <div className="space-y-1">
          {[
            ['[Xn]', 'Reference a node'],
            ['// text', 'Inline comment'],
            ['/* ... */', 'Block comment'],
            ['derived_from:', 'Internal dependency'],
            ['refs:', 'External URL citation'],
            ['target:', 'Attack / defend target'],
            ['answers:', 'Closes a question'],
            ['tags:', 'Node labels'],
            ['type:', 'Objection type'],
          ].map(([syn, desc]) => (
            <div key={syn} className="flex items-start gap-2">
              <span className={`font-mono text-[10px] shrink-0 px-1 rounded ${isDark ? 'bg-gray-800 text-violet-300' : 'bg-gray-100 text-violet-600'}`}>
                {syn}
              </span>
              <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
