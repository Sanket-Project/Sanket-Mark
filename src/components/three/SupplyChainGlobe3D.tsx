import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Hero WebGL scene — a living supply-chain network.
 *
 *  • Fibonacci lattice of demand nodes (one Points draw call, custom twinkle shader,
 *    back-facing nodes fade out so the sphere reads as volumetric)
 *  • Fresnel atmosphere shell (additive)
 *  • 8 instanced hub nodes + instanced pulse rings (2 draw calls total)
 *  • Supply lanes as one LineSegments call; a GLSL "signal head" travels each lane
 *  • Data particles riding the lanes (one Points call)
 *
 * Everything is a handful of draw calls; geometry is built once and disposed on unmount.
 * `active` pauses the render loop when the hero leaves the viewport.
 */

export type GlobeQuality = 'mid' | 'high';

interface GlobeProps {
  quality?: GlobeQuality;
  /** 0 → 1 as the hero scrolls out of view; drives camera dolly + spin. */
  progressRef?: MutableRefObject<number>;
  active?: boolean;
}

const RADIUS = 2.05;

const HUBS: Array<{ lat: number; lon: number; color: string; name: string }> = [
  { lat: 19.07, lon: 72.87, color: '#0F6B5F', name: 'Mumbai' },
  { lat: 51.5, lon: -0.12, color: '#0F6B5F', name: 'London' },
  { lat: 37.77, lon: -122.41, color: '#0F6B5F', name: 'San Francisco' },
  { lat: 1.35, lon: 103.82, color: '#0F6B5F', name: 'Singapore' },
  { lat: 35.67, lon: 139.65, color: '#0F6B5F', name: 'Tokyo' },
  { lat: 50.11, lon: 8.68, color: '#0F6B5F', name: 'Frankfurt' },
  { lat: -23.55, lon: -46.63, color: '#15181D', name: 'São Paulo' },
  { lat: 25.2, lon: 55.27, color: '#15181D', name: 'Dubai' },
];

const LANES: Array<[number, number]> = [
  [0, 3],
  [0, 5],
  [0, 7],
  [1, 2],
  [1, 5],
  [3, 4],
  [2, 4],
  [5, 6],
  [7, 3],
  [6, 2],
  [7, 1],
];

function latLonToVec3(lat: number, lon: number, r: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ---------------------------------- Shaders --------------------------------- */

const latticeVertex = /* glsl */ `
  attribute float aRand;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    float facing = dot(n, normalize(-mv.xyz));
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aRand * 2.2) + aRand * 60.0);
    vAlpha = smoothstep(-0.25, 0.55, facing) * twinkle;
    // ink → accent (palette), darker marks read on the paper background
    vColor = mix(vec3(0.082, 0.094, 0.114), vec3(0.059, 0.42, 0.373), smoothstep(-1.0, 1.0, position.y / ${RADIUS.toFixed(2)}));
    gl_PointSize = (1.6 + aRand * 2.6) * uPixelRatio * (6.5 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const glowFragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const atmosphereFragment = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = 1.0 - abs(dot(vNormal, vView));
    float f = pow(rim, 2.6);
    gl_FragColor = vec4(mix(uInner, uOuter, f), f * 0.3);
  }
`;

const laneVertex = /* glsl */ `
  attribute float aT;
  attribute float aSpeed;
  attribute float aOffset;
  attribute vec3 aColor;
  varying float vT;
  varying float vSpeed;
  varying float vOffset;
  varying vec3 vColor;
  void main() {
    vT = aT; vSpeed = aSpeed; vOffset = aOffset; vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const laneFragment = /* glsl */ `
  uniform float uTime;
  varying float vT;
  varying float vSpeed;
  varying float vOffset;
  varying vec3 vColor;
  void main() {
    float head = fract(uTime * vSpeed + vOffset);
    float d = vT - head;
    float trail = smoothstep(-0.32, 0.0, d) * (1.0 - smoothstep(0.0, 0.012, d));
    gl_FragColor = vec4(vColor, 0.16 + trail * 0.84);
  }
`;

const particleVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vColor = aColor;
    vAlpha = 1.0;
    gl_PointSize = aSize * uPixelRatio * (7.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

/* --------------------------------- The scene -------------------------------- */

function NetworkScene({ quality, progressRef }: { quality: GlobeQuality; progressRef?: MutableRefObject<number> }) {
  const rootRef = useRef<THREE.Group>(null);
  const hubsRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { gl, camera } = useThree();

  const nodeCount = quality === 'high' ? 1400 : 700;
  const particleCount = quality === 'high' ? 140 : 70;
  const pixelRatio = Math.min(gl.getPixelRatio(), 2);

  // Track the pointer at window level (the canvas itself ignores pointer events).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const scene = useMemo(() => {
    /* Lattice */
    const latticeGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(nodeCount * 3);
    const rand = new Float32Array(nodeCount);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pos.set([Math.cos(th) * r * RADIUS, y * RADIUS, Math.sin(th) * r * RADIUS], i * 3);
      rand[i] = Math.random();
    }
    latticeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    latticeGeo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    const latticeMat = new THREE.ShaderMaterial({
      vertexShader: latticeVertex,
      fragmentShader: glowFragment,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio } },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    /* Atmosphere */
    const atmoGeo = new THREE.SphereGeometry(RADIUS * 1.07, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      uniforms: {
        uInner: { value: new THREE.Color('#0F6B5F') },
        uOuter: { value: new THREE.Color('#0F6B5F') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    /* Occluding core */
    const coreGeo = new THREE.SphereGeometry(RADIUS * 0.985, 40, 40);
    const coreMat = new THREE.MeshBasicMaterial({ color: '#F5F3EE', transparent: true, opacity: 0.82 });

    /* Hubs */
    const hubPositions = HUBS.map((h) => latLonToVec3(h.lat, h.lon, RADIUS + 0.02));
    const hubGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const hubMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const pulseGeo = new THREE.RingGeometry(0.06, 0.075, 40);
    const pulseMat = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    /* Lanes */
    const SEG = 48;
    const curves: THREE.QuadraticBezierCurve3[] = [];
    const lanePos: number[] = [];
    const laneT: number[] = [];
    const laneSpeed: number[] = [];
    const laneOffset: number[] = [];
    const laneColor: number[] = [];
    LANES.forEach(([a, b], li) => {
      const start = hubPositions[a];
      const end = hubPositions[b];
      const lift = 0.45 + start.distanceTo(end) * 0.22;
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS + lift);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      curves.push(curve);
      const pts = curve.getPoints(SEG);
      const c = new THREE.Color(HUBS[a].color).lerp(new THREE.Color(HUBS[b].color), 0.5);
      const speed = 0.16 + (li % 4) * 0.05;
      const offset = (li * 0.37) % 1;
      for (let i = 0; i < SEG; i++) {
        for (const k of [i, i + 1]) {
          lanePos.push(pts[k].x, pts[k].y, pts[k].z);
          laneT.push(k / SEG);
          laneSpeed.push(speed);
          laneOffset.push(offset);
          laneColor.push(c.r, c.g, c.b);
        }
      }
    });
    const laneGeo = new THREE.BufferGeometry();
    laneGeo.setAttribute('position', new THREE.Float32BufferAttribute(lanePos, 3));
    laneGeo.setAttribute('aT', new THREE.Float32BufferAttribute(laneT, 1));
    laneGeo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(laneSpeed, 1));
    laneGeo.setAttribute('aOffset', new THREE.Float32BufferAttribute(laneOffset, 1));
    laneGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(laneColor, 3));
    const laneMat = new THREE.ShaderMaterial({
      vertexShader: laneVertex,
      fragmentShader: laneFragment,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    /* Particles riding the lanes */
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(particleCount * 3);
    const partColor = new Float32Array(particleCount * 3);
    const partSize = new Float32Array(particleCount);
    const partMeta: Array<{ lane: number; speed: number; phase: number }> = [];
    for (let i = 0; i < particleCount; i++) {
      const lane = i % curves.length;
      const [a, b] = LANES[lane];
      const c = new THREE.Color(i % 3 === 0 ? HUBS[b].color : HUBS[a].color);
      partColor.set([c.r, c.g, c.b], i * 3);
      partSize[i] = 2.5 + Math.random() * 3.5;
      partMeta.push({ lane, speed: 0.08 + Math.random() * 0.12, phase: Math.random() });
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    partGeo.setAttribute('aColor', new THREE.BufferAttribute(partColor, 3));
    partGeo.setAttribute('aSize', new THREE.BufferAttribute(partSize, 1));
    const partMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: glowFragment,
      uniforms: { uPixelRatio: { value: pixelRatio } },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    /* Orbital telemetry rings */
    const ringGeos = [2.75, 3.1].map((r) => {
      const pts: number[] = [];
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        pts.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      return g;
    });
    const ringMats = [
      new THREE.LineBasicMaterial({ color: '#0F6B5F', transparent: true, opacity: 0.32 }),
      new THREE.LineBasicMaterial({ color: '#0F6B5F', transparent: true, opacity: 0.22 }),
    ];

    return {
      latticeGeo,
      latticeMat,
      atmoGeo,
      atmoMat,
      coreGeo,
      coreMat,
      hubPositions,
      hubGeo,
      hubMat,
      pulseGeo,
      pulseMat,
      laneGeo,
      laneMat,
      curves,
      partGeo,
      partMat,
      partMeta,
      ringGeos,
      ringMats,
    };
  }, [nodeCount, particleCount, pixelRatio]);

  // Dispose GPU resources on unmount / quality change.
  useEffect(() => {
    return () => {
      [scene.latticeGeo, scene.atmoGeo, scene.coreGeo, scene.hubGeo, scene.pulseGeo, scene.laneGeo, scene.partGeo, ...scene.ringGeos].forEach((g) => g.dispose());
      [scene.latticeMat, scene.atmoMat, scene.coreMat, scene.hubMat, scene.pulseMat, scene.laneMat, scene.partMat, ...scene.ringMats].forEach((m) => m.dispose());
    };
  }, [scene]);

  // Place instanced hubs + orient pulse rings to the surface normal.
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  useEffect(() => {
    const hubs = hubsRef.current;
    if (!hubs) return;
    scene.hubPositions.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.quaternion.identity();
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      hubs.setMatrixAt(i, dummy.matrix);
      hubs.setColorAt(i, new THREE.Color(HUBS[i].color));
    });
    hubs.instanceMatrix.needsUpdate = true;
    if (hubs.instanceColor) hubs.instanceColor.needsUpdate = true;
  }, [scene, dummy]);

  const tmpColor = useMemo(() => new THREE.Color(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const progress = progressRef?.current ?? 0;

    scene.latticeMat.uniforms.uTime.value = t;
    scene.laneMat.uniforms.uTime.value = t;

    const root = rootRef.current;
    if (root) {
      root.rotation.y += delta * (0.09 + progress * 0.5);
      const targetX = 0.22 + pointer.current.y * 0.18 + progress * 0.35;
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetX, 0.05);
      root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, -pointer.current.x * 0.08, 0.05);
      root.position.y = THREE.MathUtils.lerp(root.position.y, progress * 0.9, 0.1);
    }

    // Scroll dolly: camera eases in as the hero scrolls away.
    const targetZ = 7.4 - progress * 1.9;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.08);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.current.x * 0.35, 0.04);

    // Pulse rings: scale up + fade (additive blending → darker colour = more transparent).
    const pulses = pulsesRef.current;
    if (pulses) {
      scene.hubPositions.forEach((p, i) => {
        const phase = (t * 0.55 + i * 0.137) % 1;
        dummy.position.copy(p);
        dummy.quaternion.setFromUnitVectors(zAxis, tmpVec.copy(p).normalize());
        dummy.scale.setScalar(1 + phase * 3.2);
        dummy.updateMatrix();
        pulses.setMatrixAt(i, dummy.matrix);
        tmpColor.set(HUBS[i].color).multiplyScalar((1 - phase) * 0.9);
        pulses.setColorAt(i, tmpColor);
      });
      pulses.instanceMatrix.needsUpdate = true;
      if (pulses.instanceColor) pulses.instanceColor.needsUpdate = true;
    }

    // Particles riding the supply lanes.
    const pts = particlesRef.current;
    if (pts) {
      const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
      scene.partMeta.forEach((m, i) => {
        const u = (t * m.speed + m.phase) % 1;
        scene.curves[m.lane].getPoint(u, tmpVec);
        attr.setXYZ(i, tmpVec.x, tmpVec.y, tmpVec.z);
      });
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} rotation={[0.22, 0, 0]}>
      <mesh geometry={scene.coreGeo} material={scene.coreMat} />
      <points geometry={scene.latticeGeo} material={scene.latticeMat} />
      <mesh geometry={scene.atmoGeo} material={scene.atmoMat} />
      <lineSegments geometry={scene.laneGeo} material={scene.laneMat} />
      <points ref={particlesRef} geometry={scene.partGeo} material={scene.partMat} frustumCulled={false} />
      <instancedMesh ref={hubsRef} args={[scene.hubGeo, scene.hubMat, HUBS.length]} />
      <instancedMesh ref={pulsesRef} args={[scene.pulseGeo, scene.pulseMat, HUBS.length]} frustumCulled={false} />
      <lineLoop geometry={scene.ringGeos[0]} material={scene.ringMats[0]} rotation={[Math.PI / 2.4, 0.2, 0]} />
      <lineLoop geometry={scene.ringGeos[1]} material={scene.ringMats[1]} rotation={[-Math.PI / 3, -0.35, 0.45]} />
    </group>
  );
}

export default function SupplyChainGlobe3D({ quality = 'high', progressRef, active = true }: GlobeProps) {
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 7.4], fov: 42, near: 0.1, far: 50 }}
      gl={{ antialias: quality === 'high', alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <NetworkScene quality={quality} progressRef={progressRef} />
    </Canvas>
  );
}
