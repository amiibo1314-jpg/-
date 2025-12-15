import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '../store';
import { AppState } from '../types';

const TopStar: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const sparklesRef = useRef<THREE.Points>(null);
  const { state } = useGestureStore();
  const targetScale = state === AppState.TREE ? 1 : 0.01;

  // Custom 5-point star shape
  const starShape = React.useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 1.2;
    const innerRadius = 0.5;
    const points = 5;

    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.z += delta * 0.2;
      
      // Lerp scale based on state
      const currentS = meshRef.current.scale.x;
      const nextS = THREE.MathUtils.lerp(currentS, targetScale, delta * 3);
      meshRef.current.scale.setScalar(nextS);
    }
    
    if (sparklesRef.current) {
        sparklesRef.current.rotation.y -= delta * 0.2;
    }
  });

  return (
    <group position={[0, 5.5, 0]}>
      {/* The Star Body */}
      <mesh ref={meshRef}>
        <extrudeGeometry args={[starShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 2 }]} />
        <meshStandardMaterial 
          color="#FFF" 
          emissive="#FF1493"
          emissiveIntensity={2}
          toneMapped={false}
          roughness={0.1}
          metalness={1}
        />
      </mesh>
      
      {/* Inner Glow Light */}
      <pointLight distance={10} intensity={state === AppState.TREE ? 5 : 0} color="#FF69B4" decay={2} />

      {/* Sparkles */}
      <points ref={sparklesRef}>
          <bufferGeometry>
              <bufferAttribute 
                attach="attributes-position"
                count={50}
                array={new Float32Array([...Array(50 * 3)].map(() => (Math.random() - 0.5) * 5))}
                itemSize={3}
              />
          </bufferGeometry>
          <pointsMaterial 
            size={0.15} 
            color="#FFFFFF" 
            transparent 
            opacity={0.8} 
            blending={THREE.AdditiveBlending} 
          />
      </points>
    </group>
  );
};

export default TopStar;
