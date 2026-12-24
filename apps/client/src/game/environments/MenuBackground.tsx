import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MBSTowers, SingaporeFlyer, Supertree, ArtScienceMuseum } from './SingaporeSkyline';

function Sky() {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(120, 32, 24);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const top = new THREE.Color('#2a72d6');
    const mid = new THREE.Color('#7cbcef');
    const horizon = new THREE.Color('#f4ead2');
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 120);
      if (t < 0.15) c.copy(horizon).lerp(mid, t / 0.15);
      else c.copy(mid).lerp(top, Math.min(1, (t - 0.15) / 0.6));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} />
    </mesh>
  );
}

function Clouds() {
  const ref = useRef<THREE.Group>(null);
  const clouds = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    x: -70 + i * 17, y: 22 + (i % 3) * 5, z: -70 - (i % 4) * 8, s: 2.5 + (i % 3),
  })), []);
  useFrame((_, delta) => {
    ref.current?.children.forEach((c) => {
      c.position.x += delta * 0.8;
      if (c.position.x > 80) c.position.x = -80;
    });
  });
  return (
    <group ref={ref}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
          {[[0, 0, 0, 1.4], [1.3, -0.2, 0.2, 1.0], [-1.3, -0.3, 0, 1.1], [0.5, 0.6, -0.2, 0.9]].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]}>
              <sphereGeometry args={[r, 12, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={1} emissive="#ffffff" emissiveIntensity={0.25} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Water() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 200, 60, 50);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position;
    const colors = meshRef.current.geometry.attributes.color;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.15 + t * 0.8) * 0.15 + Math.cos(y * 0.12 + t * 0.6) * 0.1);
      const glint = Math.max(0, Math.sin(x * 0.5 + y * 0.35 + t * 2.2)) ** 6 * 0.5;
      colors.setXYZ(i, 0.05 + glint, 0.62 + glint * 0.4, 0.68 + glint * 0.3);
    }
    pos.needsUpdate = true;
    colors.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -60]} geometry={geo}>
      <meshStandardMaterial vertexColors metalness={0.3} roughness={0.25} />
    </mesh>
  );
}

function PalmTree({ position, height = 5 }: { position: [number, number, number]; height?: number }) {
  const leavesRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (leavesRef.current) leavesRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.05;
  });
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} rotation={[0, 0, 0.06]}>
        <cylinderGeometry args={[0.12, 0.2, height, 8]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>
      <group ref={leavesRef} position={[0.15, height, 0]}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.1, -0.25, Math.sin(a) * 1.1]} rotation={[0, -a, -0.5]}>
              <boxGeometry args={[2.3, 0.04, 0.45]} />
              <meshStandardMaterial color={i % 2 ? '#2f9a46' : '#3fb058'} roughness={0.75} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Promenade() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 2]} receiveShadow>
        <planeGeometry args={[80, 16]} />
        <meshStandardMaterial color="#d9cfbf" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 3.6]} />
        <meshStandardMaterial color="#e0524a" roughness={0.7} />
      </mesh>
      {[-0.9, 0.9].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
          <planeGeometry args={[80, 0.06]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {/* Waterfront railing */}
      <mesh position={[0, 1, -5.8]}>
        <boxGeometry args={[80, 0.06, 0.06]} />
        <meshStandardMaterial color="#e6e9ec" metalness={0.8} roughness={0.25} />
      </mesh>
      {Array.from({ length: 27 }).map((_, i) => (
        <mesh key={i} position={[-39 + i * 3, 0.5, -5.8]}>
          <cylinderGeometry args={[0.035, 0.035, 1, 6]} />
          <meshStandardMaterial color="#d8dce0" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Flower beds */}
      {Array.from({ length: 10 }).map((_, i) => (
        <group key={i} position={[-30 + i * 6.5, 0, 4.5]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[2.4, 0.4, 1]} />
            <meshStandardMaterial color="#8a8070" roughness={0.9} />
          </mesh>
          {Array.from({ length: 6 }).map((_, j) => (
            <mesh key={j} position={[-0.9 + j * 0.36, 0.5, (j % 2) * 0.3 - 0.15]}>
              <sphereGeometry args={[0.2, 8, 6]} />
              <meshStandardMaterial color={['#ff4f8b', '#ffbd26', '#ff7a45', '#c35cff', '#ffffff', '#ff615c'][(i + j) % 6]} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Figure({ color, children }: { color: string; children?: React.ReactNode }) {
  return (
    <>
      <mesh position={[0, 1.05, 0]}><capsuleGeometry args={[0.2, 0.5, 6, 12]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
      <mesh position={[0, 1.65, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#c99470" roughness={0.75} /></mesh>
      {children}
    </>
  );
}

function MenuRunner() {
  const ref = useRef<THREE.Group>(null);
  const limbs = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.position.x = ((t * 3) % 70) - 35;
      ref.current.position.y = Math.abs(Math.sin(t * 9)) * 0.08;
    }
    limbs.current?.children.forEach((l, i) => { l.rotation.z = Math.sin(t * 9 + (i % 2) * Math.PI) * 0.7; });
  });
  return (
    <group ref={ref} position={[0, 0, 0.45]} rotation={[0, Math.PI / 2, 0]}>
      <Figure color="#00E5D4" />
      <group ref={limbs}>
        {[-0.12, 0.12].map((x) => (
          <group key={`l${x}`} position={[x, 0.75, 0]}>
            <mesh position={[0, -0.35, 0]}><capsuleGeometry args={[0.07, 0.5, 4, 8]} /><meshStandardMaterial color="#1a1a2a" /></mesh>
          </group>
        ))}
        {[-0.3, 0.3].map((x) => (
          <group key={`a${x}`} position={[x, 1.3, 0]}>
            <mesh position={[0, -0.25, 0]}><capsuleGeometry args={[0.05, 0.35, 4, 8]} /><meshStandardMaterial color="#00E5D4" /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function MenuCyclist() {
  const ref = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const crank = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (ref.current) ref.current.position.x = 35 - ((t * 5 + 30) % 70);
    wheels.current?.children.forEach((w) => { w.rotation.z += delta * 14; });
    if (crank.current) crank.current.rotation.z += delta * 7;
  });
  return (
    <group ref={ref} position={[0, 0, -0.45]} rotation={[0, -Math.PI / 2, 0]}>
      <group ref={wheels}>
        {[-0.55, 0.55].map((z) => (
          <group key={z} position={[0, 0.36, z]} rotation={[0, Math.PI / 2, 0]}>
            <mesh><torusGeometry args={[0.34, 0.03, 8, 24]} /><meshStandardMaterial color="#222" /></mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} rotation={[0, 0, (k * Math.PI) / 4]}><boxGeometry args={[0.66, 0.01, 0.01]} /><meshStandardMaterial color="#bbb" metalness={0.9} /></mesh>
            ))}
          </group>
        ))}
      </group>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 1.05, 6]} /><meshStandardMaterial color="#FF615C" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 0.9, 0.5]}><boxGeometry args={[0.45, 0.04, 0.04]} /><meshStandardMaterial color="#444" /></mesh>
      <group ref={crank} position={[0, 0.38, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[0.32, 0.03, 0.03]} /><meshStandardMaterial color="#666" /></mesh>
      </group>
      <group position={[0, 0.05, -0.15]} rotation={[0.35, 0, 0]}>
        <Figure color="#FFBD26" />
      </group>
    </group>
  );
}

export function MenuBackground() {
  return (
    <>
      <ambientLight intensity={0.7} color="#fff4e0" />
      <directionalLight position={[20, 30, 15]} intensity={2.6} color="#fff0d0" />
      <hemisphereLight args={['#bfe0ff', '#c8b090', 0.8]} />
      <fog attach="fog" args={['#e8eef0', 60, 160]} />

      <Sky />
      <Clouds />
      <Water />

      <group position={[-28, 0, -75]} scale={1.1}><MBSTowers /></group>
      <group position={[-6, 0, -52]} scale={1.2}><ArtScienceMuseum /></group>
      <group position={[30, 0, -70]}><SingaporeFlyer /></group>
      <group position={[14, 0, -85]}><Supertree height={12} color="#2a9a5a" /></group>
      <group position={[19, 0, -90]}><Supertree height={15} color="#1a8a4a" /></group>
      <group position={[9, 0, -92]}><Supertree height={10} color="#2a8a6a" /></group>

      <Promenade />
      <MenuRunner />
      <MenuCyclist />

      <PalmTree position={[-9, 0, 3.2]} height={5.5} />
      <PalmTree position={[7, 0, 3.4]} height={6} />
      <PalmTree position={[-17, 0, -3.5]} height={5} />
      <PalmTree position={[15, 0, -3.6]} height={5.2} />
    </>
  );
}
