import { Environment, Sphere } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Gradient, LayerMaterial } from "lamina";
import { useRef } from "react";

import * as THREE from "three";

export default function SimpleSpaceBackground({ backgroundColors }) {
  const start = 0.2;
  const end = -1.9;

  const gradientRef = useRef();
  const gradientEnvRef = useRef();

  // Default golden space colors if no backgroundColors prop is provided
  const defaultColors = {
    colorA: "#000033", // Deep blue
    colorB: "#B8860B"  // Light golden
  };

  useFrame(() => {
    const colors = backgroundColors?.current || defaultColors;
    
    if (gradientRef.current) {
      gradientRef.current.colorA = new THREE.Color(colors.colorA);
      gradientRef.current.colorB = new THREE.Color(colors.colorB);
    }
    
    if (gradientEnvRef.current) {
      gradientEnvRef.current.colorA = new THREE.Color(colors.colorA);
      gradientEnvRef.current.colorB = new THREE.Color(colors.colorB);
    }
  });

  return (
    <>
      <Sphere scale={[500, 500, 500]} rotation-y={Math.PI / 2}>
        <LayerMaterial color={"#1a1000"} side={THREE.BackSide}>
          <Gradient ref={gradientRef} axes={"y"} start={start} end={end} />
        </LayerMaterial>
      </Sphere>
      <Environment resolution={256} frames={Infinity}>
        <Sphere
          scale={[100, 100, 100]}
          rotation-y={Math.PI / 2}
          rotation-x={Math.PI}
        >
          <LayerMaterial color={"#1a1000"} side={THREE.BackSide}>
            <Gradient ref={gradientEnvRef} axes={"y"} start={start} end={end} />
          </LayerMaterial>
        </Sphere>
      </Environment>
    </>
  );
};