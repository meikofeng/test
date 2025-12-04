import React, { useState, useEffect } from 'react';
import WebcamProcessor from './components/WebcamProcessor';
import PhysicsCanvas from './components/PhysicsCanvas';
import { EyeCoordinates, HandCoordinates } from './types';
import { generatePoeticSolace } from './services/geminiService';
import { Mountain, RotateCcw, Sparkles, Settings2, X } from 'lucide-react';

const App: React.FC = () => {
  const [eyes, setEyes] = useState<EyeCoordinates>({ left: null, right: null });
  const [hand, setHand] = useState<HandCoordinates | null>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [fileCount, setFileCount] = useState(0);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [poem, setPoem] = useState<string>("Face the camera. Let the work flow.");
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Console Settings
  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState({
    iconScale: 1.0,
    maxFiles: 35,
    dropRate: 150
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleGeneratePoem = async () => {
    if (fileCount === 0) return;
    setIsGenerating(true);
    const topFiles = ["XLS", "PPT", "PDF"]; 
    const newPoem = await generatePoeticSolace(fileCount, topFiles);
    setPoem(newPoem);
    setIsGenerating(false);
  };

  const handleClear = () => {
    setResetTrigger(prev => prev + 1);
    setPoem("Tabula rasa. Begin again.");
  };

  return (
    <div className="relative w-screen h-screen bg-neutral-950 overflow-hidden text-neutral-200">
      
      {/* Background Webcam Layer */}
      <WebcamProcessor 
        onEyesDetected={setEyes} 
        onHandDetected={setHand}
        width={dimensions.width} 
        height={dimensions.height} 
      />

      {/* Physics Layer (The Tears) */}
      <PhysicsCanvas 
        eyes={eyes} 
        hand={hand}
        onUpdateCount={setFileCount}
        width={dimensions.width}
        height={dimensions.height}
        resetTrigger={resetTrigger}
        config={config}
      />

      {/* Settings Console (Top Right) */}
      <div className="absolute top-4 right-4 z-40 flex flex-col items-end pointer-events-auto">
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-3 bg-neutral-900/80 backdrop-blur-md rounded-full border border-white/10 hover:bg-neutral-800 transition-all text-neutral-400 hover:text-white"
        >
          {showSettings ? <X size={20} /> : <Settings2 size={20} />}
        </button>

        {showSettings && (
          <div className="mt-4 w-72 bg-neutral-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl animate-in fade-in slide-in-from-top-5 duration-300">
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider border-b border-white/5 pb-2">Configuration</h3>
            
            {/* Icon Size */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-neutral-400 mb-2">
                <span>Icon Size</span>
                <span>{(config.iconScale * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="2.0" 
                step="0.1" 
                value={config.iconScale} 
                onChange={(e) => setConfig({...config, iconScale: parseFloat(e.target.value)})}
                className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-white hover:accent-neutral-200 transition-all"
              />
            </div>

            {/* Max Count */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-neutral-400 mb-2">
                <span>Max Quantity</span>
                <span>{config.maxFiles}</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="100" 
                step="5" 
                value={config.maxFiles} 
                onChange={(e) => setConfig({...config, maxFiles: parseInt(e.target.value)})}
                className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-white hover:accent-neutral-200 transition-all"
              />
            </div>

            {/* Drop Rate */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-neutral-400 mb-2">
                <span>Drop Rate (ms)</span>
                <span>{config.dropRate}ms</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="1000" 
                step="50" 
                value={config.dropRate} 
                onChange={(e) => setConfig({...config, dropRate: parseInt(e.target.value)})}
                className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-white hover:accent-neutral-200 transition-all"
                style={{ direction: 'rtl' }} // Makes left faster (smaller ms) visually? No, usually right is more/faster. Let's keep normal: Left = Fast (small ms) is confusing. 
                // Let's keep normal slider: Left = Small Value (Fast), Right = Large Value (Slow).
              />
              <div className="flex justify-between text-[10px] text-neutral-600 mt-1">
                <span>Fast</span>
                <span>Slow</span>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Main UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-start pointer-events-none z-30">
        <div className="max-w-md pointer-events-auto">
          <h1 className="text-3xl font-serif italic text-neutral-100 mb-2 tracking-wide">
            Emotional Workload
          </h1>
          <p className="text-sm text-neutral-500 font-light mb-6">
             When you cry, you cry in .pdf and .xls
          </p>
          
          <div className="backdrop-blur-sm bg-black/30 border border-white/5 p-6 rounded-lg shadow-2xl transition-all duration-700">
            <p className="font-serif text-lg leading-relaxed text-neutral-300 italic min-h-[4rem]">
              "{isGenerating ? <span className="animate-pulse">Analyzing teardrops...</span> : poem}"
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 pointer-events-auto mr-16"> 
           {/* Added margin right to avoid overlapping with settings button */}
           <div className="bg-black/40 backdrop-blur-md p-4 rounded-full border border-white/10 flex flex-col items-center gap-1">
              <Mountain size={20} className="text-neutral-400" />
              <span className="text-xs font-mono text-neutral-400">{fileCount} FILES</span>
           </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-6 pointer-events-auto z-30">
        <button 
          onClick={handleGeneratePoem}
          disabled={isGenerating || fileCount === 0}
          className="group flex items-center gap-3 px-6 py-3 bg-neutral-900/80 backdrop-blur-md border border-white/10 rounded-full hover:bg-neutral-800 hover:border-white/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Sparkles size={16} className={`text-purple-400 ${isGenerating ? 'animate-spin' : 'group-hover:scale-110 transition-transform'}`} />
          <span className="text-sm font-light tracking-widest uppercase">Interpret Pain</span>
        </button>

        <button 
          onClick={handleClear}
          className="group flex items-center gap-3 px-6 py-3 bg-neutral-900/80 backdrop-blur-md border border-white/10 rounded-full hover:bg-red-900/20 hover:border-red-500/30 transition-all"
        >
          <RotateCcw size={16} className="text-neutral-400 group-hover:rotate-180 transition-transform duration-500" />
          <span className="text-sm font-light tracking-widest uppercase">Clear Cache</span>
        </button>
      </div>

      {/* Decorative Gradient at bottom */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none z-10" />
    </div>
  );
};

export default App;