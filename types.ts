export enum ParticleShape {
  SPHERE = 'SPHERE',
  CUBE = 'CUBE',
  TETRAHEDRON = 'TETRAHEDRON'
}

export interface ParticleConfig {
  /** Speed of particle movement (0.1 to 5.0) */
  speed: number;
  /** Randomness/Chaos factor (0.0 to 2.0) */
  noiseStrength: number;
  /** Total number of particles (1000 to 20000) */
  count: number;
  /** Array of hex color codes for the gradient */
  colors: string[];
  /** Size of individual particles */
  size: number;
  /** Shape geometry */
  shape: ParticleShape;
  /** 0 = floating, 1 = vortex, 2 = explosion */
  movementPattern: number; 
}

export interface AIResponse {
  config: ParticleConfig;
  thought: string;
}