import { Vector3, MathUtils } from 'three';

// Helper to generate a random point on a sphere surface (for explode state)
export const randomPointOnSphere = (radius: number): Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.sin(phi) * Math.sin(theta);
  const z = radius * Math.cos(phi);
  return new Vector3(x, y, z);
};

// Helper to generate tree cone positions
export const getTreePosition = (ratio: number, height: number, baseRadius: number, spiralOffset: number = 0): Vector3 => {
  // y goes from -height/2 to height/2 based on ratio (0 to 1)
  const y = MathUtils.lerp(-height / 2, height / 2, ratio);
  
  // Radius decreases as we go up
  const currentRadius = MathUtils.lerp(baseRadius, 0, ratio);
  
  // Angle
  const angle = Math.random() * Math.PI * 2 + spiralOffset;
  
  const x = currentRadius * Math.cos(angle);
  const z = currentRadius * Math.sin(angle);
  
  return new Vector3(x, y, z);
};

// Helper for the spiral ribbon
export const getSpiralPosition = (ratio: number, height: number, baseRadius: number, turns: number): Vector3 => {
  const y = MathUtils.lerp(-height / 2, height / 2, ratio);
  const currentRadius = MathUtils.lerp(baseRadius + 0.5, 0.2, ratio); // Slightly wider than tree
  const angle = ratio * Math.PI * 2 * turns;
  
  const x = currentRadius * Math.cos(angle);
  const z = currentRadius * Math.sin(angle);
  
  return new Vector3(x, y, z);
};
