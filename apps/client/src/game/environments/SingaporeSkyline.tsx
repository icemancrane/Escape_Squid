import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

// ===== MARINA BAY LANDMARKS =====

export function MBSTowers() {
  return (
    <group>
      {[-4, 0, 4].map((x, i) => (
        <mesh key={i} position={[x, 10, 0]}>
          <boxGeometry args={[2.5, 20, 3]} />
          <meshStandardMaterial color="#c0d0e0" metalness={0.7} roughness={0.3} emissive="#a0b0c0" emissiveIntensity={0.1} />
        </mesh>
      ))}
      <mesh position={[0, 20.5, 0]}>
        <boxGeometry args={[14, 0.6, 4]} />
        <meshStandardMaterial color="#d0e0f0" metalness={0.8} roughness={0.2} emissive="#c0d4e8" emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, 20.8, 0]}>
        <boxGeometry args={[16, 0.15, 5]} />
        <meshStandardMaterial color="#4090c0" metalness={0.6} roughness={0.4} transparent opacity={0.8} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => (null))}
    </group>
  );
}

export function Merlion() {
  const sprayRef = useRef<THREE.Points>(null);
  const sprayGeo = useMemo(() => {
    const count = 40;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) { sizes[i] = 0.1 + Math.random() * 0.15; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!sprayRef.current) return;
    const t = clock.elapsedTime;
    const positions = sprayRef.current.geometry.attributes.position;
    for (let i = 0; i < 40; i++) {
      const phase = (t * 2 + i * 0.15) % 2;
      const spread = phase * 0.3;
      positions.setXYZ(i, Math.sin(i * 1.3 + t) * spread, 3.8 + phase * 2.5 - phase * phase * 1.5, -1 - phase * 3);
    }
    positions.needsUpdate = true;
  });

  return (
    <group>
      <mesh position={[0, 1.8, 0]}><boxGeometry args={[1.8, 3.6, 2.2]} /><meshStandardMaterial color="#d0d0c0" metalness={0.3} roughness={0.6} /></mesh>
      <mesh position={[0, 4.2, -0.5]}><boxGeometry args={[1.4, 1.6, 1.4]} /><meshStandardMaterial color="#d0d0c0" metalness={0.3} roughness={0.6} /></mesh>
      <mesh position={[0, 4.5, 0]}><sphereGeometry args={[1.0, 10, 8]} /><meshStandardMaterial color="#c0c0a0" metalness={0.2} roughness={0.7} /></mesh>
      <mesh position={[0, 3.8, -1.2]}><coneGeometry args={[0.3, 0.6, 8]} /><meshStandardMaterial color="#808070" roughness={0.5} /></mesh>
      <mesh position={[0, 2.5, 1.5]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.8, 2.0, 0.6]} /><meshStandardMaterial color="#d0d0c0" metalness={0.3} roughness={0.6} /></mesh>
      <points ref={sprayRef} geometry={sprayGeo}>
        <pointsMaterial color="#80d0ff" size={0.15} sizeAttenuation transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[2.0, 2.2, 0.4, 8]} /><meshStandardMaterial color="#808070" metalness={0.4} roughness={0.5} /></mesh>
    </group>
  );
}

export function SingaporeFlyer() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = clock.elapsedTime * 0.05; });
  const spokes = useMemo(() => Array.from({ length: 16 }).map((_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    return { angle, x: Math.cos(angle) * 7, y: Math.sin(angle) * 7 };
  }), []);

  return (
    <group position={[0, 8, 0]}>
      <mesh><cylinderGeometry args={[0.3, 0.6, 16, 8]} /><meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} /></mesh>
      <group ref={ref} position={[0, 8, 0]}>
        <mesh><torusGeometry args={[7, 0.12, 8, 48]} /><meshStandardMaterial color="#c8c8c8" metalness={0.9} roughness={0.2} /></mesh>
        {spokes.map((s, i) => (
          <group key={i}>
            <mesh position={[s.x * 0.5, s.y * 0.5, 0]} rotation={[0, 0, s.angle]}>
              <boxGeometry args={[0.05, 7, 0.05]} /><meshStandardMaterial color="#aaa" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[s.x, s.y, 0]}>
              <boxGeometry args={[0.6, 0.4, 0.6]} /><meshStandardMaterial color="#2060a0" metalness={0.5} roughness={0.5} emissive="#2060a0" emissiveIntensity={0.15} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function ArtScienceMuseum() {
  return (
    <group>
      <mesh position={[0, 3, 0]}><coneGeometry args={[4, 6, 10, 1, true]} /><meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} side={THREE.DoubleSide} emissive="#d0d0d0" emissiveIntensity={0.08} /></mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[2.5, 3.0, 0.4, 10]} /><meshStandardMaterial color="#c0c0c0" metalness={0.5} roughness={0.4} /></mesh>
    </group>
  );
}

// ===== GARDENS BY THE BAY =====

export function Supertree({ height, color }: { height: number; color: string }) {
  const canopyRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (canopyRef.current) canopyRef.current.rotation.y = clock.elapsedTime * 0.1; });

  return (
    <group>
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[0.2, 0.5, height, 12]} /><meshStandardMaterial color="#3a2a5a" metalness={0.4} roughness={0.6} /></mesh>
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.6, height * 0.4 + i * height * 0.15, Math.sin(angle) * 0.6]}
            rotation={[Math.cos(angle) * 0.3, 0, Math.sin(angle) * 0.3]}>
            <cylinderGeometry args={[0.03, 0.03, 2, 4]} /><meshStandardMaterial color="#4a3a6a" metalness={0.5} roughness={0.5} />
          </mesh>
        );
      })}
      <mesh ref={canopyRef} position={[0, height + 0.5, 0]}>
        <sphereGeometry args={[2.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.7} transparent opacity={0.85} emissive={color} emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function CloudForestDome() {
  return (
    <group>
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#a0c0d0" metalness={0.7} roughness={0.3} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[6, 6.5, 0.4, 16]} />
        <meshStandardMaterial color="#808080" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}

// ===== SINGAPORE ZOO =====

function JungleTree({ height, spread }: { height: number; spread: number }) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.3, 0.6, height, 8]} />
        <meshStandardMaterial color="#4a3018" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2 + 0.3;
        const h = height * (0.6 + i * 0.08);
        return (
          <mesh key={i} position={[Math.cos(angle) * spread * 0.6, h, Math.sin(angle) * spread * 0.6]}>
            <sphereGeometry args={[spread * (0.6 + Math.random() * 0.4), 8, 6]} />
            <meshStandardMaterial color={`hsl(${100 + i * 15}, ${50 + i * 5}%, ${18 + i * 4}%)`} roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

function Waterfall({ height }: { height: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const count = 60;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2;
      positions[i * 3 + 1] = Math.random() * height;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      sizes[i] = 0.1 + Math.random() * 0.15;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return g;
  }, [height]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const positions = ref.current.geometry.attributes.position;
    const t = clock.elapsedTime;
    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i) - 0.15;
      if (y < 0) y = height;
      positions.setY(i, y);
      positions.setX(i, positions.getX(i) + Math.sin(t + i) * 0.005);
    }
    positions.needsUpdate = true;
  });

  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[3, height, 1.5]} />
        <meshStandardMaterial color="#5a5040" roughness={0.95} />
      </mesh>
      <points ref={ref} geometry={geo}>
        <pointsMaterial color="#a0d0ff" size={0.12} sizeAttenuation transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh position={[0, 0.1, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.5, 16]} />
        <meshStandardMaterial color="#2a6a5a" metalness={0.5} roughness={0.4} transparent opacity={0.6} emissive="#2a6a5a" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function Orangutan() {
  const armRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (armRef.current) armRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5) * 0.3;
  });

  return (
    <group>
      <mesh position={[0, 0, 0]}><sphereGeometry args={[0.8, 10, 8]} /><meshStandardMaterial color="#c06020" roughness={0.9} /></mesh>
      <mesh position={[0, 1.0, 0]}><sphereGeometry args={[0.5, 10, 8]} /><meshStandardMaterial color="#b05818" roughness={0.9} /></mesh>
      <mesh position={[0, 1.3, -0.3]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#a05010" roughness={0.8} /></mesh>
      <mesh ref={armRef} position={[0.6, 0.8, 0]} rotation={[0, 0, 0.5]}>
        <capsuleGeometry args={[0.12, 1.2, 4, 8]} /><meshStandardMaterial color="#c06020" roughness={0.9} />
      </mesh>
      <mesh position={[-0.6, 0.5, 0]} rotation={[0, 0, -0.8]}>
        <capsuleGeometry args={[0.12, 1.0, 4, 8]} /><meshStandardMaterial color="#c06020" roughness={0.9} />
      </mesh>
    </group>
  );
}

function RopeFence({ length }: { length: number }) {
  const posts = Math.floor(length / 4);
  return (
    <group>
      {Array.from({ length: posts }).map((_, i) => (
        <group key={i} position={[0, 0, -i * 4]}>
          <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.08, 0.1, 1.0, 6]} /><meshStandardMaterial color="#5a3a1a" roughness={0.9} /></mesh>
          <mesh position={[0, 1.1, 0]}><sphereGeometry args={[0.06, 6, 4]} /><meshStandardMaterial color="#ff9020" emissive="#ff8010" emissiveIntensity={0.4} /></mesh>
        </group>
      ))}
      {[0.4, 0.7].map((h) => (
        <mesh key={h} position={[0, h, -length / 2]}>
          <cylinderGeometry args={[0.02, 0.02, length, 4]} />
          <meshStandardMaterial color="#8a6a3a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// ===== OCBC ARENA =====

function ArenaRoof() {
  return (
    <group>
      {[-20, -10, 0, 10, 20].map((x) => (
        <mesh key={x} position={[x, 22, -50]}>
          <boxGeometry args={[2, 0.3, 120]} />
          <meshStandardMaterial color="#808890" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {[-30, 30].map((x) => (
        <group key={x}>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[x, 20 + (i % 2) * 2, -20 - i * 18]}>
              <boxGeometry args={[0.2, 4, 0.2]} />
              <meshStandardMaterial color="#707880" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (null))}
    </group>
  );
}

function BasketballHoop({ side }: { side: number }) {
  return (
    <group position={[side * 25, 0, -50]}>
      <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.08, 0.1, 5, 6]} /><meshStandardMaterial color="#888" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[-side * 0.8, 4.5, 0]}><boxGeometry args={[1.5, 0.08, 1.2]} /><meshStandardMaterial color="#f0f0f0" roughness={0.5} /></mesh>
      <mesh position={[-side * 1.2, 4.3, 0]}>
        <torusGeometry args={[0.3, 0.03, 8, 16]} />
        <meshStandardMaterial color="#ff4020" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

function StadiumSeating({ side }: { side: number }) {
  return (
    <group position={[side * 30, 0, -50]}>
      {Array.from({ length: 5 }).map((_, row) => (
        <mesh key={row} position={[side * row * 1.5, row * 1.5 + 1, 0]}>
          <boxGeometry args={[2, 0.3, 80]} />
          <meshStandardMaterial color={row % 2 === 0 ? '#3060a0' : '#40a060'} roughness={0.6}
            emissive={row % 2 === 0 ? '#2050a0' : '#30a050'} emissiveIntensity={0.05} />
        </mesh>
      ))}
      {Array.from({ length: 10 }).map((_, i) => (null))}
    </group>
  );
}

function ArenaFloorGlow() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const dist = useGameStore.getState().distance;
    ref.current.position.z = -dist;
  });

  return (
    <group ref={ref}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(i % 2 === 0 ? -1 : 1) * 3, 0.02, -i * 8 - 5]}>
          <planeGeometry args={[1.5, 1.5]} />
          <meshStandardMaterial color="#00e0d0" emissive="#00e0d0" emissiveIntensity={0.6} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ===== SENTOSA =====

function CableCar({ offset }: { offset: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.15 + offset;
    ref.current.position.set(Math.sin(t) * 25, 18 + Math.sin(t * 0.5) * 2, -50 - offset * 15);
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.02, 0.02, 3, 4]} /><meshStandardMaterial color="#888" metalness={0.9} roughness={0.2} /></mesh>
      <mesh><boxGeometry args={[1.0, 0.8, 0.7]} /><meshStandardMaterial color="#cc3333" metalness={0.4} roughness={0.5} emissive="#cc3333" emissiveIntensity={0.1} /></mesh>
      <mesh position={[0, 0.1, 0.36]}><planeGeometry args={[0.7, 0.4]} /><meshStandardMaterial color="#aaddff" metalness={0.8} roughness={0.2} emissive="#6090c0" emissiveIntensity={0.3} /></mesh>
    </group>
  );
}

// ===== SHARED =====

function DistantBuildings({ side }: { side: number }) {
  const buildings = useMemo(() => {
    const b = [];
    for (let i = 0; i < 15; i++) {
      const offset = i * 12 - 90;
      const h = 5 + Math.sin(i * 2.7) * 10 + Math.random() * 8;
      const w = 2 + Math.random() * 3;
      const brightness = 0.2 + Math.random() * 0.2;
      const color = new THREE.Color().setHSL(0.5 + Math.random() * 0.15, 0.35, brightness);
      b.push({ offset, h, w, color: '#' + color.getHexString() });
    }
    return b;
  }, []);

  return (
    <>
      {buildings.map((b, i) => (
        <group key={i}>
          <mesh position={[side * 65, b.h / 2, b.offset]}>
            <boxGeometry args={[b.w, b.h, b.w * 1.5]} />
            <meshStandardMaterial color={b.color} metalness={0.6} roughness={0.4} emissive={b.color} emissiveIntensity={0.05} />
          </mesh>
          {i % 2 === 0 && null}
        </group>
      ))}
    </>
  );
}

// ===== LEVEL-AWARE SKYLINE =====

function MarinaBayScene() {
  return (
    <>
      <group position={[-35, 0, -80]}><MBSTowers /></group>
      <group position={[18, 0, -45]}><Merlion /></group>
      <group position={[-22, 0, -70]}><ArtScienceMuseum /></group>
      <group position={[40, 0, -60]}><SingaporeFlyer /></group>
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function GardensScene() {
  return (
    <>
      <group position={[25, 0, -90]}><Supertree height={12} color="#1a8a4a" /></group>
      <group position={[30, 0, -95]}><Supertree height={15} color="#2a7a5a" /></group>
      <group position={[20, 0, -85]}><Supertree height={10} color="#1a7a4a" /></group>
      <group position={[-25, 0, -100]}><Supertree height={14} color="#2a8a6a" /></group>
      <group position={[-30, 0, -95]}><Supertree height={11} color="#1a8a5a" /></group>
      <group position={[-20, 0, -75]}><CloudForestDome /></group>
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function ZooScene() {
  return (
    <>
      {/* Dense jungle trees */}
      <group position={[-20, 0, -40]}><JungleTree height={14} spread={3} /></group>
      <group position={[22, 0, -50]}><JungleTree height={16} spread={3.5} /></group>
      <group position={[-25, 0, -70]}><JungleTree height={12} spread={2.5} /></group>
      <group position={[18, 0, -80]}><JungleTree height={18} spread={4} /></group>
      <group position={[-15, 0, -90]}><JungleTree height={13} spread={3} /></group>
      <group position={[25, 0, -30]}><JungleTree height={10} spread={2.5} /></group>
      <group position={[-30, 0, -55]}><JungleTree height={15} spread={3.5} /></group>
      <group position={[30, 0, -65]}><JungleTree height={11} spread={2.8} /></group>

      {/* Waterfalls */}
      <group position={[35, 0, -45]}><Waterfall height={10} /></group>
      <group position={[-35, 0, -75]}><Waterfall height={8} /></group>

      {/* Orangutan */}
      <group position={[-18, 8, -55]}><Orangutan /></group>

      {/* Rope fences */}
      <group position={[12, 0, -30]}><RopeFence length={40} /></group>
      <group position={[-12, 0, -35]}><RopeFence length={40} /></group>
    </>
  );
}

function ArenaScene() {
  return (
    <>
      <ArenaRoof />
      <BasketballHoop side={-1} />
      <BasketballHoop side={1} />
      <StadiumSeating side={-1} />
      <StadiumSeating side={1} />
      <ArenaFloorGlow />
    </>
  );
}

function SentosaScene() {
  return (
    <>
      <CableCar offset={0} />
      <CableCar offset={2} />
      <CableCar offset={4} />
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

export function SingaporeSkyline() {
  const groupRef = useRef<THREE.Group>(null);
  const levelRef = useRef(0);

  useFrame(() => {
    if (!groupRef.current) return;
    const dist = useGameStore.getState().distance;
    const level = useGameStore.getState().currentLevel;
    groupRef.current.position.z = -dist;
    levelRef.current = level;
  });

  return (
    <group ref={groupRef}>
      <LevelSkylineContent />
    </group>
  );
}

// Other Singapore destinations, kept for future levels beyond the Marina Bay preview.
export const LocationScenes = { MarinaBayScene, GardensScene, ZooScene, ArenaScene, SentosaScene };

function PromenadeRailing({ side, length = 60 }: { side: number; length?: number }) {
  const posts = Math.floor(length / 3);
  return (
    <group position={[side * 14, 0, -40]}>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#d8dde2" metalness={0.8} roughness={0.25} />
      </mesh>
      {Array.from({ length: posts }).map((_, i) => (
        <mesh key={i} position={[0, 0.5, -length / 2 + i * 3]}>
          <cylinderGeometry args={[0.04, 0.04, 1, 6]} />
          <meshStandardMaterial color="#c8cdd2" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function FlowerBorder({ side }: { side: number }) {
  const colors = ['#ff4f8b', '#ffbd26', '#ff7a45', '#c35cff', '#ffffff'];
  return (
    <group position={[side * 16, 0, -40]}>
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh key={i} position={[(i % 3) * 0.6 * side, 0.35, -28 + i * 2]}>
          <sphereGeometry args={[0.35, 8, 6]} />
          <meshStandardMaterial color={colors[i % colors.length]} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function WaterfrontWarmupScene() {
  return (
    <>
      <group position={[-60, 0, -130]} scale={0.8}><MBSTowers /></group>
      <group position={[45, 0, -90]}><SingaporeFlyer /></group>
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function MerlionPromenadeScene() {
  return (
    <>
      <group position={[22, 0, -55]} scale={1.3}><Merlion /></group>
      <PromenadeRailing side={-1} />
      <PromenadeRailing side={1} />
      <FlowerBorder side={-1} />
      <group position={[-50, 0, -120]} scale={0.8}><MBSTowers /></group>
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function ArtScienceScene() {
  return (
    <>
      <group position={[-24, 0, -50]} scale={1.8}><ArtScienceMuseum /></group>
      <group position={[-55, 0, -110]}><MBSTowers /></group>
      <FlowerBorder side={1} />
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function SkylineSprintScene() {
  return (
    <>
      <group position={[-34, 0, -70]} scale={1.2}><MBSTowers /></group>
      <group position={[32, 0, -100]}><Supertree height={12} color="#2a9a5a" /></group>
      <group position={[40, 0, -110]}><Supertree height={15} color="#1a8a4a" /></group>
      <group position={[26, 0, -115]}><Supertree height={10} color="#2a8a6a" /></group>
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function ChampionshipFinishScene() {
  return (
    <>
      <group position={[-30, 0, -80]} scale={1.3}><MBSTowers /></group>
      <group position={[40, 0, -85]}><SingaporeFlyer /></group>
      <FlowerBorder side={-1} />
      <FlowerBorder side={1} />
      <DistantBuildings side={-1} />
      <DistantBuildings side={1} />
    </>
  );
}

function LevelSkylineContent() {
  const level = useGameStore((s) => s.currentLevel);

  return (
    <>
      {level === 0 && <WaterfrontWarmupScene />}
      {level === 1 && <MerlionPromenadeScene />}
      {level === 2 && <ArtScienceScene />}
      {level === 3 && <SkylineSprintScene />}
      {level === 4 && <ChampionshipFinishScene />}
    </>
  );
}
