'use client';

import { useEffect, useRef } from 'react';
import styles from './thai.module.css';

/** Snow drifting through the library, on its own canvas so the pictures under it never redraw. Still for reduced motion. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ink = canvas.getContext('2d');
    if (!ink) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flakes = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), size: 0.6 + Math.random() * 1.7, speed: 0.02 + Math.random() * 0.045, sway: Math.random() * 6.3, light: 0.25 + Math.random() * 0.45 }));
    let frame = 0;
    const draw = (time: number) => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      const [width, height] = [Math.round(w * scale), Math.round(h * scale)];
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      ink.setTransform(scale, 0, 0, scale, 0, 0);
      ink.clearRect(0, 0, w, h);
      ink.fillStyle = '#eaf6ff';
      for (const f of flakes) {
        ink.globalAlpha = f.light;
        ink.beginPath();
        ink.arc((f.x + Math.sin(time / 1700 + f.sway) * 0.008) * w, ((f.y + (time / 1000) * f.speed) % 1) * h, f.size, 0, 6.3);
        ink.fill();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} className={styles.snow} aria-hidden="true" />;
}
