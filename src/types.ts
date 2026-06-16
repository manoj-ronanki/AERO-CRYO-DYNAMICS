export type EffectType = 'none' | 'snowflakes' | 'balloons';

export interface SnowflakeParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedY: number;
  swaySpeed: number;
  swayAmplitude: number;
  swayOffset: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

export interface BalloonParticle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speedY: number;
  swaySpeed: number;
  swayAmplitude: number;
  swayOffset: number;
  color: string;
  opacity: number;
  stringLength: number;
  angle: number;
  isNodding: boolean;
  nodSpeed: number;
}
