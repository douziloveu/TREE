
import React, { useState, useEffect, useRef, Suspense } from 'react';
import Scene from './components/Scene';
import StartScreen from './components/StartScreen';
import GestureOverlay from './components/GestureOverlay';
import { AppState, HandData } from './types';
import { Volume2, VolumeX } from 'lucide-react';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [gestureMode, setGestureMode] = useState(false);
  const [appState, setAppState] = useState<AppState>(AppState.TREE);
  const [isMuted, setIsMuted] = useState(false);
  const [handData, setHandData] = useState<HandData | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (started) {
      audioRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'); // Placeholder Christmas-like loop
      audioRef.current.loop = true;
      if (!isMuted) audioRef.current.play().catch(e => console.log("Audio play blocked", e));
    }
    return () => {
      audioRef.current?.pause();
    };
  }, [started]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Handle gesture logic mapping to app state
  useEffect(() => {
    if (gestureMode && handData) {
      if (handData.isPinching) {
        setAppState(AppState.TREE);
      } else if (handData.isOpen) {
        setAppState(AppState.EXPLODE);
      }
    }
  }, [handData, gestureMode]);

  const handleEnter = (enableGesture: boolean) => {
    setGestureMode(enableGesture);
    setStarted(true);
  };

  const toggleState = () => {
    setAppState(prev => prev === AppState.TREE ? AppState.EXPLODE : AppState.TREE);
  };

  if (!started) {
    return <StartScreen onEnter={handleEnter} />;
  }

  return (
    <div className="relative w-screen h-screen bg-[#050103] select-none">
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 cursor-pointer" onClick={toggleState}>
        <Suspense fallback={<div className="flex items-center justify-center h-full text-[#FF69B4] serif text-2xl animate-pulse">Loading Dream...</div>}>
          <Scene 
            appState={appState} 
            handData={handData} 
            gestureMode={gestureMode}
          />
        </Suspense>
      </div>

      {/* UI Controls */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-4">
        <button 
          onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all text-white"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* Gesture Overlay (Right Bottom) */}
      {gestureMode && (
        <GestureOverlay onHandUpdate={setHandData} />
      )}

      {/* Dynamic Hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none text-white/40 text-sm serif italic">
        {gestureMode ? "Pinch to gather, Open to explode" : "Click anywhere to toggle states"}
      </div>
    </div>
  );
};

export default App;
