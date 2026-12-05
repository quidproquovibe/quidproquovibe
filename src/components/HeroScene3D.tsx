import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { useReducedMotion } from '../hooks/useReducedMotion';

function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(189, 233, 231, 1)');
    grad.addColorStop(0.35, 'rgba(104, 201, 205, 0.7)');
    grad.addColorStop(1, 'rgba(8, 25, 29, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const StaticOrbitalFallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center relative select-none">
    <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
      <div className="absolute inset-0 rounded-full border border-[#68C9CD]/30 rotate-12" />
      <div className="absolute inset-6 rounded-full border border-[#BDE9E7]/40 -rotate-12" />
      <div className="absolute inset-14 rounded-full bg-gradient-to-br from-[#68C9CD]/25 via-[#102B30]/80 to-[#08191D] border border-[#68C9CD]/50 shadow-[0_0_80px_rgba(104,201,205,0.2)]" />
      <svg viewBox="0 0 200 200" className="w-48 h-48 relative z-10" aria-hidden="true">
        <defs>
          <linearGradient id="qpqAqua" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BDE9E7" />
            <stop offset="50%" stopColor="#68C9CD" />
            <stop offset="100%" stopColor="#29494D" />
          </linearGradient>
        </defs>
        <circle cx="84" cy="100" r="42" stroke="url(#qpqAqua)" strokeWidth="4" fill="none" />
        <circle cx="116" cy="100" r="42" stroke="#68C9CD" strokeWidth="4" strokeOpacity="0.8" fill="none" />
        <circle cx="100" cy="100" r="9" fill="#BDE9E7" />
      </svg>
    </div>
  </div>
);

export const HeroScene3D: React.FC = () => {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion || webglFailed) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 540;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x08191d, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08191d, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 8.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Three-point studio lighting + softbox on GPU
    const hemiLight = new THREE.HemisphereLight(0xbde9e7, 0x08191d, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5fafa, 2.1);
    keyLight.position.set(4.5, 5.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x68c9cd, 2.4);
    rimLight.position.set(-5, -2.5, -4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const areaLight = new THREE.RectAreaLight(0x68c9cd, 3.2, 4, 2);
      areaLight.position.set(3.5, 2.5, 3.5);
      areaLight.lookAt(0, 0, 0);
      scene.add(areaLight);
    }

    // Master sculpture group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Central Aqua Glass interlocking knot
    const knotGeo = new THREE.TorusKnotGeometry(0.95, 0.24, 144, 28, 2, 3);
    const aquaGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#68C9CD'),
      metalness: 0.12,
      roughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.84,
      transparent: true,
      opacity: isSoftwareGl ? 0.68 : 1,
      ior: 1.52,
      thickness: 1.4,
      attenuationColor: new THREE.Color('#68C9CD'),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const knotMesh = new THREE.Mesh(knotGeo, aquaGlassMat);
    sculpture.add(knotMesh);

    // 2. Inner crystalline core
    const coreGeo = new THREE.IcosahedronGeometry(0.38, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#BDE9E7'),
      metalness: 0.85,
      roughness: 0.14,
      emissive: new THREE.Color('#102B30'),
      emissiveIntensity: 0.5,
      clearcoat: 1,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    // 3. Machined brushed metallic collar ring
    const collarGeo = new THREE.TorusGeometry(1.42, 0.048, 24, 120);
    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9DBABC'),
      metalness: 0.94,
      roughness: 0.22,
      anisotropy: 0.8,
      clearcoat: 0.4,
    });
    const collarMesh = new THREE.Mesh(collarGeo, titaniumMat);
    collarMesh.rotation.x = Math.PI * 0.18;
    sculpture.add(collarMesh);

    // 4. Orbital Ring A + Nodes
    const orbitGroupA = new THREE.Group();
    orbitGroupA.rotation.set(0.48, 0.2, 0.32);
    const ringAGeo = new THREE.TorusGeometry(1.96, 0.032, 20, 128);
    const ringAMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#68C9CD'),
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 0.9,
    });
    const ringAMesh = new THREE.Mesh(ringAGeo, ringAMat);
    orbitGroupA.add(ringAMesh);

    const nodeGeo = new THREE.SphereGeometry(0.085, 20, 20);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F5FAFA'),
      emissive: new THREE.Color('#68C9CD'),
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.15,
    });
    const nodeAnglesA = [0, Math.PI * 0.66, Math.PI * 1.33];
    nodeAnglesA.forEach((angle) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * 1.96, Math.sin(angle) * 1.96, 0);
      orbitGroupA.add(node);
    });
    sculpture.add(orbitGroupA);

    // 5. Orbital Ring B + Nodes
    const orbitGroupB = new THREE.Group();
    orbitGroupB.rotation.set(-0.62, -0.35, -0.25);
    const ringBGeo = new THREE.TorusGeometry(2.38, 0.024, 20, 128);
    const ringBMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#BDE9E7'),
      metalness: 0.78,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const ringBMesh = new THREE.Mesh(ringBGeo, ringBMat);
    orbitGroupB.add(ringBMesh);

    [Math.PI * 0.25, Math.PI * 1.25].forEach((angle) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * 2.38, Math.sin(angle) * 2.38, 0);
      orbitGroupB.add(node);
    });
    sculpture.add(orbitGroupB);

    // 6. Atmospheric Particles
    const particleCount = window.innerWidth < 768 ? 70 : 140;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.6 + Math.random() * 3.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.75;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.11,
      map: particleTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerTargetRef.current = {
        x: THREE.MathUtils.clamp(nx, -1, 1),
        y: THREE.MathUtils.clamp(ny, -1, 1),
      };
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth camera entrance transition
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.1, 2.6, delta);

      // Smooth pointer parallax on sculpture
      const targetRotY = pointerTargetRef.current.x * 0.35;
      const targetRotX = -pointerTargetRef.current.y * 0.22;
      sculpture.rotation.y = THREE.MathUtils.damp(sculpture.rotation.y, targetRotY, 3.2, delta);
      sculpture.rotation.x = THREE.MathUtils.damp(sculpture.rotation.x, targetRotX, 3.2, delta);

      // Slow organic orbital rotation
      knotMesh.rotation.y = elapsed * 0.22;
      knotMesh.rotation.z = elapsed * 0.11;
      coreMesh.rotation.y = -elapsed * 0.45;
      collarMesh.rotation.z = elapsed * 0.16;
      orbitGroupA.rotation.z += delta * 0.24;
      orbitGroupB.rotation.z -= delta * 0.18;
      particles.rotation.y = elapsed * 0.035;

      // Subtle vertical float
      sculpture.position.y = Math.sin(elapsed * 0.9) * 0.12;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      knotGeo.dispose();
      aquaGlassMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      collarGeo.dispose();
      titaniumMat.dispose();
      ringAGeo.dispose();
      ringAMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleTex.dispose();
      particleMat.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, webglFailed]);

  if (reducedMotion || webglFailed) {
    return <StaticOrbitalFallback />;
  }

  return (
    <div
      ref={canvasMountRef}
      className="w-full h-full min-h-[340px] sm:min-h-[440px] lg:min-h-[540px]"
      aria-label="Interactive 3D quidproquo orbital sculpture"
    />
  );
};
