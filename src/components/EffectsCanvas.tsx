import { useEffect, useRef, useState } from 'react';
import { EffectType, SnowflakeParticle, BalloonParticle } from '../types';

interface EffectsCanvasProps {
  activeEffect: EffectType;
  spawningActive: boolean;
}

const BALLOON_PALETTE = [
  { name: 'Radiant Crimson', color: 'rgb(244, 63, 94)', highlight: 'rgb(255, 150, 170)' },
  { name: 'Vibrant Amethyst', color: 'rgb(139, 92, 246)', highlight: 'rgb(210, 180, 255)' },
  { name: 'Electric Cyan', color: 'rgb(6, 182, 212)', highlight: 'rgb(200, 250, 255)' },
  { name: 'Emerald Velvet', color: 'rgb(16, 185, 129)', highlight: 'rgb(160, 255, 210)' },
  { name: 'Warm Amber', color: 'rgb(245, 158, 11)', highlight: 'rgb(255, 230, 160)' },
  { name: 'Hot Magenta', color: 'rgb(236, 72, 153)', highlight: 'rgb(255, 180, 220)' },
  { name: 'Gold Satin', color: 'rgb(212, 175, 55)', highlight: 'rgb(255, 236, 179)' },
];

export default function EffectsCanvas({ activeEffect, spawningActive }: EffectsCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Keep references for animation state to avoid closure issues in the frame loop
  const effectRef = useRef<EffectType>(activeEffect);
  const spawningRef = useRef<boolean>(spawningActive);
  const snowflakesRef = useRef<SnowflakeParticle[]>([]);
  const balloonsRef = useRef<BalloonParticle[]>([]);
  const particleIdCounterRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Sync state parameters with mutable refs for tick safety
  useEffect(() => {
    effectRef.current = activeEffect;
  }, [activeEffect]);

  useEffect(() => {
    spawningRef.current = spawningActive;
  }, [spawningActive]);

  // Fast fade out of particles if the effect is completely stopped/changed
  useEffect(() => {
    if (activeEffect === 'none') {
      snowflakesRef.current = [];
      balloonsRef.current = [];
    }
  }, [activeEffect]);

  // Responsive Canvas Setup via ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let resizeTimer: NodeJS.Timeout;
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      
      // Debounce slightly to minimize layout thrashing on active window resizes
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setDimensions({ width, height });
      }, 50);
    });

    resizeObserver.observe(container);

    // Initial sizing
    const rect = container.getBoundingClientRect();
    setDimensions({ width: rect.width, height: rect.height });

    return () => {
      resizeObserver.unobserve(container);
      resizeObserver.disconnect();
      clearTimeout(resizeTimer);
    };
  }, []);

  // Set up the main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let lastTime = performance.now();

    const spawnSnowflake = (width: number) => {
      const size = 15 + Math.random() * 12; // Slightly larger, highly visible snowflakes (15px - 27px)
      particleIdCounterRef.current += 1;
      return {
        id: particleIdCounterRef.current,
        x: Math.random() * width,
        y: -30, // Spawn just above the screen
        size,
        speedY: 1.6 + Math.random() * 1.8, // Slightly faster, active descent
        swaySpeed: 0.015 + Math.random() * 0.018,
        swayAmplitude: 15 + Math.random() * 25,
        swayOffset: Math.random() * Math.PI * 2,
        opacity: 0.9 + Math.random() * 0.1, // Full high opacity visibility
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.025,
      };
    };

    const spawnBalloon = (width: number, height: number) => {
      // Pick random color scheme
      const colorScheme = BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
      const aspect = 1.25; // standard balloon height-to-width ratio
      const widthSize = 28 + Math.random() * 10; // Medium balloons (28px - 38px width)
      particleIdCounterRef.current += 1;

      return {
        id: particleIdCounterRef.current,
        x: Math.random() * width,
        y: height + 60, // Spawn just below screen bottom
        width: widthSize,
        height: widthSize * aspect,
        speedY: -(1.6 + Math.random() * 1.2), // Elevates upwards
        swaySpeed: 0.01 + Math.random() * 0.01,
        swayAmplitude: 15 + Math.random() * 25,
        swayOffset: Math.random() * Math.PI * 2,
        color: colorScheme.color,
        opacity: 0.9 + Math.random() * 0.1,
        stringLength: 50 + Math.random() * 25,
        angle: (Math.random() - 0.5) * 0.15,
        isNodding: Math.random() > 0.4,
        nodSpeed: 0.02 + Math.random() * 0.03,
      };
    };

    const runSimulationLoop = (timeNow: number) => {
      const currentWidth = canvas.width;
      const currentHeight = canvas.height;
      if (currentWidth === 0 || currentHeight === 0) {
        animationFrameRef.current = requestAnimationFrame(runSimulationLoop);
        return;
      }

      const delta = timeNow - lastTime;
      lastTime = timeNow;

      // 1. Spawning Logic
      if (spawningRef.current) {
        if (effectRef.current === 'snowflakes') {
          // Extremely dense blizzard flurry: spawn up to 480 particles super fast
          if (Math.random() < 0.65 && snowflakesRef.current.length < 480) {
            snowflakesRef.current.push(spawnSnowflake(currentWidth));
          }
        } else if (effectRef.current === 'balloons') {
          // Dense floating cluster: spawn up to 120 particles fast
          if (Math.random() < 0.24 && balloonsRef.current.length < 120) {
            balloonsRef.current.push(spawnBalloon(currentWidth, currentHeight));
          }
        }
      }

      // Clear the canvas cleanly
      ctx.clearRect(0, 0, currentWidth, currentHeight);

      // 2. Physics & Draw Snowflakes
      if (snowflakesRef.current.length > 0) {
        snowflakesRef.current = snowflakesRef.current.filter((flake) => {
          // Simple descent
          flake.y += flake.speedY;
          flake.rotation += flake.rotationSpeed;
          
          // Horizontal sway
          const currentSway = Math.sin(flake.swayOffset + timeNow * flake.swaySpeed) * flake.swayAmplitude;
          const renderX = flake.x + currentSway;

          // Gentle fade-out if effect is stopped and particle is in transition
          if (!spawningRef.current) {
            flake.opacity -= 0.005; // slowly dissolve
          }

          if (flake.y > currentHeight + 30 || flake.opacity <= 0) {
            return false; // delete
          }

          // Render high-end glowing pink crystal snowflake
          ctx.save();
          
          // Glowing shadow properties for maximum brightness
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(236, 72, 153, 0.95)';
          
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 105, 180, ${flake.opacity})`; // Hot pink
          ctx.lineWidth = Math.max(2.0, flake.size / 8.5); // Thicker lines for visibility
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          const radius = flake.size / 2;

          for (let branch = 0; branch < 6; branch++) {
            const angle = (branch * Math.PI) / 3 + flake.rotation;
            const targetX = renderX + Math.cos(angle) * radius;
            const targetY = flake.y + Math.sin(angle) * radius;

            // Primary branch
            ctx.moveTo(renderX, flake.y);
            ctx.lineTo(targetX, targetY);

            // Side spurs (snowflake spikes)
            const spurs = 2;
            for (let s = 1; s <= spurs; s++) {
              const fraction = s / (spurs + 1);
              const sprX = renderX + Math.cos(angle) * radius * fraction;
              const sprY = flake.y + Math.sin(angle) * radius * fraction;

              const sprAngle1 = angle + Math.PI / 4;
              const sprAngle2 = angle - Math.PI / 4;
              const sprLen = radius * 0.28;

              ctx.moveTo(sprX, sprY);
              ctx.lineTo(sprX + Math.cos(sprAngle1) * sprLen, sprY + Math.sin(sprAngle1) * sprLen);
              ctx.moveTo(sprX, sprY);
              ctx.lineTo(sprX + Math.cos(sprAngle2) * sprLen, sprY + Math.sin(sprAngle2) * sprLen);
            }
          }
          ctx.stroke();

          // High visibility center ring
          ctx.beginPath();
          ctx.arc(renderX, flake.y, radius * 0.22, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 230, 240, ${flake.opacity * 0.95})`; // bright core
          ctx.fillStyle = `rgba(236, 72, 153, ${flake.opacity * 0.8})`; // fuchsia core fill
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();

          ctx.restore();

          return true;
        });
      }

      // 3. Physics & Draw Balloons
      if (balloonsRef.current.length > 0) {
        balloonsRef.current = balloonsRef.current.filter((bal) => {
          // Elevates up
          bal.y += bal.speedY;

          // Gentle horizontal float
          const currentSway = Math.sin(bal.swayOffset + timeNow * bal.swaySpeed) * bal.swayAmplitude;
          const renderX = bal.x + currentSway;

          // Micro nod rotation
          let renderAngle = bal.angle;
          if (bal.isNodding) {
            renderAngle += Math.sin(timeNow * bal.nodSpeed) * 0.08;
          }

          // Gentle fade-out if active spawning ended
          if (!spawningRef.current) {
            bal.opacity -= 0.006;
          }

          if (bal.y < -bal.height - 100 || bal.opacity <= 0) {
            return false; // remove
          }

          // Render Balloon
          ctx.save();
          ctx.translate(renderX, bal.y);
          ctx.rotate(renderAngle);

          // Render String (draw string first so it layers behind balloon body)
          ctx.beginPath();
          ctx.strokeStyle = `rgba(115, 128, 142, ${bal.opacity * 0.4})`;
          ctx.lineWidth = 1.3;
          ctx.moveTo(0, bal.height / 2);

          // Elegant waving string path
          const stringSway = Math.sin(timeNow * 0.007 + bal.id) * 8;
          ctx.bezierCurveTo(
            -5, bal.height / 2 + bal.stringLength * 0.33,
            stringSway, bal.height / 2 + bal.stringLength * 0.66,
            stringSway * 0.5, bal.height / 2 + bal.stringLength
          );
          ctx.stroke();

          // Render balloon tiny knot at bottom base
          ctx.beginPath();
          ctx.fillStyle = `rgba(${extractRGB(bal.color)}, ${bal.opacity})`;
          const knotSize = 5;
          ctx.moveTo(0, bal.height / 2);
          ctx.lineTo(-knotSize, bal.height / 2 + knotSize);
          ctx.lineTo(knotSize, bal.height / 2 + knotSize);
          ctx.closePath();
          ctx.fill();

          // Create professional 3D sphere/egg radial gradient
          const highlightOffset = bal.width * 0.2;
          const grad = ctx.createRadialGradient(
            -highlightOffset, -highlightOffset, bal.width * 0.05,
            0, 0, bal.height * 0.7
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${bal.opacity * 0.95})`);
          grad.addColorStop(0.18, `rgba(${extractRGB(bal.color)}, ${bal.opacity})`);
          grad.addColorStop(0.85, `rgba(${adjustRGB(bal.color, -40)}, ${bal.opacity})`);
          grad.addColorStop(1, `rgba(${adjustRGB(bal.color, -75)}, ${bal.opacity * 0.9})`);

          // Draw the smooth oval-egg balloon body
          ctx.beginPath();
          ctx.fillStyle = grad;
          ctx.ellipse(0, 0, bal.width / 2, bal.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Subtle reflection shine detail on top left edge
          ctx.beginPath();
          ctx.ellipse(
            -bal.width * 0.16, 
            -bal.height * 0.16, 
            bal.width * 0.1, 
            bal.height * 0.14, 
            -Math.PI / 5, 
            0, 
            Math.PI * 2
          );
          ctx.fillStyle = `rgba(255, 255, 255, ${bal.opacity * 0.35})`;
          ctx.fill();

          ctx.restore();
          return true;
        });
      }

      animationFrameRef.current = requestAnimationFrame(runSimulationLoop);
    };

    animationFrameRef.current = requestAnimationFrame(runSimulationLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [dimensions]);

  // Utility to grab pure RGB values from standard "rgb(r, g, b)"
  const extractRGB = (rgbStr: string): string => {
    const match = rgbStr.match(/\d+,\s*\d+,\s*\d+/);
    return match ? match[0] : '200, 200, 200';
  };

  // Utility to darken/lighten rgb color channel values
  const adjustRGB = (rgbStr: string, amount: number): string => {
    const channels = rgbStr.match(/\d+/g);
    if (!channels || channels.length < 3) return rgbStr;
    const r = Math.min(255, Math.max(0, parseInt(channels[0]) + amount));
    const g = Math.min(255, Math.max(0, parseInt(channels[1]) + amount));
    const b = Math.min(255, Math.max(0, parseInt(channels[2]) + amount));
    return `${r}, ${g}, ${b}`;
  };

  return (
    <div
      id="canvas-stage-wrapper"
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-10"
    >
      <canvas
        id="effects-canvas"
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="w-full h-full block pointer-events-none"
      />
    </div>
  );
}
