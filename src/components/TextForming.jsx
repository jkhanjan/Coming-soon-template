import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function createTextCoordinates(text, fontSize = 1, spacing = 0.8) {
  const coordinates = [];
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = 624;
  canvas.height = 256;

  context.fillStyle = 'white';
  context.font = `bold ${fontSize * 80}px Arial Black`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const step = 6;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const index = (y * canvas.width + x) * 4;
      const alpha = data[index + 3];

      if (alpha > 100) {
        const xPos = (x - canvas.width / 2) * 0.018 * spacing;
        const yPos = -(y - canvas.height / 2) * 0.018 * spacing;
        coordinates.push(new THREE.Vector3(xPos, yPos, Math.random() * 0.2 - 0.1));
      }
    }
  }

  return coordinates;
}

function Particles({ textCoordinates }) {
  const meshRef = useRef();
  const [animationStarted, setAnimationStarted] = useState(false);
  const [mousePos, setMousePos] = useState(new THREE.Vector2());
  const [isHovering, setIsHovering] = useState(false);
  const { viewport, camera } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);

  const particleCount = textCoordinates.length;

  // Pre-calculate static values for better performance
  const { particles, matrices, colors } = useMemo(() => {
    const particlesData = [];
    const matrices = [];
    const colors = [];

    for (let i = 0; i < particleCount; i++) {
      const startX = (Math.random() - 0.5) * 12;
      const startY = (Math.random() - 0.5) * 8;
      const startZ = (Math.random() - 0.5) * 8;
      
      const ringCenterX = 0 + (Math.random() - 0.5) * 0.2;
      const ringCenterY = -1.0 + (Math.random() - 0.5) * 0.2;
      const ringCenterZ = -0.5 + (Math.random() - 0.5) * 0.2;

      // Generate random dispersion direction
      const disperseDirection = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ).normalize();

      particlesData.push({
        startPosition: new THREE.Vector3(startX, startY, startZ),
        gatherPosition: new THREE.Vector3(ringCenterX, ringCenterY, ringCenterZ),
        targetPosition: textCoordinates[i].clone(),
        currentPosition: new THREE.Vector3(startX, startY, startZ),
        disperseDirection: disperseDirection,
        disperseDistance: 1.5 + Math.random() * 2.0, // Random dispersion distance
        gatherDelay: Math.random() * 0.5,
        riseDelay: 1.0 + Math.random() * 0.8,
        gatherSpeed: 0.8 + Math.random() * 0.4,
        riseSpeed: 0.12 + Math.random() * 0.08,
        disperseSpeed: 2.0 + Math.random() * 1.0, // Speed of dispersion
        returnSpeed: 1.5 + Math.random() * 0.5, // Speed of return
        size: 0.008 + Math.random() * 0.012,
        baseColor: new THREE.Color().setHSL(
          0.08 + Math.random() * 0.08,
          0.9 + Math.random() * 0.1,
          0.6 + Math.random() * 0.3
        ),
        floatOffset: Math.random() * 0.05,
        cosOffset: Math.random() * 0.03,
        glowOffset: Math.random() * 0.2,
        // New hover-related properties
        hoverInfluence: 0, // How much this particle is affected by hover
        dispersePhase: 0, // 0 = normal, 1 = dispersing, 2 = returning
        disperseStartTime: 0,
        returnStartTime: 0
      });

      matrices.push(new THREE.Matrix4());
      colors.push(new THREE.Color());
    }

    return { particles: particlesData, matrices, colors };
  }, [particleCount, textCoordinates, viewport]);

  // Mouse move handler
  useEffect(() => {
    const handleMouseMove = (event) => {
      const rect = event.target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      setMousePos(new THREE.Vector2(x, y));
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseenter', handleMouseEnter);
      canvas.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseenter', handleMouseEnter);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setAnimationStarted(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !animationStarted) return;

    const time = state.clock.elapsedTime;
    
    // Convert mouse position to world coordinates
    raycaster.setFromCamera(mousePos, camera);
    const intersectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const mouseWorldPos = new THREE.Vector3();
    raycaster.ray.intersectPlane(intersectionPlane, mouseWorldPos);

    let matrixNeedsUpdate = false;
    let colorNeedsUpdate = false;

    for (let i = 0; i < particleCount; i++) {
      const particle = particles[i];
      
      // Calculate base animation progress
      const gatherProgress = Math.min(Math.max((time - particle.gatherDelay) * particle.gatherSpeed, 0), 1);
      const riseProgress = Math.min(Math.max((time - particle.riseDelay) * particle.riseSpeed, 0), 1);
      
      // Calculate hover influence based on distance to mouse
      const distanceToMouse = particle.targetPosition.distanceTo(mouseWorldPos);
      const hoverRadius = 1.5; // Radius of hover effect
      const newHoverInfluence = isHovering ? 
        Math.max(0, 1 - (distanceToMouse / hoverRadius)) : 0;
      
      // Determine dispersion phase
      const wasInfluenced = particle.hoverInfluence > 0.1;
      const isInfluenced = newHoverInfluence > 0.1;
      
      if (!wasInfluenced && isInfluenced) {
        // Start dispersing
        particle.dispersePhase = 1;
        particle.disperseStartTime = time;
      } else if (wasInfluenced && !isInfluenced) {
        // Start returning
        particle.dispersePhase = 2;
        particle.returnStartTime = time;
      }
      
      particle.hoverInfluence = newHoverInfluence;
      
      // Calculate position based on phase
      if (gatherProgress > 0 && riseProgress > 0.9) {
        // Only apply hover effects once particles have formed the text
        let basePosition = particle.targetPosition.clone();
        
        // Add floating effect
        const float = Math.sin(time * 1.5 + particle.floatOffset) * 0.02;
        basePosition.y += float;
        basePosition.x += Math.cos(time * 1.2 + particle.cosOffset) * 0.01;
        
        if (particle.dispersePhase === 1) {
          // Dispersing phase
          const disperseTime = time - particle.disperseStartTime;
          const disperseProgress = Math.min(disperseTime * particle.disperseSpeed, 1);
          const easeDisperse = 1 - Math.pow(1 - disperseProgress, 3); // Ease out
          
          const disperseOffset = particle.disperseDirection.clone()
            .multiplyScalar(particle.disperseDistance * easeDisperse * particle.hoverInfluence);
          
          particle.currentPosition.copy(basePosition).add(disperseOffset);
          
        } else if (particle.dispersePhase === 2) {
          // Returning phase
          const returnTime = time - particle.returnStartTime;
          const returnProgress = Math.min(returnTime * particle.returnSpeed, 1);
          const easeReturn = returnProgress < 0.5
            ? 4 * returnProgress * returnProgress * returnProgress
            : 1 - Math.pow(-2 * returnProgress + 2, 3) / 2; // Ease in-out
          
          const lastDisperseOffset = particle.disperseDirection.clone()
            .multiplyScalar(particle.disperseDistance);
          
          const currentOffset = lastDisperseOffset.clone()
            .multiplyScalar(1 - easeReturn);
          
          particle.currentPosition.copy(basePosition).add(currentOffset);
          
          if (returnProgress >= 1) {
            particle.dispersePhase = 0; // Reset to normal
          }
          
        } else {
          // Normal floating state
          particle.currentPosition.copy(basePosition);
        }
        
      } else {
        // Regular gathering and rising animation
        if (gatherProgress > 0) {
          if (riseProgress > 0) {
            const easeRiseProgress = riseProgress < 0.5
              ? 4 * riseProgress * riseProgress * riseProgress
              : 1 - Math.pow(-2 * riseProgress + 2, 4) / 2;
            
            particle.currentPosition.lerpVectors(
              particle.gatherPosition,
              particle.targetPosition,
              easeRiseProgress
            );
          } else {
            const easeGatherProgress = gatherProgress < 0.5
              ? 2 * gatherProgress * gatherProgress
              : 1 - Math.pow(-2 * gatherProgress + 2, 3) / 2;
            
            particle.currentPosition.lerpVectors(
              particle.startPosition,
              particle.gatherPosition,
              easeGatherProgress
            );
          }
        }
      }

      // Update matrix and color
      const matrix = matrices[i];
      const color = colors[i];

      const overallProgress = riseProgress > 0 ? riseProgress : gatherProgress;
      const scale = particle.size * Math.min(overallProgress * 2, 1);
      matrix.makeScale(scale, scale, scale);
      matrix.setPosition(particle.currentPosition);

      // Enhanced glow during hover
      const baseGlow = 0.8 + Math.sin(time * 3 + particle.glowOffset) * 0.3;
      const gatherGlow = gatherProgress > 0.8 && riseProgress === 0 ? 1.5 : 1.0;
      const hoverGlow = 1 + particle.hoverInfluence * 0.8; // Extra glow on hover
      const glowIntensity = baseGlow * gatherGlow * hoverGlow;
      
      color.copy(particle.baseColor).multiplyScalar(glowIntensity);
      
      // Add some color variation during hover
      if (particle.hoverInfluence > 0) {
        color.lerp(new THREE.Color(0xff6600), particle.hoverInfluence * 0.3);
      }

      meshRef.current.setMatrixAt(i, matrix);
      meshRef.current.setColorAt(i, color);
      
      matrixNeedsUpdate = true;
      colorNeedsUpdate = true;
    }

    if (matrixNeedsUpdate) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (colorNeedsUpdate && meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]} frustumCulled={true}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial transparent opacity={0.95} />
    </instancedMesh>
  );
}

export default function ParticleText() {
  const textCoordinates = useMemo(() => {
    const ringY = -1.0;
    const textOffsetY = 2.5;
    
    const pixelCoords = createTextCoordinates('PIXEL', 1.0, 1.0)
      .map(coord => new THREE.Vector3(coord.x, coord.y + ringY + textOffsetY, coord.z));
    
    const saffronCoords = createTextCoordinates('SAFFRON', 1.0, 1.0)
      .map(coord => new THREE.Vector3(coord.x, coord.y + ringY + textOffsetY - 1.5, coord.z));
    
    return [...pixelCoords, ...saffronCoords];
  }, []);
}