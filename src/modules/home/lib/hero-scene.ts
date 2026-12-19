import * as THREE from "three";
import {
  createCurvedPetalGeometry,
  createOpticalDropletGeometry,
  createOpticalDewdropMaterial,
  createWindPetalMaterial,
} from "./hero-procedural-assets";
import {
  clamp01,
  computeWindFlowState,
  lerp,
  smoothstep,
  type PetalTextureKey,
  type WindFlowState,
} from "./hero-timeline";

interface FlowingPetalActor {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  /** Base horizontal lane in [-1.1, 1.1] of half-viewport width */
  laneX: number;
  /** Permanently locked parting direction (-1 left, +1 right) so petals NEVER snap across center */
  partDir: -1 | 1;
  /** Continuous incrementally integrated vertical progress (negative = waiting below bottom edge) */
  u: number;
  /** Initial starting phase for replay() */
  initialU: number;
  /** Ascent speed in cycles/sec */
  speed: number;
  /** Depth layer z */
  baseZ: number;
  /** Slight horizontal drift per cycle */
  driftX: number;
  swayPhase: number;
  swayAmp: number;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  isLead: boolean;
  isForeground: boolean;
  /** Smoothly damped repulsion & mouse push offsets */
  repelX: number;
  repelTilt: number;
  pushX: number;
  pushY: number;
  pushTilt: number;
}

interface FlowingDropletActor {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  laneX: number;
  partDir: -1 | 1;
  u: number;
  initialU: number;
  speed: number;
  baseZ: number;
  radius: number;
  driftX: number;
  swayPhase: number;
  swayAmp: number;
  repelX: number;
  pushX: number;
  pushY: number;
}

export interface HeroSceneCallbacks {
  onReady?: () => void;
  onStateChange?: (state: WindFlowState) => void;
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

export class HomeHeroScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;

  private readonly petalActors: FlowingPetalActor[] = [];
  private readonly dropletActors: FlowingDropletActor[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private readonly tmpTangent = new THREE.Vector3();
  private readonly upAxis = new THREE.Vector3(0, 1, 0);

  private ambientElapsedSec = 0;
  private introElapsedSec = 0;
  private playing = true;
  private exitProgress = 0;
  private targetPointerX = 0;
  private targetPointerY = 0;
  private pointerX = 0;
  private pointerY = 0;
  private pointerActive = false;
  private paused = false;
  private disposed = false;
  private rafId = 0;
  private lastFrameTime = 0;
  private lastReportedProgress = -1;
  private halfViewW = 5.33;
  private halfViewH = 3.0;
  private callbacks: HeroSceneCallbacks;

  constructor(canvas: HTMLCanvasElement, callbacks: HeroSceneCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();

    // Narrow editorial telephoto camera (FOV 30 deg)
    this.camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 60);
    this.camera.position.set(0, 0, 11.2);
    this.camera.lookAt(0, 0, 0);

    this.buildDroplets();
    this.loadPetals();

    this.resize();
    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  }

  private buildDroplets() {
    const rand = mulberry32(4182026);
    const dropletGeo = createOpticalDropletGeometry();
    this.disposables.push(dropletGeo);

    // 24 crystal optical dewdrops rising alongside the petals (biased gently toward right & edges)
    for (let i = 0; i < 24; i++) {
      const material = createOpticalDewdropMaterial();
      const mesh = new THREE.Mesh(dropletGeo, material);
      const isForeground = i < 4;
      mesh.renderOrder = isForeground ? 22 : 14;
      this.scene.add(mesh);
      this.disposables.push(material);

      // Distribute droplets evenly across the bottom entry edge; negative initialU means they enter smoothly from below the viewport
      const sideBias = -0.92 + rand() * 1.84;
      const startU = -0.01 - (i / 24) * 0.85;
      this.dropletActors.push({
        mesh,
        material,
        laneX: sideBias,
        partDir: sideBias < 0 ? -1 : 1,
        u: startU,
        initialU: startU,
        speed: 0.068 + rand() * 0.044,
        baseZ: isForeground ? 1.8 + rand() * 0.9 : -0.8 + rand() * 2.0,
        radius: isForeground ? 0.12 + rand() * 0.05 : 0.05 + rand() * 0.065,
        driftX: 0.14 + rand() * 0.2,
        swayPhase: rand() * Math.PI * 2,
        swayAmp: 0.14 + rand() * 0.12,
        repelX: 0,
        pushX: 0,
        pushY: 0,
      });
    }
  }

  private loadPetals() {
    const loader = new THREE.TextureLoader();
    const urls: Record<PetalTextureKey, string> = {
      main: "/textures/home/orchid-petal-main.webp",
      side: "/textures/home/orchid-petal-side.webp",
      small: "/textures/home/orchid-petal-small.webp",
      blur: "/textures/home/orchid-petal-blur.webp",
    };

    const textures: Partial<Record<PetalTextureKey, THREE.Texture>> = {};
    const keys = Object.keys(urls) as PetalTextureKey[];
    let loaded = 0;

    const finishBuild = () => {
      if (this.disposed) return;
      const rand = mulberry32(9021026);
      const texPool: PetalTextureKey[] = [
        "main",
        "side",
        "small",
        "main",
        "side",
        "small",
      ];

      // 34 continuous rising orchid petals (starts from below bottom edge y < -halfViewH at frame 0)
      for (let i = 0; i < 34; i++) {
        const isForeground = i >= 30;
        const isLead = i < 8;
        const texKey: PetalTextureKey = isForeground
          ? "blur"
          : texPool[i % texPool.length];
        const tex = textures[texKey];
        if (!tex) continue;

        const scale = isForeground
          ? 1.15 + rand() * 0.25
          : 0.58 + rand() * 0.68;
        const baseW = texKey === "side" ? 0.78 : texKey === "main" ? 1.58 : 1.12;
        const baseH = texKey === "side" ? 1.68 : texKey === "main" ? 1.48 : 1.24;

        const geo = createCurvedPetalGeometry(
          baseW * scale,
          baseH * scale,
          0.16 + rand() * 0.08,
          0.11 + rand() * 0.06,
        );
        const phase = rand() * Math.PI * 2;
        const material = createWindPetalMaterial(
          tex,
          phase,
          1.45 + rand() * 0.9,
          0.14 + rand() * 0.07,
        );

        const mesh = new THREE.Mesh(geo, material);
        mesh.renderOrder = isForeground ? 26 : 16;
        this.scene.add(mesh);
        this.disposables.push(geo, material);

        // Balanced left-to-right bottom entry lanes now that the left line-art is removed
        const laneX = -0.96 + rand() * 1.92;

        // Every petal starts below the bottom edge (u <= 0); lead wave enters briskly right away
        const startU = isLead
          ? -(i / 8) * 0.09
          : -0.1 - ((i - 8) / 26) * 0.82;

        this.petalActors.push({
          mesh,
          material,
          laneX,
          partDir: laneX < 0 ? -1 : 1,
          u: startU,
          initialU: startU,
          speed: isForeground ? 0.092 + rand() * 0.03 : 0.066 + rand() * 0.038,
          baseZ: isForeground ? 2.4 + rand() * 0.8 : -1.2 + (i % 6) * 0.42,
          driftX: 0.14 + rand() * 0.22,
          swayPhase: phase,
          swayAmp: 0.2 + rand() * 0.16,
          baseRotX: (rand() - 0.5) * 0.65,
          baseRotY: (rand() - 0.5) * 0.65,
          baseRotZ: (rand() - 0.5) * Math.PI * 1.4,
          spinX: (rand() - 0.5) * 1.4,
          spinY: (rand() - 0.5) * 1.3,
          spinZ: (rand() > 0.5 ? 1 : -1) * (0.65 + rand() * 0.95),
          isLead,
          isForeground,
          repelX: 0,
          repelTilt: 0,
          pushX: 0,
          pushY: 0,
          pushTilt: 0,
        });
      }

      this.updateFrame(0, 0);
      this.callbacks.onReady?.();
    };

    for (const key of keys) {
      loader.load(
        urls[key],
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
          textures[key] = tex;
          this.disposables.push(tex);
          loaded += 1;
          if (loaded === keys.length) finishBuild();
        },
        undefined,
        () => {
          loaded += 1;
          if (loaded === keys.length) finishBuild();
        },
      );
    }
  }

  public replay() {
    this.introElapsedSec = 0;
    this.ambientElapsedSec = 0;
    this.lastReportedProgress = -1;
    for (const actor of this.petalActors) {
      actor.u = actor.initialU;
      actor.repelX = 0;
      actor.repelTilt = 0;
      actor.pushX = 0;
      actor.pushY = 0;
      actor.pushTilt = 0;
    }
    for (const actor of this.dropletActors) {
      actor.u = actor.initialU;
      actor.repelX = 0;
      actor.pushX = 0;
      actor.pushY = 0;
    }
    this.playing = true;
    this.setPaused(false);
  }

  public setPlaying(playing: boolean) {
    this.playing = playing;
  }

  /** Driven by ScrollTrigger as Panel 2 covers Hero (0 -> 1): accelerates petals 1.4x upward */
  public setExitProgress(progress: number) {
    this.exitProgress = clamp01(progress);
  }

  public setPointer(nx: number, ny: number) {
    this.targetPointerX = Math.max(-1, Math.min(1, nx));
    this.targetPointerY = Math.max(-1, Math.min(1, ny));
    this.pointerActive = true;
  }

  public setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (!paused && !this.disposed) {
      this.lastFrameTime = performance.now();
      this.loop(this.lastFrameTime);
    }
  }

  public resize() {
    if (this.disposed) return;
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    if (width <= 0 || height <= 0) return;

    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);

    // Exact visible world half-extents at z = 0
    const vFovRad = (this.camera.fov * Math.PI) / 180;
    this.halfViewH = Math.tan(vFovRad * 0.5) * this.camera.position.z;
    this.halfViewW = this.halfViewH * aspect;
  }

  /**
   * Smooth C-infinity vertical pace warp:
   * - Brisk ~1.53x entry from the bottom edge (u near 0)
   * - Dreamy ~0.47x slow-motion float in the middle of the screen (u around 0.5)
   * - Graceful breeze exit out the top edge (u near 1)
   */
  private warpVerticalPace(u: number): number {
    return clamp01(u + 0.085 * Math.sin(u * Math.PI * 2));
  }

  /**
   * Computes smooth elliptical fluid deflection around the central headline safe zone
   * using each particle's locked `partDir` (-1 or +1) so it NEVER snaps across the midline.
   */
  private computeTextRepulsion(
    x: number,
    y: number,
    partDir: -1 | 1,
  ): { dx: number; tilt: number } {
    const rx = this.halfViewW * 0.68;
    const ry = this.halfViewH * 0.52;
    const centerY = 0.08;
    const ny = (y - centerY) / Math.max(0.5, ry);
    const nx = x / Math.max(0.5, rx);
    const ellipDist = Math.hypot(nx, ny);

    if (ellipDist >= 1.42) return { dx: 0, tilt: 0 };

    const strength = smoothstep(1.42, 0.42, ellipDist);
    const dx = partDir * strength * (rx * 0.56);
    const tilt = -partDir * strength * 0.24;
    return { dx, tilt };
  }

  private updateFrame(elapsedSec: number, dt: number) {
    const t = elapsedSec;
    // Smooth velocity multiplier only (never multiplies total elapsed t -> ZERO phase teleport!)
    const exitBoost = 1 + this.exitProgress * 0.4;

    // Subtle pointer parallax on camera
    this.camera.position.x = this.pointerX * 0.22;
    this.camera.position.y = this.pointerY * 0.16;
    this.camera.lookAt(0, 0, 0);

    // Pointer position in world space at z = 0 for local airflow push
    const mouseX = this.pointerX * this.halfViewW;
    const mouseY = this.pointerY * this.halfViewH;
    const spanY = this.halfViewH * 3.05;
    const bottomY = -this.halfViewH * 1.5;
    const damp = Math.min(1, dt * 6.0 || 0.1);

    // 1. Update 34 continuously rising orchid petals (incremental dt integration -> 100% zero jump!)
    for (const actor of this.petalActors) {
      if (this.playing) {
        actor.u += dt * actor.speed * exitBoost;
        if (actor.u >= 1) {
          actor.u -= 1;
          actor.repelX = 0;
          actor.repelTilt = 0;
          actor.pushX = 0;
          actor.pushY = 0;
          actor.pushTilt = 0;
        }
      }

      if (actor.u < 0) {
        actor.mesh.visible = false;
        continue;
      }

      const u = actor.u;
      const pacedY = this.warpVerticalPace(u);

      const baseX =
        actor.laneX * this.halfViewW +
        (pacedY - 0.35) * actor.driftX * this.halfViewW +
        Math.sin(t * 0.72 + actor.swayPhase + pacedY * 4.2) * actor.swayAmp;
      const baseY = bottomY + pacedY * spanY;
      const baseZ =
        actor.baseZ + Math.cos(t * 0.65 + actor.swayPhase) * 0.15;

      // Damped elliptical fluid repulsion with locked partDir (zero sudden jump!)
      const targetRepel = this.computeTextRepulsion(baseX, baseY, actor.partDir);
      actor.repelX = lerp(actor.repelX, targetRepel.dx, damp);
      actor.repelTilt = lerp(actor.repelTilt, targetRepel.tilt, damp);

      const px = baseX + actor.repelX;
      const py = baseY;

      // Mouse local airflow push (15-25px equivalent displacement + 4-8 deg tilt)
      let targetPushX = 0;
      let targetPushY = 0;
      let targetPushTilt = 0;
      if (this.pointerActive) {
        const dxM = px - mouseX;
        const dyM = py - mouseY;
        const distM = Math.hypot(dxM, dyM);
        const radiusM = 2.0;
        if (distM < radiusM && distM > 0.001) {
          const force = Math.pow(1 - distM / radiusM, 1.8);
          targetPushX = (dxM / distM) * force * 0.34;
          targetPushY = (dyM / distM) * force * 0.24;
          targetPushTilt = (dxM >= 0 ? -1 : 1) * force * 0.13;
        }
      }

      actor.pushX = lerp(actor.pushX, targetPushX, damp);
      actor.pushY = lerp(actor.pushY, targetPushY, damp);
      actor.pushTilt = lerp(actor.pushTilt, targetPushTilt, damp);

      actor.mesh.position.set(px + actor.pushX, py + actor.pushY, baseZ);

      const flutterX = Math.sin(t * 1.05 + actor.swayPhase) * 0.18;
      const flutterY = Math.cos(t * 0.9 + actor.swayPhase) * 0.22;
      actor.mesh.rotation.set(
        actor.baseRotX + pacedY * actor.spinX + flutterX,
        actor.baseRotY + pacedY * actor.spinY + flutterY,
        actor.baseRotZ + pacedY * actor.spinZ + actor.repelTilt + actor.pushTilt,
      );

      actor.material.uniforms.uTime.value = t;
      actor.material.uniforms.uWind.value = 0.42 + this.exitProgress * 0.55;

      const edgeFade =
        smoothstep(0.0, 0.1, u) * (1 - smoothstep(0.86, 1.0, u));
      const opacity = actor.isForeground ? edgeFade * 0.72 : edgeFade;
      actor.material.uniforms.uOpacity.value = opacity;
      actor.mesh.visible = opacity > 0.01;
    }

    // 2. Update 24 rising optical crystal dewdrops (incremental dt integration -> 100% zero jump!)
    for (const actor of this.dropletActors) {
      if (this.playing) {
        actor.u += dt * actor.speed * exitBoost;
        if (actor.u >= 1) {
          actor.u -= 1;
          actor.repelX = 0;
          actor.pushX = 0;
          actor.pushY = 0;
        }
      }

      if (actor.u < 0) {
        actor.mesh.visible = false;
        continue;
      }

      const u = actor.u;
      const pacedY = this.warpVerticalPace(u);

      const baseX =
        actor.laneX * this.halfViewW +
        (pacedY - 0.35) * actor.driftX * this.halfViewW +
        Math.sin(t * 0.85 + actor.swayPhase + pacedY * 4.2) * actor.swayAmp;
      const baseY = bottomY + pacedY * spanY;
      const baseZ =
        actor.baseZ + Math.sin(t * 0.75 + actor.swayPhase) * 0.14;

      const targetRepel = this.computeTextRepulsion(baseX, baseY, actor.partDir);
      actor.repelX = lerp(actor.repelX, targetRepel.dx, damp);

      const px = baseX + actor.repelX;
      const py = baseY;

      let targetPushX = 0;
      let targetPushY = 0;
      if (this.pointerActive) {
        const dxM = px - mouseX;
        const dyM = py - mouseY;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 1.8 && distM > 0.001) {
          const force = Math.pow(1 - distM / 1.8, 1.8);
          targetPushX = (dxM / distM) * force * 0.26;
          targetPushY = (dyM / distM) * force * 0.2;
        }
      }
      actor.pushX = lerp(actor.pushX, targetPushX, damp);
      actor.pushY = lerp(actor.pushY, targetPushY, damp);

      actor.mesh.position.set(px + actor.pushX, py + actor.pushY, baseZ);

      // Gentle upward-diagonal aerodynamic elongation
      this.tmpTangent.set(actor.driftX + actor.repelX * 0.18, 1, 0).normalize();
      actor.mesh.quaternion.setFromUnitVectors(this.upAxis, this.tmpTangent);
      const stretch = 1.12 + this.exitProgress * 0.14;
      const squash = 1 / Math.sqrt(stretch);
      actor.mesh.scale.set(
        actor.radius * squash,
        actor.radius * stretch,
        actor.radius * squash,
      );

      const alpha =
        smoothstep(0.0, 0.12, u) * (1 - smoothstep(0.86, 1.0, u));
      actor.material.uniforms.uOpacity.value = alpha;
      actor.mesh.visible = alpha > 0.01;
    }

    const introProgress = clamp01(this.introElapsedSec / 5.4);
    if (Math.abs(introProgress - this.lastReportedProgress) > 0.01) {
      this.lastReportedProgress = introProgress;
      this.callbacks.onStateChange?.(computeWindFlowState(introProgress));
    }
  }

  private loop = (now: number) => {
    if (this.disposed || this.paused) return;
    this.rafId = window.requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTime) * 0.001));
    this.lastFrameTime = now;

    if (this.playing) {
      this.ambientElapsedSec += dt;
      this.introElapsedSec = Math.min(5.4, this.introElapsedSec + dt);
    }

    this.pointerX = lerp(this.pointerX, this.targetPointerX, 0.07);
    this.pointerY = lerp(this.pointerY, this.targetPointerY, 0.07);

    this.updateFrame(this.ambientElapsedSec, dt);
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    for (const item of this.disposables) {
      item.dispose();
    }
    this.renderer.dispose();
  }
}
