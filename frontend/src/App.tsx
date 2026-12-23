import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import About from './components/About';
import AddRepository from './components/AddRepository';
import Workspace from './components/Workspace';
import CommandPalette from './components/CommandPalette';
import { Terminal, Plus, Github, Layers, Search, Cpu, Info } from 'lucide-react';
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
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-mono font-bold bg-gradient-to-r from-[#ff2a85]/20 to-[#9d4edd]/20 text-[#ff85b3] border border-[#ff2a85]/40 rounded-md">
                Prism 3D
              </span>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-1.5 text-xs font-medium">
            <Link
              to="/"
              className={`prism-btn px-3.5 py-2 rounded-xl flex items-center gap-2 font-mono ${
                location.pathname === '/'
                  ? 'text-white border-[#00f5d4]/45 shadow-[0_0_18px_-4px_rgba(0,245,212,0.3)]'
                  : 'text-slate-300'
              }`}
            >
              <Cpu size={14} className="text-[#00f5d4]" />
              <span>Command Deck</span>
            </Link>
            <Link
              to="/about"
              className={`prism-btn px-3.5 py-2 rounded-xl flex items-center gap-2 font-mono ${
                location.pathname === '/about'
                  ? 'text-white border-[#ff2a85]/50 shadow-[0_0_18px_-4px_rgba(255,42,133,0.3)]'
                  : 'text-slate-300'
              }`}
            >
              <Info size={14} className="text-[#ff2a85]" />
              <span>About</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Ctrl+K Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden md:flex items-center gap-2.5 prism-btn px-3.5 py-2 rounded-xl text-xs font-mono text-slate-200 group"
          >
            <Search size={13} className="text-[#00f5d4] group-hover:scale-110 transition-transform" />
            <span>Command Palette</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-md bg-black/60 border border-white/15 text-[#00f5d4]/90 group-hover:border-[#00f5d4]/40">
              Ctrl K
            </kbd>
          </button>

          {/* Engine Status Indicator */}
          <div className="hidden lg:flex items-center gap-2 prism-pill-hud px-3 py-2 rounded-xl text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                engineOnline
                  ? 'bg-[#00f5d4] shadow-[0_0_10px_#00f5d4] animate-pulse'
                  : engineOnline === false
                  ? 'bg-[#ff2a85] shadow-[0_0_10px_#ff2a85]'
                  : 'bg-[#ffb703]'
              }`}
            />
            <span className="text-slate-200 font-mono text-[11px] tracking-wide">
              {engineOnline ? 'NEURAL ONLINE' : engineOnline === false ? 'ENGINE OFFLINE' : 'SYNCING...'}
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 prism-pill-hud px-3 py-2 rounded-xl border-[#9d4edd]/35 text-[11px] text-[#d8b4fe] font-mono">
            <Layers size={12} className="text-[#9d4edd]" />
            <span>25+ ASTs</span>
          </div>

          <Link
            to="/add"
            className="prism-btn-cta flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold rounded-xl text-white tracking-wide"
          >
            <Plus size={14} className="text-[#00f5d4] stroke-[2.5]" />
            <span>Index Repo</span>
          </Link>

          <a
            href="https://github.com/k1krrish/DevIntel"
            target="_blank"
            rel="noopener noreferrer"
            className="prism-btn text-slate-300 hover:text-white p-2 rounded-xl"
            title="View on GitHub"
          >
            <Github size={16} />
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
            <Route path="/about" element={<About />} />
            <Route path="/add" element={<AddRepository />} />
            <Route path="/repo/:id" element={<Workspace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
