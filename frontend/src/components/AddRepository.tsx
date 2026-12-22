import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Github, ArrowLeft, Sparkles, Check, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function AddRepository() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/repositories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_url: url }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Failed to add repository');
      }

      const created = await res.json();
      navigate(`/repo/${created.id}`);
    } catch (e: any) {
      setError(e.message || 'Error adding repository');
      setLoading(false);
    }
  };

  const sampleUrls = [
    { name: 'Bottle (Python)', url: 'https://github.com/bottlepy/bottle' },
    { name: 'RealWorld App (Express)', url: 'https://github.com/gothinkster/node-express-realworld-example-app' },
    { name: 'Axios (TypeScript)', url: 'https://github.com/axios/axios' },
    { name: 'Spoon-Knife (HTML)', url: 'https://github.com/octocat/Spoon-Knife' },
  ];

  return (
    <div className="max-w-xl mx-auto py-8 w-full">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00f5d4] mb-6 transition">
        <ArrowLeft size={16} />
        Back to Command Deck
      </Link>

      <div className="prism-card prism-border-glow rounded-3xl p-8">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#00f5d4]/20 to-[#ff2a85]/20 border border-[#00f5d4]/30 flex items-center justify-center text-[#00f5d4]">
            <Github size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Index GitHub Repository</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Clone, parse Tree-sitter AST, and generate 3D + vector intelligence.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-[#ff2a85]/10 text-[#ff85b3] border border-[#ff2a85]/30 p-3.5 rounded-xl text-sm flex items-start gap-2.5">
            <AlertCircle size={18} className="text-[#ff2a85] shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono font-semibold text-[#00f5d4] uppercase tracking-wider mb-2">
              Public GitHub Repository URL
            </label>
            <input
              type="url"
              required
              className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00f5d4]/60 focus:border-[#00f5d4] transition font-mono"
              placeholder="https://github.com/username/repository"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div>
            <span className="text-xs text-slate-400 block mb-2">Or choose a recommended repository:</span>
            <div className="flex flex-wrap gap-2">
              {sampleUrls.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setUrl(s.url)}
                  className="px-3 py-1.5 text-xs rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 hover:border-[#ff2a85]/50 transition"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#00f5d4] via-[#3a86ff] to-[#ff2a85] hover:brightness-110 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-[0_0_28px_rgba(0,245,212,0.35)] transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                  <span>Cloning & Starting Pipeline...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Begin Indexing Codebase</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-300 space-y-2.5">
          <div className="flex items-center gap-2">
            <Check size={14} className="text-[#00f5d4]" />
            <span>Parses functions, classes, and methods using Tree-sitter AST</span>
          </div>
          <div className="flex items-center gap-2">
            <Check size={14} className="text-[#ff2a85]" />
            <span>3072-dimension Gemini vector embeddings indexed in Qdrant</span>
          </div>
          <div className="flex items-center gap-2">
            <Check size={14} className="text-[#ffb703]" />
            <span>Automatic filtering of node_modules, build artifacts, and binaries</span>
          </div>
        </div>
      </div>
    </div>
  );
}
