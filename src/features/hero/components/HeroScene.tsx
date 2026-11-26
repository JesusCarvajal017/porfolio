"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { Suspense, useRef } from "react";
import type { Group } from "three";

function OrbitingRings() {
  const group = useRef<Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.045;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.16) * 0.08;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.18} floatIntensity={0.35}>
      <group ref={group}>
        <mesh rotation={[Math.PI / 2.5, 0.3, 0.2]} scale={1.72}>
          <torusGeometry args={[1, 0.008, 12, 160]} />
          <meshBasicMaterial color="#66adff" transparent opacity={0.3} />
        </mesh>
        <mesh rotation={[0.55, 0.2, Math.PI / 3]} scale={2.03}>
          <torusGeometry args={[1, 0.005, 8, 160]} />
          <meshBasicMaterial color="#d8eaff" transparent opacity={0.2} />
        </mesh>
        <mesh rotation={[0.2, Math.PI / 3, Math.PI / 2.1]} scale={1.48}>
          <torusGeometry args={[1, 0.004, 8, 160]} />
          <meshBasicMaterial color="#66adff" transparent opacity={0.16} />
        </mesh>
      </group>
    </Float>
  );
}

export function HeroScene() {
  return (
    <div className="hero-scene" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 5.7], fov: 40 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.4} />
        <pointLight position={[3, 2, 4]} intensity={24} color="#66adff" />
        <pointLight position={[-3, -2, 2]} intensity={12} color="#627cff" />
        <Suspense fallback={null}>
          <OrbitingRings />
          <Sparkles count={45} scale={5.5} size={1.6} speed={0.2} color="#90c7ff" />
        </Suspense>
      </Canvas>
    </div>
  );
}
