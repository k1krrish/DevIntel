import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import AddRepository from './components/AddRepository';
import Workspace from './components/Workspace';
import CommandPalette from './components/CommandPalette';
import { Terminal, Plus, Github, Layers, Search, Cpu } from 'lucide-react';
import { API_BASE_URL } from './config';

function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const location = useLocation();
  const [engineOnline, setEngineOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const checkEngine = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/repositories`, { method: 'GET' });
        setEngineOnline(res.ok);
      } catch {
        setEngineOnline(false);
      }
    };
    checkEngine();
    const interval = setInterval(checkEngine, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05050d]/80 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
      {/* Top iridescent hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#00f5d4] via-[#3a86ff] via-[#ff2a85] to-[#ffb703]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3 font-bold text-lg tracking-tight group">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00f5d4] via-[#3a86ff] to-[#ff2a85] p-[1.5px] shadow-[0_0_24px_rgba(0,245,212,0.35)] group-hover:shadow-[0_0_32px_rgba(255,42,133,0.5)] transition">
              <div className="w-full h-full rounded-[10px] bg-[#070812] flex items-center justify-center text-white">
                <Terminal size={19} className="text-[#00f5d4] stroke-[2.5]" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight prism-text">DevIntel</span>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-mono font-bold bg-gradient-to-r from-[#ff2a85]/20 to-[#9d4edd]/20 text-[#ff85b3] border border-[#ff2a85]/40 rounded-full">
                Prism 3D
              </span>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-1.5 text-sm font-medium">
            <Link
              to="/"
              className={`px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                location.pathname === '/'
                  ? 'bg-white/10 text-white border border-white/15 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Cpu size={14} className="text-[#00f5d4]" />
              <span>Command Deck</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Ctrl+K Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#00f5d4]/40 text-xs text-slate-300 transition group"
          >
            <Search size={13} className="text-[#00f5d4]" />
            <span>Command Palette</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-black/50 border border-white/15 text-slate-400 group-hover:text-white">
              Ctrl K
            </kbd>
          </button>

          {/* Engine Status Indicator */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                engineOnline
                  ? 'bg-[#00f5d4] shadow-[0_0_10px_#00f5d4] animate-pulse'
                  : engineOnline === false
                  ? 'bg-[#ff2a85] shadow-[0_0_10px_#ff2a85]'
                  : 'bg-[#ffb703]'
              }`}
            />
            <span className="text-slate-300 font-mono text-[11px]">
              {engineOnline ? 'NEURAL ONLINE' : engineOnline === false ? 'ENGINE OFFLINE' : 'SYNCING...'}
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#9d4edd]/10 border border-[#9d4edd]/30 text-[11px] text-[#d8b4fe] font-mono">
            <Layers size={12} />
            <span>25+ ASTs</span>
          </div>

          <Link
            to="/add"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#00f5d4] via-[#3a86ff] to-[#ff2a85] hover:brightness-110 text-slate-950 shadow-[0_0_24px_rgba(58,134,255,0.4)] transition"
          >
            <Plus size={15} className="stroke-[2.5]" />
            <span>Index Repo</span>
          </Link>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition"
            title="GitHub"
          >
            <Github size={18} />
          </a>
        </div>
      </div>
    </header>
  );
}

function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen flex flex-col bg-[#04040a] text-slate-100 font-sans overflow-x-hidden">
        {/* Ambient Cyber-Prism Aurora Orbs */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#00f5d4]/12 blur-[130px] animate-aurora-slow" />
          <div className="absolute top-1/4 -right-32 w-[560px] h-[560px] rounded-full bg-[#ff2a85]/14 blur-[140px] animate-aurora-slow" />
          <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] rounded-full bg-[#9d4edd]/16 blur-[150px] animate-aurora-slow" />
          <div className="absolute inset-0 cyber-grid opacity-70" />
        </div>

        <Navbar onOpenPalette={() => setPaletteOpen(true)} />
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

        <main className="relative z-10 flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddRepository />} />
            <Route path="/repo/:id" element={<Workspace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
