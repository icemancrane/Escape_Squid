import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Water() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 200, 64, 64);
    const colors = new Float32Array(g.attributes.position.count * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pos = (meshRef.current.geometry as THREE.PlaneGeometry).attributes.position;
    const colors = meshRef.current.geometry.attributes.color;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.3 + t * 0.8) * 0.2 + Math.cos(y * 0.2 + t * 0.6) * 0.15);
      const sparkle = Math.max(0, Math.sin(x * 0.4 + y * 0.3 + t * 2)) * 0.3;
      colors.setXYZ(i, 0.1 + sparkle * 0.2, 0.5 + sparkle * 0.3, 0.55 + sparkle * 0.2);
    }
    pos.needsUpdate = true;
    colors.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} geometry={geo}>
      <meshStandardMaterial
        vertexColors
        metalness={0.5}
        roughness={0.35}
        transparent
        opacity={0.85}
        emissive="#10806a"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

function MBS() {
  return (
    <group position={[-5, 0, -25]}>
      {[-3, 0, 3].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 5, 0]}>
            <boxGeometry args={[2, 10, 2.5]} />
            <meshStandardMaterial color="#c0d0e0" metalness={0.7} roughness={0.3} emissive="#a0b0c0" emissiveIntensity={0.1} />
          </mesh>
          {Array.from({ length: 4 }).map((_, j) => (
            <pointLight key={j} position={[x, 2 + j * 2.5, 1.3]}
              color="#ffe8b0" intensity={0.3} distance={3} />
          ))}
        </group>
      ))}
      <mesh position={[0, 10.5, 0]}>
        <boxGeometry args={[11, 0.5, 3.5]} />
        <meshStandardMaterial color="#d0e0f0" metalness={0.8} roughness={0.2} emissive="#c0d4e8" emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, 10.8, 0]}>
        <boxGeometry args={[13, 0.15, 4]} />
        <meshStandardMaterial color="#4090c0" metalness={0.6} roughness={0.4} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function PalmTree({ position }: { position: [number, number, number] }) {
  const leavesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (leavesRef.current) {
      leavesRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.4 + position[0]) * 0.04;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.08, 0.14, 3, 8]} />
        <meshStandardMaterial color="#5a3a1a" roughness={0.9} />
      </mesh>
      <group ref={leavesRef} position={[0, 3, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.05) * 0.8, 0.2, Math.sin(i * 1.05) * 0.8]}
            rotation={[Math.cos(i) * 0.5, i * 1.05, Math.sin(i) * 0.3]}>
            <boxGeometry args={[0.08, 1.4, 0.03]} />
            <meshStandardMaterial color="#2d7a3a" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Supertrees() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.children.forEach((child, i) => {
        child.position.y = Math.sin(clock.elapsedTime * 0.5 + i) * 0.1;
      });
    }
  });

  return (
    <group ref={ref} position={[8, 0, -30]}>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[i * 4 - 4, 0, i * -2]}>
          <mesh position={[0, 4, 0]}>
            <cylinderGeometry args={[0.15, 0.4, 8, 12]} />
            <meshStandardMaterial color="#3a2a5a" metalness={0.4} roughness={0.6} />
          </mesh>
          <mesh position={[0, 8, 0]}>
            <sphereGeometry args={[2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color="#1a8a4a" metalness={0.3} roughness={0.7}
              emissive="#1a8a4a" emissiveIntensity={0.15} />
          </mesh>
          <pointLight position={[0, 8.5, 0]} color="#c060ff" intensity={3} distance={10} />
        </group>
      ))}
    </group>
  );
}

function Skyline() {
  const buildings = useMemo(() => {
    const b = [];
    for (let i = 0; i < 25; i++) {
      const x = (i - 12) * 4 + Math.random() * 2;
      const h = 3 + Math.random() * 14;
      const w = 1 + Math.random() * 2.5;
      const d = 1 + Math.random() * 2;
      const hue = 0.55 + Math.random() * 0.15;
      const color = new THREE.Color().setHSL(hue, 0.3, 0.2 + Math.random() * 0.15);
      b.push({ x, h, w, d, color: '#' + color.getHexString(), z: -35 - Math.random() * 20 });
    }
    return b;
  }, []);

  return (
    <>
      {buildings.map((b, i) => (
        <group key={i}>
          <mesh position={[b.x, b.h / 2, b.z]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} metalness={0.6} roughness={0.4}
              emissive={b.color} emissiveIntensity={0.05} />
          </mesh>
          {b.h > 8 && (
            <pointLight position={[b.x, b.h, b.z]} color="#ffe8b0" intensity={0.2} distance={3} />
          )}
        </group>
      ))}
    </>
  );
}

function Stars() {
  const ref = useRef<THREE.Points>(null);

  const geo = useMemo(() => {
    const count = 300;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.6 + 0.4);
      const r = 90;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      const mat = ref.current.material as THREE.PointsMaterial;
      mat.opacity = 0.3 + 0.2 * Math.sin(clock.elapsedTime * 0.5);
    }
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#ffffff" size={0.8} sizeAttenuation transparent opacity={0.4} />
    </points>
  );
}

export function MenuBackground() {
  return (
    <>
      <ambientLight intensity={0.6} color="#c0a080" />
      <directionalLight position={[10, 15, 5]} intensity={2.5} color="#ffd090" castShadow />
      <pointLight position={[-10, 8, -20]} intensity={2} color="#ff615c" distance={40} />
      <pointLight position={[10, 5, -15]} intensity={1.5} color="#40d0c0" distance={30} />
      <hemisphereLight args={['#a0c0ff', '#604830', 0.5]} />

      {/* Sky - warm sunset gradient */}
      <mesh>
        <sphereGeometry args={[100, 32, 32]} />
        <meshBasicMaterial color="#2a4070" side={THREE.BackSide} />
      </mesh>
      {/* Warm horizon glow */}
      <mesh position={[0, -20, 0]}>
        <sphereGeometry args={[95, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        <meshBasicMaterial color="#c08040" side={THREE.BackSide} transparent opacity={0.5} />
      </mesh>
      {/* Horizon band */}
      <mesh position={[0, 2, -80]}>
        <planeGeometry args={[250, 30]} />
        <meshBasicMaterial color="#ff8040" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>

      <Stars />
      <fog attach="fog" args={['#8a6040', 30, 95]} />

      <Water />
      <MBS />
      <Supertrees />
      <Skyline />

      <PalmTree position={[-6, 0, -5]} />
      <PalmTree position={[7, 0, -8]} />
      <PalmTree position={[-3, 0, -12]} />
      <PalmTree position={[5, 0, -3]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -5]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#2a4a4a" roughness={0.9} />
      </mesh>
    </>
  );
}
