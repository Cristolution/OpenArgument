import { useState } from 'react';
import { ParsedSegment } from '../types/argument';
import { LOGIC_SYMBOLS } from '../parser/argumentParser';
import { useStore } from '../store/useStore';
import { LAYER_CONFIG, LayerConfig } from '../config/layers';
import { ArgNode } from '../types/argument';

interface InlineTextProps {
  segments: ParsedSegment[];
  nodeMap?: Map<string, ArgNode>;
}

export default function InlineText({ segments, nodeMap }: InlineTextProps) {
  const { theme, selectNode, selectedNodeId } = useStore();
  const isDark = theme === 'dark';

  return (
    <span>
      {segments.map((seg, i) => {
        if (seg.kind === 'text') {
          return <span key={i}>{seg.value}</span>;
        }

        if (seg.kind === 'ref') {
          const refNode = nodeMap?.get(seg.refId!);
          const layer = refNode?.layer;
          const config = layer ? LAYER_CONFIG[layer] : null;
          const isSelected = selectedNodeId === seg.refId;
          return (
            <RefChip
              key={i}
              refId={seg.refId!}
              config={config}
              isDark={isDark}
              isSelected={isSelected}
              isBroken={!refNode}
              onSelect={() => selectNode(seg.refId!)}
            />
          );
        }

        if (seg.kind === 'symbol') {
          const info = LOGIC_SYMBOLS[seg.value];
          return (
            <SymbolChip key={i} symbol={seg.value} meaning={info?.meaning} isDark={isDark} />
          );
        }

        return null;
      })}
    </span>
  );
}

function RefChip({
  refId, config, isDark, isSelected, isBroken, onSelect
}: {
  refId: string;
  config: LayerConfig | null;
  isDark: boolean;
  isSelected: boolean;
  isBroken: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  if (isBroken) {
    return (
      <span
        className="inline-flex items-center font-mono text-xs px-1.5 py-0.5 rounded border mx-0.5 cursor-pointer"
        style={{
          background: isDark ? '#3b1f1f' : '#fef2f2',
          borderColor: isDark ? '#7f1d1d' : '#fca5a5',
          color: isDark ? '#f87171' : '#dc2626',
        }}
        title={`⚠ [${refId}] is not defined`}
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        ⚠ [{refId}]
      </span>
    );
  }

  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`inline-flex items-center font-mono text-xs px-1.5 py-0.5 rounded border mx-0.5 transition-all cursor-pointer ${
        isSelected ? 'ring-2 ring-offset-1 ring-white/50 scale-105' : ''
      }`}
      style={{
        background: config
          ? isDark ? `${config.dot}22` : `${config.dot}18`
          : isDark ? '#374151' : '#f3f4f6',
        borderColor: config?.dot ?? '#6b7280',
        color: config?.dot ?? '#6b7280',
        transform: hovered ? 'scale(1.05)' : undefined,
      }}
      title={`Go to [${refId}]`}
    >
      [{refId}]
    </button>
  );
}

function SymbolChip({ symbol, meaning, isDark }: { symbol: string; meaning?: string; isDark: boolean }) {
  const [show, setShow] = useState(false);

  return (
    <span className="relative inline-block mx-0.5">
      <span
        className={`
          inline-flex items-center font-mono font-bold text-sm px-1 rounded cursor-help
          ${isDark
            ? 'text-violet-300 bg-violet-900/40 border border-violet-700/50'
            : 'text-violet-700 bg-violet-50 border border-violet-200'}
        `}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        {symbol}
      </span>
      {show && meaning && (
        <span className={`
          absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50
          text-xs whitespace-nowrap px-2 py-1 rounded shadow-lg
          pointer-events-none
          ${isDark ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-gray-900 text-white'}
        `}>
          {meaning}
        </span>
      )}
    </span>
  );
}
