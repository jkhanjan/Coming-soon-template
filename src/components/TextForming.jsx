import { useRef, useMemo, useCallback, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Memoize text coordinate creation to avoid recalculation
const createTextCoordinates = (() => {
  const cache = new Map();
  
  return (text, fontSize = 1, spacing = 0.8) => {
    const key = `${text}-${fontSize}-${spacing}`;
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const coordinates = [];
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = 2048;
    canvas.height = 1102;

    context.fillStyle = "white";
    context.font = `${fontSize * 110}px Arial Black`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const step = 3;
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const index = (y * canvas.width + x) * 4;
        const alpha = data[index + 3];

        if (alpha > 100) {
          const xPos = (x - canvas.width / 2) * 0.012 * spacing;
          const yPos = -(y - canvas.height / 2) * 0.012 * spacing;
          coordinates.push(
            new THREE.Vector3(xPos, yPos, Math.random() * 0.2 - 0.1)
          );
        }
      }
    }

    cache.set(key, coordinates);
    return coordinates;
  };
})();

function Particles({ textCoordinates }) {
  const meshRef = useRef();
  const { viewport, camera } = useThree();
  const [mouseState, setMouseState] = useState({ x: 0, y: 0, active: false });

  const particleCount = textCoordinates.length;

  // Mouse event handlers with smooth tracking
  useEffect(() => {
    const handleMouseMove = (event) => {
      const rect = event.target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      setMouseState({ x, y, active: true });
    };

    const handleMouseOut = () => {
      setMouseState(prev => ({ ...prev, active: false }));
    };

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseout', handleMouseOut);
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseout', handleMouseOut);
      }
    };
  }, []);

  // Pre-calculate and memoize particle data and reusable objects
  const { particles, matrices, colors } = useMemo(() => {
    const particlesData = [];
    const matricesArray = [];
    const colorsArray = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 1.5;
      const startX = Math.cos(angle) * radius;
      const startY = -viewport.height * 3 + Math.sin(angle) * radius * 0.3;
      const startZ = Math.sin(angle) * radius * 0.2;

      particlesData.push({
        startPosition: new THREE.Vector3(startX, startY, startZ),
        targetPosition: textCoordinates[i].clone(),
        currentPosition: new THREE.Vector3(startX, startY, startZ),
        originX: textCoordinates[i].x,
        originY: textCoordinates[i].y,
        x: textCoordinates[i].x,
        y: textCoordinates[i].y,
        vx: 0,
        vy: 0,
        speed: 0.15 + Math.random() * 0.1,
        size: 0.008 + Math.random() * 0.012,
        baseColor: new THREE.Color().setHSL(
          0.08 + Math.random() * 0.08,
          0.9 + Math.random() * 0.1,
          0.6 + Math.random() * 0.3
        ),
        floatOffset: Math.random() * 0.05,
        cosOffset: Math.random() * 0.03,
        glowOffset: Math.random() * 0.2,
        // Smooth mouse interaction properties (matching canvas component)
        isDead: false,
        isHidden: false,
        // Enhanced smooth physics properties
        friction: 0.85, // Slightly reduced for smoother movement
        ease: 0.02, // Reduced for gentler return to origin
        maxVelocity: 0.5, // Limit maximum velocity for stability
      });

      matricesArray.push(new THREE.Matrix4());
      colorsArray.push(new THREE.Color());
    }

    return { 
      particles: particlesData, 
      matrices: matricesArray, 
      colors: colorsArray 
    };
  }, [particleCount, textCoordinates, viewport]);

  // Optimize frame loop with smooth mouse interaction
  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.elapsedTime;
    let matrixNeedsUpdate = false;
    let colorNeedsUpdate = false;

    // Convert mouse position to world coordinates
    const mouseWorldX = mouseState.x * viewport.width * 0.5;
    const mouseWorldY = mouseState.y * viewport.height * 0.5;

    // Constants for smooth interaction (matching canvas component behavior)
    const mouseForce = 800; // Force strength
    const noise = 0.3; // Random noise for natural movement
    const gravityFactor = 0.9; // Damping factor

    for (let i = 0; i < particleCount; i++) {
      const particle = particles[i];
      const progress = Math.min(time * particle.speed, 1);

      if (progress > 0) {
        const easeProgress = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        // Initial formation animation
        particle.currentPosition.lerpVectors(
          particle.startPosition,
          particle.targetPosition,
          easeProgress
        );

        if (progress >= 0.9) {
          particle.x = particle.currentPosition.x;
          particle.y = particle.currentPosition.y;

          // Calculate forces toward origin with improved precision (from canvas component)
          const dx = particle.originX - particle.x + (Math.random() - 0.5) * noise;
          const dy = particle.originY - particle.y + (Math.random() - 0.5) * noise;
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Improved force calculation for better repositioning
          let force;
          if (distance < 0.05) {
            // When very close to origin, use stronger force with distance-based scaling
            force = 0.1 * (distance / 0.05);
          } else {
            // Normal force for farther particles
            force = 0.02 * distance;
          }

          if (distance > 0) {
            particle.vx += (dx / distance) * force * 0.1;
            particle.vy += (dy / distance) * force * 0.1;
          }

          // Smooth mouse interaction - focused on single letter area
          if (mouseState.active) {
            const mdx = particle.x - mouseWorldX;
            const mdy = particle.y - mouseWorldY;
            const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

            if (mdist > 0 && mdist < 0.8) { // Much smaller radius for single letter focus
              const mforce = mouseForce / (mdist * 1000); // Scale down for Three.js coordinates
              particle.vx += (mdx / mdist) * mforce * 0.1;
              particle.vy += (mdy / mdist) * mforce * 0.1;
            }
          }

          // Improved damping - stronger when close to origin for better settling
          let dampingFactor = gravityFactor;
          if (!mouseState.active && distance < 0.1) {
            // Apply stronger damping when close to origin and mouse is not active
            dampingFactor = Math.max(0.8, gravityFactor);
          }

          particle.vx *= dampingFactor;
          particle.vy *= dampingFactor;

          // Limit velocity to prevent instability
          const currentVelocity = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
          if (currentVelocity > particle.maxVelocity) {
            const scale = particle.maxVelocity / currentVelocity;
            particle.vx *= scale;
            particle.vy *= scale;
          }

          // Snap to origin if very close and moving slowly
          if (!mouseState.active && distance < 0.01 && 
              Math.abs(particle.vx) < 0.001 && Math.abs(particle.vy) < 0.001) {
            particle.x = particle.originX;
            particle.y = particle.originY;
            particle.vx = 0;
            particle.vy = 0;
          } else {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
          }

          // Apply the calculated position back to currentPosition
          particle.currentPosition.x = particle.x;
          particle.currentPosition.y = particle.y;

          // Add subtle floating animation
          particle.currentPosition.y += Math.sin(time * 1.5 + particle.floatOffset) * 0.06;
          particle.currentPosition.x += Math.cos(time * 1.2 + particle.cosOffset) * 0.01;
        }

        const scale = particle.size * Math.min(progress * 2, 1);
        const matrix = matrices[i];
        matrix.makeScale(scale, scale, scale);
        matrix.setPosition(particle.currentPosition);

        const glowIntensity = 0.8 + Math.sin(time * 3 + particle.glowOffset) * 0.2;
        const color = colors[i];
        color.copy(particle.baseColor).multiplyScalar(glowIntensity);

        meshRef.current.setMatrixAt(i, matrix);
        meshRef.current.setColorAt(i, color);

        matrixNeedsUpdate = true;
        colorNeedsUpdate = true;
      }
    }

    // Batch update flags
    if (matrixNeedsUpdate) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (colorNeedsUpdate && meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial transparent opacity={0.95} />
    </instancedMesh>
  );
}

const Scene = () => {
  const allCoordinates = useMemo(() => {
    const pixelCoords = createTextCoordinates("PORTAL LOADING", 0.9, 1.0)
      .map(coord => new THREE.Vector3(coord.x, coord.y + 1.5, coord.z));
    
    const saffronCoords = createTextCoordinates("", 1.2, 1.0)
      .map(coord => new THREE.Vector3(coord.x, coord.y + 1.5 - 1.8, coord.z));
    
    return [...pixelCoords, ...saffronCoords];
  }, []);

  return (
    <>
      <Particles textCoordinates={allCoordinates} />
    </>
  );
};

export default function ParticleText() {
  return <Scene />;
}