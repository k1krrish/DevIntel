import { useMemo, useState } from 'react';
import { Eye, GitBranch } from 'lucide-react';

export interface GraphNode {
  id: string;
  label: string;
  folder: string;
  language: string;
  lines: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  id: string;
}

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  hubFiles: { file: string; dependents: number }[];
  selectedFolder: string;
  onSelectFile: (path: string) => void;
}

const CLUSTER_COLORS = [
  '#a855f7', // purple
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#8b5cf6', // violet
];

export default function ArchitectureGraphView({
  nodes,
  edges,
  hubFiles,
  selectedFolder,
  onSelectFile,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const hubMap = useMemo(() => {
    const map = new Map<string, number>();
    hubFiles.forEach((h) => map.set(h.file, h.dependents));
    return map;
  }, [hubFiles]);

  const { visibleNodes, visibleEdges, folderColorMap } = useMemo(() => {
    const folderFiltered =
      selectedFolder === 'all'
        ? nodes
        : nodes.filter((n) => n.folder === selectedFolder);

    const degree = new Map<string, number>();
    edges.forEach((e) => {
      degree.set(e.source, (degree.get(e.source) || 0) + 1);
      degree.set(e.target, (degree.get(e.target) || 0) + 1);
    });

    // Prefer connected nodes; if none have edges, show up to 24 nodes grouped by module
    const connected = folderFiltered.filter((n) => (degree.get(n.id) || 0) > 0);
    const pool = connected.length > 0 ? connected : folderFiltered;

    const sorted = [...pool]
      .sort((a, b) => (degree.get(b.id) || 0) - (degree.get(a.id) || 0) || b.lines - a.lines)
      .slice(0, 36);

    const visibleSet = new Set(sorted.map((n) => n.id));
    const filteredEdges = edges.filter(
      (e) => visibleSet.has(e.source) && visibleSet.has(e.target)
    );

    // Group order by folder for cleaner cluster adjacency
    const ordered = [...sorted].sort((a, b) => a.folder.localeCompare(b.folder));
    const colorMap = new Map<string, string>();
    ordered.forEach((n) => {
      if (!colorMap.has(n.folder)) {
        colorMap.set(n.folder, CLUSTER_COLORS[colorMap.size % CLUSTER_COLORS.length]);
      }
    });

    return {
      visibleNodes: ordered,
      visibleEdges: filteredEdges,
      folderColorMap: colorMap,
    };
  }, [nodes, edges, selectedFolder]);

  const layout = useMemo(() => {
    const width = 880;
    const height = 420;
    const cx = width / 2;
    const cy = height / 2;
    const count = Math.max(visibleNodes.length, 1);

    // Place top hub nodes closer to center, other nodes on outer ring
    const positions = new Map<string, { x: number; y: number }>();
    const innerNodes = visibleNodes.filter((n) => hubMap.has(n.id));
    const outerNodes = visibleNodes.filter((n) => !hubMap.has(n.id));

    if (innerNodes.length > 0 && outerNodes.length > 0) {
      innerNodes.forEach((n, idx) => {
        const angle = (2 * Math.PI * idx) / innerNodes.length - Math.PI / 2;
        const r = innerNodes.length === 1 ? 0 : 75;
        positions.set(n.id, { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
      });
      outerNodes.forEach((n, idx) => {
        const angle = (2 * Math.PI * idx) / outerNodes.length - Math.PI / 2;
        positions.set(n.id, { x: cx + 275 * Math.cos(angle), y: cy + 160 * Math.sin(angle) });
      });
    } else {
      visibleNodes.forEach((n, idx) => {
        const angle = (2 * Math.PI * idx) / count - Math.PI / 2;
        const rx = count <= 8 ? 170 : 280;
        const ry = count <= 8 ? 120 : 155;
        positions.set(n.id, { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) });
      });
    }

    return { width, height, positions };
  }, [visibleNodes, hubMap]);

  const activeNodeId = hoveredId || focusedId;
  const activeNode = visibleNodes.find((n) => n.id === activeNodeId) || null;
  const activeOutgoing = visibleEdges.filter((e) => e.source === activeNodeId);
  const activeIncoming = visibleEdges.filter((e) => e.target === activeNodeId);

  if (visibleNodes.length === 0) {
    return null;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch size={15} className="text-purple-400" />
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Interactive Dependency Topology ({visibleNodes.length} nodes, {visibleEdges.length} edges)
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          {Array.from(folderColorMap.entries())
            .slice(0, 6)
            .map(([folder, color]) => (
              <span key={folder} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: color }}
                />
                <span className="font-mono">{folder}</span>
              </span>
            ))}
        </div>
      </div>

      <div className="relative bg-slate-950/90 border border-slate-800/80 rounded-xl overflow-hidden">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="w-full h-[360px] select-none"
          role="img"
          aria-label="Repository architecture dependency graph"
        >
          <defs>
            <marker
              id="dep-arrow"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
            </marker>
            <marker
              id="dep-arrow-active"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#c084fc" />
            </marker>
          </defs>

          {/* Subtle background grid */}
          <pattern id="graph-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e293b" strokeWidth="0.6" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#graph-grid)" opacity="0.55" />

          {/* Edges */}
          {visibleEdges.map((edge) => {
            const p1 = layout.positions.get(edge.source);
            const p2 = layout.positions.get(edge.target);
            if (!p1 || !p2) return null;
            const isHighlighted =
              activeNodeId && (edge.source === activeNodeId || edge.target === activeNodeId);
            const dimmed = activeNodeId && !isHighlighted;
            return (
              <line
                key={edge.id}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isHighlighted ? '#c084fc' : '#475569'}
                strokeWidth={isHighlighted ? 2 : 1.1}
                strokeOpacity={dimmed ? 0.15 : isHighlighted ? 0.95 : 0.5}
                markerEnd={isHighlighted ? 'url(#dep-arrow-active)' : 'url(#dep-arrow)'}
              />
            );
          })}

          {/* Nodes */}
          {visibleNodes.map((node) => {
            const pos = layout.positions.get(node.id);
            if (!pos) return null;
            const isHub = hubMap.has(node.id);
            const isConnectedToActive =
              activeNodeId === node.id ||
              visibleEdges.some(
                (e) =>
                  (e.source === activeNodeId && e.target === node.id) ||
                  (e.target === activeNodeId && e.source === node.id)
              );
            const dimmed = activeNodeId && !isConnectedToActive;
            const fillColor = folderColorMap.get(node.folder) || '#3b82f6';
            const radius = isHub ? 11 : 7.5;

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="cursor-pointer"
                style={{ opacity: dimmed ? 0.25 : 1, transition: 'opacity 150ms ease' }}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setFocusedId((prev) => (prev === node.id ? null : node.id))}
                onDoubleClick={() => onSelectFile(node.id)}
              >
                {isHub && (
                  <circle
                    r={radius + 5}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                    opacity="0.85"
                  />
                )}
                <circle
                  r={radius}
                  fill={fillColor}
                  stroke={activeNodeId === node.id ? '#ffffff' : '#0f172a'}
                  strokeWidth={activeNodeId === node.id ? 2.5 : 1.5}
                />
                <text
                  y={radius + 12}
                  textAnchor="middle"
                  className="fill-slate-300 text-[9.5px] font-mono pointer-events-none"
                >
                  {node.label.length > 18 ? `${node.label.slice(0, 16)}…` : node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Bottom inspector bar */}
        <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          {activeNode ? (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-white truncate">{activeNode.id}</span>
                <span className="text-slate-400">
                  ({activeNode.lines} lines • {activeOutgoing.length} imports • {activeIncoming.length} dependents)
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectFile(activeNode.id)}
                className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-medium flex items-center gap-1 transition"
              >
                <Eye size={12} />
                <span>Inspect File</span>
              </button>
            </>
          ) : (
            <span className="text-slate-400 text-[11px]">
              Hover or click any node to trace imports; double-click to inspect source code. Gold rings highlight central hub files.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
