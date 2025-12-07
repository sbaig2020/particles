import { ParticleConfig, ParticleShape } from './types';

export const DEFAULT_CONFIG: ParticleConfig = {
  speed: 0.5,
  noiseStrength: 0.2,
  count: 3000,
  colors: ['#00ffff', '#ff00ff', '#ffffff'],
  size: 0.1,
  shape: ParticleShape.SPHERE,
  movementPattern: 0
};

export const MOVEMENT_PATTERNS = {
  FLOAT: 0,
  VORTEX: 1,
  EXPLOSION: 2,
  WAVE: 3,
  GALAXY: 4
};