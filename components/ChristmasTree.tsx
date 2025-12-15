import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '../store';
import { AppState } from '../types';
import { getTreePosition, getSpiralPosition, randomPointOnSphere } from '../utils/math';
import TopStar from './TopStar';

const COUNT_LEAVES = 4000;
const COUNT_GEMS = 2000;
const COUNT_RIBBON = 1000;

const tempObj = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

// --- Generic Instance Component ---
interface InstanceGroupProps {
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  type: 'LEAF' | 'GEM' | 'RIBBON';
}

const InstanceGroup: React.FC<InstanceGroupProps> = ({ count, geometry, material, type }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { state, handRotation } = useGestureStore();
  
  // Static Data Generation
  const data = useMemo(() => {
    return new Array(count).fill(0).map((_, i) => {
      const ratio = i / count;
      let treePos = new THREE.Vector3();
      const explodePos = randomPointOnSphere(15 + Math.random() * 10); // Explode radius 15-25
      let scale = 1;

      if (type === 'LEAF') {
        treePos = getTreePosition(Math.random(), 10, 4.5); // Random distribution
        scale = 0.1 + Math.random() * 0.15;
      } else if (type === 'GEM') {
        treePos = getTreePosition(Math.random(), 10, 4.2); // Slightly inner
        scale = 0.1 + Math.random() * 0.1;
      } else if (type === 'RIBBON') {
        treePos = getSpiralPosition(ratio, 10, 4.5, 3.5); // Ordered spiral
        scale = 0.08;
      }

      return {
        treePos,
        explodePos,
        scale,
        // Individual rotation phase
        rotationSpeed: new THREE.Vector3(
          Math.random() - 0.5, 
          Math.random() - 0.5, 
          Math.random() - 0.5
        )
      };
    });
  }, [count, type]);

  // Current Position Store (for Lerping)
  // We use a Float32Array to store current x,y,z for performance instead of Vector3 objects per frame
  const currentPositions = useRef(new Float32Array(count * 3));
  
  // Initialize current positions
  useLayoutEffect(() => {
    data.forEach((d, i) => {
      d.treePos.toArray(currentPositions.current, i * 3);
    });
  }, [data]);

  useFrame((rootState, delta) => {
    if (!meshRef.current) return;

    // Smooth global rotation based on hand interaction + auto rotate
    meshRef.current.rotation.y += delta * 0.2 + (handRotation * delta);

    const isTree = state === AppState.TREE;
    const lerpFactor = delta * 4; // Speed of transition

    for (let i = 0; i < count; i++) {
      const d = data[i];
      const target = isTree ? d.treePos : d.explodePos;
      
      // Read current
      const ix = i * 3;
      const cx = currentPositions.current[ix];
      const cy = currentPositions.current[ix + 1];
      const cz = currentPositions.current[ix + 2];

      // Lerp
      const nx = THREE.MathUtils.lerp(cx, target.x, lerpFactor);
      const ny = THREE.MathUtils.lerp(cy, target.y, lerpFactor);
      const nz = THREE.MathUtils.lerp(cz, target.z, lerpFactor);

      // Save back
      currentPositions.current[ix] = nx;
      currentPositions.current[ix + 1] = ny;
      currentPositions.current[ix + 2] = nz;

      // Update Matrix
      tempObj.position.set(nx, ny, nz);
      
      // Individual rotation (twinkling effect)
      tempObj.rotation.x += d.rotationSpeed.x * delta;
      tempObj.rotation.y += d.rotationSpeed.y * delta;
      tempObj.rotation.z += d.rotationSpeed.z * delta;
      
      tempObj.scale.setScalar(d.scale);
      tempObj.updateMatrix();
      
      meshRef.current.setMatrixAt(i, tempObj.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      castShadow
      receiveShadow
    >
        <primitive object={material} attach="material" />
    </instancedMesh>
  );
};

const ChristmasTree: React.FC = () => {
  // Geometries
  const leafGeo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const gemGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const ribbonGeo = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);

  // Materials
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#FFB7C5", // Light Pink
    roughness: 0.6,
    metalness: 0.8,
  }), []);

  const gemMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    roughness: 0.1,
    metalness: 1.0,
    emissive: "#FF1493", // Deep Pink
    emissiveIntensity: 0.5
  }), []);

  const ribbonMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: "#FFFFFF",
    toneMapped: false // Glows better with bloom
  }), []);

  return (
    <group position={[0, -4, 0]}>
      <InstanceGroup count={COUNT_LEAVES} geometry={leafGeo} material={leafMat} type="LEAF" />
      <InstanceGroup count={COUNT_GEMS} geometry={gemGeo} material={gemMat} type="GEM" />
      <InstanceGroup count={COUNT_RIBBON} geometry={ribbonGeo} material={ribbonMat} type="RIBBON" />
      <TopStar />
    </group>
  );
};

export default ChristmasTree;