import React from "react";
import { motion } from "motion/react";
import { Sparkles, Play, ChevronRight, Zap, LayoutGrid, Globe, Cpu } from "lucide-react";
import logoIcon from "../assets/logo-icon.png";

interface LandingPageProps {
  onEnter: (mode: "login" | "signup") => void;
}

const LandingPage = ({ onEnter }: LandingPageProps) => {
  return (
    <div className="min-h-screen bg-[#05030A] text-white font-sans relative overflow-hidden flex flex-col items-center selection:bg-purple-500/30">
      
      {/* Background Elements */}
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_10%,transparent_100%)] pointer-events-none" />
      
      {/* Removed massive center glow behind text for a cleaner look */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen opacity-50" />

      {/* Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-20 relative">
        <div className="flex items-center">
          <img src={logoIcon} alt="Electa" className="h-28 md:h-36 w-auto drop-shadow-sm origin-left" />
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => onEnter("login")} className="hidden md:block px-5 py-2 text-sm font-medium text-white hover:text-purple-300 transition-colors">
            Log In
          </button>
          <button onClick={() => onEnter("signup")} className="px-5 py-2 text-sm font-medium bg-white text-black rounded-full hover:bg-zinc-200 transition-colors">
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="flex-1 flex flex-col items-center pt-0 md:pt-2 px-4 z-20 relative w-full max-w-5xl text-center">
        
        {/* Subtle Text Backdrop Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none -z-10" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
        >
          <Sparkles size={14} className="text-purple-400" />
          <span className="text-xs md:text-sm font-medium text-zinc-300">Intelligent Context-Aware Curation</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-[80px] font-medium tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 leading-[1.1] mb-6 max-w-4xl"
        >
          Curate Your Perfect Vibe with AI-Powered Intelligence
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-10 font-light"
        >
          Unlock the full potential of your free time. Let our cutting-edge AI read your location, time, and mood to deliver flawless recommendations.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex items-center justify-center mb-16"
        >
          <button onClick={() => onEnter("signup")} className="px-8 py-4 bg-white text-black rounded-full font-medium text-lg hover:bg-zinc-200 transition-colors shadow-[0_0_40px_rgba(255,255,255,0.2)]">
            Launch Interface
          </button>
        </motion.div>

      </div>

      {/* The "Dome" & Concentric Rings Graphic at the Bottom */}
      <div className="relative w-full h-[550px] mt-auto pointer-events-none z-10">
        
        {/* Masked Rings Container */}
        <div className="absolute inset-0 overflow-hidden flex justify-center items-end pointer-events-none [mask-image:linear-gradient(to_bottom,transparent,black_20%)]">
          {/* Glow at the base of the dome */}
          <div className="absolute bottom-[-100px] left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-600/30 blur-[100px] rounded-[100%]" />

          {/* Concentric Arcs */}
          <div className="absolute bottom-[-200px] left-1/2 -translate-x-1/2 w-[1400px] h-[1400px] border border-white/5 rounded-full" />
          <div className="absolute bottom-[-100px] left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] border border-white/10 rounded-full" />
          <div className="absolute bottom-[-50px] left-1/2 -translate-x-1/2 w-[700px] h-[700px] border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.2)] rounded-full bg-gradient-to-t from-purple-900/10 to-transparent" />
          
          {/* The Solid Dome center */}
          <div className="absolute bottom-[-150px] left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-[100%] bg-gradient-to-t from-[#0a0514] to-[#1a0b2e] border-t border-purple-500/50 shadow-[0_-20px_60px_rgba(168,85,247,0.3)]" />
        </div>

        {/* Floating Tags along the arcs */}
        <motion.div 
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[380px] left-[15%] md:left-[25%] px-4 py-2 bg-black/60 border border-white/10 rounded-full backdrop-blur-md flex items-center gap-2 z-20"
        >
          <Sparkles size={14} className="text-zinc-400" />
          <span className="text-xs font-medium text-zinc-300">Mood Tracking</span>
        </motion.div>

        <motion.div 
          animate={{ y: [5, -5, 5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[460px] left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 border border-purple-500/30 rounded-full backdrop-blur-md flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.2)] z-20"
        >
          <Sparkles size={14} className="text-purple-400" />
          <span className="text-xs font-medium text-white">Powered by AI</span>
        </motion.div>

        <motion.div 
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute bottom-[380px] right-[15%] md:right-[25%] px-4 py-2 bg-black/60 border border-white/10 rounded-full backdrop-blur-md flex items-center gap-2 z-20"
        >
          <Sparkles size={14} className="text-zinc-400" />
          <span className="text-xs font-medium text-zinc-300">Context Aware</span>
        </motion.div>
        
        <motion.div 
          animate={{ y: [4, -4, 4] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="absolute bottom-[280px] left-1/2 -translate-x-1/2 px-4 py-2 bg-black/80 border border-white/10 rounded-full backdrop-blur-md flex items-center gap-2 z-20"
        >
          <Sparkles size={14} className="text-zinc-400" />
          <span className="text-xs font-medium text-zinc-300">Hyper-Personalized</span>
        </motion.div>

        {/* Floating Glassmorphism Cards */}
        
        {/* Location Synced (Top Left) */}
        <motion.div 
          animate={{ y: [8, -8, 8] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          className="absolute bottom-[300px] left-[2%] md:left-[5%] w-48 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl p-4 shadow-2xl z-30 hidden md:block"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <h4 className="text-sm font-medium text-white">Location Sync</h4>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-400 bg-white/5 rounded-lg p-2">
            <span>Lat: 34.05</span>
            <span>Lng: -118.24</span>
          </div>
        </motion.div>

        {/* Vibe Check (Bottom Left) */}
        <motion.div 
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[100px] left-[5%] md:left-[15%] w-56 md:w-64 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl p-4 shadow-2xl z-30"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-sm font-medium text-white">Vibe Check</h4>
              <p className="text-xs text-zinc-400 mt-1">Analyzing...</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Play size={12} className="text-purple-400 ml-0.5" />
            </div>
          </div>
          <div className="w-full h-12 md:h-16 flex items-end gap-1">
            {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
              <div key={i} className="flex-1 bg-gradient-to-t from-purple-500/50 to-transparent rounded-t-sm" style={{ height: `${h}%` }} />
            ))}
          </div>
        </motion.div>

        {/* Neural Pulse (Top Right) */}
        <motion.div 
          animate={{ y: [-12, 12, -12] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
          className="absolute bottom-[300px] right-[2%] md:right-[5%] w-48 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl p-4 shadow-2xl z-30 hidden md:block"
        >
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <ChevronRight size={14} className="text-purple-400" /> Neural Pulse
          </h4>
          <div className="w-full h-8 flex items-center gap-1 overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <motion.div 
                key={i}
                animate={{ height: ["20%", "100%", "20%"] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                className="flex-1 bg-purple-500/50 rounded-full" 
              />
            ))}
          </div>
        </motion.div>

        {/* Recommendation Match (Bottom Right) */}
        <motion.div 
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[110px] right-[5%] md:right-[15%] w-56 md:w-64 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl p-4 shadow-2xl z-30"
        >
          <h4 className="text-sm font-medium text-white mb-4">Match Engine</h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-400">Cinematic</span>
                <span className="text-purple-400">98%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="w-[98%] h-full bg-purple-500 rounded-full" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-400">Energetic</span>
                <span className="text-purple-400">75%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="w-[75%] h-full bg-purple-500 rounded-full" />
              </div>
            </div>
          </div>
        </motion.div>
        
      </div>
    </div>
  );
};

export default LandingPage;
