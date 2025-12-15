import { Vector3 } from 'three';

export enum AppState {
  TREE = 'TREE',
  EXPLODE = 'EXPLODE'
}

export interface ParticleData {
  id: string;
  treePos: Vector3;
  explodePos: Vector3;
  scale: number;
  rotationSpeed: Vector3;
}

export interface GestureContextType {
  state: AppState;
  setState: (state: AppState) => void;
  handRotation: number;
  setHandRotation: (val: number) => void;
  cursorPos: { x: number; y: number } | null;
  setCursorPos: (pos: { x: number; y: number } | null) => void;
  isReady: boolean;
  setIsReady: (val: boolean) => void;
}
