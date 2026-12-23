import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GitBranch,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Search,
  MessageSquare,
  Network,
  Wand2,
  FolderTree,
  ExternalLink,
  Code2,
  Layers,
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import NeuralCoreCanvas from './NeuralCoreCanvas';

interface Repository {
  id: number;
  github_url: string;
  name: string;
  owner: string;
  branch: string;
  status: string;
  created_at: string;
  error_message?: string;
}

export default function Dashboard() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [addingTemplate, setAddingTemplate] = useState<string | null>(null);

  const fetchRepos = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/repositories`);
      if (res.ok) {
        const data = await res.json();
        setRepos(data);
      }
    } catch (e) {
      console.error('Failed to fetch repos', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepos();
    const interval = setInterval(fetchRepos, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this repository and all its vector indices?')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/repositories/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setRepos((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const quickAdd = async (url: string, name: string) => {
    setAddingTemplate(name);
    try {
      const res = await fetch(`${API_BASE_URL}/repositories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_url: url }),
      });
      if (res.ok) {
        fetchRepos();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAddingTemplate(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#00f5d4]/10 text-[#00f5d4] border border-[#00f5d4]/30 shadow-[0_0_12px_rgba(0,245,212,0.2)]">
            <CheckCircle2 size={12} />
            READY
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#ff2a85]/10 text-[#ff2a85] border border-[#ff2a85]/30">
            <AlertCircle size={12} />
            FAILED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#ffb703]/10 text-[#ffb703] border border-[#ffb703]/30 animate-pulse">
            <Clock size={12} className="animate-spin" />
            {status}
          </span>
        );
    }
  };

  const filteredRepos = repos.filter(
    (r) =>
      r.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      r.owner.toLowerCase().includes(filterQuery.toLowerCase()) ||
      r.status.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const readyCount = repos.filter((r) => r.status === 'COMPLETED').length;

  return (
    <div className="space-y-8">
      {/* Cyber-Prism Hero Banner with Live Blender 3D Neural Core */}
      <div className="prism-card prism-border-glow rounded-3xl p-6 sm:p-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-gradient-to-r from-[#00f5d4]/15 via-[#3a86ff]/15 to-[#ff2a85]/15 text-[#00f5d4] border border-[#00f5d4]/30">
              <Sparkles size={14} className="text-[#ff2a85]" />
              <span>SEMANTIC AST INTELLIGENCE // 3D GALAXY + SPATIAL HUD</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
              Command your codebases in{' '}
              <span className="prism-text">hyper-dimensional AI.</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              DevIntel parses repositories with 25+ Tree-sitter AST grammars, indexes Qdrant + Gemini embeddings, renders interactive 3D dependency galaxies, and powers grounded code synthesis.
            </p>

            {/* Telemetry Stat Pods */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl bg-black/40 border border-[#00f5d4]/25 p-3.5 backdrop-blur-md">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Indexed Repos</div>
                <div className="text-2xl font-bold text-[#00f5d4] mt-1 font-mono">
                  {readyCount} <span className="text-xs text-slate-400 font-normal">ready</span>
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-[#3a86ff]/25 p-3.5 backdrop-blur-md">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Vector Core</div>
                <div className="text-2xl font-bold text-[#3a86ff] mt-1">Qdrant</div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-[#ff2a85]/25 p-3.5 backdrop-blur-md">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">AST Grammars</div>
                <div className="text-2xl font-bold text-[#ff2a85] mt-1">25+ Langs</div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-[#ffb703]/25 p-3.5 backdrop-blur-md">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Neural RAG</div>
                <div className="text-2xl font-bold text-[#ffb703] mt-1">Gemini Flash</div>
              </div>
            </div>
          </div>

          {/* Live Blender 3D "How DevIntel Works" Pipeline Orbit */}
          <div className="lg:col-span-5 relative h-72 sm:h-80 lg:h-[360px] rounded-2xl bg-black/40 border border-white/10 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,245,212,0.16),rgba(255,42,133,0.12),transparent_70%)] pointer-events-none" />
            <NeuralCoreCanvas />
          </div>
        </div>
      </div>

      {/* 1-Click Multi-Language Starters */}
      <div className="prism-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 size={16} className="text-[#00f5d4]" />
              <span>1-Click Multi-Language Starters</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Launch instant AST + vector indexing on curated open-source repositories.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[#ffb703] flex items-center gap-1">
            <Layers size={12} /> INSTANT PIPELINE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: 'TypeScript & Node',
              badge: 'Fullstack',
              sub: 'gothinkster/realworld-express',
              url: 'https://github.com/gothinkster/node-express-realworld-example-app',
              key: 'Express',
              topBar: 'from-[#00f5d4] to-[#3a86ff]',
              borderStyle: 'border-[#00f5d4]/30 hover:border-[#00f5d4]/80 hover:shadow-[0_0_24px_-6px_rgba(0,245,212,0.35)]',
              badgeColor: 'text-[#00f5d4] bg-[#00f5d4]/10 border-[#00f5d4]/30',
              arrowColor: 'text-[#00f5d4]',
            },
            {
              title: 'Python Web',
              badge: 'Micro-FW',
              sub: 'bottlepy/bottle',
              url: 'https://github.com/bottlepy/bottle',
              key: 'Bottle',
              topBar: 'from-[#ff2a85] to-[#9d4edd]',
              borderStyle: 'border-[#ff2a85]/30 hover:border-[#ff2a85]/80 hover:shadow-[0_0_24px_-6px_rgba(255,42,133,0.35)]',
              badgeColor: 'text-[#ff85b3] bg-[#ff2a85]/10 border-[#ff2a85]/30',
              arrowColor: 'text-[#ff2a85]',
            },
            {
              title: 'Golang Package',
              badge: 'Go AST',
              sub: 'fatih/color',
              url: 'https://github.com/fatih/color',
              key: 'ColorGo',
              topBar: 'from-[#3a86ff] to-[#00f5d4]',
              borderStyle: 'border-[#3a86ff]/30 hover:border-[#3a86ff]/80 hover:shadow-[0_0_24px_-6px_rgba(58,134,255,0.35)]',
              badgeColor: 'text-[#7cc4ff] bg-[#3a86ff]/10 border-[#3a86ff]/30',
              arrowColor: 'text-[#3a86ff]',
            },
            {
              title: 'HTML & Git',
              badge: 'Minimal',
              sub: 'octocat/Spoon-Knife',
              url: 'https://github.com/octocat/Spoon-Knife',
              key: 'SpoonKnife',
              topBar: 'from-[#ffb703] to-[#ff2a85]',
              borderStyle: 'border-[#ffb703]/30 hover:border-[#ffb703]/80 hover:shadow-[0_0_24px_-6px_rgba(255,183,3,0.35)]',
              badgeColor: 'text-[#ffd166] bg-[#ffb703]/10 border-[#ffb703]/30',
              arrowColor: 'text-[#ffb703]',
            },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => quickAdd(item.url, item.key)}
              disabled={addingTemplate !== null}
              className={`prism-starter-tile group flex flex-col justify-between p-4 rounded-xl border text-left disabled:opacity-50 ${item.borderStyle}`}
            >
              {/* Top glowing accent hairline */}
              <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${item.topBar} opacity-75 group-hover:opacity-100 transition-opacity`} />

              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-bold text-white tracking-tight">{item.title}</span>
                <span className={`px-2 py-0.5 text-[10px] font-mono rounded-md border ${item.badgeColor}`}>
                  {item.badge}
                </span>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 w-full">
                <span className="text-[11px] text-slate-400 font-mono truncate">{item.sub}</span>
                <span className={`text-[10px] font-mono font-semibold flex items-center gap-1 shrink-0 ${item.arrowColor} group-hover:translate-x-0.5 transition-transform`}>
                  {addingTemplate === item.key ? 'Indexing...' : (
                    <>
                      <span>Launch</span>
                      <ArrowRight size={11} />
                    </>
                  )}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Repositories Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white tracking-tight">Your Repositories</h2>
            <span className="px-2.5 py-0.5 text-xs rounded-full bg-white/10 border border-white/10 text-[#00f5d4] font-mono">
              {repos.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00f5d4]" />
              <input
                type="text"
                placeholder="Filter repositories..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs bg-black/50 border border-white/15 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#00f5d4] w-52 sm:w-64 transition"
              />
            </div>
            <Link
              to="/add"
              className="prism-btn-cta px-4 py-2 text-xs font-mono font-bold rounded-xl text-white whitespace-nowrap"
            >
              + Index Repository
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="prism-card flex flex-col items-center justify-center p-12 rounded-2xl">
            <Clock className="w-8 h-8 text-[#00f5d4] animate-spin mb-3" />
            <p className="text-sm text-slate-300 font-mono">Synchronizing neural repository index...</p>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="prism-card p-12 text-center rounded-2xl border-dashed">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#00f5d4] mb-4">
              <FolderTree size={24} />
            </div>
            <h3 className="text-base font-bold text-white">No repositories found</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
              {filterQuery
                ? 'No repositories match your filter query.'
                : 'Index a public GitHub repository or click one of the starter templates above to begin.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRepos.map((repo) => (
              <div
                key={repo.id}
                className="prism-card flex flex-col justify-between p-5 rounded-2xl group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/repo/${repo.id}`}
                          className="font-bold text-white text-base hover:text-[#00f5d4] transition truncate"
                        >
                          {repo.name}
                        </Link>
                        <a
                          href={repo.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-white transition"
                        >
                          <ExternalLink size={13} />
                        </a>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 font-mono">@{repo.owner}</div>
                    </div>
                    {getStatusBadge(repo.status)}
                  </div>

                  <div className="flex items-center gap-4 mt-4 text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-1.5">
                      <GitBranch size={13} className="text-[#9d4edd]" />
                      <span>{repo.branch || 'main'}</span>
                    </div>
                    <div>
                      <span>Added {new Date(repo.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {repo.error_message && (
                    <div className="mt-3 p-2.5 rounded-xl bg-[#ff2a85]/10 border border-[#ff2a85]/30 text-xs text-[#ff85b3]">
                      {repo.error_message}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  {repo.status === 'COMPLETED' ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        to={`/repo/${repo.id}`}
                        className="prism-btn px-2.5 py-1.5 text-[11px] font-mono font-semibold rounded-lg text-[#7cc4ff] border-[#3a86ff]/35 hover:border-[#3a86ff] flex items-center gap-1.5"
                      >
                        <MessageSquare size={12} className="text-[#3a86ff]" />
                        <span>Chat</span>
                      </Link>
                      <Link
                        to={`/repo/${repo.id}?tab=graph`}
                        className="prism-btn px-2.5 py-1.5 text-[11px] font-mono font-semibold rounded-lg text-[#d8b4fe] border-[#9d4edd]/35 hover:border-[#9d4edd] flex items-center gap-1.5"
                      >
                        <Network size={12} className="text-[#9d4edd]" />
                        <span>3D Galaxy</span>
                      </Link>
                      <Link
                        to={`/repo/${repo.id}?tab=canvas`}
                        className="prism-btn px-2.5 py-1.5 text-[11px] font-mono font-semibold rounded-lg text-[#ffd166] border-[#ffb703]/35 hover:border-[#ffb703] flex items-center gap-1.5"
                      >
                        <Sparkles size={12} className="text-[#ffb703]" />
                        <span>Canvas</span>
                      </Link>
                      <Link
                        to={`/repo/${repo.id}?tab=generate`}
                        className="prism-btn px-2.5 py-1.5 text-[11px] font-mono font-semibold rounded-lg text-[#00f5d4] border-[#00f5d4]/35 hover:border-[#00f5d4] flex items-center gap-1.5"
                      >
                        <Wand2 size={12} className="text-[#00f5d4]" />
                        <span>Studio</span>
                      </Link>
                    </div>
                  ) : repo.status === 'FAILED' ? (
                    <span
                      className="text-xs text-[#ff85b3] truncate max-w-[220px]"
                      title={repo.error_message || 'Indexing failed'}
                    >
                      {repo.error_message ? `Error: ${repo.error_message}` : 'Indexing failed'}
                    </span>
                  ) : (
                    <span className="text-xs text-[#ffb703] font-mono italic">Processing pipeline...</span>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={(e) => handleDelete(e, repo.id)}
                      disabled={deletingId === repo.id}
                      className="p-1.5 text-slate-500 hover:text-[#ff2a85] hover:bg-white/10 rounded-lg transition"
                      title="Delete Repository"
                    >
                      <Trash2 size={15} />
                    </button>
                    <Link
                      to={`/repo/${repo.id}`}
                      className="p-1.5 text-slate-400 hover:text-[#00f5d4] hover:bg-white/10 rounded-lg transition flex items-center"
                    >
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
