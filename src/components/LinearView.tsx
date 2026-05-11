import { useMemo, useRef } from 'react';
import { useStore } from '../store/useStore';
import { LAYER_CONFIG, LAYER_ORDER } from '../config/layers';
import { ArgNode, NodeLayer } from '../types/argument';
import InlineText from './InlineText';
import { toPng } from 'html-to-image';
import { Download, AlertTriangle, Tag, Link2 } from 'lucide-react';

export default function LinearView() {
  const { document, theme, selectedNodeId, selectNode } = useStore();
  const isDark = theme === 'dark';
  const containerRef = useRef<HTMLDivElement>(null);

  const nodeMap = useMemo(() => {
    const m = new Map<string, ArgNode>();
    document?.nodes.forEach(n => m.set(n.id, n));
    return m;
  }, [document]);

  const grouped = useMemo(() => {
    const g: Partial<Record<NodeLayer, ArgNode[]>> = {};
    if (!document) return g;
    for (const layer of LAYER_ORDER) {
      const nodes = document.nodes.filter(n => n.layer === layer);
      if (nodes.length) g[layer] = nodes;
    }
    return g;
  }, [document]);

  const handleExportPng = async () => {
    if (!containerRef.current) return;
    const dataUrl = await toPng(containerRef.current, {
      backgroundColor: isDark ? '#030712' : '#ffffff',
      pixelRatio: 2,
    });
    const a = window.document.createElement('a');
    a.href = dataUrl;
    a.download = `${document?.metadata?.id ?? 'argument'}-linear.png`;
    a.click();
  };

  if (!document) {
    return (
      <div className={`flex-1 flex items-center justify-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
        No document loaded
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Toolbar */}
      <div className={`flex items-center justify-between px-4 py-2 border-b ${
        isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
      }`}>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
            Linear View
          </span>
          <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            {document.nodes.length} nodes
          </span>
          {document.warnings.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-amber-400">
              <AlertTriangle size={12} />
              {document.warnings.length} warning{document.warnings.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <button
          onClick={handleExportPng}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${
            isDark
              ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
          }`}
        >
          <Download size={13} />
          Export PNG
        </button>
      </div>

      {/* Document header */}
      <div ref={containerRef} className={`flex-1 overflow-y-auto`}>
        <div className={`px-6 py-5 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <h1 className={`text-xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {document.metadata.title ?? 'Untitled Argument'}
          </h1>
          <div className="flex flex-wrap gap-2 mt-2">
            {document.metadata.id && (
              <MetaBadge label="ID" value={document.metadata.id} isDark={isDark} />
            )}
            {document.metadata.field && (
              <MetaBadge label="Field" value={document.metadata.field} isDark={isDark} />
            )}
            {document.metadata.version && (
              <MetaBadge label="v" value={document.metadata.version} isDark={isDark} />
            )}
            {document.metadata.created && (
              <MetaBadge label="Created" value={document.metadata.created} isDark={isDark} />
            )}
            {document.metadata.tags?.map(t => (
              <span key={t} className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                isDark ? 'bg-violet-900/40 text-violet-300 border border-violet-700/50'
                       : 'bg-violet-100 text-violet-700 border border-violet-200'
              }`}>
                #{t}
              </span>
            ))}
          </div>
        </div>

        {/* Layers */}
        <div className="px-4 py-4 space-y-6">
          {(LAYER_ORDER as NodeLayer[]).map(layer => {
            const nodes = grouped[layer];
            if (!nodes) return null;
            const config = LAYER_CONFIG[layer];
            return (
              <div key={layer}>
                {/* Section header */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-base">{config.icon}</span>
                  <span className={`text-xs font-bold uppercase tracking-widest ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {config.label}s
                  </span>
                  <div className={`flex-1 h-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />
                  <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                    {nodes.length}
                  </span>
                </div>
                <div className="space-y-2 ml-2">
                  {nodes.map(node => (
                    <NodeCard
                      key={node.id}
                      node={node}
                      nodeMap={nodeMap}
                      isDark={isDark}
                      isSelected={selectedNodeId === node.id}
                      onSelect={() => selectNode(selectedNodeId === node.id ? null : node.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Warnings panel */}
        {document.warnings.length > 0 && (
          <div className={`mx-4 mb-6 rounded-xl border p-4 ${
            isDark
              ? 'bg-amber-950/30 border-amber-800/50'
              : 'bg-amber-50 border-amber-200'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={14} className="text-amber-500" />
              <span className={`text-sm font-semibold ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                Broken References
              </span>
            </div>
            {document.warnings.map((w, i) => (
              <div key={i} className={`text-xs mt-1 font-mono ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                [{w.nodeId}] → [{w.refId}] not defined
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NodeCard({
  node, nodeMap, isDark, isSelected, onSelect
}: {
  node: ArgNode;
  nodeMap: Map<string, ArgNode>;
  isDark: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const config = LAYER_CONFIG[node.layer];

  return (
    <div
      id={`node-${node.id}`}
      onClick={onSelect}
      className={`
        group relative rounded-xl border-l-4 border px-4 py-3 cursor-pointer
        transition-all duration-150 select-none
        ${isSelected
          ? isDark
            ? 'ring-2 ring-violet-500/60 shadow-lg shadow-violet-900/20'
            : 'ring-2 ring-violet-400/60 shadow-lg shadow-violet-100'
          : isDark
            ? 'hover:shadow-md hover:shadow-black/30'
            : 'hover:shadow-md hover:shadow-gray-200'
        }
      `}
      style={{
        borderLeftColor: config.dot,
        borderColor: isSelected ? config.dot : isDark ? '#1f2937' : '#e5e7eb',
        background: isDark
          ? isSelected ? `${config.dot}15` : '#111827'
          : isSelected ? `${config.dot}08` : '#ffffff',
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          {/* ID badge */}
          <span
            className="font-mono font-bold text-xs px-2 py-0.5 rounded-md"
            style={{
              background: `${config.dot}22`,
              color: config.dot,
            }}
          >
            [{node.id}]
          </span>
          {/* Layer badge */}
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
            isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
          }`}>
            {config.label}
          </span>
          {/* Objection type */}
          {node.type && (
            <span className="text-xs px-1.5 py-0.5 rounded font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
              {node.type}
            </span>
          )}
          {/* Tags */}
          {node.tags?.map(tag => (
            <span key={tag} className={`flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded ${
              isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
            }`}>
              <Tag size={9} />
              {tag}
            </span>
          ))}
        </div>
        {/* Warning indicator */}
        {node.warnings && node.warnings.length > 0 && (
          <span title={node.warnings.join('\n')} className="text-amber-400 shrink-0">
            <AlertTriangle size={13} />
          </span>
        )}
      </div>

      {/* Text content */}
      <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
        <InlineText segments={node.parsedText} nodeMap={nodeMap} />
      </p>

      {/* Footer: refs / derived_from / target / answers */}
      {(node.refs || node.derived_from || node.target || node.answers) && (
        <div className={`mt-2 pt-2 border-t flex flex-wrap gap-2 ${
          isDark ? 'border-gray-800' : 'border-gray-100'
        }`}>
          {node.target?.map(t => (
            <MetaLink key={t} label="targets" value={t} color="#f43f5e" isDark={isDark} />
          ))}
          {node.derived_from?.map(d => (
            <MetaLink key={d} label="from" value={d} color="#3b82f6" isDark={isDark} />
          ))}
          {node.answers?.map(a => (
            <MetaLink key={a} label="answers" value={a} color="#6366f1" isDark={isDark} />
          ))}
          {node.refs?.map(r => (
            <a
              key={r}
              href={r.startsWith('http') ? r : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 underline underline-offset-2"
              onClick={e => e.stopPropagation()}
            >
              <Link2 size={10} />
              {r.startsWith('http') ? (() => { try { return new URL(r).hostname; } catch { return r; } })() : r}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function MetaBadge({ label, value, isDark }: { label: string; value: string; isDark: boolean }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded font-mono ${
      isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
    }`}>
      <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>{label}: </span>
      {value}
    </span>
  );
}

function MetaLink({ label, value, color, isDark }: {
  label: string; value: string; color: string; isDark: boolean;
}) {
  return (
    <span className="flex items-center gap-1 text-xs font-mono"
      style={{ color }}
    >
      <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>{label}:</span>
      [{value}]
    </span>
  );
}
