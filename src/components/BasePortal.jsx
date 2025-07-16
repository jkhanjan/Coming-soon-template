import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Bloom, BrightnessContrast, EffectComposer } from "@react-three/postprocessing";
import ParticleText from "./TextForming";
import SimpleSpaceBackground from "./SimpleSpaceBackground";

const GlowingRing = () => {
  const ringRef = useRef();
  const torusRef = useRef();
  const circleRef = useRef();
  const [animationProgress, setAnimationProgress] = useState(0);
  
  // Animation parameters
  const animationDuration = 2.0; // 2 seconds
  const targetTorusScale = 1.0;
  const targetCircleScale = 1.0;
  
  useEffect(() => {
    // Reset animation on component mount
    setAnimationProgress(0);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    const progress = Math.min(elapsed / animationDuration, 1);
    setAnimationProgress(progress);
    const easeOut = 1 - Math.pow(1 - progress, 4);
    
    if (torusRef.current) {
      const scale = easeOut * targetTorusScale;
      torusRef.current.scale.set(scale, scale, scale);
    }
    
    if (circleRef.current) {
      const scale = easeOut * targetCircleScale;
      circleRef.current.scale.set(scale, scale, scale);
      
      // Add rotation animation to the circle
      circleRef.current.rotation.z = elapsed * 0.2; // Rotate around Z-axis
    }
  });

  return (
    <group ref={ringRef} position={[0, -1.5, -1.1]} rotation={[-Math.PI / 1.9, 0, 1.5]}> // Adjusted position and rotation
      <mesh ref={torusRef}>
        <ringGeometry args={[4.4, 4.3, 4]} /> // Adjusted ring geometry 
        <meshBasicMaterial color={"#FFD700"} side={THREE.DoubleSide} />
      </mesh>
      
    </group>
  );
};

const BasePortal = () => {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a0a" }}>
      <Canvas camera={{ position: [0, 0.0, 4.6], fov: 85 }}>
        <SimpleSpaceBackground />
        <ParticleText /> 
        <GlowingRing />
        <EffectComposer>
          <Bloom
            intensity={4.0}
            luminanceThreshold={0.0}
            luminanceSmoothing={0.1}
            height={0}
            width={0}
            kernelSize={0.1}
            mipmapBlur={true}
          />
          <BrightnessContrast
            brightness={-0.25}
            contrast={0.1}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default BasePortal;