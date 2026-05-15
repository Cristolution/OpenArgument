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
      backgroundColor: isDark ? '#1a1918' : '#faf9f7',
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
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Linear View
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {document.nodes.length} nodes
          </span>
          {document.warnings.length > 0 && (
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--warning)' }}>
              <AlertTriangle size={12} />
              {document.warnings.length} warning{document.warnings.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <button
          onClick={handleExportPng}
          className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors"
          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
        >
          <Download size={13} />
          Export PNG
        </button>
      </div>

      {/* Document header */}
      <div ref={containerRef} className="flex-1 overflow-y-auto">
        <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            {document.metadata.title ?? 'Untitled Argument'}
          </h1>
          <div className="flex flex-wrap gap-2 mt-2">
            {document.metadata.id && (
              <MetaBadge label="ID" value={document.metadata.id} />
            )}
            {document.metadata.field && (
              <MetaBadge label="Field" value={document.metadata.field} />
            )}
            {document.metadata.version && (
              <MetaBadge label="v" value={document.metadata.version} />
            )}
            {document.metadata.created && (
              <MetaBadge label="Created" value={document.metadata.created} />
            )}
            {document.metadata.tags?.map(t => (
              <span key={t} className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--info)' }}
              >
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
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
                    {config.label}s
                  </span>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {nodes.length}
                  </span>
                </div>
                <div className="space-y-2 ml-2">
                  {nodes.map(node => (
                    <NodeCard
                      key={node.id}
                      node={node}
                      nodeMap={nodeMap}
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
          <div className="mx-4 mb-6 rounded-xl border p-4"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--warning)', color: 'var(--warning)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={14} />
              <span className="text-sm font-semibold">Broken References</span>
            </div>
            {document.warnings.map((w, i) => (
              <div key={i} className="text-xs mt-1 font-mono" style={{ color: 'var(--warning)' }}>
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
  node, nodeMap, isSelected, onSelect
}: {
  node: ArgNode;
  nodeMap: Map<string, ArgNode>;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const config = LAYER_CONFIG[node.layer];

  return (
    <div
      id={`node-${node.id}`}
      onClick={onSelect}
      className="group relative rounded-xl border-l-4 border px-4 py-3 cursor-pointer transition-all duration-150 select-none"
      style={{
        borderLeftColor: config.dot,
        borderColor: isSelected ? config.dot : 'var(--border)',
        background: isSelected ? `${config.dot}15` : 'var(--bg-secondary)',
        boxShadow: isSelected ? `0 4px 12px ${config.dot}20` : 'none'
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          {/* ID badge */}
          <span
            className="font-mono font-bold text-xs px-2 py-0.5 rounded-md"
            style={{ background: `${config.dot}22`, color: config.dot }}
          >
            [{node.id}]
          </span>
          {/* Layer badge */}
          <span className="text-xs px-1.5 py-0.5 rounded font-medium"
            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            {config.label}
          </span>
          {/* Objection type */}
          {node.type && (
            <span className="text-xs px-1.5 py-0.5 rounded font-medium"
              style={{ backgroundColor: 'var(--error)', color: '#fff', opacity: 0.85 }}
            >
              {node.type}
            </span>
          )}
          {/* Tags */}
          {node.tags?.map(tag => (
            <span key={tag} className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded"
              style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}
            >
              <Tag size={9} />
              {tag}
            </span>
          ))}
        </div>
        {/* Warning indicator */}
        {node.warnings && node.warnings.length > 0 && (
          <span title={node.warnings.join('\n')} style={{ color: 'var(--warning)' }}>
            <AlertTriangle size={13} />
          </span>
        )}
      </div>

      {/* Text content */}
      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
        <InlineText segments={node.parsedText} nodeMap={nodeMap} />
      </p>

      {/* Footer: refs / derived_from / target / answers */}
      {(node.refs || node.derived_from || node.target || node.answers) && (
        <div className="mt-2 pt-2 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--border)' }}>
          {node.target?.map(t => (
            <MetaLink key={t} label="targets" value={t} color={config.dot} />
          ))}
          {node.derived_from?.map(d => (
            <MetaLink key={d} label="from" value={d} color="var(--info)" />
          ))}
          {node.answers?.map(a => (
            <MetaLink key={a} label="answers" value={a} color="var(--info)" />
          ))}
          {node.refs?.map(r => (
            <a
              key={r}
              href={r.startsWith('http') ? r : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs underline underline-offset-2"
              style={{ color: 'var(--warning)' }}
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

function MetaBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="text-xs px-2 py-0.5 rounded font-mono"
      style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
    >
      <span style={{ color: 'var(--text-muted)' }}>{label}: </span>
      {value}
    </span>
  );
}

function MetaLink({ label, value, color }: {
  label: string; value: string; color: string;
}) {
  return (
    <span className="flex items-center gap-1 text-xs font-mono" style={{ color }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
      [{value}]
    </span>
  );
}
