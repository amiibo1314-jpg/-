import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { GestureProvider, useGestureStore } from './store';
import Experience from './components/Experience';
import GestureController from './components/GestureController';
import UI from './components/UI';
import { AppState } from './types';

// Wrapper to handle global click interaction for fallback
const SceneWrapper: React.FC = () => {
    const { setState, state } = useGestureStore();
    
    const handleMissed = () => {
        // Fallback interaction if users click background
        setState(state === AppState.TREE ? AppState.EXPLODE : AppState.TREE);
    }

    return (
        <Canvas 
            shadows
            dpr={[1, 2]} 
            onPointerMissed={handleMissed}
            gl={{ antialias: false, toneMapping: 3 }} // THREE.ReinhardToneMapping
        >
            <Suspense fallback={null}>
                <Experience />
            </Suspense>
        </Canvas>
    )
}

const App: React.FC = () => {
  return (
    <GestureProvider>
      <div className="relative w-full h-screen bg-[#050103]">
        <SceneWrapper />
        <UI />
        <GestureController />
      </div>
    </GestureProvider>
  );
};

export default App;
