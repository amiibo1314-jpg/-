import React, { createContext, useContext, useState } from 'react';
import { AppState, GestureContextType } from './types';

const GestureContext = createContext<GestureContextType | undefined>(undefined);

export const GestureProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(AppState.TREE);
  const [handRotation, setHandRotation] = useState<number>(0);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [isReady, setIsReady] = useState(false);

  return (
    <GestureContext.Provider value={{ 
      state, 
      setState, 
      handRotation, 
      setHandRotation, 
      cursorPos, 
      setCursorPos,
      isReady,
      setIsReady
    }}>
      {children}
    </GestureContext.Provider>
  );
};

export const useGestureStore = () => {
  const context = useContext(GestureContext);
  if (!context) {
    throw new Error('useGestureStore must be used within a GestureProvider');
  }
  return context;
};
