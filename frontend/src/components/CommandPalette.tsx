import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  GitBranch,
  Plus,
  Home,
  Network,
  Wand2,
  MessageSquare,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '../config';

interface RepoSummary {
  id: number;
  name: string;
  owner: string;
  status: string;
}

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  badge?: string;
  icon: React.ReactNode;
  action: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CommandPalette({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [repos, setRepos] = useState<RepoSummary[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Sync native <dialog> showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
      fetch(`${API_BASE_URL}/repositories`)
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => {
          if (Array.isArray(data)) setRepos(data);
        })
        .catch(() => {});
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) onClose();
    };
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    dialog.addEventListener('cancel', onCancel);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
      dialog.removeEventListener('cancel', onCancel);
    };
  }, [onClose]);

  const items: CommandItem[] = useMemo(() => {
    const base: CommandItem[] = [
      {
        id: 'nav-home',
        label: 'Command Dashboard',
        subtitle: 'View all indexed repositories & 3D telemetry',
        badge: 'Route',
        icon: <Home size={15} className="text-[#00f5d4]" />,
        action: () => {
          navigate('/');
          onClose();
        },
      },
      {
        id: 'nav-about',
        label: 'About DevIntel',
        subtitle: 'Architecture pipeline, capabilities & verified benchmarks',
        badge: 'Route',
        icon: <Sparkles size={15} className="text-[#9d4edd]" />,
        action: () => {
          navigate('/about');
          onClose();
        },
      },
      {
        id: 'nav-add',
        label: 'Index New GitHub Repository',
        subtitle: 'Clone, parse Tree-sitter AST & generate Qdrant vectors',
        badge: 'Action',
        icon: <Plus size={15} className="text-[#ff2a85]" />,
        action: () => {
          navigate('/add');
          onClose();
        },
      },
    ];

    const repoItems: CommandItem[] = [];
    for (const r of repos) {
      repoItems.push({
        id: `repo-chat-${r.id}`,
        label: `${r.owner}/${r.name}`,
        subtitle: 'Open Neural Workspace & AI Chat',
        badge: r.status,
        icon: <MessageSquare size={15} className="text-[#3a86ff]" />,
        action: () => {
          navigate(`/repo/${r.id}`);
          onClose();
        },
      });
      if (r.status === 'COMPLETED') {
        repoItems.push({
          id: `repo-graph-${r.id}`,
          label: `${r.name} — 3D Architecture Galaxy`,
          subtitle: 'Launch WebGL 3D dependency topology',
          badge: '3D',
          icon: <Network size={15} className="text-[#9d4edd]" />,
          action: () => {
            navigate(`/repo/${r.id}?tab=graph`);
            onClose();
          },
        });
        repoItems.push({
          id: `repo-canvas-${r.id}`,
          label: `${r.name} — Spatial Infinite Canvas`,
          subtitle: 'Open draggable multi-panel workspace',
          badge: 'Canvas',
          icon: <Sparkles size={15} className="text-[#ffb703]" />,
          action: () => {
            navigate(`/repo/${r.id}?tab=canvas`);
            onClose();
          },
        });
        repoItems.push({
          id: `repo-studio-${r.id}`,
          label: `${r.name} — Code Studio`,
          subtitle: 'Generate tests, endpoints & refactors',
          badge: 'AI',
          icon: <Wand2 size={15} className="text-[#00f5d4]" />,
          action: () => {
            navigate(`/repo/${r.id}?tab=generate`);
            onClose();
          },
        });
      }
    }

    const all = [...base, ...repoItems];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 10);
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );
  }, [repos, query, navigate, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (e.key === 'Enter' && items[selectedIndex]) {
      e.preventDefault();
      items[selectedIndex].action();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cmd-palette-title"
      {...({ closedby: 'any' } as any)}
      className="m-auto w-full max-w-2xl rounded-2xl bg-[#090a16]/95 border border-[#00f5d4]/30 text-slate-100 shadow-[0_0_70px_-15px_rgba(0,245,212,0.4)] p-0 overflow-hidden backdrop-blur-2xl"
    >
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/80 bg-gradient-to-r from-[#00f5d4]/10 via-[#3a86ff]/5 to-[#ff2a85]/10">
        <Search size={17} className="text-[#00f5d4] shrink-0" />
        <h1 id="cmd-palette-title" className="sr-only">
          DevIntel Command Palette
        </h1>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Jump to repository, 3D Galaxy, Spatial Canvas, or action..."
          className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none font-sans"
        />
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          aria-label="Close command palette"
        >
          <X size={16} />
        </button>
      </div>

      <div className="max-h-80 overflow-y-auto p-2 space-y-1">
        {items.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No matching commands or repositories.
          </div>
        ) : (
          items.map((item, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={item.action}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition ${
                  active
                    ? 'bg-gradient-to-r from-[#00f5d4]/15 via-[#3a86ff]/15 to-[#ff2a85]/15 border border-[#00f5d4]/30'
                    : 'border border-transparent hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-900/90 border border-slate-700/70 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                      {item.badge}
                    </span>
                  )}
                  {active && (
                    <CornerDownLeft size={13} className="text-[#00f5d4]" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="px-4 py-2 border-t border-slate-800/80 bg-[#05050c] flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-3">
          <span>↑↓ Navigate</span>
          <span>↵ Launch</span>
          <span>Esc Close</span>
        </div>
        <span className="flex items-center gap-1 text-[#00f5d4]">
          <GitBranch size={11} /> DevIntel Cyber-Prism HUD
        </span>
      </div>
    </dialog>
  );
}
