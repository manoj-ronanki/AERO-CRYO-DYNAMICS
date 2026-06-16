import { useState, useEffect } from 'react';
import { EffectType } from './types';
import EffectsCanvas from './components/EffectsCanvas';
import { audioSynth } from './utils/audio';
import { Snowflake, Sparkles, Cpu, Layers, Activity, Gauge, X } from 'lucide-react';

export default function App() {
  const [activeEffect, setActiveEffect] = useState<EffectType>('none');
  const [durationRemaining, setDurationRemaining] = useState<number>(0);
  const [spawningActive, setSpawningActive] = useState<boolean>(false);
  const [cpuUsage, setCpuUsage] = useState<number>(1.2);
  const [memUsage, setMemUsage] = useState<number>(24);

  // Manage custom countdown timer logic with precision
  useEffect(() => {
    if (activeEffect === 'none') {
      setDurationRemaining(0);
      setSpawningActive(false);
      setCpuUsage(1.2);
      setMemUsage(24);
      audioSynth.stopAll(300); // Stop playing sounds cleanly
      return;
    }

    // Initialize 5-second simulation trigger
    setSpawningActive(true);
    setDurationRemaining(5.0);
    // Simulate active physics engine resources
    setCpuUsage(activeEffect === 'snowflakes' ? 24.8 : 18.5);
    setMemUsage(activeEffect === 'snowflakes' ? 186 : 142);

    // Initial play trigger
    if (activeEffect === 'snowflakes') {
      audioSynth.playSnowflakes();
    } else if (activeEffect === 'balloons') {
      audioSynth.playBalloons();
    }

    const interval = setInterval(() => {
      setDurationRemaining((prev) => {
        // Decrement by tenths of a second for smooth UI progress
        if (prev <= 0.1) {
          clearInterval(interval);
          setSpawningActive(false); // Stop generating new particles
          audioSynth.stopAll(500); // Smooth audio fade-out over 500ms at the exact end of period
          
          // Gently scale down simulated CPU/memory as generator stops
          setCpuUsage(6.4);
          setMemUsage((m) => Math.floor(m * 0.6));

          // Let existing particles drift or float away elegantly for a 3-second window
          setTimeout(() => {
            setActiveEffect((current) => {
              if (current === activeEffect) {
                setCpuUsage(1.2);
                setMemUsage(24);
                return 'none';
              }
              return current;
            });
          }, 3000);
          
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      clearInterval(interval);
    };
  }, [activeEffect]);

  const triggerEffect = (effect: EffectType) => {
    // If the active effect was clicked again, restart the 5-second count
    if (activeEffect === effect) {
      setDurationRemaining(5.0);
      setSpawningActive(true);
      setCpuUsage(effect === 'snowflakes' ? 24.8 : 18.5);
      
      // Reinforce audio restart on rapid repeat clicks to prevent overlaps
      if (effect === 'snowflakes') {
        audioSynth.playSnowflakes();
      } else if (effect === 'balloons') {
        audioSynth.playBalloons();
      }
    } else {
      setActiveEffect(effect);
    }
  };

  const stopEffect = () => {
    setActiveEffect('none');
  };

  return (
    <div
      id="main-app-container"
      className="min-h-screen w-full flex flex-col overflow-hidden text-slate-800 bg-slate-50 relative select-none"
    >
      {/* Dynamic ambient color background lights */}
      <div className="absolute top-1/10 left-1/10 w-[700px] h-[700px] rounded-full bg-gradient-to-tr from-sky-300/30 to-blue-400/30 blur-[150px] pointer-events-none animate-pulse" style={{ animationDuration: '12s' }} />
      <div className="absolute bottom-1/10 right-1/10 w-[700px] h-[700px] rounded-full bg-gradient-to-tr from-pink-300/30 to-amber-300/30 blur-[150px] pointer-events-none animate-pulse" style={{ animationDuration: '9s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-purple-200/20 blur-[160px] pointer-events-none" />

      {/* Physics particles animation canvas layer */}
      <EffectsCanvas activeEffect={activeEffect} spawningActive={spawningActive} />

      {/* Header with vibrant neon gradient header line */}
      <header className="h-20 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white px-6 md:px-10 flex items-center justify-between shadow-lg z-30 relative shrink-0">
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-purple-500 via-sky-400 to-amber-400 animate-gradient-scroll" />
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-pink-500 via-purple-600 to-blue-500 rounded-xl flex items-center justify-center font-bold text-white text-lg font-sans shadow-md transform hover:rotate-12 transition-transform">
            A
          </div>
          <span className="text-lg md:text-xl font-bold tracking-wider uppercase font-sans bg-gradient-to-r from-white via-indigo-100 to-pink-200 bg-clip-text text-transparent">
            Aero-Cryo Dynamics
          </span>
        </div>
        <nav className="flex items-center gap-6 text-xs md:text-sm font-semibold text-slate-200">
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-slate-400">STATUS:</span>
            <span className="text-emerald-400 font-extrabold flex items-center gap-1 bg-emerald-950/50 px-3 py-1 rounded-full border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              OPTIMAL
            </span>
          </div>
          <span className="hidden md:inline text-slate-700">|</span>
          <span className="hidden sm:inline bg-purple-900/30 px-3 py-1 rounded-full border border-purple-500/20 text-purple-300">ENTERPRISE</span>
          <span className="hidden sm:inline text-slate-700">|</span>
          <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700 text-slate-300 font-mono">NODE-042</span>
        </nav>
      </header>

      {/* Main dashboard content layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Sidebar from layout with added colorful accents */}
        <aside className="hidden md:flex w-64 bg-slate-100/90 backdrop-blur-md border-r border-slate-200/80 p-6 flex-col gap-6 z-20 relative shrink-0 select-none">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Primary Controls</p>
            <div className="h-1 w-12 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded" />
          </div>

          <div className="space-y-2">
            <div className={`p-3.5 rounded-xl border text-sm font-bold transition-all duration-300 flex items-center gap-2.5 ${
              activeEffect !== 'none'
                ? 'bg-gradient-to-r from-indigo-50 to-sky-50 border-sky-200 text-sky-700 shadow-sm'
                : 'bg-white border-slate-200 text-slate-700 shadow-sm'
            }`}>
              <div className={`w-2 h-2 rounded-full ${activeEffect !== 'none' ? 'bg-sky-500 animate-pulse' : 'bg-slate-400'}`} />
              Atmospheric Calibration
            </div>
            
            {/* Simulation Status feedback */}
            <div className="p-3.5 bg-white/60 border border-slate-200/50 text-slate-600 text-sm hover:bg-white rounded-xl cursor-default transition-all flex items-center justify-between">
              <span className="font-medium">Simulation state</span>
              <span className={`text-[10px] font-bold font-mono px-3 py-1 rounded-full ${
                activeEffect !== 'none' 
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white animate-pulse' 
                  : 'bg-slate-200 text-slate-700'
              }`}>
                {activeEffect !== 'none' ? 'CYCLING' : 'READY'}
              </span>
            </div>

            <div className="p-3.5 text-slate-500 text-sm hover:bg-slate-200/80 rounded-xl cursor-not-allowed transition-colors font-medium">
              Physics Engine Setup
            </div>
            
            <div className="p-3.5 text-slate-500 text-sm hover:bg-slate-200/80 rounded-xl cursor-not-allowed transition-colors font-medium">
              Diagnostic Tools
            </div>
          </div>

          {/* Contextual Info message box */}
          <div className="mt-auto p-4 bg-gradient-to-tr from-slate-200/80 to-indigo-50/50 rounded-2xl text-[10px] leading-relaxed text-slate-600 border border-indigo-200/20 shadow-sm">
            {activeEffect !== 'none' ? (
              <p className="font-semibold text-indigo-950">
                <span className="text-pink-500 font-bold">★ Active Flurry Initiated:</span> Generating {activeEffect === 'snowflakes' ? '480 pink neon crystals' : '120 warm helium balloons'} with custom-modeled trajectory.
              </p>
            ) : (
              <p>Operational safety protocols are currently active. Particle deployment is restricted to 5.0 second bursts per cycle.</p>
            )}
          </div>
        </aside>

        {/* Central visual simulator stage */}
        <section className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 lg:p-16 bg-slate-50/40 relative z-20 overflow-y-auto">
          
          <div className="text-center space-y-4 max-w-lg mb-8 md:mb-10">
            <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest font-mono">
              Atmospheric Simulator 1.1
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              Environmental Particle Dispatcher
            </h2>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed font-normal">
              Select a sequence below to initialize atmospheric visual testing. The system will execute the physics simulation for exactly 5 seconds.
            </p>
          </div>

          {/* Pulse diagnostic timeline block */}
          <div className="w-full max-w-3xl mb-8 min-h-[46px] flex items-center justify-center">
            {activeEffect === 'none' ? (
              <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-slate-900 text-white border border-slate-800 shadow-lg text-xs font-bold tracking-wider font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                SYSTEM STANDBY • SELECT DISPATCH INJECTION
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 w-full max-w-md bg-white border-2 border-indigo-200/70 rounded-2xl p-5 shadow-xl animate-fade-in z-25">
                <div className="flex items-center justify-between w-full text-xs font-bold">
                  <span className="text-slate-700 uppercase tracking-widest flex items-center gap-2 font-mono">
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping" />
                    Projecting: {activeEffect === 'snowflakes' ? 'Glowing Pink Snowflake Blizzard' : 'Dense Helium Balloons'}
                  </span>
                  <span className="font-mono text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100 text-xs">
                    {durationRemaining.toFixed(1)}s left
                  </span>
                </div>
                
                {/* Visual beautiful smooth dynamic spectrum progress bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mt-1 relative border border-slate-200/40">
                  <div 
                    className="h-full bg-gradient-to-r from-pink-500 via-purple-600 to-sky-500 transition-all duration-100 ease-linear rounded-full"
                    style={{ width: `${(durationRemaining / 5) * 100}%` }}
                  />
                </div>

                <button
                  id="cancel-simulation-btn"
                  onClick={stopEffect}
                  className="mt-1 text-xs text-rose-500 font-bold hover:text-rose-700 hover:underline transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4" /> Stop active sequence
                </button>
              </div>
            )}
          </div>

          {/* Grid control columns with colorful design variations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-10 w-full max-w-3xl">
            
            {/* Card 1: Snowflakes */}
            <div className={`group p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center gap-6 relative border-2 ${
              activeEffect === 'snowflakes' 
                ? 'bg-gradient-to-tr from-pink-100 via-white to-fuchsia-50 border-pink-400 ring-4 ring-pink-400/25' 
                : 'bg-gradient-to-tr from-pink-50/30 via-white to-purple-50/20 border-slate-200/85 hover:border-pink-300'
            }`}>
              {/* Corner decorative light */}
              <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-pink-400/20 group-hover:bg-pink-400/40 transition-colors" />

              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${
                activeEffect === 'snowflakes' 
                  ? 'bg-gradient-to-tr from-pink-500 to-fuchsia-500 text-white shadow-lg shadow-pink-200' 
                  : 'bg-pink-50 text-pink-500 group-hover:bg-gradient-to-tr group-hover:from-pink-400 group-hover:to-fuchsia-500 group-hover:text-white'
              }`}>
                <Snowflake 
                  className={`w-11 h-11 ${activeEffect === 'snowflakes' ? 'animate-spin' : 'group-hover:rotate-45 transition-transform'}`} 
                  style={{ animationDuration: '6s' }} 
                />
              </div>
              
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-800">Neon Pink Flurry</h3>
                <p className="text-xs text-pink-500 font-extrabold font-mono tracking-wider uppercase">Glow Blizzard Preset</p>
              </div>

              <button 
                id="btnSnow" 
                onClick={() => triggerEffect('snowflakes')}
                className="w-full py-4 bg-gradient-to-r from-pink-600 via-fuchsia-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white rounded-2xl font-bold tracking-wide transition-all active:scale-95 shadow-md hover:shadow-xl shadow-pink-200 cursor-pointer text-sm"
              >
                {activeEffect === 'snowflakes' && spawningActive ? 'Extend Pink Blizzard' : 'Snowflakes'}
              </button>
              <p className="text-xs text-slate-400 font-medium">Phase: Cryogenic | Density: High (480 Max)</p>
            </div>

            {/* Card 2: Balloons */}
            <div className={`group p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center gap-6 relative border-2 ${
              activeEffect === 'balloons' 
                ? 'bg-gradient-to-tr from-pink-100/90 via-white to-amber-50/90 border-pink-400 ring-4 ring-pink-400/20' 
                : 'bg-gradient-to-tr from-pink-50/40 via-white to-amber-50/30 border-slate-200/80 hover:border-pink-300'
            }`}>
              {/* Corner decorative light */}
              <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-pink-400/10 group-hover:bg-pink-400/30 transition-colors" />

              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${
                activeEffect === 'balloons' 
                  ? 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-200' 
                  : 'bg-pink-50 text-pink-500 group-hover:bg-gradient-to-tr group-hover:from-pink-400 group-hover:to-rose-450 group-hover:text-white'
              }`}>
                <Sparkles 
                  className={`w-11 h-11 ${activeEffect === 'balloons' ? 'animate-bounce' : 'group-hover:translate-y-[-6px] transition-transform'}`} 
                />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-800">Helium Balloons</h3>
                <p className="text-xs text-pink-500 font-semibold font-mono tracking-wider uppercase">Polychromatic Array</p>
              </div>
              
              <button 
                id="btnBalloons" 
                onClick={() => triggerEffect('balloons')}
                className="w-full py-4 bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 hover:from-pink-700 hover:via-rose-700 hover:to-amber-600 text-white rounded-2xl font-bold tracking-wide transition-all active:scale-95 shadow-md hover:shadow-xl shadow-rose-200 cursor-pointer text-sm"
              >
                {activeEffect === 'balloons' && spawningActive ? 'Extend Cluster' : 'Balloons'}
              </button>
              <p className="text-xs text-slate-400 font-medium">Phase: Aero-thermal | Density: Heavy (120 Max)</p>
            </div>

          </div>

          {/* Footer physics telemetry list - stylish black glass panel */}
          <div className="mt-12 flex gap-8 md:gap-12 text-[11px] font-mono text-slate-300 bg-slate-900 border border-slate-800 px-8 py-4 rounded-2xl shadow-xl">
            <div className="flex flex-col">
              <span className="text-slate-500 font-bold tracking-wider">CPU EFFICIENCY</span>
              <span className="text-pink-400 font-extrabold text-xs md:text-sm">{cpuUsage.toFixed(1)}%</span>
            </div>
            <div className="w-[1.5px] h-8 bg-slate-800 self-center" />
            <div className="flex flex-col">
              <span className="text-slate-500 font-bold tracking-wider">MEMORY FOOTPRINT</span>
              <span className="text-sky-400 font-extrabold text-xs md:text-sm">{memUsage}MB</span>
            </div>
            <div className="w-[1.5px] h-8 bg-slate-800 self-center" />
            <div className="flex flex-col">
              <span className="text-slate-500 font-bold tracking-wider">PROJECTORS</span>
              <span className="text-emerald-400 font-extrabold text-xs md:text-sm">
                {activeEffect !== 'none' ? 'ACTIVE (REAL-TIME)' : 'STABLE'}
              </span>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}

