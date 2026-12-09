import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const NODE_COUNT = 220;
const SIGNAL_PARTICLES = 96;

interface HubPoint {
  pos: THREE.Vector3;
  color: string;
}

function SupplyChainNetworkMesh({ reducedMotion }: { reducedMotion: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Generate Fibonacci sphere distribution for global multi-echelon nodes
  const { nodePositions, hubs, arcs, pulseCurves } = useMemo(() => {
    const positions = new Float32Array(NODE_COUNT * 3);
    const radius = 2.08;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;
    }

    // Key supply hubs across 5 verticals
    const hubCoords: Array<{ lat: number; lon: number; color: string }> = [
      { lat: 19.07, lon: 72.87, color: '#14B8A6' }, // Mumbai Hub
      { lat: 51.5, lon: -0.12, color: '#3B82F6' }, // London
      { lat: 37.77, lon: -122.41, color: '#3B82F6' }, // SF
      { lat: 1.35, lon: 103.82, color: '#2DD4BF' }, // Singapore
      { lat: 35.67, lon: 139.65, color: '#60A5FA' }, // Tokyo
      { lat: 50.11, lon: 8.68, color: '#14B8A6' }, // Frankfurt Cold-Chain
      { lat: -23.55, lon: -46.63, color: '#F59E0B' }, // Sao Paulo
      { lat: 25.2, lon: 55.27, color: '#FBBF24' }, // Dubai Transit
    ];

    const toVec3 = (lat: number, lon: number, rad: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.cos(phi),
        rad * Math.sin(phi) * Math.sin(theta)
      );
    };

    const computedHubs: HubPoint[] = hubCoords.map((h) => ({
      pos: toVec3(h.lat, h.lon, radius + 0.04),
      color: h.color,
    }));

    const connections: Array<[number, number, string]> = [
      [0, 3, '#14B8A6'],
      [0, 5, '#3B82F6'],
      [0, 7, '#F59E0B'],
      [1, 2, '#3B82F6'],
      [1, 5, '#14B8A6'],
      [3, 4, '#60A5FA'],
      [2, 4, '#2DD4BF'],
      [5, 6, '#F59E0B'],
      [7, 3, '#14B8A6'],
    ];

    const generatedArcs: Array<{ points: [number, number, number][]; color: string }> = [];
    const generatedCurves: THREE.QuadraticBezierCurve3[] = [];

    for (const [a, b, color] of connections) {
      const start = computedHubs[a].pos;
      const end = computedHubs[b].pos;
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius + 0.65);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      generatedCurves.push(curve);
      generatedArcs.push({
        points: curve.getPoints(32).map((p) => [p.x, p.y, p.z]),
        color,
      });
    }

    return {
      nodePositions: positions,
      hubs: computedHubs,
      arcs: generatedArcs,
      pulseCurves: generatedCurves,
    };
  }, []);

  // Preallocate particle buffer for flowing data packets along supply arcs
  const pulsePositions = useMemo(() => new Float32Array(SIGNAL_PARTICLES * 3), []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      if (!reducedMotion) {
        rootRef.current.rotation.y = t * 0.14 + pointer.x * 0.28;
        rootRef.current.rotation.x = THREE.MathUtils.lerp(
          rootRef.current.rotation.x,
          0.18 + pointer.y * 0.16,
          0.05
        );
      }
    }

    if (particlesRef.current && !reducedMotion) {
      const posAttr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < SIGNAL_PARTICLES; i++) {
        const curve = pulseCurves[i % pulseCurves.length];
        const speed = 0.22 + (i % 5) * 0.04;
        const progress = (t * speed + i / SIGNAL_PARTICLES) % 1;
        const pt = curve.getPoint(progress);
        posAttr.setXYZ(i, pt.x, pt.y, pt.z);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Low-poly Geodesic Wireframe Core */}
      <mesh>
        <icosahedronGeometry args={[2.02, 2]} />
        <meshBasicMaterial color="#1e3a5f" wireframe transparent opacity={0.22} />
      </mesh>

      {/* Inner Volumetric Dark Core */}
      <mesh>
        <sphereGeometry args={[1.95, 24, 24]} />
        <meshBasicMaterial color="#050811" transparent opacity={0.86} />
      </mesh>

      {/* Node Lattice Cloud */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={NODE_COUNT}
            array={nodePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#60A5FA" size={0.042} transparent opacity={0.78} sizeAttenuation />
      </points>

      {/* Supply Corridor Arcs */}
      {arcs.map((arc, idx) => (
        <Line
          key={idx}
          points={arc.points}
          color={arc.color}
          lineWidth={1.15}
          transparent
          opacity={0.48}
        />
      ))}

      {/* Flowing Data Signal Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={SIGNAL_PARTICLES}
            array={pulsePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#2DD4BF" size={0.075} transparent opacity={0.95} sizeAttenuation />
      </points>

      {/* Highlighted Multi-Echelon Hubs */}
      {hubs.map((hub, idx) => (
        <mesh key={idx} position={hub.pos}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color={hub.color} />
        </mesh>
      ))}

      {/* Orbital Telemetry Rings */}
      <mesh rotation={[Math.PI / 2.6, 0.22, 0]}>
        <torusGeometry args={[2.68, 0.008, 8, 96]} />
        <meshBasicMaterial color="#3B82F6" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 3.2, -0.35, 0.4]}>
        <torusGeometry args={[2.95, 0.007, 8, 96]} />
        <meshBasicMaterial color="#14B8A6" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

export default function SupplyChainGlobe3D() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, -0.35, 7.1], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <ambientLight intensity={0.7} />
        <group position={[0, 0.35, 0]}>
          <SupplyChainNetworkMesh reducedMotion={prefersReduced} />
        </group>
      </Canvas>
    </div>
  );
}
