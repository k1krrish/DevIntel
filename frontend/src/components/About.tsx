import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Cpu,
  Database,
  GitBranch,
  Network,
  ShieldCheck,
  Sparkles,
  Wand2,
  Search,
  Layers,
  Zap,
  Plus,
  ExternalLink,
} from 'lucide-react';
import NeuralCoreCanvas from './NeuralCoreCanvas';

const STAGES = [
  {
    step: '01',
    title: 'Git Clone & Tree-sitter AST',
    color: '#00f5d4',
    desc: 'Clones public GitHub repositories, filters binaries and lockfiles, and parses functions, classes, and interfaces across 21 Tree-sitter AST grammars covering 25+ languages and config formats.',
  },
  {
    step: '02',
    title: '3072-D Qdrant Hybrid Index',
    color: '#3a86ff',
    desc: 'Generates compact semantic embeddings via Google Gemini (with deterministic 3072-dim lexical fallback on rate limits) and combines vector similarity with payload symbol matching.',
  },
  {
    step: '03',
    title: '3D Galaxy & Spatial Canvas',
    color: '#9d4edd',
    desc: 'Resolves cross-file imports (JS/TS ESM, Python relative/src, C/C++) into a WebGL 3D Dependency Galaxy with zoom-aware labels, hub detection, and an infinite spatial canvas.',
  },
  {
    step: '04',
    title: 'Flash RAG, Code Studio & Audit',
    color: '#ff2a85',
    desc: 'Delivers grounded Q&A with clickable line-level citations, generates unit tests and endpoints matching repository conventions, and runs 1-click security & architecture audits.',
  },
];

const BENCHMARKS = [
  {
    tier: 'Small',
    repo: 'pallets/itsdangerous',
    lang: 'Python',
    files: '36',
    chunks: '126',
    time: '18.8s',
    graph: '36 nodes · 32 edges',
    accent: 'text-[#00f5d4]',
  },
  {
    tier: 'Medium',
    repo: 'expressjs/express',
    lang: 'JavaScript',
    files: '210',
    chunks: '381',
    time: '22.8s',
    graph: '210 nodes · 58 edges',
    accent: 'text-[#3a86ff]',
  },
  {
    tier: 'Big',
    repo: 'colinhacks/zod',
    lang: 'TypeScript',
    files: '647',
    chunks: '2,296',
    time: '96.3s',
    graph: '647 nodes · 635 edges',
    accent: 'text-[#ff2a85]',
  },
];

export default function About() {
  return (
    <div className="space-y-6">
      {/* Top Hero + Interactive 3D Pipeline Orbit */}
      <div className="prism-card prism-border-glow rounded-3xl p-6 sm:p-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Link
              to="/"
              className="prism-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono text-slate-300"
            >
              <ArrowLeft size={13} className="text-[#00f5d4]" />
              <span>Back to Command Deck</span>
            </Link>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30 ml-2">
              <Sparkles size={12} className="text-[#ff2a85]" />
              <span>ABOUT DEVINTEL // ARCHITECTURE</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              AI Codebase Intelligence,{' '}
              <span className="prism-text">Built on Real ASTs.</span>
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              DevIntel turns any public GitHub repository into an interactive, queryable engineering workspace. Instead of blind character slicing, it extracts structural AST symbols, maps module dependencies in 3D, and grounds every Gemini Flash response in verified line-level citations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/add"
                className="prism-btn-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold rounded-xl text-white"
              >
                <Plus size={14} className="text-[#00f5d4] stroke-[2.5]" />
                <span>Index a Repository</span>
              </Link>
              <a
                href="https://github.com/k1krrish/DevIntel"
                target="_blank"
                rel="noopener noreferrer"
                className="prism-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-semibold rounded-xl text-slate-200"
              >
                <span>GitHub Source</span>
                <ExternalLink size={12} className="text-[#00f5d4]" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-80 sm:h-[360px] rounded-2xl bg-black/40 border border-white/10 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,245,212,0.16),rgba(255,42,133,0.12),transparent_70%)] pointer-events-none" />
            <NeuralCoreCanvas />
          </div>
        </div>
      </div>

      {/* 4-Stage Pipeline Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Cpu size={16} className="text-[#00f5d4]" />
          <h2 className="text-base font-bold text-white tracking-tight">How the Pipeline Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAGES.map((st) => (
            <div key={st.step} className="prism-card rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border"
                  style={{
                    color: st.color,
                    borderColor: `${st.color}55`,
                    backgroundColor: `${st.color}18`,
                  }}
                >
                  STAGE {st.step}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">{st.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Capabilities & Stack Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 prism-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Layers size={16} className="text-[#9d4edd]" />
            <h2 className="text-base font-bold text-white">Core Workspace Capabilities</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#00f5d4]">
                <Search size={13} /> Semantic + Symbol Search
              </div>
              <p className="text-[11px] text-slate-400">
                Hybrid vector + lexical search with language filter chips and code-first reranking.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#9d4edd]">
                <Network size={13} /> 3D Architecture Galaxy
              </div>
              <p className="text-[11px] text-slate-400">
                Zoom-aware 3D dependency graph with hub rings, dependency beams, and 2D fallback.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#3a86ff]">
                <Wand2 size={13} /> Code Studio & Explainer
              </div>
              <p className="text-[11px] text-slate-400">
                Generates unit tests, routes & types grounded in repo files, plus AI complexity & security explanations.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#ff2a85]">
                <ShieldCheck size={13} /> Security Audit & Hardening
              </div>
              <p className="text-[11px] text-slate-400">
                1-click security/architecture audit reports with prompt-injection defenses against untrusted repos.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2 text-[11px] font-mono text-slate-300">
            <span className="prism-pill-hud px-2.5 py-1 rounded-lg flex items-center gap-1.5">
              <Database size={11} className="text-[#3a86ff]" /> Qdrant 3072-D
            </span>
            <span className="prism-pill-hud px-2.5 py-1 rounded-lg flex items-center gap-1.5">
              <Zap size={11} className="text-[#ffb703]" /> FastAPI Async + SQLite WAL
            </span>
            <span className="prism-pill-hud px-2.5 py-1 rounded-lg flex items-center gap-1.5">
              <GitBranch size={11} className="text-[#00f5d4]" /> 21 Tree-sitter ASTs (25+ Formats)
            </span>
          </div>
        </div>

        {/* Verified Benchmarks */}
        <div className="lg:col-span-5 prism-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Verified Live Benchmarks</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30">
              CLOUD TESTED
            </span>
          </div>

          <div className="space-y-2.5">
            {BENCHMARKS.map((b) => (
              <div
                key={b.repo}
                className="p-3 rounded-xl bg-black/45 border border-white/10 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-white">{b.repo}</span>
                  <span className={`text-[10px] font-mono font-bold ${b.accent}`}>
                    {b.tier} · {b.time}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  {b.lang} • {b.files} files • {b.chunks} AST chunks • {b.graph}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
