
import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshDistortMaterial, Sphere, Float, MeshWobbleMaterial } from '@react-three/drei';
import { HandTrackingData } from '../types';

// Fix for JSX.IntrinsicElements errors for standard Three.js elements
const Group = 'group' as any;
const Mesh = 'mesh' as any;
const IcosahedronGeometry = 'icosahedronGeometry' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const SphereGeometry = 'sphereGeometry' as any;
const Points = 'points' as any;
const BufferGeometry = 'bufferGeometry' as any;
const BufferAttribute = 'bufferAttribute' as any;
const PointsMaterial = 'pointsMaterial' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;

interface HologramSceneProps {
  trackingData: HandTrackingData;
}

export const HologramScene: React.FC<HologramSceneProps> = ({ trackingData }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Constants for holographic feel
  const baseScale = 1.5;
  const interactionColor = new THREE.Color('#ff2d2d');
  const normalColor = new THREE.Color('#00ffff');

  // Particle distribution for the "Cloud"
  const particlesCount = 500;
  const positions = useMemo(() => {
    const pos = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return pos;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (groupRef.current) {
      // Rotation logic
      groupRef.current.rotation.y = time * 0.2;
      groupRef.current.rotation.x = time * 0.1;

      // Scaling logic based on pinch
      // We map distance from 0.02-0.2 to scale 0.5-3.0
      const targetScale = trackingData.pinchDistance 
        ? Math.min(3, Math.max(0.5, (trackingData.pinchDistance * 10) + 0.5))
        : baseScale;
      
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    if (meshRef.current && coreRef.current) {
      // Interaction color logic
      const targetColor = trackingData.isInteracting ? interactionColor : normalColor;
      (meshRef.current.material as THREE.MeshStandardMaterial).color.lerp(targetColor, 0.1);
      (coreRef.current.material as THREE.MeshStandardMaterial).color.lerp(targetColor, 0.1);
      
      // Floating motion
      meshRef.current.position.y = Math.sin(time) * 0.05;
    }

    // Move particles based on index finger proximity
    if (particlesRef.current && trackingData.indexTip) {
      const posAttr = particlesRef.current.geometry.attributes.position;
      const fingerPos = new THREE.Vector3(
        (trackingData.indexTip.x - 0.5) * -10, // Adjust for scene units
        (trackingData.indexTip.y - 0.5) * -10,
        0
      );

      for (let i = 0; i < particlesCount; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = posAttr.getZ(i);
        const pPos = new THREE.Vector3(x, y, z);
        const dist = pPos.distanceTo(fingerPos);

        if (dist < 1.0) {
          const force = (1.0 - dist) * 0.1;
          const dir = pPos.sub(fingerPos).normalize();
          posAttr.setXYZ(i, x + dir.x * force, y + dir.y * force, z + dir.z * force);
        }
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <Group ref={groupRef}>
      {/* The Core Geometric Structure */}
      <Mesh ref={meshRef}>
        <IcosahedronGeometry args={[1, 15]} />
        <MeshStandardMaterial 
          wireframe 
          transparent 
          opacity={0.4} 
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </Mesh>

      {/* Internal Pulsing Core */}
      <Mesh ref={coreRef} scale={0.6}>
        <SphereGeometry args={[1, 32, 32]} />
        <MeshDistortMaterial 
          speed={3} 
          distort={0.4} 
          radius={1}
          emissive="#00ffff"
          emissiveIntensity={1}
          transparent
          opacity={0.3}
        />
      </Mesh>

      {/* Floating Particles */}
      <Points ref={particlesRef}>
        <BufferGeometry>
          <BufferAttribute 
            attach="attributes-position" 
            count={particlesCount} 
            array={positions} 
            itemSize={3} 
          />
        </BufferGeometry>
        <PointsMaterial 
          size={0.03} 
          color="#00ffff" 
          transparent 
          opacity={0.8} 
          sizeAttenuation 
        />
      </Points>

      {/* Subtle Scanlines Shader Overlay (Visual purely) */}
      <Mesh rotation={[0, 0, 0]} scale={2}>
        <SphereGeometry args={[1, 64, 64]} />
        <MeshBasicMaterial 
          wireframe 
          transparent 
          opacity={0.05} 
          color="#00ffff" 
        />
      </Mesh>
    </Group>
  );
};
