import * as THREE from "three";

/**
 * High-subdivision gently cupped 3D petal geometry prepared for real-time
 * GLSL wind-flutter bending along its length and outer margins.
 */
export function createCurvedPetalGeometry(
  width: number,
  height: number,
  archX: number,
  archY: number,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 16, 16);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);

    const cupX = (nx * nx - 0.32) * archX;
    const cupY = -Math.pow((ny + 0.12) * 0.7, 2) * archY;
    pos.setZ(i, cupX + cupY);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Custom GLSL Wind-Flutter Petal Material:
 * - Preserves 100% original luminous macro photography color (zero grey tone-mapping shift)
 * - Adds organic silk-like traveling wave bending & edge fluttering in the vertex shader
 *   coupled to live time and wind gust strength.
 */
export function createWindPetalMaterial(
  texture: THREE.Texture,
  phase: number,
  flutterFreq: number,
  flutterAmp: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uOpacity: { value: 1.0 },
      uTime: { value: 0.0 },
      uWind: { value: 0.3 },
      uPhase: { value: phase },
      uFreq: { value: flutterFreq },
      uAmp: { value: flutterAmp },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWind;
      uniform float uPhase;
      uniform float uFreq;
      uniform float uAmp;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Traveling silk wave from base (uv.y = 0) to delicate outer tip (uv.y = 1)
        float flex = pow(uv.y, 1.35);
        float edgeFlex = abs(uv.x - 0.5) * 2.0;

        float wave1 = sin(uv.y * 4.2 - uTime * uFreq * 1.45 + uPhase);
        float wave2 = cos(uv.x * 3.8 + uTime * uFreq * 1.05 + uPhase * 1.7);

        float amp = uAmp * (0.45 + uWind * 1.35);
        pos.z += (wave1 * flex * 0.78 + wave2 * edgeFlex * flex * 0.42) * amp;
        pos.x += sin(uv.y * 2.6 - uTime * uFreq + uPhase) * flex * amp * 0.24;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        float alpha = tex.a * uOpacity;
        if (alpha < 0.008) discard;
        // Exact sRGB original macro photography output — never greyed out by 3D lighting
        gl_FragColor = vec4(tex.rgb, alpha);
      }
    `,
  });
}

/**
 * Smooth 3D droplet sphere with gentle aerodynamic teardrop curvature.
 */
export function createOpticalDropletGeometry(): THREE.BufferGeometry {
  return new THREE.SphereGeometry(1, 28, 22);
}

/**
 * Custom GLSL Optical Dewdrop Shader:
 * Solves the "flat milky white dot" problem on bright #F8F6F1 linen backgrounds using
 * real studio bright-field glass optics:
 * - Crystal-clear transparent center (shows the warm #F8F6F1 paper & petals right through it)
 * - Crisp Fresnel meniscus refraction rim in French Clear Blue (#557FA3) + subtle Deep Ink (#1E2936)
 * - Razor-sharp upper-left morning sun pinpoint specular highlight
 * - Luminous lower-right internal refracted caustic crescent opposite the light source
 */
export function createOpticalDewdropMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uOpacity: { value: 1.0 },
      uLightDir: { value: new THREE.Vector3(-0.58, 0.62, 0.52).normalize() },
      uRimAzure: { value: new THREE.Color("#557FA3") },
      uRimInk: { value: new THREE.Color("#2A3D50") },
      uBodyTint: { value: new THREE.Color("#EDF4F9") },
      uCausticWarm: { value: new THREE.Color("#FFFDF8") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uLightDir;
      uniform vec3 uRimAzure;
      uniform vec3 uRimInk;
      uniform vec3 uBodyTint;
      uniform vec3 uCausticWarm;

      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uLightDir);

        float NdotV = clamp(dot(N, V), 0.0, 1.0);
        // Grazing Fresnel ring gives a delicate crystal meniscus outline on bright paper
        float fresnel = pow(1.0 - NdotV, 2.65);
        float outerEdge = pow(1.0 - NdotV, 5.4);

        // 1. Razor-sharp upper-left morning sunlight pinpoint specular
        vec3 H = normalize(L + V);
        float specSharp = pow(max(dot(N, H), 0.0), 110.0);
        float specSoft = pow(max(dot(N, H), 0.0), 20.0) * 0.36;

        // 2. Internal refracted caustic crescent on the lower-right side opposite the key light
        vec3 oppositeLight = normalize(vec3(-L.x, -L.y, L.z * 0.65));
        float causticZone = pow(max(dot(N, oppositeLight), 0.0), 3.2);
        float causticCrescent = causticZone * smoothstep(0.14, 0.72, 1.0 - NdotV);

        // 3. Subtle cool upper-right internal depth tint
        float innerDepth = smoothstep(0.38, 0.88, 1.0 - NdotV) * max(dot(N, L), 0.0) * 0.35;

        // Compose optical crystal color (brighter, cleaner, softer rim)
        vec3 color = mix(uBodyTint, uRimAzure, fresnel * 0.74);
        color = mix(color, uRimInk, outerEdge * 0.34 + innerDepth * 0.3);
        color = mix(color, uCausticWarm, clamp(causticCrescent * 0.96, 0.0, 1.0));
        color += vec3(1.0, 0.996, 0.985) * (specSharp * 1.25 + specSoft);

        // Crystal-clear interior + delicate visible meniscus rim & bright morning highlights
        float alpha = 0.06
          + fresnel * 0.42
          + outerEdge * 0.18
          + causticCrescent * 0.52
          + specSharp * 0.98
          + specSoft * 0.36;

        alpha = clamp(alpha, 0.0, 0.94) * uOpacity;
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
}

/**
 * Pale Mist Blue-Grey (#A8B8C8) soft shadow texture for petals near the bottom opening plane.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.04,
      size * 0.5,
      size * 0.5,
      size * 0.48,
    );
    grad.addColorStop(0, "rgba(142, 162, 182, 0.26)");
    grad.addColorStop(0.5, "rgba(168, 184, 200, 0.11)");
    grad.addColorStop(1, "rgba(168, 184, 200, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
