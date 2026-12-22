import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Eye, GitBranch, Box, Layers, RotateCcw, Pause, Play } from 'lucide-react';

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
  '#00f5d4', // electric cyan
  '#ff2a85', // hyper magenta
  '#9d4edd', // ultraviolet
  '#ffb703', // solar amber
  '#3a86ff', // cobalt neon
  '#34d399', // emerald prism
  '#f472b6', // rose neon
];

export default function ArchitectureGraphView({
  nodes,
  edges,
  hubFiles,
  selectedFolder,
  onSelectFile,
}: Props) {
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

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

    const connected = folderFiltered.filter((n) => (degree.get(n.id) || 0) > 0);
    const pool = connected.length > 0 ? connected : folderFiltered;

    const sorted = [...pool]
      .sort((a, b) => (degree.get(b.id) || 0) - (degree.get(a.id) || 0) || b.lines - a.lines)
      .slice(0, 48);

    const visibleSet = new Set(sorted.map((n) => n.id));
    const filteredEdges = edges.filter(
      (e) => visibleSet.has(e.source) && visibleSet.has(e.target)
    );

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

  // 3D WebGL Galaxy Scene
  useEffect(() => {
    if (mode !== '3d' || visibleNodes.length === 0) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 4.5, 16);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.9;
    controlsRef.current = controls;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const l1 = new THREE.PointLight(0x00f5d4, 24, 40);
    l1.position.set(8, 8, 8);
    scene.add(l1);
    const l2 = new THREE.PointLight(0xff2a85, 22, 40);
    l2.position.set(-8, -6, 8);
    scene.add(l2);

    // Background Starfield
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 45;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 45;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.07,
      color: 0x8be9fd,
      transparent: true,
      opacity: 0.45,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Compute 3D Fibonacci-shell positions
    const nodePositions = new Map<string, THREE.Vector3>();
    const innerNodes = visibleNodes.filter((n) => hubMap.has(n.id));
    const outerNodes = visibleNodes.filter((n) => !hubMap.has(n.id));

    const placeOnSphere = (list: GraphNode[], radius: number) => {
      const n = Math.max(list.length, 1);
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      list.forEach((node, i) => {
        if (n === 1 && radius < 4) {
          nodePositions.set(node.id, new THREE.Vector3(0, 0, 0));
          return;
        }
        const y = 1 - (i / Math.max(n - 1, 1)) * 2;
        const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        nodePositions.set(
          node.id,
          new THREE.Vector3(
            Math.cos(theta) * rAtY * radius,
            y * radius * 0.72,
            Math.sin(theta) * rAtY * radius
          )
        );
      });
    };

    if (innerNodes.length > 0 && outerNodes.length > 0) {
      placeOnSphere(innerNodes, 2.6);
      placeOnSphere(outerNodes, 6.4);
    } else {
      placeOnSphere(visibleNodes, 5.4);
    }

    // Create Node Meshes
    const nodeMeshes: THREE.Mesh[] = [];
    const hubRings: THREE.Mesh[] = [];

    visibleNodes.forEach((node) => {
      const pos = nodePositions.get(node.id)!;
      const isHub = hubMap.has(node.id);
      const colorHex = folderColorMap.get(node.folder) || '#00f5d4';
      const radius = isHub ? 0.42 : Math.min(0.32, 0.17 + Math.sqrt(node.lines) * 0.01);

      const geo = isHub
        ? new THREE.OctahedronGeometry(radius, 1)
        : new THREE.SphereGeometry(radius, 20, 20);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        emissive: new THREE.Color(colorHex),
        emissiveIntensity: isHub ? 0.85 : 0.45,
        roughness: 0.2,
        metalness: 0.65,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      mesh.userData = { nodeId: node.id };
      scene.add(mesh);
      nodeMeshes.push(mesh);

      if (isHub) {
        const ringGeo = new THREE.TorusGeometry(radius * 1.65, 0.025, 10, 40);
        const ringMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(colorHex),
          transparent: true,
          opacity: 0.7,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.copy(pos);
        ring.rotation.x = Math.PI / 2.6;
        scene.add(ring);
        hubRings.push(ring);
      }
    });

    // Create Edges + Animated Energy Pulses
    const pulseDots: { mesh: THREE.Mesh; start: THREE.Vector3; end: THREE.Vector3; speed: number; offset: number }[] = [];
    visibleEdges.forEach((edge, idx) => {
      const p1 = nodePositions.get(edge.source);
      const p2 = nodePositions.get(edge.target);
      if (!p1 || !p2) return;

      const lineGeo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      const srcColor = folderColorMap.get(
        visibleNodes.find((n) => n.id === edge.source)?.folder || ''
      ) || '#3a86ff';

      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(srcColor),
        transparent: true,
        opacity: 0.35,
      });
      scene.add(new THREE.Line(lineGeo, lineMat));

      if (idx < 40) {
        const dotGeo = new THREE.SphereGeometry(0.055, 8, 8);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        scene.add(dot);
        pulseDots.push({
          mesh: dot,
          start: p1,
          end: p2,
          speed: 0.35 + (idx % 5) * 0.08,
          offset: (idx * 0.17) % 1,
        });
      }
    });

    // Raycaster for hover/click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.nodeId as string;
        setHoveredId(id);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredId(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.nodeId as string;
        setFocusedId((prev) => (prev === id ? null : id));
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      controls.autoRotate = autoRotateRef.current;
      controls.update();

      hubRings.forEach((ring, i) => {
        ring.rotation.z = t * (0.6 + i * 0.1);
        ring.rotation.y = Math.sin(t * 0.5 + i) * 0.4;
      });

      pulseDots.forEach((p) => {
        const alpha = (t * p.speed + p.offset) % 1;
        p.mesh.position.lerpVectors(p.start, p.end, alpha);
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, visibleNodes, visibleEdges, hubMap, folderColorMap]);

  // 2D Prism Layout fallback
  const layout2D = useMemo(() => {
    const width = 880;
    const height = 420;
    const cx = width / 2;
    const cy = height / 2;
    const count = Math.max(visibleNodes.length, 1);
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

  if (visibleNodes.length === 0) return null;

  return (
    <div className="prism-card rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <GitBranch size={15} className="text-[#00f5d4]" />
          <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            {mode === '3d' ? '3D Neural Architecture Galaxy' : '2D Prism Topology'} ({visibleNodes.length} nodes, {visibleEdges.length} beams)
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === '3d' && (
            <>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="px-2.5 py-1 text-[11px] font-mono rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 flex items-center gap-1 transition"
              >
                {autoRotate ? <Pause size={11} className="text-[#ffb703]" /> : <Play size={11} className="text-[#00f5d4]" />}
                <span>{autoRotate ? 'Pause Orbit' : 'Auto Orbit'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (cameraRef.current && controlsRef.current) {
                    cameraRef.current.position.set(0, 4.5, 16);
                    controlsRef.current.target.set(0, 0, 0);
                    controlsRef.current.update();
                  }
                }}
                className="px-2.5 py-1 text-[11px] font-mono rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 flex items-center gap-1 transition"
              >
                <RotateCcw size={11} />
                <span>Reset View</span>
              </button>
            </>
          )}

          <div className="flex items-center rounded-xl bg-black/50 border border-white/10 p-0.5">
            <button
              type="button"
              onClick={() => setMode('3d')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1 transition ${
                mode === '3d'
                  ? 'bg-gradient-to-r from-[#00f5d4] to-[#3a86ff] text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box size={11} />
              <span>3D Galaxy</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('2d')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1 transition ${
                mode === '2d'
                  ? 'bg-gradient-to-r from-[#ff2a85] to-[#9d4edd] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers size={11} />
              <span>2D Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cluster Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
        {Array.from(folderColorMap.entries())
          .slice(0, 7)
          .map(([folder, color]) => (
            <span key={folder} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shadow-[0_0_8px_currentColor]"
                style={{ backgroundColor: color, color }}
              />
              <span className="font-mono">{folder}</span>
            </span>
          ))}
      </div>

      <div className="relative bg-[#030308] border border-white/10 rounded-2xl overflow-hidden">
        {mode === '3d' ? (
          <div ref={mountRef} className="w-full h-[440px]" />
        ) : (
          <svg
            viewBox={`0 0 ${layout2D.width} ${layout2D.height}`}
            className="w-full h-[400px] select-none"
            role="img"
            aria-label="Repository architecture dependency graph"
          >
            <pattern id="prism-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(0,245,212,0.08)" strokeWidth="0.6" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#prism-grid)" />

            {visibleEdges.map((edge) => {
              const p1 = layout2D.positions.get(edge.source);
              const p2 = layout2D.positions.get(edge.target);
              if (!p1 || !p2) return null;
              const isRelated = activeNodeId === edge.source || activeNodeId === edge.target;
              const dimmed = activeNodeId !== null && !isRelated;
              return (
                <line
                  key={edge.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isRelated ? '#00f5d4' : '#64748b'}
                  strokeWidth={isRelated ? 2.2 : 1}
                  strokeOpacity={dimmed ? 0.12 : isRelated ? 0.95 : 0.35}
                />
              );
            })}

            {visibleNodes.map((node) => {
              const pos = layout2D.positions.get(node.id);
              if (!pos) return null;
              const color = folderColorMap.get(node.folder) || '#00f5d4';
              const isHub = hubMap.has(node.id);
              const isActive = activeNodeId === node.id;
              const r = isHub ? 10.5 : 7;

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setFocusedId(node.id === focusedId ? null : node.id)}
                  onDoubleClick={() => onSelectFile(node.id)}
                  className="cursor-pointer"
                >
                  {isHub && (
                    <circle r={r + 5} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={1.5} />
                  )}
                  <circle r={r} fill={color} stroke={isActive ? '#ffffff' : '#05050d'} strokeWidth={2} />
                  <text
                    y={r + 13}
                    textAnchor="middle"
                    className="text-[10px] font-mono fill-slate-200 pointer-events-none"
                  >
                    {node.label.length > 18 ? `${node.label.slice(0, 16)}..` : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Floating HUD Node Inspector */}
        {activeNode && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-96 bg-[#070815]/95 border border-[#00f5d4]/40 rounded-xl p-3.5 backdrop-blur-xl shadow-[0_0_30px_rgba(0,245,212,0.2)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-mono font-bold text-white truncate">{activeNode.id}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                {activeNode.language} • {activeNode.lines} lines • {activeIncoming.length} in / {activeOutgoing.length} out
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectFile(activeNode.id)}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-[#00f5d4] to-[#3a86ff] text-slate-950 flex items-center gap-1 shrink-0 hover:brightness-110 transition"
            >
              <Eye size={12} />
              <span>Inspect</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
