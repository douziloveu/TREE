
import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import { AppState, HandData } from '../types';
import { COLORS, INSTANCE_COUNTS, TREE_CONFIG } from '../constants';

interface ChristmasTreeProps {
  appState: AppState;
  handData: HandData | null;
  gestureMode: boolean;
}

const ChristmasTree: React.FC<ChristmasTreeProps> = ({ appState, handData, gestureMode }) => {
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const decorRef = useRef<THREE.InstancedMesh>(null);
  const spiralRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const totalTime = useRef(0);
  const currentRot = useRef(0);

  // Generate initial and target data for instances
  const { leafData, decorData, spiralData } = useMemo(() => {
    const genPositions = (count: number, type: 'leaf' | 'decor' | 'spiral') => {
      const treePos = new Float32Array(count * 3);
      const explodePos = new Float32Array(count * 3);
      const scales = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        // Tree coordinates (Conical)
        const h = Math.random() * TREE_CONFIG.HEIGHT;
        const radiusAtHeight = (1 - h / TREE_CONFIG.HEIGHT) * TREE_CONFIG.RADIUS;
        const angle = Math.random() * Math.PI * 2;
        
        let tx = Math.cos(angle) * radiusAtHeight;
        let ty = h - TREE_CONFIG.HEIGHT / 2;
        let tz = Math.sin(angle) * radiusAtHeight;

        // Special logic for spiral
        if (type === 'spiral') {
          const spiralH = (i / count) * TREE_CONFIG.HEIGHT;
          const spiralAngle = (i / count) * Math.PI * 6; // 3 turns
          const r = (1 - spiralH / TREE_CONFIG.HEIGHT) * TREE_CONFIG.RADIUS * 1.05;
          tx = Math.cos(spiralAngle) * r;
          ty = spiralH - TREE_CONFIG.HEIGHT / 2;
          tz = Math.sin(spiralAngle) * r;
        }

        treePos[i * 3] = tx;
        treePos[i * 3 + 1] = ty;
        treePos[i * 3 + 2] = tz;

        // Explode coordinates (Spherical/Chaos)
        const expR = TREE_CONFIG.EXPLODE_RADIUS * (0.5 + Math.random() * 0.5);
        const expPhi = Math.acos(2 * Math.random() - 1);
        const expTheta = Math.random() * Math.PI * 2;

        explodePos[i * 3] = expR * Math.sin(expPhi) * Math.cos(expTheta);
        explodePos[i * 3 + 1] = expR * Math.sin(expPhi) * Math.sin(expTheta);
        explodePos[i * 3 + 2] = expR * Math.cos(expPhi);

        scales[i] = type === 'leaf' ? 0.1 + Math.random() * 0.2 : 0.05 + Math.random() * 0.15;
      }

      return { treePos, explodePos, scales };
    };

    return {
      leafData: genPositions(INSTANCE_COUNTS.LEAVES, 'leaf'),
      decorData: genPositions(INSTANCE_COUNTS.DECORATIONS, 'decor'),
      spiralData: genPositions(INSTANCE_COUNTS.SPIRAL, 'spiral'),
    };
  }, []);

  const tempMatrix = new THREE.Matrix4();
  const tempPos = new THREE.Vector3();
  const currentPositions = useRef({
    leaves: new Float32Array(leafData.treePos),
    decor: new Float32Array(decorData.treePos),
    spiral: new Float32Array(spiralData.treePos),
  });

  useFrame((state, delta) => {
    totalTime.current += delta;
    
    // Smooth Rotation
    if (gestureMode && handData) {
        // Control rotation with hand palm position (High sensitivity)
        const targetRot = (handData.palmX - 0.5) * Math.PI * 4;
        currentRot.current = THREE.MathUtils.lerp(currentRot.current, targetRot, 0.1);
    } else {
        currentRot.current += delta * 0.2;
    }
    
    if (groupRef.current) {
      groupRef.current.rotation.y = currentRot.current;
    }

    // Update instances positions with LERP
    const lerpFactor = 0.08;
    const updateMesh = (
      mesh: THREE.InstancedMesh | null, 
      count: number, 
      data: any, 
      currentStore: Float32Array
    ) => {
      if (!mesh) return;
      const targetData = appState === AppState.TREE ? data.treePos : data.explodePos;
      
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        currentStore[i3] = THREE.MathUtils.lerp(currentStore[i3], targetData[i3], lerpFactor);
        currentStore[i3 + 1] = THREE.MathUtils.lerp(currentStore[i3 + 1], targetData[i3 + 1], lerpFactor);
        currentStore[i3 + 2] = THREE.MathUtils.lerp(currentStore[i3 + 2], targetData[i3 + 2], lerpFactor);

        tempPos.set(currentStore[i3], currentStore[i3 + 1], currentStore[i3 + 2]);
        // Add subtle floating motion
        const floatY = Math.sin(totalTime.current * 0.5 + i) * 0.05;
        tempPos.y += floatY;

        tempMatrix.makeTranslation(tempPos.x, tempPos.y, tempPos.z);
        
        // Dynamic scale based on explode state
        const s = data.scales[i];
        tempMatrix.scale(new THREE.Vector3(s, s, s));
        
        mesh.setMatrixAt(i, tempMatrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateMesh(leavesRef.current, INSTANCE_COUNTS.LEAVES, leafData, currentPositions.current.leaves);
    updateMesh(decorRef.current, INSTANCE_COUNTS.DECORATIONS, decorData, currentPositions.current.decor);
    updateMesh(spiralRef.current, INSTANCE_COUNTS.SPIRAL, spiralData, currentPositions.current.spiral);
  });

  return (
    <group ref={groupRef}>
      {/* 1. Leaves - Pink Octahedrons */}
      <instancedMesh ref={leavesRef} args={[undefined, undefined, INSTANCE_COUNTS.LEAVES]}>
        <octahedronGeometry args={[1]} />
        <meshStandardMaterial 
          color={COLORS.pinkHot} 
          metalness={0.6} 
          roughness={0.4} 
          emissive={COLORS.pinkHot}
          emissiveIntensity={0.2}
        />
      </instancedMesh>

      {/* 2. Decorations - High Reflective Cubes & Icosahedrons */}
      <instancedMesh ref={decorRef} args={[undefined, undefined, INSTANCE_COUNTS.DECORATIONS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial 
          color={COLORS.lavender} 
          metalness={1} 
          roughness={0.1} 
          clearcoat={1} 
        />
      </instancedMesh>

      {/* 3. Spiral - Micro Tetrahedrons */}
      <instancedMesh ref={spiralRef} args={[undefined, undefined, INSTANCE_COUNTS.SPIRAL]}>
        <tetrahedronGeometry args={[1]} />
        <meshStandardMaterial 
          color={COLORS.white} 
          emissive={COLORS.white} 
          emissiveIntensity={1} 
        />
      </instancedMesh>

      {/* 4. Tree Top Star */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[0, TREE_CONFIG.HEIGHT / 2 + 1, 0]}>
          <octahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial 
            color="#FFFFFF" 
            emissive="#FFFFFF" 
            emissiveIntensity={10} 
          />
          <pointLight color="#FF69B4" intensity={15} distance={10} />
          <Sparkles count={40} scale={2} size={2} speed={0.4} color="#FFB7C5" />
        </mesh>
      </Float>
    </group>
  );
};

export default ChristmasTree;
