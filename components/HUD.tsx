
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HandTrackingData } from '../types';
import { Activity, Radio, Cpu, Target } from 'lucide-react';

interface HUDProps {
  trackingData: HandTrackingData;
  signalStrength: number;
}

export const HUD: React.FC<HUDProps> = ({ trackingData, signalStrength }) => {
  const { indexTip, isInteracting, pinchDistance } = trackingData;

  const coordString = indexTip 
    ? `X:${indexTip.x.toFixed(3)} Y:${indexTip.y.toFixed(3)} Z:${indexTip.z.toFixed(3)}`
    : "SEARCHING...";

  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between z-10">
      {/* Top Banner */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-cyan-400">
            <Target size={18} />
            <span className="text-lg font-bold tracking-[0.3em]">HOLO_OS v4.2.0</span>
          </div>
          <div className="h-[2px] w-48 bg-cyan-500/30">
            <motion.div 
              className="h-full bg-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: "70%" }}
              transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
            />
          </div>
        </div>

        <div className="flex flex-col items-end text-cyan-400 text-[10px] gap-2">
          <div className="flex items-center gap-2">
            <Radio size={12} />
            <span>SATELLITE_UPLINK: ACTIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu size={12} />
            <span>NEURAL_ENGINE: OPTIMAL</span>
          </div>
        </div>
      </div>

      {/* Center Reticle (only visible when interacting) */}
      <AnimatePresence>
        {isInteracting && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-red-500/50 rounded-full flex items-center justify-center"
          >
            <div className="w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-red-500 font-bold text-xs tracking-widest">
              LOCKED_ON
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom HUD Bar */}
      <div className="flex flex-col gap-4">
        <div className="flex items-end justify-between border-t border-cyan-900/50 pt-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold">
              <Activity size={16} />
              <span className="text-sm">COORDS_SCAN:</span>
              <span className="text-cyan-200 font-mono tracking-tighter ml-2 bg-cyan-950/50 px-2 rounded">
                {coordString}
              </span>
            </div>
            
            <div className="flex gap-4 text-[10px] text-cyan-500/70 font-mono">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-500/30"></span>
                <span>SYSTEM_STABLE</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-500/30"></span>
                <span>BUFFER_EMPTY</span>
              </div>
            </div>
          </div>

          <div className="flex items-end gap-12">
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] opacity-70 uppercase tracking-widest">Interaction_State</span>
              <span className={`text-xl font-bold ${isInteracting ? 'text-red-400' : 'text-cyan-400'}`}>
                {isInteracting ? '>> INTERFACE_ACTIVE' : 'IDLE_WAIT'}
              </span>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] opacity-70 uppercase tracking-widest">Signal_Strength</span>
              <span className="text-xl font-bold text-cyan-400">
                {signalStrength.toFixed(1)}%
              </span>
            </div>

            <div className="flex flex-col items-end gap-1 min-w-[120px]">
              <span className="text-[10px] opacity-70 uppercase tracking-widest">Pinch_Delta</span>
              <div className="w-full h-2 bg-cyan-950 rounded overflow-hidden">
                <motion.div 
                  className="h-full bg-cyan-400"
                  animate={{ width: `${Math.min(100, pinchDistance * 500)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Binary Stream Decoration */}
        <div className="text-[8px] text-cyan-900 font-mono overflow-hidden whitespace-nowrap h-4 opacity-50">
          {Array(20).fill("011010110010101001010101111100010101").join(" ")}
        </div>
      </div>
    </div>
  );
};
