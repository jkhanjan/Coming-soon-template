import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import { LayerMaterial, Depth, Fresnel, Noise, Gradient } from 'lamina';
import * as THREE from 'three';

function SpaceBackground() {
  const sphereRef = useRef();

  useFrame((state) => {
    if (sphereRef.current) {
      // Slow rotation for cosmic movement
      sphereRef.current.rotation.x += 0.001;
      sphereRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group>
      {/* Large encompassing sphere for the space background */}
      <Sphere ref={sphereRef} args={[50, 64, 64]} position={[0, 0, 0]}>
        <LayerMaterial
          color="#000511" // Deep space blue-black
          lighting="basic"
          side={THREE.BackSide} // Render inside of sphere
        >
          {/* Deep space gradient */}

          {/* Nebula-like gradient */}
          <Gradient
            colorA="#000511" // Dark blue
            colorB="#2a0845" // Purple
            alpha={0.6}
            mode="screen"
            axes="y"
            start={0.2}
            end={0.8}
          />
        </LayerMaterial>
      </Sphere>

      {/* Additional cosmic elements */}
      <CosmicClouds />
      <DistantStars />
    </group>
  );
}

function CosmicClouds() {
  const cloudRef = useRef();

  useFrame((state) => {
    if (cloudRef.current) {
      cloudRef.current.rotation.z += 0.0005;
    }
  });

  return (
    <Sphere ref={cloudRef} args={[35, 32, 32]} position={[0, 0, 0]}>
      <LayerMaterial
        color="#000000"
        lighting="basic"
        side={THREE.BackSide}
        transparent
      >
        {/* Nebula clouds */}
        
        {/* Depth fade */}
        <Depth
          colorA="#000000"
          colorB="#220033"
          alpha={0.3}
          mode="multiply"
          near={0}
          far={10}
          origin={[0, 0, 0]}
        />
      </LayerMaterial>
    </Sphere>
  );
}

function DistantStars() {
  const starsRef = useRef();

  useFrame((state) => {
    if (starsRef.current) {
      starsRef.current.rotation.x += 0.0001;
      starsRef.current.rotation.y += 0.0002;
    }
  });

  return (
    <Sphere ref={starsRef} args={[45, 32, 32]} position={[0, 0, 0]}>
      <LayerMaterial
        color="#000000"
        lighting="basic"
        side={THREE.BackSide}
        transparent
      >
        
        {/* Atmospheric perspective */}
        <Fresnel
          color="#001122"
          alpha={0.1}
          mode="multiply"
          power={1}
          intensity={0.3}
        />
      </LayerMaterial>
    </Sphere>
  );
}

export default SpaceBackground;
