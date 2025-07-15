import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import { LayerMaterial, Depth, Fresnel, Gradient } from 'lamina';
import * as THREE from 'three';

function SimpleSpaceBackground() {
  const sphereRef = useRef();

  useFrame((state) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.y += 0.0005;
      sphereRef.current.rotation.x += 0.0002;
    }
  });

  return (
    <Sphere ref={sphereRef} args={[100, 64, 64]} position={[0, 0, 0]}>
      <LayerMaterial
        color="#000511" // Deep space color
        lighting="basic"
        side={THREE.BackSide} // Render inside
      >
        {/* Main vertical gradient - deep space to portal blue */}
        <Gradient
          colorA="#000000" // Pure black at top
          colorB="#001a2e" // Deep blue at bottom
          alpha={1}
          mode="normal"
          axes="y"
          start={0}
          end={1}
        />
        
        {/* Radial gradient from center - portal energy effect */}
        <Gradient
          colorA="#003366" // Dark blue center
          colorB="#000000" // Black edges
          alpha={0.6}
          mode="screen"
          axes="z"
          start={0.2}
          end={0.8}
        />
        
        {/* Horizontal gradient - adds depth */}
        <Gradient
          colorA="#000511" // Dark blue-black
          colorB="#001122" // Slightly lighter blue
          alpha={0.4}
          mode="multiply"
          axes="x"
          start={0.3}
          end={0.7}
        />
        
        {/* Portal energy glow gradient */}
        <Gradient
          colorA="#004466" // Portal blue
          colorB="#000000" // Black
          alpha={0.3}
          mode="screen"
          axes="y"
          start={0.4}
          end={0.6}
        />
        
        {/* Depth atmosphere - creates portal tunnel effect */}
        <Depth
          colorA="#000000" // Black at near
          colorB="#003366" // Blue at far
          alpha={0.5}
          mode="multiply"
          near={0}
          far={80}
          origin={[0, 0, 0]}
        />
        
    
      </LayerMaterial>
    </Sphere>
  );
}

export default SimpleSpaceBackground;
