
import React, { useRef, useEffect, useState } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { HandData } from '../types';

interface GestureOverlayProps {
  onHandUpdate: (data: HandData | null) => void;
}

const GestureOverlay: React.FC<GestureOverlayProps> = ({ onHandUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const initLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });
      setIsLoaded(true);
    };

    const startCamera = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480 },
            audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            detect();
          };
        }
      }
    };

    let requestID: number;
    const detect = () => {
      if (videoRef.current && landmarkerRef.current && videoRef.current.readyState >= 2) {
        const startTimeMs = performance.now();
        const results = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          
          // Index tip (8) and Thumb tip (4) distance for Pinch
          const thumbTip = landmarks[4];
          const indexTip = landmarks[8];
          const dist = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
          );
          
          const isPinching = dist < 0.05;
          
          // Palm center (roughly landmark 0 or average)
          const palm = landmarks[0];
          const x = 1 - palm.x; // Mirroring
          const y = palm.y;

          // Open hand check (average distance of fingertips from palm center)
          const fingertips = [8, 12, 16, 20];
          const avgDist = fingertips.reduce((acc, idx) => {
            return acc + Math.sqrt(Math.pow(landmarks[idx].x - palm.x, 2) + Math.pow(landmarks[idx].y - palm.y, 2));
          }, 0) / 4;
          const isOpen = avgDist > 0.25;

          onHandUpdate({
            x, y,
            isPinching,
            isOpen,
            palmX: x
          });
          setCursor({ x: x * window.innerWidth, y: y * window.innerHeight });
        } else {
          onHandUpdate(null);
        }
      }
      requestID = requestAnimationFrame(detect);
    };

    initLandmarker().then(startCamera);
    return () => {
      cancelAnimationFrame(requestID);
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <>
      {/* Cursor Following Hand */}
      {isLoaded && cursor.x !== 0 && (
        <div 
          className="fixed pointer-events-none z-[60] w-6 h-6 border-2 border-[#FF69B4] rounded-full shadow-[0_0_15px_#FF69B4] transition-all duration-75 ease-out flex items-center justify-center"
          style={{ left: cursor.x, top: cursor.y, transform: 'translate(-50%, -50%)' }}
        >
            <div className="w-1 h-1 bg-white rounded-full"></div>
        </div>
      )}

      {/* Mini Camera Preview */}
      <div className="fixed bottom-6 right-6 w-48 h-36 rounded-2xl overflow-hidden border border-white/20 shadow-xl z-50 bg-black">
        <video 
          ref={videoRef} 
          className="w-full h-full object-cover scale-x-[-1]" 
          muted 
          playsInline 
        />
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center text-[10px] text-white/50 bg-black/80 text-center px-4">
            AI LOADING...
          </div>
        )}
      </div>
    </>
  );
};

export default GestureOverlay;
