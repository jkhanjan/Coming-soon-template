
import { useRef, useEffect, useState } from 'react';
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
        const xPos = (x - canvas.width / 2) * 0.008 * spacing;
        const yPos = -(y - canvas.height / 2) * 0.008 * spacing;
        coordinates.push(new THREE.Vector3(xPos, yPos, Math.random() * 0.2 - 0.1));
      }
    }
  }
  
  return coordinates;
}

export default function ParticleText() {
  const mountRef = useRef();
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (!mountRef.current) return;
    
    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    mountRef.current.appendChild(renderer.domElement);
    
    camera.position.set(0, 0, 15);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xff8c00, 1, 100);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xffd700, 0.5, 100);
    pointLight2.position.set(-10, -10, 5);
    scene.add(pointLight2);
    
    // Create text coordinates
    const pixelCoordinates = createTextCoordinates('PIXEL', 1.0, 1.0);
    const saffronCoordinates = createTextCoordinates('SAFFRON', 1.0, 1.0).map(
      coord => new THREE.Vector3(coord.x, coord.y - 2.5, coord.z)
    );
    const allCoordinates = [...pixelCoordinates, ...saffronCoordinates];
    
    // Particle system
    const particles = [];
    const particleCount = allCoordinates.length;
    
    // Create individual particle meshes
    const particleGeometry = new THREE.SphereGeometry(0.03, 8, 6);
    const particleMaterial = new THREE.MeshBasicMaterial({ 
      transparent: true, 
      opacity: 0.95 
    });
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(particleGeometry, particleMaterial.clone());
      
      const startX = (Math.random() - 0.5) * 30;
      const startY = -20;
      const startZ = (Math.random() - 0.5) * 10;
      
      particle.position.set(startX, startY, startZ);
      particle.scale.set(0, 0, 0);
      
      // Custom properties for animation
      particle.userData = {
        startPosition: new THREE.Vector3(startX, startY, startZ),
        targetPosition: allCoordinates[i].clone(),
        delay: Math.random() * 1,
        speed: 0.025 + Math.random() * 0.035,
        size: 0.5 + Math.random() * 0.8,
        color: new THREE.Color().setHSL(
          0.08 + Math.random() * 0.08,
          0.9 + Math.random() * 0.1,
          0.6 + Math.random() * 0.3
        )
      };
      
      particle.material.color.copy(particle.userData.color);
      particles.push(particle);
      scene.add(particle);
    }
    
    // Mouse controls
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;
    let isMouseDown = false;
    
    const handleMouseMove = (event) => {
      if (!isMouseDown) return;
      
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
      
      targetRotationX = mouseY * 0.5;
      targetRotationY = mouseX * 0.5;
    };
    
    const handleMouseDown = (event) => {
      isMouseDown = true;
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    
    const handleMouseUp = () => {
      isMouseDown = false;
    };
    
    const handleWheel = (event) => {
      camera.position.z += event.deltaY * 0.01;
      camera.position.z = Math.max(5, Math.min(30, camera.position.z));
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('wheel', handleWheel);
    
    // Animation
    const clock = new THREE.Clock();
    let animationStarted = false;
    
    setTimeout(() => {
      animationStarted = true;
      setIsLoading(false);
    }, 100);
    
    const animate = () => {
      requestAnimationFrame(animate);
      
      const time = clock.getElapsedTime();
      
      // Update camera rotation
      currentRotationX += (targetRotationX - currentRotationX) * 0.05;
      currentRotationY += (targetRotationY - currentRotationY) * 0.05;
      
      const radius = camera.position.z;
      camera.position.x = Math.sin(currentRotationY) * radius;
      camera.position.y = Math.sin(currentRotationX) * radius;
      camera.lookAt(0, 0, 0);
      
      // Animate particles
      if (animationStarted) {
        particles.forEach((particle, i) => {
          const userData = particle.userData;
          const progress = Math.min((time - userData.delay) * userData.speed, 1);
          
          if (progress > 0) {
            // Easing function
            const easeProgress = progress < 0.5 
              ? 2 * progress * progress 
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            
            // Update position
            particle.position.lerpVectors(
              userData.startPosition,
              userData.targetPosition,
              easeProgress
            );
            
            // Add floating motion when in position
            if (progress >= 0.9) {
              const floatY = Math.sin(time * 1.5 + i * 0.05) * 0.02;
              const floatX = Math.cos(time * 1.2 + i * 0.03) * 0.01;
              particle.position.y += floatY;
              particle.position.x += floatX;
            }
            
            // Update scale
            const scale = userData.size * Math.min(progress * 2, 1);
            particle.scale.set(scale, scale, scale);
            
            // Update color with glow effect
            const glowIntensity = 0.8 + Math.sin(time * 3 + i * 0.2) * 0.3;
            particle.material.color.copy(userData.color).multiplyScalar(glowIntensity);
          }
        });
      }
      
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      particles.forEach(particle => {
        scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
      });
      
      renderer.dispose();
    };
  }, []);
  
  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      <div 
        ref={mountRef} 
        className="w-full h-full"
        style={{
          background: 'radial-gradient(circle at center, rgba(255, 140, 0, 0.1), black)'
        }}
      />
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="text-orange-400 text-xl animate-pulse">
            Loading particles...
          </div>
        </div>
      )}
      
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <p className="text-gray-400 text-sm animate-pulse">
          Click and drag to rotate • Scroll to zoom
        </p>
      </div>
    </div>
  );
}