export type InteractionMode = 'repulse' | 'attract' | 'none';

export interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export interface ShootingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  size: number;
  color: string;
}

// State that must survive the engine being restarted (theme change, pause).
export interface StarfieldState {
  stars: Star[];
  shootingStars: ShootingStar[];
  mouse: { x: number; y: number; clickBurst: boolean };
  w: number;
  h: number;
  clock: number;
  seededMobile: boolean | null;
}

export interface StarfieldOptions {
  state: StarfieldState;
  getMode: () => InteractionMode;
  mobileQuery: string;
  paused: boolean;
  rgb: string;
  background: string;
  starCount: number;
  maxSpeed: number;
  connectDistance: number;
  twinkle: boolean;
  shootingStarFrequency: number;
  onReseed: () => void;
}

const FRAME_MS = 1000 / 60;
const LINK_LEVELS = 5;
const MOUSE_RADIUS = 150;
const BURST_RADIUS = 300;
const METEOR_RADIUS = 80;
// Forward neighbours only, so that every pair of cells is visited once.
const NEIGHBOURS = [
  [0, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export const createStar = (w: number, h: number, maxSpeed: number): Star => ({
  x: Math.random() * w,
  y: Math.random() * h,
  r: Math.random() * 1.2 + 0.5,
  vx: (Math.random() - 0.5) * maxSpeed,
  vy: (Math.random() - 0.5) * maxSpeed,
  phase: Math.random() * Math.PI * 2,
});

const createStarSprite = (color: string) => {
  const sprite = document.createElement('canvas');
  sprite.width = 32;
  sprite.height = 32;
  const ctx = sprite.getContext('2d')!;
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, `rgba(${color}, 1)`);
  grad.addColorStop(0.2, `rgba(${color}, 0.3)`);
  grad.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  return sprite;
};

export function startStarfield(
  canvas: HTMLCanvasElement,
  options: StarfieldOptions,
) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  const { state, rgb, background, paused } = options;
  const mobile = window.matchMedia(options.mobileQuery);
  const sprite = createStarSprite(rgb);
  let maxSpeed = 0;
  let connectDistance = 0;
  let frameId = 0;
  let lastTime = 0;

  // dt is measured in 60 Hz frames; 0 draws a still picture.
  const frame = (dt: number) => {
    const { w, h, stars, shootingStars, mouse } = state;
    const isMobile = mobile.matches;
    const mode = options.getMode();
    const damping = Math.pow(0.98, dt);

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    if (Math.random() < options.shootingStarFrequency * dt) {
      shootingStars.push({
        x: Math.random() * w,
        y: 0,
        len: Math.random() * 100 + 50,
        speed: Math.random() * 12 + 10,
        size: Math.random() * 1.5 + 0.5,
        color: rgb,
      });
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.speed * dt;
      s.y += s.speed * dt;
      for (const star of stars) {
        const dx = star.x - s.x;
        const dy = star.y - s.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0 && distSq < METEOR_RADIUS * METEOR_RADIUS) {
          const dist = Math.sqrt(distSq);
          const force = ((METEOR_RADIUS - dist) / METEOR_RADIUS) * 3 * dt;
          star.vx += (dx / dist) * force;
          star.vy += (dy / dist) * force;
        }
      }
      const trail = ctx.createLinearGradient(
        s.x,
        s.y,
        s.x - s.len,
        s.y - s.len,
      );
      trail.addColorStop(0, `rgba(${s.color}, 0.8)`);
      trail.addColorStop(1, `rgba(${s.color}, 0)`);
      ctx.beginPath();
      ctx.strokeStyle = trail;
      ctx.lineWidth = s.size;
      ctx.lineCap = 'round';
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.len, s.y - s.len);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color}, 1)`;
      ctx.arc(s.x, s.y, s.size * 1.2, 0, Math.PI * 2);
      ctx.fill();
      if (s.x > w + 200 || s.y > h + 200) shootingStars.splice(i, 1);
    }

    const gridSize = connectDistance || 100;
    const cols = Math.max(1, Math.ceil(w / gridSize));
    const rows = Math.max(1, Math.ceil(h / gridSize));
    const grid: number[][] = new Array(cols * rows);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!isMobile && dt > 0) {
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;
        const distSq = dx * dx + dy * dy;
        if (
          mode !== 'none' &&
          distSq > 0 &&
          distSq < MOUSE_RADIUS * MOUSE_RADIUS
        ) {
          const dist = Math.sqrt(distSq);
          const force = ((MOUSE_RADIUS - dist) / MOUSE_RADIUS) * 0.5 * dt;
          const direction = mode === 'repulse' ? 1 : -1;
          s.vx -= (dx / dist) * force * direction;
          s.vy -= (dy / dist) * force * direction;
        }
        // A click is a one-off impulse, so it is not scaled by dt.
        if (
          mouse.clickBurst &&
          distSq > 0 &&
          distSq < BURST_RADIUS * BURST_RADIUS
        ) {
          const dist = Math.sqrt(distSq);
          const force = ((BURST_RADIUS - dist) / BURST_RADIUS) * 10;
          s.vx -= (dx / dist) * force;
          s.vy -= (dy / dist) * force;
        }
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= damping;
      s.vy *= damping;
      if (s.x < 0) s.x = w;
      else if (s.x > w) s.x = 0;
      if (s.y < 0) s.y = h;
      else if (s.y > h) s.y = 0;
      if (Math.abs(s.vx) < 0.1 && Math.abs(s.vy) < 0.1) {
        const angle = Math.random() * Math.PI * 2;
        s.vx += Math.cos(angle) * 0.05 * dt;
        s.vy += Math.sin(angle) * 0.05 * dt;
      }
      const cx = Math.min(cols - 1, Math.floor(s.x / gridSize));
      const cy = Math.min(rows - 1, Math.floor(s.y / gridSize));
      if (cx >= 0 && cy >= 0) {
        const index = cy * cols + cx;
        if (!grid[index]) grid[index] = [];
        grid[index].push(i);
      }
    }
    mouse.clickBurst = false;

    const avgStarsPerCell = stars.length / (cols * rows);
    const crowdThreshold = Math.max(6, Math.ceil(avgStarsPerCell * 3));
    const maxDistSq = connectDistance * connectDistance;
    const links = Array.from({ length: LINK_LEVELS }, () => new Path2D());

    for (let i = 0; i < grid.length; i++) {
      const cellStars = grid[i];
      if (!cellStars) continue;
      const col = i % cols;
      const row = Math.floor(i / cols);

      if (!isMobile && dt > 0 && cellStars.length > crowdThreshold) {
        const centerX = col * gridSize + gridSize / 2;
        const centerY = row * gridSize + gridSize / 2;
        const intensity = Math.min(2, (cellStars.length - crowdThreshold) / 5);
        const novaSize = gridSize * (1.2 + intensity * 0.5);
        const nova = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          novaSize,
        );
        nova.addColorStop(0, `rgba(255, 255, 255, ${0.7 * intensity})`);
        nova.addColorStop(0.2, `rgba(${rgb}, ${0.4 * intensity})`);
        nova.addColorStop(0.6, `rgba(${rgb}, ${0.1 * intensity})`);
        nova.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = nova;
        ctx.beginPath();
        ctx.arc(centerX, centerY, novaSize, 0, Math.PI * 2);
        ctx.fill();
        const explosionForce = (3.5 + intensity * 2) * dt;
        for (const idx of cellStars) {
          const s = stars[idx];
          const dx = s.x - centerX;
          const dy = s.y - centerY;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          s.vx += (dx / dist) * explosionForce;
          s.vy += (dy / dist) * explosionForce;
          s.phase += 0.3 * dt;
        }
      }

      for (const [offsetX, offsetY] of NEIGHBOURS) {
        const nx = col + offsetX;
        const ny = row + offsetY;
        if (nx < 0 || nx >= cols || ny >= rows) continue;
        const neighbourCell = grid[ny * cols + nx];
        if (!neighbourCell) continue;
        const sameCell = offsetX === 0 && offsetY === 0;
        for (const idx1 of cellStars) {
          const s1 = stars[idx1];
          for (const idx2 of neighbourCell) {
            if (sameCell && idx1 >= idx2) continue;
            const s2 = stars[idx2];
            const dx = s1.x - s2.x;
            const dy = s1.y - s2.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxDistSq) {
              const closeness = 1 - Math.sqrt(distSq) / connectDistance;
              const level = Math.min(
                LINK_LEVELS - 1,
                Math.floor(closeness * LINK_LEVELS),
              );
              links[level].moveTo(s1.x, s1.y);
              links[level].lineTo(s2.x, s2.y);
            }
          }
        }
      }
    }

    ctx.lineWidth = 0.5;
    links.forEach((path, level) => {
      const alpha = ((level + 0.5) / LINK_LEVELS) * 0.15;
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
      ctx.stroke(path);
    });

    for (const s of stars) {
      ctx.globalAlpha = options.twinkle
        ? 0.3 + Math.abs(Math.sin(state.clock * 0.001 + s.phase)) * 0.7
        : 1;
      const drawSize = s.r * 8;
      ctx.drawImage(
        sprite,
        s.x - drawSize / 2,
        s.y - drawSize / 2,
        drawSize,
        drawSize,
      );
    }
    ctx.globalAlpha = 1;
  };

  const redraw = () => {
    if (paused) frame(0);
  };

  // Sizes the canvas and (re)seeds the stars when the breakpoint has changed.
  // Returns true if it reseeded.
  const resize = () => {
    const isMobile = mobile.matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    maxSpeed = isMobile ? options.maxSpeed / 2 : options.maxSpeed;
    connectDistance = isMobile
      ? options.connectDistance / 2
      : options.connectDistance;

    const reseed =
      state.stars.length === 0 || state.seededMobile !== isMobile;
    if (reseed) {
      const count = isMobile
        ? Math.floor(options.starCount / 2)
        : options.starCount;
      state.stars = Array.from({ length: count }, () =>
        createStar(w, h, maxSpeed),
      );
      state.seededMobile = isMobile;
    } else if (paused && state.w && state.h) {
      // Still picture: keep the stars spread over the new size.
      for (const s of state.stars) {
        s.x *= w / state.w;
        s.y *= h / state.h;
      }
    }

    state.w = w;
    state.h = h;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return reseed;
  };

  const loop = (time: number) => {
    const dt = lastTime ? Math.min((time - lastTime) / FRAME_MS, 3) : 1;
    lastTime = time;
    state.clock = time;
    frame(dt);
    frameId = requestAnimationFrame(loop);
  };

  const onResize = () => {
    if (resize()) options.onReseed();
    // Resizing clears the canvas, so paint again straight away.
    frame(0);
  };
  const onMouseMove = (e: MouseEvent) => {
    state.mouse.x = e.clientX;
    state.mouse.y = e.clientY;
  };
  const onMouseDown = () => {
    if (!paused && !mobile.matches) state.mouse.clickBurst = true;
  };

  resize();
  frame(0);
  if (!paused) frameId = requestAnimationFrame(loop);

  window.addEventListener('resize', onResize);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mousedown', onMouseDown);
  mobile.addEventListener('change', onResize);

  return {
    redraw,
    stop: () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      mobile.removeEventListener('change', onResize);
    },
  };
}
