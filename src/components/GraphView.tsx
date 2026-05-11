import { useEffect, useMemo, useRef } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  Node, Edge, useNodesState, useEdgesState,
  MarkerType, BackgroundVariant, Handle, Position, NodeProps,
  useReactFlow, ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { useStore } from '../store/useStore';
import { LAYER_CONFIG, EDGE_CONFIG } from '../config/layers';
import { ArgNode } from '../types/argument';
import { toPng } from 'html-to-image';
import { Download, AlertTriangle } from 'lucide-react';

// ─── Custom node ──────────────────────────────────────────────────────────────
function ArgNodeComponent({ data, selected }: NodeProps) {
  const nd = data as { node: ArgNode; isDark: boolean };
  const { node, isDark } = nd;
  const config = LAYER_CONFIG[node.layer];

  return (
    <div
      className="relative rounded-xl border-2 px-3 py-2 min-w-[160px] max-w-[260px] shadow-lg transition-all"
      style={{
        borderColor: selected ? '#a78bfa' : config.dot,
        background: isDark ? '#111827' : '#ffffff',
        boxShadow: selected
          ? `0 0 0 3px ${config.dot}55`
          : isDark
            ? '0 4px 12px rgba(0,0,0,0.5)'
            : '0 4px 12px rgba(0,0,0,0.1)',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: config.dot, border: 'none', width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: config.dot, border: 'none', width: 8, height: 8 }} />

      {/* Header */}
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-sm">{config.icon}</span>
        <span
          className="font-mono font-bold text-xs px-1.5 py-0.5 rounded"
          style={{ background: `${config.dot}25`, color: config.dot }}
        >
          [{node.id}]
        </span>
        {node.warnings && node.warnings.length > 0 && (
          <AlertTriangle size={11} className="text-amber-400" />
        )}
      </div>

      {/* Text */}
      <p
        className="text-xs leading-relaxed line-clamp-4"
        style={{ color: isDark ? '#d1d5db' : '#374151' }}
      >
        {node.parsedText.map((seg, i) => {
          if (seg.kind === 'ref') return <span key={i} style={{ color: config.dot }} className="font-mono font-semibold">[{seg.refId}]</span>;
          if (seg.kind === 'symbol') return <span key={i} className="font-mono font-bold" style={{ color: '#a78bfa' }}>{seg.value}</span>;
          return <span key={i}>{seg.value}</span>;
        })}
      </p>

      {/* Type badge */}
      {node.type && (
        <span className="mt-1 inline-block text-xs px-1.5 py-0.5 rounded font-medium bg-rose-500/15 text-rose-400">
          {node.type}
        </span>
      )}
    </div>
  );
}

const nodeTypes = { argNode: ArgNodeComponent };

// ─── Dagre layout ─────────────────────────────────────────────────────────────
function layoutGraph(nodes: Node[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80, marginx: 40, marginy: 40 });

  nodes.forEach(n => g.setNode(n.id, { width: 240, height: 100 }));
  edges.forEach(e => g.setEdge(e.source, e.target));

  dagre.layout(g);

  return nodes.map(n => {
    const pos = g.node(n.id);
    return { ...n, position: { x: pos.x - 120, y: pos.y - 50 } };
  });
}

// ─── Inner graph (needs ReactFlow context) ────────────────────────────────────
function GraphInner() {
  const { document, theme, selectedNodeId, selectNode } = useStore();
  const isDark = theme === 'dark';
  const { fitView } = useReactFlow();
  const containerRef = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const rawNodes: Node[] = useMemo(() => {
    if (!document) return [];
    return document.nodes.map(n => ({
      id: n.id,
      type: 'argNode',
      position: { x: 0, y: 0 },
      data: { node: n, isDark },
      selected: n.id === selectedNodeId,
    }));
  }, [document, isDark, selectedNodeId]);

  const rawEdges: Edge[] = useMemo(() => {
    if (!document) return [];
    return document.edges
      .filter(e => !e.target.startsWith('ext:'))
      .map(e => {
        const ec = EDGE_CONFIG[e.edgeType];
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          type: 'smoothstep',
          animated: e.edgeType === 'attacks' || e.edgeType === 'defends',
          style: {
            stroke: ec.hex,
            strokeWidth: 2,
            strokeDasharray: ec.dashArray ?? undefined,
          },
          labelStyle: {
            fontSize: 10,
            fill: ec.hex,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: isDark ? '#111827' : '#ffffff',
            fillOpacity: 0.85,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: ec.hex,
            width: 16,
            height: 16,
          },
        };
      });
  }, [document, isDark]);

  useEffect(() => {
    if (!rawNodes.length) return;
    const laid = layoutGraph(rawNodes, rawEdges);
    setNodes(laid);
    setEdges(rawEdges);
    setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
  }, [rawNodes, rawEdges]);

  const handleExportPng = async () => {
    if (!containerRef.current) return;
    const dataUrl = await toPng(containerRef.current, {
      backgroundColor: isDark ? '#030712' : '#f9fafb',
      pixelRatio: 2,
    });
    const a = window.document.createElement('a');
    a.href = dataUrl;
    a.download = `${document?.metadata?.id ?? 'argument'}-graph.png`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full" ref={containerRef}>
      {/* Toolbar */}
      <div className={`flex items-center justify-between px-4 py-2 border-b shrink-0 ${
        isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
      }`}>
        <div className="flex items-center gap-4">
          <span className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
            Graph View
          </span>
          {/* Edge legend */}
          <div className="flex items-center gap-3">
            {Object.entries(EDGE_CONFIG).map(([type, ec]) => (
              <div key={type} className="flex items-center gap-1">
                <div className="w-4 h-0.5 rounded" style={{ background: ec.hex }} />
                <span className="text-xs" style={{ color: ec.hex }}>{ec.label}</span>
              </div>
            ))}
          </div>
        </div>
        <button
          onClick={handleExportPng}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg ${
            isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
          }`}
        >
          <Download size={13} />
          Export PNG
        </button>
      </div>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => selectNode(node.id === selectedNodeId ? null : node.id)}
          fitView
          proOptions={{ hideAttribution: true }}
          colorMode={isDark ? 'dark' : 'light'}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color={isDark ? '#1f2937' : '#e5e7eb'}
          />
          <Controls
            style={{
              background: isDark ? '#111827' : '#fff',
              border: isDark ? '1px solid #1f2937' : '1px solid #e5e7eb',
            }}
          />
          <MiniMap
            nodeColor={(n) => {
              const argNode = document?.nodes.find(an => an.id === (n as Node).id);
              return argNode ? LAYER_CONFIG[argNode.layer].dot : '#6b7280';
            }}
            style={{
              background: isDark ? '#111827' : '#f9fafb',
              border: isDark ? '1px solid #1f2937' : '1px solid #e5e7eb',
            }}
          />
        </ReactFlow>

        {/* Node layer legend */}
        <div className={`absolute top-3 right-3 rounded-xl border p-3 text-xs space-y-1.5 ${
          isDark ? 'bg-gray-900/90 border-gray-800' : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm`}>
          {Object.entries(LAYER_CONFIG).map(([, cfg]) => (
            <div key={cfg.label} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: cfg.dot }} />
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>{cfg.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GraphView() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}
