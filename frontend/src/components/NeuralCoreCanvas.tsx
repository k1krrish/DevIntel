import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface Props {
  className?: string;
}

export default function NeuralCoreCanvas({ className = '' }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.2);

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
    controls.autoRotateSpeed = 1.4;

    // Vibrant multi-color prism lighting
    const ambient = new THREE.AmbientLight(0x8899ff, 1.1);
    scene.add(ambient);

    const cyanLight = new THREE.PointLight(0x00f5d4, 18, 20);
    cyanLight.position.set(3.5, 2.5, 3.5);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xff2a85, 18, 20);
    magentaLight.position.set(-3.5, -2.0, 2.5);
    scene.add(magentaLight);

    const amberLight = new THREE.PointLight(0xffb703, 12, 20);
    amberLight.position.set(0, 3.5, -3);
    scene.add(amberLight);

    // Particle Halo
    const particleCount = 260;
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
      const r = 2.0 + Math.random() * 1.9;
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
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Load Blender-exported GLB model
    let coreGroup: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(
      '/models/devintel_core.glb',
      (gltf) => {
        coreGroup = gltf.scene;
        coreGroup.scale.setScalar(1.05);
        scene.add(coreGroup);
      },
      undefined,
      () => {
        // Fallback procedural core if GLB fails
        const fallback = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.1, 1),
          new THREE.MeshStandardMaterial({
            color: 0x00f5d4,
            emissive: 0x3a86ff,
            emissiveIntensity: 0.8,
            wireframe: true,
          })
        );
        coreGroup = fallback;
        scene.add(coreGroup);
      }
    );

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (coreGroup) {
        coreGroup.rotation.y = t * 0.35;
        coreGroup.rotation.x = Math.sin(t * 0.45) * 0.18;
        coreGroup.position.y = Math.sin(t * 1.1) * 0.08;
      }

      particles.rotation.y = -t * 0.08;
      particles.rotation.z = t * 0.04;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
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

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full cursor-grab active:cursor-grabbing ${className}`}
      title="Drag to orbit Blender 3D Neural Core"
    />
  );
}
