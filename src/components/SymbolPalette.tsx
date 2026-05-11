import { useState } from 'react';
import { LOGIC_SYMBOLS } from '../parser/argumentParser';
import { useStore } from '../store/useStore';
import { Check, ChevronDown } from 'lucide-react';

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
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const currentLabel = activeCategory ? CATEGORY_LABELS[activeCategory] : 'All Symbols';
  const currentIcon = activeCategory ? CATEGORY_ICONS[activeCategory] : '∞';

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

      {/* Category dropdown */}
      <div className={`relative p-2 border-b shrink-0 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
            isDark
              ? 'border-gray-700 bg-gray-800 hover:border-violet-600'
              : 'border-gray-200 bg-white hover:border-violet-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`font-mono text-lg ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>
              {currentIcon}
            </span>
            <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
              {currentLabel}
            </span>
          </div>
          <ChevronDown size={14} className={`${isDark ? 'text-gray-400' : 'text-gray-500'} transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {dropdownOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setDropdownOpen(false)}
            />
            {/* Dropdown menu */}
            <div className={`absolute top-full left-0 right-0 mt-1 z-20 rounded-lg border shadow-lg overflow-hidden ${
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <button
                onClick={() => { setActiveCategory(null); setDropdownOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                  !activeCategory
                    ? isDark ? 'bg-violet-900/40 text-violet-300' : 'bg-violet-50 text-violet-700'
                    : isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="font-mono w-5 text-center">∞</span>
                <span>All Symbols</span>
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => { setActiveCategory(cat); setDropdownOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                    activeCategory === cat
                      ? isDark ? 'bg-violet-900/40 text-violet-300' : 'bg-violet-50 text-violet-700'
                      : isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-mono w-5 text-center">{CATEGORY_ICONS[cat]}</span>
                  <span>{CATEGORY_LABELS[cat]}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Active filter indicator */}
      {activeCategory && (
        <div className={`flex items-center gap-2 px-3 py-1.5 text-xs border-b shrink-0 ${
          isDark ? 'border-gray-800 bg-gray-900/50 text-violet-400' : 'border-gray-100 bg-gray-50 text-violet-600'
        }`}>
          <span>{filtered.length} symbols</span>
          <button
            onClick={() => setActiveCategory(null)}
            className="ml-auto underline underline-offset-1 hover:opacity-80"
          >
            Clear filter
          </button>
        </div>
      )}

      {/* Symbols grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-3 gap-1.5">
          {filtered.map(([symbol, info]) => (
            <button
              key={symbol}
              onClick={() => handleClick(symbol)}
              title={info.meaning}
              className={`
                group relative flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-lg border text-center
                transition-all hover:scale-[1.02] active:scale-[0.98]
                ${isDark
                  ? 'border-gray-800 bg-gray-900 hover:border-violet-700 hover:bg-violet-900/20'
                  : 'border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50'}
              `}
            >
              <span className={`font-mono text-xl font-bold ${isDark ? 'text-violet-300' : 'text-violet-600'}`}>
                {symbol}
              </span>
              <span className={`text-[9px] leading-tight ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                {info.meaning.split('—')[0].trim()}
              </span>
              {copied === symbol && (
                <span className="absolute top-1 right-1">
                  <Check size={8} className="text-emerald-400" />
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
        <span className="text-[10px]">Click symbol to insert at cursor</span>
      </div>
    </div>
  );
}