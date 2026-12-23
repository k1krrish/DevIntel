import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Cpu } from 'lucide-react';

interface Props {
  className?: string;
  compact?: boolean;
}

interface PipelineStage {
  step: string;
  label: string;
  shortTitle: string;
  color: string;
  detail: string;
  angleOffset: number;
  tilt: number;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01',
    label: '01 · Git & AST',
    shortTitle: 'Git Clone + 25+ Tree-sitter Grammars',
    color: '#00f5d4',
    detail: 'Clones repos and parses semantic functions, classes & imports across 25+ formats.',
    angleOffset: 0,
    tilt: 0.42,
  },
  {
    step: '02',
    label: '02 · 3072-D Vectors',
    shortTitle: 'Gemini + Qdrant Hybrid Index',
    color: '#3a86ff',
    detail: 'Embeds AST chunks into 3072-dim Qdrant vectors with lexical symbol matching.',
    angleOffset: Math.PI * 0.5,
    tilt: -0.35,
  },
  {
    step: '03',
    label: '03 · 3D Galaxy',
    shortTitle: 'Dependency Graph & Hub Detection',
    color: '#9d4edd',
    detail: 'Maps cross-file imports into an interactive 3D galaxy with zoom-in labels & hubs.',
    angleOffset: Math.PI,
    tilt: 0.35,
  },
  {
    step: '04',
    label: '04 · Flash RAG',
    shortTitle: 'Cited Q&A, Code Studio & Audit',
    color: '#ff2a85',
    detail: 'Answers questions with line-level citations, generates unit tests & runs security audits.',
    angleOffset: Math.PI * 1.5,
    tilt: -0.42,
  },
];

export default function NeuralCoreCanvas({ className = '', compact = false }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeStage, setActiveStage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeStageRef = useRef(activeStage);
  activeStageRef.current = activeStage;

  // Auto-cycle stages to showcase how DevIntel works unless user interacts
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;

    // Vibrant multi-color prism lighting
    const ambient = new THREE.AmbientLight(0x8899ff, 1.15);
    scene.add(ambient);

    const cyanLight = new THREE.PointLight(0x00f5d4, 18, 22);
    cyanLight.position.set(3.5, 2.5, 3.5);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xff2a85, 18, 22);
    magentaLight.position.set(-3.5, -2.0, 2.5);
    scene.add(magentaLight);

    const amberLight = new THREE.PointLight(0xffb703, 12, 22);
    amberLight.position.set(0, 3.5, -3);
    scene.add(amberLight);

    // Particle Halo
    const particleCount = 240;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x00f5d4),
      new THREE.Color(0xff2a85),
      new THREE.Color(0x9d4edd),
      new THREE.Color(0xffb703),
      new THREE.Color(0x3a86ff),
    ];

    for (let i = 0; i < particleCount; i++) {
      const r = 2.1 + Math.random() * 1.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Subtle orbital ring guide
    const orbitRingGeo = new THREE.TorusGeometry(2.18, 0.012, 12, 96);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x3a86ff,
      transparent: true,
      opacity: 0.25,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.25;
    scene.add(orbitRing);

    // 4 Orbiting Pipeline Satellites + Tether Beams
    const satNodes: { mesh: THREE.Mesh; line: THREE.Line; stage: PipelineStage }[] = [];
    const originVec = new THREE.Vector3(0, 0.25, 0);

    PIPELINE_STAGES.forEach((stage) => {
      const satGeo = new THREE.OctahedronGeometry(0.16, 0);
      const satMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(stage.color),
        emissive: new THREE.Color(stage.color),
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.6,
      });
      const mesh = new THREE.Mesh(satGeo, satMat);
      scene.add(mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([originVec, new THREE.Vector3()]);
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(stage.color),
        transparent: true,
        opacity: 0.35,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);

      satNodes.push({ mesh, line, stage });
    });

    // Load Blender-exported GLB model
    let coreGroup: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(
      '/models/devintel_core.glb',
      (gltf) => {
        coreGroup = gltf.scene;
        coreGroup.scale.setScalar(0.86);
        coreGroup.position.y = 0.25;
        scene.add(coreGroup);
      },
      undefined,
      () => {
        const fallback = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.95, 1),
          new THREE.MeshStandardMaterial({
            color: 0x00f5d4,
            emissive: 0x3a86ff,
            emissiveIntensity: 0.8,
            wireframe: true,
          })
        );
        fallback.position.y = 0.25;
        coreGroup = fallback;
        scene.add(coreGroup);
      }
    );

    let frameId = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (coreGroup) {
        coreGroup.rotation.y = t * 0.35;
        coreGroup.rotation.x = Math.sin(t * 0.45) * 0.16;
        coreGroup.position.y = 0.25 + Math.sin(t * 1.1) * 0.06;
      }

      particles.rotation.y = -t * 0.07;
      particles.rotation.z = t * 0.03;

      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;
      const currentActive = activeStageRef.current;

      // Orbit the 4 pipeline stage nodes around the Blender core
      satNodes.forEach((sat, idx) => {
        const angle = sat.stage.angleOffset + t * 0.28;
        const r = 2.15;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = 0.25 + Math.sin(angle + sat.stage.tilt) * 0.68;

        sat.mesh.position.set(x, y, z);
        sat.mesh.rotation.y = t * 1.2 + idx;
        sat.mesh.scale.setScalar(idx === currentActive ? 1.38 : 0.92);

        const lineAttr = sat.line.geometry.getAttribute('position') as THREE.BufferAttribute;
        lineAttr.setXYZ(0, 0, coreGroup ? coreGroup.position.y : 0.25, 0);
        lineAttr.setXYZ(1, x, y, z);
        lineAttr.needsUpdate = true;

        const lineMat = sat.line.material as THREE.LineBasicMaterial;
        lineMat.opacity = idx === currentActive ? 0.85 : 0.25;

        // Project 3D satellite to floating stage pill
        const pill = pillRefs.current[idx];
        if (pill) {
          projVec.copy(sat.mesh.position).project(camera);
          const sx = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * cw, 62, cw - 62);
          const sy = THREE.MathUtils.clamp((-projVec.y * 0.5 + 0.5) * ch, 34, ch - 96);
          pill.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -115%)`;
          pill.style.zIndex = idx === currentActive ? '30' : '15';
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStage = PIPELINE_STAGES[activeStage];

  return (
    <div
      className={`relative w-full h-full ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        title="Drag to orbit Blender 3D Pipeline Core"
      />

      {/* Top HUD label */}
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5 text-[#00f5d4]">
          <Cpu size={11} /> {compact ? 'NEURAL PIPELINE' : 'HOW DEVINTEL WORKS'}
        </span>
        <span>{compact ? 'DRAG TO ORBIT' : 'DRAG OR CLICK STAGE'}</span>
      </div>

      {/* 4 Projected Orbiting Pipeline Stage Pills */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {PIPELINE_STAGES.map((stage, idx) => {
          const isActive = idx === activeStage;
          return (
            <button
              key={stage.step}
              type="button"
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              onClick={() => setActiveStage(idx)}
              style={{
                left: 0,
                top: 0,
                borderColor: isActive ? stage.color : 'rgba(255,255,255,0.16)',
                boxShadow: isActive ? `0 0 18px ${stage.color}55` : undefined,
              }}
              className={`pointer-events-auto absolute px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold whitespace-nowrap backdrop-blur-md border transition-colors ${
                isActive
                  ? 'bg-[#070917]/95 text-white'
                  : 'bg-[#060712]/80 text-slate-300 hover:text-white'
              }`}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

      {/* Expanding Active Stage Card at Bottom (full explanation on About page, sleek minimal label on compact Home) */}
      {!compact ? (
        <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-[#070916]/90 border border-white/15 px-3 py-2.5 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: currentStage.color, boxShadow: `0 0 8px ${currentStage.color}` }}
              />
              <span className="text-[11px] font-mono font-bold text-white truncate">
                {currentStage.step} · {currentStage.shortTitle}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {PIPELINE_STAGES.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  aria-label={`Stage ${st.step}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeStage ? 'w-4' : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                  style={idx === activeStage ? { backgroundColor: st.color } : undefined}
                />
              ))}
            </div>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">
            {currentStage.detail}
          </p>
        </div>
      ) : (
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded-md bg-black/65 border border-white/10 text-slate-300 truncate">
            <span style={{ color: currentStage.color }}>{currentStage.step}</span> · {currentStage.shortTitle}
          </span>
        </div>
      )}
    </div>
  );
}
