import React from 'react';
import { useGestureStore } from '../store';
import { AppState } from '../types';

const UI: React.FC = () => {
  const { state, setState, cursorPos, isReady } = useGestureStore();

  const toggleState = () => {
    setState(state === AppState.TREE ? AppState.EXPLODE : AppState.TREE);
  };

  return (
    <>
      {/* Main Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-8 z-10"
      >
        {/* Header */}
        <header className="text-center mt-4">
          <h1 className="text-4xl md:text-6xl font-['Orbitron'] font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-pink-500 drop-shadow-[0_0_15px_rgba(255,105,180,0.8)]">
            NEON XMAS
          </h1>
          <p className="text-pink-300 font-['Rajdhani'] text-lg mt-2 tracking-[0.2em] uppercase opacity-80">
            Interactive Particle System
          </p>
        </header>

        {/* Instructions / Controls */}
        <div className="pointer-events-auto bg-black/40 backdrop-blur-md border border-pink-500/20 p-6 rounded-2xl max-w-md text-center">
            {!isReady && (
                <div className="mb-4 text-yellow-300 animate-pulse font-mono text-sm">
                    Initializing AI Vision... Please allow camera access.
                </div>
            )}
            <div className="grid grid-cols-2 gap-4 text-left text-sm font-['Rajdhani'] text-white/90">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full border border-pink-500 flex items-center justify-center bg-pink-500/20">✊</div>
                    <span>Pinch/Fist<br/><span className="text-xs text-pink-400">Assemble Tree</span></span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full border border-pink-500 flex items-center justify-center bg-pink-500/20">✋</div>
                    <span>Open Hand<br/><span className="text-xs text-pink-400">Explode</span></span>
                </div>
                <div className="flex items-center gap-3 col-span-2">
                    <div className="w-8 h-8 rounded-full border border-cyan-400 flex items-center justify-center bg-cyan-400/20">↔</div>
                    <span>Move Open Hand L/R<br/><span className="text-xs text-cyan-400">Rotate View</span></span>
                </div>
            </div>
            
            <button 
                onClick={toggleState}
                className="mt-6 w-full py-2 px-4 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded shadow-[0_0_15px_rgba(255,20,147,0.5)] transition-all active:scale-95"
            >
                Toggle Mode (Click)
            </button>
        </div>
      </div>

      {/* Hand Cursor */}
      {cursorPos && (
        <div 
          className="fixed w-8 h-8 border-2 border-white rounded-full pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 mix-blend-difference shadow-[0_0_10px_white]"
          style={{ 
            left: `${cursorPos.x * 100}%`, 
            top: `${cursorPos.y * 100}%`,
            transition: 'all 0.1s ease-out'
          }}
        >
            <div className={`absolute inset-0 rounded-full opacity-50 animate-ping ${state === AppState.TREE ? 'bg-pink-500' : 'bg-cyan-500'}`} />
        </div>
      )}

      {/* Loading Overlay */}
      {!isReady && (
         <div className="absolute inset-0 z-40 bg-black flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
         </div>
      )}
    </>
  );
};

export default UI;
