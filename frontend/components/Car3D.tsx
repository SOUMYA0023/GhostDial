/**
 * 3D Car Model Component
 * Created by: Soumya Suman Kar
 */

'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

export default function Car3D() {
  const groupRef = useRef<THREE.Group>(null);

  // Rotate the car continuously
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.3;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Simple car representation using basic geometries */}
      {/* Car body */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 0.8, 4]} />
        <meshStandardMaterial
          color="#1e40af"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Car cabin */}
      <mesh position={[0, 1.2, -0.5]} castShadow>
        <boxGeometry args={[1.8, 0.8, 2]} />
        <meshStandardMaterial
          color="#3b82f6"
          metalness={0.7}
          roughness={0.3}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Wheels */}
      {[
        [-0.8, 0.3, 1.2],
        [0.8, 0.3, 1.2],
        [-0.8, 0.3, -1.2],
        [0.8, 0.3, -1.2],
      ].map((position, i) => (
        <mesh key={i} position={position as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.3, 32]} />
          <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}

      {/* Headlights */}
      {[
        [-0.6, 0.6, 2],
        [0.6, 0.6, 2],
      ].map((position, i) => (
        <mesh key={`light-${i}`} position={position as [number, number, number]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fef3c7"
            emissiveIntensity={2}
          />
          <pointLight color="#fef3c7" intensity={0.5} distance={5} />
        </mesh>
      ))}
    </group>
  );
}
