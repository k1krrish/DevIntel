import React, { useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MessageSquare,
  Network,
  FolderTree,
  ShieldCheck,
  Send,
  Sparkles,
  Move,
  Eye,
  Wand2,
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

interface Props {
  repoName: string;
  overview: { total_files: number; total_chunks: number; languages: Record<string, number> } | null;
  hubFiles: { file: string; dependents: number }[];
  files: string[];
  chatHistory: ChatMessage[];
  chatLoading: boolean;
  query: string;
  setQuery: (q: string) => void;
  onSendChat: (custom?: string) => void;
  onOpenFile: (path: string) => void;
  onJumpTab: (tab: 'chat' | 'search' | 'graph' | 'generate' | 'files' | 'overview') => void;
}

interface CardPos {
  x: number;
  y: number;
}

export default function SpatialCanvasView({
  repoName,
  overview,
  hubFiles,
  files,
  chatHistory,
  chatLoading,
  query,
  setQuery,
  onSendChat,
  onOpenFile,
  onJumpTab,
}: Props) {
  const [pan, setPan] = useState({ x: 30, y: 24 });
  const [zoom, setZoom] = useState(0.95);
  const [cards, setCards] = useState<Record<string, CardPos>>({
    chat: { x: 24, y: 24 },
    telemetry: { x: 440, y: 24 },
    files: { x: 440, y: 310 },
    actions: { x: 820, y: 120 },
  });

  const dragState = useRef<{
    type: 'pan' | 'card';
    cardKey?: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const onCanvasPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-card]')) return;
    dragState.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const onCardHeaderPointerDown = (e: React.PointerEvent, key: string) => {
    e.stopPropagation();
    dragState.current = {
      type: 'card',
      cardKey: key,
      startX: e.clientX,
      startY: e.clientY,
      origX: cards[key].x,
      origY: cards[key].y,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragState.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (d.type === 'pan') {
      setPan({ x: d.origX + dx, y: d.origY + dy });
    } else if (d.type === 'card' && d.cardKey) {
      setCards((prev) => ({
        ...prev,
        [d.cardKey!]: {
          x: d.origX + dx / zoom,
          y: d.origY + dy / zoom,
        },
      }));
    }
  };

  const onPointerUp = () => {
    dragState.current = null;
  };

  const wires: [string, string, string][] = [
    ['chat', 'telemetry', '#00f5d4'],
    ['telemetry', 'files', '#9d4edd'],
    ['telemetry', 'actions', '#ff2a85'],
    ['files', 'actions', '#ffb703'],
  ];

  return (
    <div className="prism-card rounded-2xl overflow-hidden flex flex-col">
      {/* Canvas Toolbar */}
      <div className="px-4 py-2.5 border-b border-white/10 bg-[#060713]/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono">
          <Sparkles size={14} className="text-[#ffb703]" />
          <span className="font-bold text-white">INFINITE SPATIAL CANVAS</span>
          <span className="text-slate-400 hidden sm:inline">• Drag cards or pan background</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.1).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <span className="px-2 text-xs font-mono text-[#00f5d4]">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.1).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPan({ x: 30, y: 24 });
              setZoom(0.95);
              setCards({
                chat: { x: 24, y: 24 },
                telemetry: { x: 440, y: 24 },
                files: { x: 440, y: 310 },
                actions: { x: 820, y: 120 },
              });
            }}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[11px] font-mono flex items-center gap-1"
          >
            <RotateCcw size={11} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Infinite Canvas Viewport */}
      <div
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="relative h-[620px] bg-[#030309] cyber-dots overflow-hidden cursor-grab active:cursor-grabbing select-none"
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
          className="relative w-[1400px] h-[900px]"
        >
          {/* Animated SVG Bezier Energy Wires */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {wires.map(([from, to, color]) => {
              const a = cards[from];
              const b = cards[to];
              const x1 = a.x + 170;
              const y1 = a.y + 110;
              const x2 = b.x + 160;
              const y2 = b.y + 90;
              const mx = (x1 + x2) / 2;
              return (
                <path
                  key={`${from}-${to}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeOpacity={0.45}
                  strokeDasharray="6 6"
                />
              );
            })}
          </svg>

          {/* CARD 1: Neural Chat Node */}
          <div
            data-card
            style={{ left: cards.chat.x, top: cards.chat.y }}
            className="absolute w-[380px] rounded-2xl bg-[#090a18]/95 border border-[#00f5d4]/40 shadow-[0_0_35px_rgba(0,245,212,0.18)] backdrop-blur-xl overflow-hidden flex flex-col"
          >
            <div
              onPointerDown={(e) => onCardHeaderPointerDown(e, 'chat')}
              className="px-3.5 py-2.5 border-b border-white/10 bg-gradient-to-r from-[#00f5d4]/15 to-transparent flex items-center justify-between cursor-move"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00f5d4]">
                <MessageSquare size={13} />
                <span>NEURAL Q&A // {repoName}</span>
              </div>
              <Move size={12} className="text-slate-500" />
            </div>
            <div className="p-3 h-64 overflow-y-auto space-y-2 text-xs select-text">
              {chatHistory.length === 0 ? (
                <div className="text-slate-400 text-center py-12">
                  Ask a question below to query {repoName}&apos;s AST vectors directly from the canvas.
                </div>
              ) : (
                chatHistory.slice(-4).map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl ${
                      m.role === 'user'
                        ? 'bg-[#3a86ff]/25 border border-[#3a86ff]/40 text-white ml-6'
                        : 'bg-white/5 border border-white/10 text-slate-200 mr-4'
                    }`}
                  >
                    <div className="line-clamp-5 whitespace-pre-wrap">{m.content}</div>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="text-[#00f5d4] font-mono text-[11px] animate-pulse">
                  Synthesizing AST response...
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSendChat();
              }}
              className="p-2.5 border-t border-white/10 flex gap-2"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask AI..."
                className="flex-1 bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00f5d4]"
              />
              <button
                type="submit"
                disabled={chatLoading || !query.trim()}
                className="px-3 py-1.5 rounded-lg bg-[#00f5d4] text-slate-950 font-bold text-xs disabled:opacity-40"
              >
                <Send size={12} />
              </button>
            </form>
          </div>

          {/* CARD 2: Telemetry & Hub Radar */}
          <div
            data-card
            style={{ left: cards.telemetry.x, top: cards.telemetry.y }}
            className="absolute w-[340px] rounded-2xl bg-[#090a18]/95 border border-[#9d4edd]/45 shadow-[0_0_35px_rgba(157,78,221,0.2)] backdrop-blur-xl overflow-hidden"
          >
            <div
              onPointerDown={(e) => onCardHeaderPointerDown(e, 'telemetry')}
              className="px-3.5 py-2.5 border-b border-white/10 bg-gradient-to-r from-[#9d4edd]/20 to-transparent flex items-center justify-between cursor-move"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#d8b4fe]">
                <Network size={13} />
                <span>TELEMETRY & HUB RADAR</span>
              </div>
              <Move size={12} className="text-slate-500" />
            </div>
            <div className="p-3.5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                  <div className="text-[10px] text-slate-400 font-mono">INDEXED FILES</div>
                  <div className="text-lg font-bold text-[#00f5d4] font-mono">
                    {overview?.total_files ?? files.length}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                  <div className="text-[10px] text-slate-400 font-mono">VECTOR CHUNKS</div>
                  <div className="text-lg font-bold text-[#ff2a85] font-mono">
                    {overview?.total_chunks ?? '—'}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono text-slate-400 mb-1.5">TOP HUB FILES</div>
                <div className="space-y-1">
                  {hubFiles.slice(0, 3).map((h) => (
                    <button
                      key={h.file}
                      type="button"
                      onClick={() => onOpenFile(h.file)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-left transition"
                    >
                      <span className="font-mono text-[11px] text-slate-200 truncate">{h.file}</span>
                      <span className="text-[10px] font-mono text-[#ffb703] shrink-0 ml-2">
                        {h.dependents} links
                      </span>
                    </button>
                  ))}
                  {hubFiles.length === 0 && (
                    <div className="text-[11px] text-slate-500 italic">Open 3D Galaxy tab to load hubs</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3: Quick File Inspector */}
          <div
            data-card
            style={{ left: cards.files.x, top: cards.files.y }}
            className="absolute w-[340px] rounded-2xl bg-[#090a18]/95 border border-[#ffb703]/40 shadow-[0_0_35px_rgba(255,183,3,0.15)] backdrop-blur-xl overflow-hidden"
          >
            <div
              onPointerDown={(e) => onCardHeaderPointerDown(e, 'files')}
              className="px-3.5 py-2.5 border-b border-white/10 bg-gradient-to-r from-[#ffb703]/15 to-transparent flex items-center justify-between cursor-move"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#ffd166]">
                <FolderTree size={13} />
                <span>FILE STREAM ({files.length})</span>
              </div>
              <Move size={12} className="text-slate-500" />
            </div>
            <div className="p-2.5 max-h-52 overflow-y-auto space-y-1">
              {files.slice(0, 14).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onOpenFile(f)}
                  className="w-full px-2.5 py-1.5 rounded-lg hover:bg-white/10 flex items-center justify-between text-left transition group"
                >
                  <span className="font-mono text-[11px] text-slate-300 group-hover:text-[#00f5d4] truncate">
                    {f}
                  </span>
                  <Eye size={12} className="text-slate-500 group-hover:text-white shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {/* CARD 4: Quick Launch Dock */}
          <div
            data-card
            style={{ left: cards.actions.x, top: cards.actions.y }}
            className="absolute w-[280px] rounded-2xl bg-[#090a18]/95 border border-[#ff2a85]/45 shadow-[0_0_35px_rgba(255,42,133,0.2)] backdrop-blur-xl overflow-hidden"
          >
            <div
              onPointerDown={(e) => onCardHeaderPointerDown(e, 'actions')}
              className="px-3.5 py-2.5 border-b border-white/10 bg-gradient-to-r from-[#ff2a85]/20 to-transparent flex items-center justify-between cursor-move"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#ff85b3]">
                <Wand2 size={13} />
                <span>MODULE LAUNCHPAD</span>
              </div>
              <Move size={12} className="text-slate-500" />
            </div>
            <div className="p-3 space-y-2 text-xs">
              <button
                type="button"
                onClick={() => onJumpTab('graph')}
                className="w-full px-3 py-2 rounded-xl bg-[#9d4edd]/20 hover:bg-[#9d4edd]/30 border border-[#9d4edd]/40 text-white font-semibold flex items-center gap-2 transition"
              >
                <Network size={14} className="text-[#d8b4fe]" />
                <span>Open 3D Architecture Galaxy</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpTab('generate')}
                className="w-full px-3 py-2 rounded-xl bg-[#00f5d4]/15 hover:bg-[#00f5d4]/25 border border-[#00f5d4]/40 text-white font-semibold flex items-center gap-2 transition"
              >
                <Wand2 size={14} className="text-[#00f5d4]" />
                <span>Open AI Code Studio</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpTab('overview')}
                className="w-full px-3 py-2 rounded-xl bg-[#ff2a85]/15 hover:bg-[#ff2a85]/25 border border-[#ff2a85]/40 text-white font-semibold flex items-center gap-2 transition"
              >
                <ShieldCheck size={14} className="text-[#ff85b3]" />
                <span>Run Security & Arch Audit</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
