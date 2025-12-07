import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { ParticleConfig, ParticleShape } from '../types';
import { MOVEMENT_PATTERNS } from '../constants';

// Reusable geometry to save memory
// We use a lower poly sphere for performance since we have 1000s of them
const sphereGeo = new THREE.SphereGeometry(1, 8, 8);
const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
const tetraGeo = new THREE.TetrahedronGeometry(1);

// Generate a high-quality star glow texture
const getStarTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const centerX = 32;
    const centerY = 32;
    const radius = 32;
    
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    
    // Intense white hot core
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)'); 
    // Slight yellow/warm tint
    gradient.addColorStop(0.15, 'rgba(255, 253, 220, 0.9)'); 
    // Soft halo
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.2)'); 
    // Fade out
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

interface ParticlesProps {
  config: ParticleConfig;
  mousePos: React.MutableRefObject<THREE.Vector2>;
}

const Particles: React.FC<ParticlesProps> = ({ config, mousePos }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();

  // Initialize particle data
  const count = config.count;
  const starTexture = useMemo(() => getStarTexture(), []);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Create stable random attributes for every particle
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 20000; i++) { // Max buffer size
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const xFactor = -50 + Math.random() * 100;
      const yFactor = -50 + Math.random() * 100;
      const zFactor = -50 + Math.random() * 100;
      
      // Galaxy Physics Params
      // Use exponential distribution for radius to create a dense galactic core
      // Math.random() * Math.random() pulls numbers towards 0
      const rRandom = Math.random(); 
      const radius = rRandom * rRandom * 40 + 0.5; 
      
      const arm = i % 4; 
      const branchOffset = (Math.random() - 0.5) * 2;
      
      // Star Size (Power Law)
      // Most stars are small (dust/dwarfs), few are massive giants
      const sizeRandom = Math.random();
      let sizeFactor = 1.0;
      if (sizeRandom > 0.98) sizeFactor = 5.0; // Super Giants
      else if (sizeRandom > 0.9) sizeFactor = 2.5; // Bright Stars
      else sizeFactor = 0.7; // Average/Dwarfs
      
      temp.push({ 
        t, factor, speed, xFactor, yFactor, zFactor, 
        radius, arm, branchOffset, sizeFactor
      });
    }
    return temp;
  }, []);

  const colorArray = useMemo(() => {
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      let r, g, b;

      if (config.movementPattern === MOVEMENT_PATTERNS.GALAXY) {
         // STELLAR CLASSIFICATION COLORING
         // Core stars (old) -> Yellow/Orange/White
         // Spiral Arm stars (young) -> Blue/White
         // Outer edge -> Darker/Dusty
         
         const distRatio = Math.min(p.radius / 30, 1);
         
         // Base palette
         const deepCore = new THREE.Color('#ffcc99'); // Orange/Gold
         const midDisc = new THREE.Color('#ffffff');  // White
         const outerArm = new THREE.Color('#aaccff'); // Blue-ish
         
         if (distRatio < 0.2) {
            c.copy(deepCore).lerp(midDisc, distRatio * 5);
         } else {
            c.copy(midDisc).lerp(outerArm, (distRatio - 0.2) * 1.25);
         }
         
         // Random variation for realism (Red Giants, Blue Stragglers)
         const variance = Math.random();
         if (variance > 0.95) c.set('#ff5533'); // Red Giant
         else if (variance > 0.90 && distRatio > 0.5) c.set('#3366ff'); // Blue Giant in arms

         r = c.r; g = c.g; b = c.b;
      } else {
        const colorHex = config.colors[Math.floor(Math.random() * config.colors.length)];
        c.set(colorHex);
        r = c.r; g = c.g; b = c.b;
      }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }
    return colors;
  }, [config.colors, count, config.movementPattern, particles]);

  // Geometry switch
  const geometry = useMemo(() => {
    switch (config.shape) {
      case ParticleShape.CUBE: return cubeGeo;
      case ParticleShape.TETRAHEDRON: return tetraGeo;
      default: return sphereGeo;
    }
  }, [config.shape]);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();
    const { speed, noiseStrength, size, movementPattern } = config;
    
    const targetX = (mousePos.current.x * viewport.width) / 2;
    const targetY = (mousePos.current.y * viewport.height) / 2;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      let x = 0, y = 0, z = 0;

      if (movementPattern === MOVEMENT_PATTERNS.FLOAT) {
        p.t += speed * 0.01;
        x = (p.xFactor + Math.cos((time * p.speed) + p.factor) + (Math.sin(p.t * 1) * noiseStrength)) * 0.5;
        y = (p.yFactor + Math.sin((time * p.speed) + p.factor) + (Math.cos(p.t * 2) * noiseStrength)) * 0.5;
        z = (p.zFactor + Math.cos((time * p.speed) + p.factor) + (Math.sin(p.t * 3) * noiseStrength)) * 0.5;
      } else if (movementPattern === MOVEMENT_PATTERNS.VORTEX) {
        const angle = time * speed * 0.5 + p.factor;
        const radius = 5 + (i % 10) + noiseStrength * Math.sin(time);
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;
        y = (p.yFactor + Math.sin(time * 2 + p.factor) * 2) * 0.5;
      } else if (movementPattern === MOVEMENT_PATTERNS.EXPLOSION) {
        const dist = (time * speed * 5) % 50;
        const theta = p.factor;
        const phi = p.speed * 100;
        x = dist * Math.sin(phi) * Math.cos(theta);
        y = dist * Math.sin(phi) * Math.sin(theta);
        z = dist * Math.cos(phi);
      } else if (movementPattern === MOVEMENT_PATTERNS.WAVE) {
         x = (i % 100 - 50) * 0.5;
         z = (Math.floor(i / 100) - 50) * 0.5;
         y = Math.sin(x * 0.2 + time * speed) * 5 * noiseStrength;
      } else if (movementPattern === MOVEMENT_PATTERNS.GALAXY) {
         // DENSITY WAVE THEORY MOVEMENT
         const armAngle = p.arm * (Math.PI / 2); 
         const spiralAngle = -1 * Math.log(p.radius + 1) * 3.5; 
         
         // Inner stars orbit faster than outer stars
         const orbitalSpeed = speed * (3 / (p.radius + 0.5));
         const currentAngle = armAngle + spiralAngle + (time * orbitalSpeed);
         
         const spread = noiseStrength * (0.5 + p.radius * 0.05); 
         const r = p.radius + Math.sin(p.branchOffset) * spread;
         
         x = Math.cos(currentAngle) * r;
         z = Math.sin(currentAngle) * r;
         
         // Galactic Disc Thickness (Gaussian distribution on Y axis)
         // Core is thicker, edges are thinner
         const thickness = Math.max(0.2, (8 - p.radius * 0.2) * 0.3); 
         y = (p.yFactor / 40) * thickness;
      }

      // Mouse Physics
      const dx = x - targetX;
      const dy = y - targetY;
      const dz = z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (dist < 5) {
        const force = (5 - dist) / 5;
        if (movementPattern === MOVEMENT_PATTERNS.GALAXY) {
           // Black Hole Attraction
           x -= dx * force * 0.1;
           y -= dy * force * 0.1;
           z -= dz * force * 0.1;
        } else {
           // Standard Repulsion
           x += dx * force * 2;
           y += dy * force * 2;
           z += dz * force * 2;
        }
      }

      dummy.position.set(x, y, z);
      
      // Rotation (Cosmetic)
      dummy.rotation.x += speed * 0.01;
      dummy.rotation.y += speed * 0.01;
      
      // Scale Handling
      let currentScale = size;
      if (movementPattern === MOVEMENT_PATTERNS.GALAXY) {
         // Use the pre-calculated size factor to create variety (Stars vs Dust)
         currentScale = size * p.sizeFactor;
      }
      
      dummy.scale.setScalar(currentScale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const isGalaxy = config.movementPattern === MOVEMENT_PATTERNS.GALAXY;

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[geometry, undefined, count]}
      position={[0, 0, 0]}
    >
      {isGalaxy ? (
        <meshBasicMaterial
          map={starTexture}
          vertexColors
          transparent
          // Additive blending adds the color of overlapping particles
          // This creates the intense white glow in the core
          blending={THREE.AdditiveBlending} 
          depthWrite={false} // Prevents z-fighting and allows glow stacking
          opacity={0.9}
        />
      ) : (
        <meshStandardMaterial 
          vertexColors 
          toneMapped={false} 
          emissiveIntensity={2} 
          roughness={0.2}
          metalness={0.8}
        />
      )}
      <instancedBufferAttribute attach="instanceColor" args={[colorArray, 3]} />
    </instancedMesh>
  );
};

interface SceneProps {
  config: ParticleConfig;
}

const Scene: React.FC<SceneProps> = ({ config }) => {
  const mousePos = useRef(new THREE.Vector2(0, 0));

  const handleMouseMove = (event: MouseEvent) => {
    mousePos.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mousePos.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
  };

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="w-full h-full absolute inset-0 bg-black">
      <Canvas 
        // Initial camera position tilted to show spiral structure
        camera={{ position: [0, 20, 35], fov: 50 }} 
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]} 
      >
        <color attach="background" args={['#000000']} />
        
        {/* Only need lights for 3D shapes, Galaxy is self-illuminated */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
        
        <Particles config={config} mousePos={mousePos} />
        
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          maxDistance={120} 
          minDistance={1}
          autoRotate={true}
          // Slower, majestic rotation for Galaxy
          autoRotateSpeed={config.movementPattern === MOVEMENT_PATTERNS.GALAXY ? 0.3 : 1.0}
        />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};

export default Scene;