
import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { HologramScene } from './components/HologramScene';
import { HandTracker } from './components/HandTracker';
import { HUD } from './components/HUD';
import { HandTrackingData } from './types';

// Fix for JSX.IntrinsicElements errors for standard Three.js elements
const Color = 'color' as any;
const AmbientLight = 'ambientLight' as any;
const PointLight = 'pointLight' as any;

const App: React.FC = () => {
  const [trackingData, setTrackingData] = useState<HandTrackingData>({
    indexTip: null,
    thumbTip: null,
    pinchDistance: 0,
    isInteracting: false,
    landmarks: []
  });

  const [signalStrength, setSignalStrength] = useState(99);

  // Fluctuating signal strength effect
  useEffect(() => {
    const interval = setInterval(() => {
      setSignalStrength(prev => {
        const jitter = Math.random() * 2 - 1;
        return Math.min(100, Math.max(90, prev + jitter));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Canvas 
          shadows 
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{ antialias: false, stencil: false, depth: true }}
        >
          <color attach="background" args={['#000000']} />
          <AmbientLight intensity={0.5} />
          <PointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
          
          <HologramScene trackingData={trackingData} />

          <EffectComposer disableNormalPass>
            <Bloom 
              luminanceThreshold={0.1} 
              mipmapBlur 
              intensity={1.5} 
              radius={0.4}
            />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Camera Feed Overlay (Top Right) */}
      <HandTracker onTrackingUpdate={setTrackingData} />

      {/* HUD (Bottom) */}
      <HUD trackingData={trackingData} signalStrength={signalStrength} />

      {/* Grid Floor Overlay Visual */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
    </div>
  );
};

export default App;
