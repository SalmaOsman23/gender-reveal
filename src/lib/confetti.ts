/**
 * Canvas confetti. A single canvas is mounted by <ConfettiLayer />; the rest of
 * the app just calls burst() and rain() with a palette.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rot: number;
  spin: number;
  gravity: number;
  sway: number;
  phase: number;
  round: boolean;
  /** performance.now() when it spawned, used as a hard lifetime cap. */
  bornAt: number;
}

export interface BurstOptions {
  count?: number;
  /** Initial speed in px/s. */
  power?: number;
  /** Radians of fan around straight up. */
  spread?: number;
  size?: number;
  colors?: string[];
}

const BOY_COLORS = ['#37A6EE', '#7FD3FF', '#FFC93C', '#FFFFFF', '#34D399'];
const GIRL_COLORS = ['#FF5C8A', '#FFB3CE', '#FFC93C', '#FFFFFF', '#9B5DE5'];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let frame: number | null = null;
let lastTime = 0;
let dpr = 1;
/** performance.now() of the last drawn frame; the watchdog compares against it. */
let lastFrameAt = 0;
let stalledRestarts = 0;
let paused = false;
let watchdog: number | null = null;

/**
 * Hard cap on how long one piece can live. The off-screen test below is the
 * normal exit; this is the backstop for a frame that stalled mid-flight (a
 * backgrounded phone, a throttled tab), so nothing is left painted on screen.
 */
const MAX_LIFE_MS = 7000;

/**
 * iOS can drop a queued animation-frame callback when the page is frozen (app
 * switch, screen lock, tab suspended) without ever firing visibilitychange.
 * The loop is then dead while the canvas keeps the last frame painted, which
 * looks exactly like confetti that never goes away. This timer notices the
 * stall, tries to restart the loop once, and wipes the canvas if the loop
 * really is gone.
 */
const WATCHDOG_MS = 800;

function startWatchdog(): void {
  if (watchdog !== null) return;
  watchdog = window.setInterval(() => {
    if (!ctx || paused || particles.length === 0) return;
    if (performance.now() - lastFrameAt < WATCHDOG_MS * 1.5) {
      stalledRestarts = 0;
      return;
    }
    if (stalledRestarts >= 2) {
      stalledRestarts = 0;
      stop();
      return;
    }
    stalledRestarts += 1;
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }, WATCHDOG_MS);
}

function stopWatchdog(): void {
  if (watchdog !== null) {
    window.clearInterval(watchdog);
    watchdog = null;
  }
}

export function attachCanvas(element: HTMLCanvasElement | null): void {
  canvas = element;
  ctx = element ? element.getContext('2d') : null;
  particles = [];
  if (element) {
    resizeCanvas();
    lastFrameAt = performance.now();
    startWatchdog();
  } else {
    stopWatchdog();
  }
}

export function resizeCanvas(): void {
  if (!canvas) return;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}

export function palette(pick: 'boy' | 'girl'): string[] {
  return pick === 'boy' ? BOY_COLORS : GIRL_COLORS;
}

function push(particle: Particle): void {
  if (particles.length < 900) particles.push(particle);
}

function create(x: number, y: number, vx: number, vy: number, colors: string[], size: number): Particle {
  return {
    x,
    y,
    vx,
    vy,
    w: size * (0.6 + Math.random() * 0.8),
    h: size * (1.1 + Math.random() * 1.3),
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.5,
    gravity: 900 + Math.random() * 500,
    sway: 1 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
    round: Math.random() < 0.25,
    bornAt: performance.now(),
  };
}

export function burst(x: number, y: number, options: BurstOptions = {}): void {
  if (!ctx) return;
  const colors = options.colors ?? BOY_COLORS;
  const count = options.count ?? 60;
  const spread = options.spread ?? 2.1;
  const power = options.power ?? 700;

  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const speed = power * (0.45 + Math.random() * 0.85);
    push(create(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, colors, options.size ?? 9));
  }
  start();
}

/** Slow fall from above the viewport, for the long celebration. */
export function rain(colors: string[], count = 80): void {
  if (!ctx) return;
  for (let i = 0; i < count; i += 1) {
    push(
      create(
        Math.random() * window.innerWidth,
        -30 - Math.random() * 200,
        (Math.random() - 0.5) * 90,
        120 + Math.random() * 180,
        colors,
        10,
      ),
    );
  }
  start();
}

function start(): void {
  paused = false;
  if (frame !== null) {
    // iOS suspends requestAnimationFrame while the page is hidden. If the
    // stored id is stale the loop is dead, and the canvas would keep whatever
    // was last drawn on it forever. Treat a long gap as a dead loop.
    if (performance.now() - lastTime < 1000) return;
    frame = null;
  }
  lastTime = 0;
  frame = requestAnimationFrame(loop);
}

/** Stops drawing without throwing the particles away; used while hidden. */
export function pause(): void {
  paused = true;
  if (frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
  }
  lastTime = 0;
}

/** Picks the celebration back up after the page becomes visible again. */
export function resume(): void {
  paused = false;
  if (particles.length > 0) {
    lastFrameAt = performance.now();
    start();
  }
}

/**
 * Called on any sign of life after the page was suspended (a tap, a key, the
 * tab coming back). If the animation loop died while the page was frozen, the
 * canvas is still showing its last frame; wipe it. If the loop is alive, leave
 * the celebration running.
 */
export function reviveOrWipe(): void {
  if (!ctx) return;
  if (particles.length === 0) {
    wipe();
    return;
  }
  if (performance.now() - lastFrameAt > 1000) {
    stop();
    return;
  }
  if (frame === null) {
    paused = false;
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }
}

/** Ends the celebration now and wipes the canvas. */
export function stop(): void {
  paused = true;
  particles = [];
  if (frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
  }
  lastTime = 0;
  stalledRestarts = 0;
  wipe();
}

/** Clears every painted pixel without touching the particle list. */
function wipe(): void {
  if (!ctx || !canvas) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function loop(time: number): void {
  if (!ctx || !canvas) {
    frame = null;
    return;
  }
  lastFrameAt = performance.now();
  if (lastTime === 0) lastTime = time;
  const dt = Math.min(0.05, (time - lastTime) / 1000);
  lastTime = time;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.vy += p.gravity * dt;
    p.vx *= 0.995;
    p.x += p.vx * dt + Math.sin(p.phase + time / 420) * p.sway * dt * 60;
    p.y += p.vy * dt;
    p.rot += p.spin;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.round) {
      ctx.beginPath();
      ctx.arc(0, 0, p.w * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();

    const expired = time - p.bornAt > MAX_LIFE_MS;
    if (expired || p.y > window.innerHeight + 80 || p.x < -120 || p.x > window.innerWidth + 120) {
      particles.splice(i, 1);
    }
  }

  if (particles.length > 0) {
    frame = requestAnimationFrame(loop);
  } else {
    frame = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}
