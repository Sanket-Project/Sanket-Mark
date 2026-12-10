import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Multi-echelon inventory helix for the "How it works" pipeline.
 * Two strands (forecast ↔ inventory) of instanced nodes joined by rungs; the helix is
 * split into five coloured segments — one per pipeline stage. Scroll progress spins
 * the helix and inflates the segment for the active stage.
 * 2 InstancedMeshes + 1 LineSegments = 3 draw calls.
 */

const STAGE_COLORS = ['#0F6B5F', '#15181D', '#0F6B5F', '#15181D', '#0F6B5F'];
const PAPER = new THREE.Color('#F5F3EE');
const PER_STRAND = 90;
const LENGTH = 14;
const RADIUS = 0.9;
const TURNS = 3.2;

function HelixScene({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const { nodeGeo, nodeMat, rungGeo, rungMat, positions } = useMemo(() => {
    const pts: Array<{ pos: THREE.Vector3; stage: number }> = [];
    const rungs: number[] = [];
    const rungColors: number[] = [];
    for (let i = 0; i < PER_STRAND; i++) {
      const t = i / (PER_STRAND - 1);
      const a = t * Math.PI * 2 * TURNS;
      const x = (t - 0.5) * LENGTH;
      const stage = Math.min(4, Math.floor(t * 5));
      const p1 = new THREE.Vector3(x, Math.cos(a) * RADIUS, Math.sin(a) * RADIUS);
      const p2 = new THREE.Vector3(x, Math.cos(a + Math.PI) * RADIUS, Math.sin(a + Math.PI) * RADIUS);
      pts.push({ pos: p1, stage }, { pos: p2, stage });
      if (i % 3 === 0) {
        rungs.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
        const c = new THREE.Color(STAGE_COLORS[stage]);
        rungColors.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rungs, 3));
    rg.setAttribute('color', new THREE.Float32BufferAttribute(rungColors, 3));
    return {
      nodeGeo: new THREE.SphereGeometry(0.06, 10, 10),
      nodeMat: new THREE.MeshBasicMaterial({ toneMapped: false }),
      rungGeo: rg,
      rungMat: new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35 }),
      positions: pts,
    };
  }, []);

  useEffect(
    () => () => {
      nodeGeo.dispose();
      nodeMat.dispose();
      rungGeo.dispose();
      rungMat.dispose();
    },
    [nodeGeo, nodeMat, rungGeo, rungMat]
  );

  const scales = useRef(new Float32Array(PER_STRAND * 2).fill(1));

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const progress = progressRef.current;
    const activeStage = Math.min(4, Math.floor(progress * 5));
    const g = groupRef.current;
    if (g) {
      g.rotation.x = progress * Math.PI * 3 + t * 0.12;
      g.position.x = THREE.MathUtils.lerp(g.position.x, (0.5 - progress) * 4, 0.06);
    }
    const nodes = nodesRef.current;
    if (!nodes) return;
    positions.forEach((p, i) => {
      const target = p.stage === activeStage ? 2.1 : 0.9;
      scales.current[i] += (target - scales.current[i]) * 0.08;
      dummy.position.copy(p.pos);
      dummy.scale.setScalar(scales.current[i]);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);
      color.set(STAGE_COLORS[p.stage]);
      // Inactive stages fade toward the paper background; the active stage stays at full ink.
      if (p.stage !== activeStage) color.lerp(PAPER, 0.75);
      nodes.setColorAt(i, color);
    });
    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
  });

  return (
    <group ref={groupRef} rotation={[0, 0, 0.12]}>
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, positions.length]} frustumCulled={false} />
      <lineSegments geometry={rungGeo} material={rungMat} />
    </group>
  );
}

export default function InventoryHelix3D({
  progressRef,
  active,
}: {
  progressRef: MutableRefObject<number>;
  active: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <HelixScene progressRef={progressRef} />
    </Canvas>
  );
}
