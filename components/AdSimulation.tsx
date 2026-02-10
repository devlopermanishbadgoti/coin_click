import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import OnClickAAd from './OnClickAAd';

interface AdSimulationProps {
  isVisible: boolean;
  onComplete: () => void;
  onClose: () => void;
  scriptCode: string;
}

const AD_DURATION = 15; // 15 seconds duration

const AdSimulation: React.FC<AdSimulationProps> = ({ isVisible, onComplete, onClose, scriptCode }) => {
  // Removed 'ready' state to support autoplay
  const [status, setStatus] = useState<'loading' | 'playing' | 'completed'>('loading');
  const [timeLeft, setTimeLeft] = useState(AD_DURATION);

  useEffect(() => {
    if (!isVisible) {
      setStatus('loading');
      setTimeLeft(AD_DURATION);
      return;
    }

    // Simulate Loading Ad connection then Autoplay
    const loadTimer = setTimeout(() => {
      setStatus('playing');
    }, 1500);

    return () => clearTimeout(loadTimer);
  }, [isVisible]);

  useEffect(() => {
    if (status === 'playing' && isVisible) {
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setStatus('completed');
            onComplete(); 
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [status, isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-95 backdrop-blur-md">
      {/* Mobile-first full-width/height container, confined on desktop */}
      <div className="relative w-full h-full md:w-[800px] md:h-[500px] bg-black md:rounded-xl overflow-hidden flex flex-col border border-slate-800 shadow-2xl">
        
        {/* Ad Content Area */}
        <div className="flex-1 relative bg-black flex items-center justify-center">
          
          {/* 1. Loading State */}
          {status === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-slate-950">
              <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
              <p className="text-slate-400 font-medium animate-pulse">Connecting to Ad Server...</p>
            </div>
          )}

          {/* Ad Component (Rendered immediately to preload, visible during playing) */}
          {(status === 'loading' || status === 'playing') && (
            <div className="w-full h-full relative z-10">
               <OnClickAAd 
                  scriptCode={scriptCode} 
                  className="w-full h-full bg-black" 
               />
               
               {/* Progress Overlay (Bottom) - Only visible when playing */}
               {status === 'playing' && (
                   <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 pb-6 pt-12 pointer-events-none">
                      <div className="flex justify-between items-end mb-2">
                          <div className="text-white">
                            <p className="text-xs font-bold bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded inline-block mb-1">ADVERTISEMENT</p>
                          </div>
                          <div className="text-xs font-mono text-slate-400">{timeLeft}s</div>
                      </div>
                      <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                          <div 
                              className="h-full bg-purple-500 transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(168,85,247,0.5)]" 
                              style={{ width: `${((AD_DURATION - timeLeft) / AD_DURATION) * 100}%` }} 
                          />
                      </div>
                   </div>
               )}
            </div>
          )}

          {/* 3. Completed State */}
          {status === 'completed' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur p-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-green-500 blur-xl opacity-20 rounded-full"></div>
                <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-xl relative z-10">
                  <span className="text-5xl">🎁</span>
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">Reward Unlocked!</h2>
              <p className="text-slate-300 text-lg mb-8">+100 Coins added to your wallet</p>
              
              <button 
                onClick={onClose}
                className="w-full max-w-xs px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-purple-600/30 transition-all hover:scale-105 active:scale-95"
              >
                Collect Reward
              </button>
            </div>
          )}
        </div>

        {/* Close Button - Hidden during playing to ensure watch-to-earn integrity */}
        {status !== 'playing' && status !== 'loading' && (
           <button 
             onClick={onClose}
             className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur rounded-full text-white hover:bg-white/10 transition-colors z-50 border border-white/10"
           >
             <X className="w-6 h-6" />
           </button>
        )}
      </div>
    </div>
  );
};

export default AdSimulation;