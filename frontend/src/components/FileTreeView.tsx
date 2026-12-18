import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Eye, FileText, Folder, FolderOpen } from 'lucide-react';

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  children: Map<string, TreeNode>;
  fileCount: number;
}

interface Props {
  files: string[];
  filterActive: boolean;
  onInspect: (filePath: string) => void;
}

function buildTree(paths: string[]): TreeNode {
  const root: TreeNode = {
    name: '',
    path: '',
    isDir: true,
    children: new Map(),
    fileCount: 0,
  };

  for (const rawPath of paths) {
    const normPath = rawPath.replace(/\\/g, '/');
    const parts = normPath.split('/').filter(Boolean);
    let curr = root;
    curr.fileCount += 1;

    parts.forEach((part, idx) => {
      const isLast = idx === parts.length - 1;
      const subPath = parts.slice(0, idx + 1).join('/');
      if (!curr.children.has(part)) {
        curr.children.set(part, {
          name: part,
          path: isLast ? rawPath : subPath,
          isDir: !isLast,
          children: new Map(),
          fileCount: 0,
        });
      }
      curr = curr.children.get(part)!;
      if (!isLast) {
        curr.fileCount += 1;
      }
    });
  }

  return root;
}

function sortedChildren(node: TreeNode): TreeNode[] {
  return Array.from(node.children.values()).sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export default function FileTreeView({ files, filterActive, onInspect }: Props) {
  const tree = useMemo(() => buildTree(files), [files]);

  // Default to expanding top-level directories
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    Array.from(tree.children.values()).forEach((child) => {
      if (child.isDir) initial.add(child.path);
    });
    return initial;
  });

  const toggleDir = (dirPath: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(dirPath)) next.delete(dirPath);
      else next.add(dirPath);
      return next;
    });
  };

  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    if (node.isDir) {
      const isOpen = filterActive || expandedDirs.has(node.path) || depth === 0;
      return (
        <div key={`dir:${node.path}`}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            style={{ paddingLeft: `${depth * 16 + 12}px` }}
            className="w-full pr-4 py-2 flex items-center justify-between hover:bg-slate-800/50 text-left transition group"
          >
            <div className="flex items-center gap-2 min-w-0">
              {isOpen ? (
                <ChevronDown size={14} className="text-slate-400 shrink-0" />
              ) : (
                <ChevronRight size={14} className="text-slate-400 shrink-0" />
              )}
              {isOpen ? (
                <FolderOpen size={15} className="text-amber-400 shrink-0" />
              ) : (
                <Folder size={15} className="text-amber-400/80 shrink-0" />
              )}
              <span className="font-mono text-xs font-semibold text-slate-200 truncate">
                {node.name}
              </span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
              {node.fileCount}
            </span>
          </button>
          {isOpen && (
            <div>
              {sortedChildren(node).map((child) => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    const ext = node.name.includes('.') ? node.name.split('.').pop() || '' : '';
    return (
      <div
        key={`file:${node.path}`}
        style={{ paddingLeft: `${depth * 16 + 26}px` }}
        className="pr-4 py-2 flex items-center justify-between hover:bg-slate-800/50 transition group"
      >
        <div
          onClick={() => onInspect(node.path)}
          className="flex items-center gap-2 font-mono text-xs text-slate-300 group-hover:text-blue-400 cursor-pointer truncate"
        >
          <FileText size={14} className="text-slate-500 group-hover:text-blue-400 shrink-0" />
          <span className="truncate">{node.name}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ext && (
            <span className="px-1.5 py-0.5 text-[10px] bg-slate-800 text-slate-400 rounded uppercase font-mono">
              {ext}
            </span>
          )}
          <button
            type="button"
            onClick={() => onInspect(node.path)}
            className="px-2 py-1 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded flex items-center gap-1 transition"
          >
            <Eye size={12} />
            <span>Inspect</span>
          </button>
        </div>
      </div>
    );
  };

  if (files.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        No files discovered yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-800/60 max-h-[550px] overflow-y-auto">
      {sortedChildren(tree).map((child) => renderNode(child, 0))}
    </div>
  );
}
