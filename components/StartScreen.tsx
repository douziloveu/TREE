
import React from 'react';

interface StartScreenProps {
  onEnter: (gesture: boolean) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onEnter }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#050103] z-[100]">
      {/* Background Decorative Bloom */}
      <div className="absolute w-[500px] h-[500px] bg-[#FF69B4]/10 blur-[120px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="relative z-10 w-full max-w-lg p-12 text-center rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl">
        <h1 className="text-7xl serif mb-4 bg-gradient-to-b from-white to-[#FFB7C5] bg-clip-text text-transparent">
          Closing
        </h1>
        <p className="text-[#FFB7C5]/60 mb-12 italic serif">A Cyber-Pink Christmas Reverie</p>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={() => onEnter(false)}
            className="group relative px-8 py-4 bg-white text-black serif text-xl font-bold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            <span className="relative z-10">ENTER DREAM</span>
            <div className="absolute inset-0 bg-[#FFB7C5] translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </button>
          
          <button
            onClick={() => onEnter(true)}
            className="px-8 py-4 border border-[#FF69B4]/30 text-[#FF69B4] serif text-xl rounded-full hover:bg-[#FF69B4]/10 transition-all active:scale-95"
          >
            GESTURE MODE
          </button>
        </div>
        
        <p className="mt-8 text-xs text-white/30 uppercase tracking-widest">
          Recommended: Fullscreen & Audio On
        </p>
      </div>
    </div>
  );
};

export default StartScreen;
