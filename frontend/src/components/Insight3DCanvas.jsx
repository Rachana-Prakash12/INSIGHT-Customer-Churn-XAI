import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";

function FloatingOrbitalRing({ color = "#0284C7" }) {
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.4;
      ringRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group ref={ringRef}>
      {/* Retention loop torus */}
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[3.2, 0.04, 16, 100]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function Insight3DCanvas({ activeColor = "#0284C7" }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.8} color={activeColor} />
        <pointLight position={[-10, -10, -10]} intensity={0.9} color="#ffffff" />
        
        <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
          <FloatingOrbitalRing color={activeColor} />
          <Sparkles
            count={70}
            scale={6}
            size={2.5}
            speed={0.4}
            color={activeColor}
            opacity={0.7}
          />
        </Float>
      </Canvas>
    </div>
  );
}
