import { useEffect, useRef } from "react";
import { useAccessibility } from "../../lib/accessibility";

/**
 * Home-page Earth scene.
 *
 * The still frame (Earth, Moon and stars) is the image supplied for the
 * design. On top of its globe we render a real orthographic globe from an
 * equirectangular texture derived from that same image, so the planet can
 * turn without distorting the continents. Rotation is limited to a slow
 * oscillation around the visible hemisphere, which keeps the photographic
 * detail while avoiding the far-side seams that a single photograph cannot
 * supply.
 *
 * The animation is decorative, hidden from assistive technology, paused when
 * off screen and disabled for visitors who prefer reduced motion.
 */

const TEXTURE_URL = "/issdc/images/earth/earth-texture.jpg";
const SCENE_URL = "/issdc/images/earth/earth-scene.jpg";
const TEXTURE_WIDTH = 2048;
const TEXTURE_HEIGHT = 1024;
const CANVAS_SIZE = 720;
const ROTATION_DEGREES = 20;
const ROTATION_PERIOD_MS = 96_000;
const FRAME_MS = 1000 / 24;

type Mapping = {
  indices: Int32Array;
  columns: Int32Array;
  rowOffsets: Int32Array;
  pixels: Uint32Array;
  image: ImageData;
  texture: Uint32Array;
};

function buildMapping(size: number): Omit<Mapping, "pixels" | "image" | "texture"> {
  const indices: number[] = [];
  const columns: number[] = [];
  const rowOffsets: number[] = [];
  const radius = size * 0.49;
  const center = size / 2;

  for (let py = 0; py < size; py += 1) {
    const y = -(py + 0.5 - center) / radius;
    for (let px = 0; px < size; px += 1) {
      const x = (px + 0.5 - center) / radius;
      const distance = x * x + y * y;
      if (distance > 1) continue;

      const z = Math.sqrt(1 - distance);
      const lon = (Math.atan2(x, z) * 180) / Math.PI;
      const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;

      indices.push(py * size + px);
      columns.push(Math.floor(((lon + 180) / 360) * TEXTURE_WIDTH));
      rowOffsets.push(Math.floor(((90 - lat) / 180) * TEXTURE_HEIGHT) * TEXTURE_WIDTH);
    }
  }

  return {
    indices: Int32Array.from(indices),
    columns: Int32Array.from(columns),
    rowOffsets: Int32Array.from(rowOffsets),
  };
}

export function RotatingEarth() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings } = useAccessibility();
  const stopMotion = settings.features["no-videos"];
  const stopMotionRef = useRef(stopMotion);
  const startRef = useRef<() => void>(() => undefined);
  const stopRef = useRef<() => void>(() => undefined);
  stopMotionRef.current = stopMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let mapping: Mapping | null = null;
    let startedAt = 0;
    let lastFrame = 0;

    const draw = (now: number) => {
      if (!mapping) return;
      const elapsed = now - startedAt;
      const angle = Math.sin((elapsed / ROTATION_PERIOD_MS) * Math.PI * 2) * ROTATION_DEGREES;
      let shift = Math.round((angle / 360) * TEXTURE_WIDTH);
      if (shift < 0) shift += TEXTURE_WIDTH;
      if (shift >= TEXTURE_WIDTH) shift -= TEXTURE_WIDTH;

      const { indices, columns, rowOffsets, pixels, image } = mapping;
      const texture = mapping.texture;
      pixels.fill(0);
      for (let i = 0; i < indices.length; i += 1) {
        let column = columns[i] + shift;
        if (column >= TEXTURE_WIDTH) column -= TEXTURE_WIDTH;
        pixels[indices[i]] = texture[rowOffsets[i] + column];
      }
      context.putImageData(image, 0, 0);
    };

    const tick = (now: number) => {
      if (!visible) {
        frame = 0;
        return;
      }
      if (now - lastFrame >= FRAME_MS) {
        lastFrame = now;
        draw(now);
      }
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!mapping || reduceMotion || stopMotionRef.current || frame !== 0) return;
      startedAt = performance.now();
      lastFrame = 0;
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    startRef.current = start;
    stopRef.current = stop;

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      const buffer = document.createElement("canvas");
      buffer.width = TEXTURE_WIDTH;
      buffer.height = TEXTURE_HEIGHT;
      const bufferContext = buffer.getContext("2d");
      if (!bufferContext) return;
      bufferContext.drawImage(image, 0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);

      const textureData = bufferContext.getImageData(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
      canvas.width = CANVAS_SIZE;
      canvas.height = CANVAS_SIZE;
      const canvasImage = context.createImageData(CANVAS_SIZE, CANVAS_SIZE);
      const mappingBase = buildMapping(CANVAS_SIZE);

      mapping = {
        ...mappingBase,
        pixels: new Uint32Array(canvasImage.data.buffer),
        image: canvasImage,
        texture: new Uint32Array(textureData.data.buffer.slice(0)),
      };

      if (reduceMotion) {
        startedAt = performance.now();
        draw(startedAt);
      } else if (visible) {
        start();
      }
    };
    image.src = TEXTURE_URL;

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      image.onload = null;
    };
  }, []);

  // The accessibility "Toggle Videos" tool also freezes the decorative globe.
  useEffect(() => {
    if (stopMotion) stopRef.current();
    else startRef.current();
  }, [stopMotion]);

  return (
    <div className="earth-backdrop" aria-hidden="true">
      <img className="earth-scene" src={SCENE_URL} alt="" draggable={false} />
      <div className="earth-globe">
        <canvas ref={canvasRef} className="earth-canvas" />
        <div className="earth-shade" />
      </div>
      <div className="earth-atmosphere" />
    </div>
  );
}
