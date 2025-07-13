import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';

import * as THREE from 'three';

function createTextCoordinates(text, fontSize = 1, spacing = 0.8) {
  const coordinates = [];
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = 2048;
  canvas.height = 512;

  context.fillStyle = 'white';
  context.font = `bold ${fontSize * 120}px Arial Black`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const step = 3;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const index = (y * canvas.width + x) * 4;
      const alpha = data[index + 3];

      if (alpha > 100) {
        const xPos = (x - canvas.width / 2) * 0.012 * spacing; // Increased scale
        const yPos = -(y - canvas.height / 2) * 0.012 * spacing; // Increased scale
        coordinates.push(new THREE.Vector3(xPos, yPos, Math.random() * 0.2 - 0.1));
      }
    }
  }

  return coordinates;
}

function Particles({ textCoordinates }) {
  const meshRef = useRef();
  const [animationStarted, setAnimationStarted] = useState(false);
  const { viewport } = useThree();

  const particleCount = textCoordinates.length;

  const particles = useMemo(() => {
    const particlesData = [];

    for (let i = 0; i < particleCount; i++) {
      const startX = (Math.random() - 0.5) * viewport.width * 2;
      const startY = -viewport.height * 2;
      const startZ = (Math.random() - 0.5) * 10;

      particlesData.push({
        id: i,
        startPosition: new THREE.Vector3(startX, startY, startZ),
        targetPosition: textCoordinates[i].clone(),
        currentPosition: new THREE.Vector3(startX, startY, startZ),
        originalPosition: textCoordinates[i].clone(),
        delay: 0,
        speed: 0.15 + Math.random() * 0.1, // Increased speed
        size: 0.008 + Math.random() * 0.012, // Much smaller pixels
        color: new THREE.Color().setHSL(
          0.08 + Math.random() * 0.08,
          0.9 + Math.random() * 0.1,
          0.6 + Math.random() * 0.3
        )
      });
    }

    return particlesData;
  }, [particleCount, textCoordinates, viewport]);

  useEffect(() => {
    const timer = setTimeout(() => setAnimationStarted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !animationStarted) return;

    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    const time = state.clock.elapsedTime;

    particles.forEach((particle, i) => {
      const progress = Math.min((time - particle.delay) * particle.speed, 1);

      if (progress > 0) {
        const easeProgress =
          progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        particle.currentPosition.lerpVectors(
          particle.startPosition,
          particle.targetPosition,
          easeProgress
        );

        if (progress >= 0.9) {
          const float = Math.sin(time * 1.5 + i * 0.05) * 0.02;
          particle.currentPosition.y += float;
          particle.currentPosition.x += Math.cos(time * 1.2 + i * 0.03) * 0.01;
        }

        const scale = particle.size * Math.min(progress * 2, 1);
        matrix.makeScale(scale, scale, scale);
        matrix.setPosition(particle.currentPosition);

        const glowIntensity = 0.8 + Math.sin(time * 3 + i * 0.2) * 0.3;
        color.copy(particle.color).multiplyScalar(glowIntensity);

        meshRef.current.setMatrixAt(i, matrix);
        meshRef.current.setColorAt(i, color);
      }
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial transparent opacity={0.95} />
    </instancedMesh>
  );
}

function Scene() {
  const pixelCoordinates = useMemo(() => createTextCoordinates('PIXEL', 1.2, 1.0), []);
  const saffronCoordinates = useMemo(() => {
    const coords = createTextCoordinates('SAFFRON', 1.2, 1.0);
    return coords.map(coord => new THREE.Vector3(coord.x, coord.y - 3.5, coord.z));
  }, []);

  const allCoordinates = [...pixelCoordinates, ...saffronCoordinates];

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ff8c00" />
      <pointLight position={[-10, -10, 5]} intensity={0.5} color="#ffd700" />

      <Particles textCoordinates={allCoordinates} />
    </>
  );
}

export default function ParticleText() {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        style={{
          background:
            'radial-gradient(circle at center, hsl(var(--primary) / 0.1), hsl(var(--background)))',
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}