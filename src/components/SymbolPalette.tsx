import { useState } from 'react';
import { LOGIC_SYMBOLS } from '../parser/argumentParser';
import { useStore } from '../store/useStore';
import { Check } from 'lucide-react';

const CATEGORIES = ['quantifier', 'connective', 'modal', 'proof', 'relation', 'set', 'comparison', 'structural', 'greek', 'temporal', 'misc'] as const;
const CATEGORY_LABELS: Record<string, string> = {
  quantifier: 'Quantifiers',
  connective: 'Connectives',
  modal: 'Modal',
  proof: 'Proof',
  relation: 'Relations',
  set: 'Set Theory',
  comparison: 'Comparison',
  structural: 'Structural',
  greek: 'Greek',
  temporal: 'Temporal',
  misc: 'Miscellaneous',
};
const CATEGORY_ICONS: Record<string, string> = {
  quantifier: '∀',
  connective: '→',
  modal: '◇',
  proof: '⊢',
  relation: '≡',
  set: '∈',
  comparison: '≤',
  structural: '⟨',
  greek: 'α',
  temporal: 'G',
  misc: '∞',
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
      // Insert at current cursor position via store
      const { insertSymbol } = useStore.getState();
      // We don't have the actual cursor position here, so we signal intent
      // The editor will handle it when it next receives focus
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
      <div className={`border-t shrink-0 ${isDark ? 'border-gray-800' : 'border-gray-200'}`} />

      {/* Footer hint */}
      <div className={`px-3 py-2 shrink-0 ${isDark ? 'border-t border-gray-800 text-gray-600' : 'border-t border-gray-200 text-gray-400'}`}>
        <span className="text-[10px]">Click a symbol to insert at cursor</span>
      </div>
    </div>
  );
}
