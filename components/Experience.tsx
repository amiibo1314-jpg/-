import React from 'react';
import { PerspectiveCamera, OrbitControls, Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import ChristmasTree from './ChristmasTree';

const Experience: React.FC = () => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 18]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minDistance={8} 
        maxDistance={30}
        autoRotate={false}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} color="#050103" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={200} 
        color="#FF69B4" 
        castShadow 
      />
      {/* Rim Light */}
      <spotLight 
        position={[-10, 5, -10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={500} 
        color="#00FFFF" 
      />
      <pointLight position={[0, -5, 5]} intensity={50} color="#FF1493" distance={10} />

      {/* Environment for Reflections */}
      <Environment preset="night" blur={0.8} />

      {/* Content */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <ChristmasTree />
      </Float>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.5} 
          radius={0.6}
        />
        <Noise opacity={0.05} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>

      {/* Fog to blend into background */}
      <color attach="background" args={['#050103']} />
      <fog attach="fog" args={['#050103', 10, 40]} />
    </>
  );
};

export default Experience;
