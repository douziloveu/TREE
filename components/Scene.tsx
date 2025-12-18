
import React from 'react';
import { Canvas } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  ContactShadows, 
  PerspectiveCamera 
} from '@react-three/drei';
import { Bloom, EffectComposer, Vignette, Noise } from '@react-three/postprocessing';
import ChristmasTree from './ChristmasTree';
import { AppState, HandData } from '../types';
import { COLORS } from '../constants';

interface SceneProps {
  appState: AppState;
  handData: HandData | null;
  gestureMode: boolean;
}

const Scene: React.FC<SceneProps> = ({ appState, handData, gestureMode }) => {
  return (
    <Canvas shadows dpr={[1, 2]}>
      <PerspectiveCamera makeDefault position={[0, 0, 25]} fov={45} />
      <color attach="background" args={[COLORS.background]} />
      
      {/* Lighting */}
      <Environment preset="city" blur={0.8} />
      <ambientLight intensity={0.1} />
      
      {/* Pink Rim Light */}
      <spotLight 
        position={[20, 20, 20]} 
        angle={0.15} 
        penumbra={1} 
        intensity={100} 
        color={COLORS.pinkHot} 
        castShadow 
      />
      <spotLight 
        position={[-20, 20, -20]} 
        angle={0.15} 
        penumbra={1} 
        intensity={50} 
        color={COLORS.pinkLight} 
      />
      
      {/* Floor Lamp Simulation */}
      <pointLight position={[0, -8, 0]} color={COLORS.pinkHot} intensity={20} distance={20} />

      {/* Main Content */}
      <ChristmasTree 
        appState={appState} 
        handData={handData} 
        gestureMode={gestureMode} 
      />

      {/* Soft Ground Shadow */}
      <ContactShadows 
        position={[0, -8, 0]} 
        opacity={0.6} 
        scale={20} 
        blur={2.5} 
        far={10} 
        color="#000000" 
      />

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          intensity={1.5} 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9} 
          height={300} 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <Noise opacity={0.03} />
      </EffectComposer>

      {/* Navigation - Disabled when gesture mode is highly active to avoid conflicts, but kept for desktop accessibility */}
      {!gestureMode && <OrbitControls enablePan={false} minDistance={10} maxDistance={50} />}
    </Canvas>
  );
};

export default Scene;
