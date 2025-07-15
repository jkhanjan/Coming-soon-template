import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Bloom, BrightnessContrast, EffectComposer } from "@react-three/postprocessing";
import ParticleText from "./TextForming";

const FractalMaterial = () => {
  const materialRef = useRef();
  // Update time uniform
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.iTime.value = state.clock.elapsedTime;
    }
  });

  return <primitive object={material} ref={materialRef} />;
};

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
    <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.0, -0.5]}>
      <mesh ref={torusRef}>
        <torusGeometry args={[3.0, 0.13, 16, 64]} />
        <meshBasicMaterial color={"#bbfcfc"} side={THREE.DoubleSide} />
      </mesh>
      
    </group>
  );
};

const BasePortal = () => {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a0a" }}>
      <Canvas camera={{ position: [0, 0, 4.5], fov: 65 }}>
        <ParticleText />
        {/* <GlowingRing /> */}
        <EffectComposer>
          <Bloom
            intensity={1.0}
            luminanceThreshold={0.0}
            luminanceSmoothing={0.1}
            height={0}
            width={0}
            kernelSize={0.1}
            mipmapBlur={true}
          />
          <BrightnessContrast
            brightness={-0.25}
            contrast={0}
          />
        </EffectComposer>
        <OrbitControls />
      </Canvas>
    </div>
  );
};

export default BasePortal;