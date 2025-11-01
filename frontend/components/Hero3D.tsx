/**
 * Ghost Dial - 3D Hero Component (Client-side only)
 * Created by: Soumya Suman Kar
 */

'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Float } from '@react-three/drei';
import Car3D from './Car3D';

export default function Hero3D() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas shadows camera={{ position: [5, 3, 8], fov: 50 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <spotLight
            position={[10, 10, 10]}
            angle={0.15}
            penumbra={1}
            intensity={1}
            castShadow
          />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
            <Car3D />
          </Float>
          
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 2}
            autoRotate
            autoRotateSpeed={0.5}
          />
          <Environment preset="night" />
        </Suspense>
      </Canvas>
    </div>
  );
}
