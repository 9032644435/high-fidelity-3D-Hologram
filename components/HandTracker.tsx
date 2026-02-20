
import React, { useRef, useEffect, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandTrackingData, Point3D } from '../types';

interface HandTrackerProps {
  onTrackingUpdate: (data: HandTrackingData) => void;
}

export const HandTracker: React.FC<HandTrackerProps> = ({ onTrackingUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize MediaPipe
  useEffect(() => {
    async function setup() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        const hl = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setLandmarker(hl);
      } catch (err) {
        console.error("Failed to load hand landmarker", err);
        setError("AI initialization failed. Check your internet connection.");
      }
    }
    setup();
  }, []);

  // Setup Webcam
  useEffect(() => {
    if (!videoRef.current) return;

    navigator.mediaDevices.getUserMedia({ 
      video: { width: 640, height: 480 } 
    }).then(stream => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    }).catch(err => {
      setError("Camera access denied. Please enable your camera.");
    });
  }, []);

  // Processing Loop
  useEffect(() => {
    let animationFrame: number;

    const predict = () => {
      if (landmarker && videoRef.current && videoRef.current.readyState === 4) {
        const startTimeMs = performance.now();
        const results = landmarker.detectForVideo(videoRef.current, startTimeMs);
        
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');

        if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          if (results.landmarks && results.landmarks.length > 0) {
            const hand = results.landmarks[0];
            const indexTip = hand[8]; // Index Finger Tip
            const thumbTip = hand[4]; // Thumb Tip
            
            // Interaction logic: Pinch distance
            const dx = indexTip.x - thumbTip.x;
            const dy = indexTip.y - thumbTip.y;
            const dz = indexTip.z - thumbTip.z;
            const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);

            // Check if index tip "touches" the hologram center area
            // Normalized center is (0.5, 0.5). If index tip is close, trigger interaction.
            const distFromCenter = Math.sqrt(
              Math.pow(indexTip.x - 0.5, 2) + Math.pow(indexTip.y - 0.5, 2)
            );
            const isInteracting = distFromCenter < 0.15;

            onTrackingUpdate({
              indexTip: { x: indexTip.x, y: indexTip.y, z: indexTip.z },
              thumbTip: { x: thumbTip.x, y: thumbTip.y, z: thumbTip.z },
              pinchDistance: distance,
              isInteracting,
              landmarks: hand
            });

            // Draw Skeleton on HUD Canvas
            ctx.strokeStyle = isInteracting ? '#ff2d2d' : '#00ffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            hand.forEach((point, idx) => {
              const x = point.x * canvas.width;
              const y = point.y * canvas.height;
              if (idx === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.stroke();

            // Highlight fingertips
            ctx.fillStyle = '#ffffff';
            [4, 8].forEach(idx => {
              const p = hand[idx];
              ctx.beginPath();
              ctx.arc(p.x * canvas.width, p.y * canvas.height, 5, 0, Math.PI * 2);
              ctx.fill();
            });
          } else {
            onTrackingUpdate({
              indexTip: null,
              thumbTip: null,
              pinchDistance: 0,
              isInteracting: false,
              landmarks: []
            });
          }
        }
      }
      animationFrame = requestAnimationFrame(predict);
    };

    if (landmarker) predict();
    return () => cancelAnimationFrame(animationFrame);
  }, [landmarker, onTrackingUpdate]);

  return (
    <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2">
      <div className="relative w-48 h-36 border border-cyan-500/50 bg-black/80 rounded-lg overflow-hidden shadow-[0_0_15px_rgba(0,255,255,0.3)]">
        <video 
          ref={videoRef} 
          className="w-full h-full object-cover scale-x-[-1] opacity-50 grayscale contrast-150"
          muted 
          playsInline
        />
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full scale-x-[-1]"
          width={640} 
          height={480}
        />
        <div className="absolute top-2 left-2 flex gap-1">
          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
          <span className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">Live_Feed</span>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 text-[10px] p-2 max-w-48 rounded">
          {error}
        </div>
      )}
    </div>
  );
};
