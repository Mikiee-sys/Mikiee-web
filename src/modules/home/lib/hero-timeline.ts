export type PetalTextureKey = "main" | "side" | "small" | "blur";

export type PetalBand = "opener" | "stream" | "swoop" | "linger";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PetalWindSpec {
  id: number;
  band: PetalBand;
  texture: PetalTextureKey;
  width: number;
  height: number;
  archX: number;
  archY: number;
  /** 5 control points forming one continuous 3D S-curve from bottom to upper-right */
  path: [Vec3, Vec3, Vec3, Vec3, Vec3];
  /** Normalized scroll window [start, end] during which this petal travels its spline */
  tStart: number;
  tEnd: number;
  /** Initial Euler angles & continuous aerodynamic spin rates along the breeze */
  baseRot: Vec3;
  spinRate: Vec3;
  /** Curl turbulence & silk flutter parameters */
  phase: number;
  flutterFreq: number;
  flutterAmp: number;
  turbulenceAmp: number;
}

export interface DropletWindSpec {
  id: number;
  isOpener: boolean;
  isLinger: boolean;
  isForeground: boolean;
  radius: number;
  path: [Vec3, Vec3, Vec3, Vec3, Vec3];
  tStart: number;
  tEnd: number;
  phase: number;
  turbulenceAmp: number;
}

export interface WindFlowState {
  progress: number;
  /** Warped continuous flow coordinate with a gentle slow-motion breath in the middle */
  flowT: number;
  /** Instantaneous wind gust intensity (0.25 at calm rest -> 1.0 during Act 3 gust) */
  gustStrength: number;
  actLabel: string;
  /** Camera pitch angle off vertical (radians) */
  cameraPitchRad: number;
  cameraDistance: number;
  cameraTargetY: number;
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Single continuous C2-smooth time-warp curve:
 * - Smoothly rises out of the bottom edge (0 -> 0.35)
 * - Enters a silky slow-motion breath in mid-screen (0.35 -> 0.62) so petals & dewdrops float poetically
 * - Accelerates gracefully with a warm morning gust to clear upper-right (0.62 -> 1.0)
 * Strictly monotonic, zero kinks, zero hard stops.
 */
export const INTRO_DURATION_SEC = 5.4;

export function computeWindFlowState(rawProgress: number): WindFlowState {
  const p = clamp01(rawProgress);

  // Smooth C2 cinema pace:
  // 0..1.5s (0..0.28): rises briskly & gracefully out of the bottom edge
  // 1.5..3.2s (0.28..0.60): gentle slow-motion breath in mid-screen
  // 3.2..5.4s (0.60..1.0): warm morning gust sweeps cleanly to upper-right
  const breathDip = -0.068 * Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI);
  const flowT = clamp01(p + breathDip);

  // Instantaneous wind strength drives vertex silk-flutter & droplet liquid elongation
  const gustStrength =
    0.22 +
    0.34 * Math.sin(p * Math.PI) +
    0.58 * smoothstep(0.48, 0.78, p) * (1 - 0.68 * smoothstep(0.84, 1.0, p));

  // Subtle organic camera lean (tilts ~8.5 deg during mid-breath, then settles calmly)
  const midBreath = Math.sin(p * Math.PI);
  const cameraPitchRad = ((7 + 8.5 * midBreath) * Math.PI) / 180;
  const cameraDistance = 11.2 - 0.8 * midBreath + 0.3 * smoothstep(0.66, 1.0, p);
  const cameraTargetY = -0.22 + 0.38 * midBreath;

  let actLabel = "晨风初起 · 自底涌入";
  if (p >= 0.98) {
    actLabel = "静谧余韵 · 微风常驻";
  } else if (p >= 0.62) {
    actLabel = "侧风扬散 · 掠镜清场";
  } else if (p >= 0.3) {
    actLabel = "慢镜呼吸 · 花露共舞";
  }

  return {
    progress: p,
    flowT,
    gustStrength,
    actLabel,
    cameraPitchRad,
    cameraDistance,
    cameraTargetY,
  };
}

/**
 * Generates an organic 5-point S-curve sweeping from below the bottom edge
 * diagonally upward and right across the viewport.
 */
function makeBreezePath(
  startX: number,
  startY: number,
  startZ: number,
  swayAmp: number,
  driftX: number,
  liftY: number,
  exitZ: number,
  phaseSign: number,
): [Vec3, Vec3, Vec3, Vec3, Vec3] {
  return [
    { x: startX, y: startY, z: startZ },
    {
      x: startX + driftX * 0.22 - swayAmp * 0.55 * phaseSign,
      y: startY + liftY * 0.28,
      z: lerp(startZ, exitZ, 0.28) + 0.35 * phaseSign,
    },
    {
      x: startX + driftX * 0.48 + swayAmp * 0.65 * phaseSign,
      y: startY + liftY * 0.54,
      z: lerp(startZ, exitZ, 0.56) + 0.55,
    },
    {
      x: startX + driftX * 0.78 - swayAmp * 0.35 * phaseSign,
      y: startY + liftY * 0.8,
      z: lerp(startZ, exitZ, 0.82) + 0.25 * phaseSign,
    },
    {
      x: startX + driftX,
      y: startY + liftY,
      z: exitZ,
    },
  ];
}

export function buildPetalWindSpecs(): PetalWindSpec[] {
  const rand = mulberry32(20261218);
  const specs: PetalWindSpec[] = [];

  // 1. 6 Opener Petals — already peeking gracefully at the bottom edge at 0%,
  //    then smoothly swept upward & upper-right on the first scroll stroke
  const openerSeeds: Array<{
    tex: PetalTextureKey;
    w: number;
    h: number;
    x: number;
    y: number;
    z: number;
    rotZ: number;
  }> = [
    { tex: "main", w: 1.72, h: 1.6, x: -2.55, y: -2.45, z: 0.35, rotZ: 0.38 },
    { tex: "side", w: 0.78, h: 1.72, x: -1.15, y: -2.75, z: 0.15, rotZ: -0.45 },
    { tex: "small", w: 1.15, h: 1.28, x: 0.15, y: -2.55, z: 0.55, rotZ: 0.22 },
    { tex: "main", w: 1.56, h: 1.45, x: 1.65, y: -2.85, z: 0.25, rotZ: -0.68 },
    { tex: "side", w: 0.72, h: 1.58, x: -3.65, y: -2.95, z: -0.25, rotZ: 0.72 },
    { tex: "small", w: 1.05, h: 1.18, x: 2.85, y: -2.65, z: -0.1, rotZ: -0.28 },
  ];

  openerSeeds.forEach((s, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    specs.push({
      id: specs.length,
      band: "opener",
      texture: s.tex,
      width: s.w,
      height: s.h,
      archX: 0.17,
      archY: 0.12,
      path: makeBreezePath(
        s.x,
        s.y,
        s.z,
        0.95 + rand() * 0.55,
        8.2 + rand() * 2.4,
        7.8 + rand() * 1.8,
        1.2 + rand() * 1.6,
        sign,
      ),
      // Starts already on path at t=0, exits gracefully by 0.78..0.88
      tStart: -0.02,
      tEnd: 0.76 + rand() * 0.12,
      baseRot: { x: 0.18, y: -0.14, z: s.rotZ },
      spinRate: {
        x: (rand() - 0.5) * 3.2,
        y: (rand() - 0.5) * 3.4,
        z: 1.4 + rand() * 2.2,
      },
      phase: rand() * Math.PI * 2,
      flutterFreq: 1.4 + rand() * 0.9,
      flutterAmp: 0.11 + rand() * 0.05,
      turbulenceAmp: 0.22 + rand() * 0.14,
    });
  });

  // 2. 30 Rising Breeze Stream Petals — fuller, livelier surge from below the bottom edge
  const texPool: PetalTextureKey[] = ["main", "side", "small", "main", "small", "side"];
  for (let i = 0; i < 30; i++) {
    const tex = texPool[i % texPool.length];
    const scale = 0.58 + rand() * 0.72;
    const baseW = tex === "side" ? 0.78 : tex === "main" ? 1.66 : 1.15;
    const baseH = tex === "side" ? 1.7 : tex === "main" ? 1.54 : 1.28;

    const startX = -5.8 + rand() * 8.2;
    const startY = -4.6 - rand() * 2.5;
    const startZ = -1.7 + (i % 6) * 0.56;
    const sign = i % 2 === 0 ? 1 : -1;

    const waveOffset = (i / 30) * 0.44;
    const tStart = waveOffset;
    const tEnd = Math.min(1.06, tStart + 0.56 + rand() * 0.14);

    specs.push({
      id: specs.length,
      band: "stream",
      texture: tex,
      width: baseW * scale,
      height: baseH * scale,
      archX: 0.18 + rand() * 0.1,
      archY: 0.12 + rand() * 0.08,
      path: makeBreezePath(
        startX,
        startY,
        startZ,
        1.15 + rand() * 0.95,
        8.8 + rand() * 3.4,
        10.4 + rand() * 2.6,
        startZ + 0.9 + rand() * 1.5,
        sign,
      ),
      tStart,
      tEnd,
      baseRot: {
        x: (rand() - 0.5) * 1.1,
        y: (rand() - 0.5) * 1.1,
        z: rand() * Math.PI * 2,
      },
      spinRate: {
        x: (rand() - 0.5) * 5.2,
        y: (rand() - 0.5) * 5.0,
        z: (rand() > 0.5 ? 1 : -1) * (2.0 + rand() * 2.8),
      },
      phase: rand() * Math.PI * 2,
      flutterFreq: 1.85 + rand() * 1.25,
      flutterAmp: 0.17 + rand() * 0.08,
      turbulenceAmp: 0.36 + rand() * 0.22,
    });
  }

  // 3. 5 Foreground Depth-of-Field Swoop Petals (pre-blurred WebP streaking close to lens)
  for (let i = 0; i < 5; i++) {
    const tStart = 0.2 + i * 0.12;
    specs.push({
      id: specs.length,
      band: "swoop",
      texture: "blur",
      width: 2.35 + i * 0.22,
      height: 2.2 + i * 0.2,
      archX: 0.22,
      archY: 0.15,
      path: makeBreezePath(
        -5.4 - i * 0.55,
        -4.8 - i * 0.45,
        2.9 + i * 0.28,
        1.25,
        12.4 + i * 0.8,
        9.6 + i * 0.7,
        3.5 + i * 0.26,
        i % 2 === 0 ? 1 : -1,
      ),
      tStart,
      tEnd: Math.min(1.0, tStart + 0.42),
      baseRot: { x: 0.25, y: -0.2, z: -0.5 + i * 0.5 },
      spinRate: { x: 1.9, y: -2.1, z: 2.6 },
      phase: rand() * Math.PI * 2,
      flutterFreq: 2.1,
      flutterAmp: 0.2,
      turbulenceAmp: 0.38,
    });
  }

  // 4. 2 Lingering Finale Petals — drift gently into lower-right negative space at 82%..100%
  const lingerTargets: Array<{ tex: PetalTextureKey; w: number; h: number; end: Vec3; rotZ: number }> = [
    {
      tex: "small",
      w: 1.24,
      h: 1.38,
      end: { x: 2.55, y: -1.48, z: 0.45 },
      rotZ: -0.42,
    },
    {
      tex: "side",
      w: 0.68,
      h: 1.48,
      end: { x: 3.45, y: -2.02, z: 0.18 },
      rotZ: -0.95,
    },
  ];
  lingerTargets.forEach((lt, idx) => {
    specs.push({
      id: specs.length,
      band: "linger",
      texture: lt.tex,
      width: lt.w,
      height: lt.h,
      archX: 0.16,
      archY: 0.12,
      path: [
        { x: -1.8 + idx * 1.1, y: -4.8, z: 0.2 },
        { x: -0.3 + idx * 0.9, y: -2.6, z: 0.95 },
        { x: 1.1 + idx * 0.8, y: -1.0, z: 1.15 },
        { x: lt.end.x - 0.35, y: lt.end.y + 0.28, z: lt.end.z + 0.25 },
        lt.end,
      ],
      tStart: 0.34 + idx * 0.08,
      tEnd: 0.96,
      baseRot: { x: 0.14, y: -0.12, z: lt.rotZ - 1.1 },
      spinRate: { x: 0.12, y: -0.14, z: 1.1 },
      phase: 1.2 + idx * 1.7,
      flutterFreq: 1.1,
      flutterAmp: 0.07,
      turbulenceAmp: 0.12,
    });
  });

  return specs;
}

export function buildDropletWindSpecs(): DropletWindSpec[] {
  const rand = mulberry32(9910421);
  const droplets: DropletWindSpec[] = [];

  // 1. 5 Opener Dewdrops — already glistening gently near the bottom edge at 0%
  const openerDrops: Array<{ x: number; y: number; z: number; r: number }> = [
    { x: -1.85, y: -2.25, z: 0.62, r: 0.15 },
    { x: -0.42, y: -2.62, z: 0.45, r: 0.11 },
    { x: 0.95, y: -2.35, z: 0.72, r: 0.14 },
    { x: 2.15, y: -2.7, z: 0.32, r: 0.1 },
    { x: -2.95, y: -2.68, z: 0.25, r: 0.09 },
  ];
  openerDrops.forEach((d, idx) => {
    droplets.push({
      id: droplets.length,
      isOpener: true,
      isLinger: false,
      isForeground: idx === 0 || idx === 2,
      radius: d.r,
      path: makeBreezePath(
        d.x,
        d.y,
        d.z,
        0.75 + rand() * 0.45,
        8.4 + rand() * 2.2,
        7.8 + rand() * 1.6,
        d.z + 1.4,
        idx % 2 === 0 ? 1 : -1,
      ),
      tStart: -0.02,
      tEnd: 0.78 + rand() * 0.12,
      phase: rand() * Math.PI * 2,
      turbulenceAmp: 0.18 + rand() * 0.12,
    });
  });

  // 2. 24 Rising Flying Crystal Dewdrops — accompany petals along the S-curve morning breeze
  for (let i = 0; i < 24; i++) {
    const isForeground = i < 4;
    const startX = -5.2 + rand() * 7.2;
    const startY = -4.6 - rand() * 2.4;
    const startZ = isForeground ? 2.1 + rand() * 1.1 : -1.0 + rand() * 2.4;
    const tStart = (i / 24) * 0.46;
    const tEnd = Math.min(1.05, tStart + 0.56 + rand() * 0.14);

    droplets.push({
      id: droplets.length,
      isOpener: false,
      isLinger: false,
      isForeground,
      radius: isForeground ? 0.14 + rand() * 0.07 : 0.055 + rand() * 0.075,
      path: makeBreezePath(
        startX,
        startY,
        startZ,
        0.75 + rand() * 0.7,
        8.8 + rand() * 3.0,
        10.0 + rand() * 2.4,
        startZ + 1.0 + rand() * 1.2,
        i % 2 === 0 ? 1 : -1,
      ),
      tStart,
      tEnd,
      phase: rand() * Math.PI * 2,
      turbulenceAmp: 0.22 + rand() * 0.16,
    });
  }

  // 3. 2 Lingering Dewdrops resting gently beside the finale petal at 85%..100%
  const lingerDrops: Array<{ end: Vec3; r: number }> = [
    { end: { x: 1.92, y: -1.78, z: 0.52 }, r: 0.125 },
    { end: { x: 2.98, y: -1.08, z: 0.36 }, r: 0.085 },
  ];
  lingerDrops.forEach((ld, idx) => {
    droplets.push({
      id: droplets.length,
      isOpener: false,
      isLinger: true,
      isForeground: false,
      radius: ld.r,
      path: [
        { x: -1.4 + idx * 0.9, y: -4.8, z: 0.25 },
        { x: 0.1 + idx * 0.8, y: -2.5, z: 0.85 },
        { x: 1.2 + idx * 0.7, y: -1.1, z: 0.95 },
        { x: ld.end.x - 0.3, y: ld.end.y + 0.22, z: ld.end.z + 0.2 },
        ld.end,
      ],
      tStart: 0.38 + idx * 0.08,
      tEnd: 0.96,
      phase: 0.8 + idx * 2.1,
      turbulenceAmp: 0.1,
    });
  });

  return droplets;
}
