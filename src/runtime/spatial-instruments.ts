import {
  AmbientLight, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, ExtrudeGeometry,
  Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Shape, SphereGeometry, TorusGeometry,
  Vector2, WebGLRenderer, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RUNTIME_VERSION, type RuntimeModule } from './registry';

export type InstrumentKind = 'lens' | 'iris' | 'relief';
export interface InstrumentView {
  resize(width: number, height: number): void;
  render(progress: number, tilt: number): void;
  dispose(): void;
}

interface Model {
  group: Group;
  pose(progress: number): void;
}

const tau = Math.PI * 2;
const surface = (color: string, metalness = 0.32) =>
  new MeshStandardMaterial({ color, metalness, roughness: 0.31, side: DoubleSide });

function ring(radius: number, thickness: number, material: MeshStandardMaterial): Mesh {
  return new Mesh(new TorusGeometry(radius, thickness, 8, 64), material);
}

function lens(): Model {
  const group = new Group();
  const barrel = surface('#42505c');
  const copper = surface('#f0b581', 0.46);
  const elements = ['#62a9ab', '#83a9db', '#9589c5'].map(color => surface(color, 0.45));
  const sections = Array.from({ length: 7 }, (_, index) => {
    const part = new Group();
    const radius = 0.71 + Math.abs(3 - index) * 0.055;
    part.add(ring(radius, 0.076, barrel));
    const bevel = ring(radius, 0.021, copper);
    bevel.position.z = 0.064;
    part.add(bevel);
    if (index % 2 === 1) {
      const glass = new Mesh(new SphereGeometry(radius * 0.95, 40, 20), elements[(index - 1) / 2]);
      glass.scale.z = 0.19;
      part.add(glass);
    }
    group.add(part);
    return part;
  });
  group.rotation.set(-0.22, 1.02, -0.24);
  return { group, pose(p) { sections.forEach((part, i) => { part.position.z = (i - 3) * (0.17 + 0.43 * p); }); } };
}

function iris(): Model {
  const group = new Group();
  const count = 9;
  const body = ring(1.12, 0.085, surface('#4c525a'));
  const lip = ring(1.11, 0.022, surface('#ffbc78'));
  lip.position.z = 0.085;
  group.add(body, lip);

  // Each blade pivots about a pin in the housing. The curved leading edges overlap.
  const blade = new Shape();
  blade.moveTo(0, 0);
  blade.quadraticCurveTo(-0.46, 0.25, -1.06, 0.08);
  blade.quadraticCurveTo(-0.86, -0.43, -0.24, -0.54);
  blade.quadraticCurveTo(0.05, -0.27, 0, 0);
  const plate = new ExtrudeGeometry(blade, { depth: 0.016, bevelEnabled: false, curveSegments: 14 });
  const blades = Array.from({ length: count }, (_, i) => {
    const a = i * tau / count;
    const mesh = new Mesh(plate, surface(new Color().setHSL(0.07 + i * 0.004, 0.25, 0.33 + 0.025 * (i % 3)).getStyle()));
    mesh.position.set(Math.cos(a) * 1.008, Math.sin(a) * 1.008, -0.065 + i * 0.01);
    group.add(mesh);
    return mesh;
  });
  group.rotation.set(-0.13, 0.18, -0.12);
  return { group, pose(p) { blades.forEach((part, i) => { part.rotation.z = i * tau / count + 0.14 + 0.81 * p; }); } };
}

function relief(): Model {
  const group = new Group();
  const layers = Array.from({ length: 13 }, (_, i) => {
    const outline = new Shape();
    const level = i / 13;
    for (let j = 0; j < 80; j++) {
      const a = j * tau / 80;
      const r = (1.23 - level * 0.91) * (1 + 0.17 * Math.sin(3 * a + level) + 0.09 * Math.cos(5 * a - level));
      const x = Math.cos(a) * r * 1.17 + level * 0.19;
      const y = Math.sin(a) * r * 0.84;
      if (j === 0) outline.moveTo(x, y);
      else outline.lineTo(x, y);
    }
    outline.closePath();
    const color = new Color('#146a60').lerp(new Color('#cbebb2'), level);
    const part = new Mesh(new ExtrudeGeometry(outline, { depth: 0.042, bevelEnabled: false }), surface(color.getStyle(), 0.12));
    group.add(part);
    return part;
  });
  group.rotation.set(-0.94, -0.13, -0.42);
  return { group, pose(p) { layers.forEach((part, i) => { part.position.z = (i - 6) * (0.055 + p * 0.115); }); } };
}

const models = { lens, iris, relief };

/** A demand-rendered Three.js scene. The caller owns input, visibility and canvas lifetime. */
export function createInstrument(canvas: HTMLCanvasElement, kind: InstrumentKind): InstrumentView {
  const options: WebGLContextAttributes = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw new Error('Spatial instruments require a WebGL2 context.');
  const renderer = new WebGLRenderer({ canvas, context, ...options });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 30);
  const model = models[kind]();
  const pivot = new Group();
  pivot.add(model.group);
  const key = new DirectionalLight('#fff1dc', 3.0);
  key.position.set(-3, 5, 5);
  const rim = new DirectionalLight('#afd7ff', 2.2);
  rim.position.set(3, 1, -2);
  scene.add(pivot, key, rim, new AmbientLight('#e1eaff', 1.25));
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<MeshStandardMaterial>();
  model.group.traverse(object => {
    if (object instanceof Mesh) {
      geometries.add(object.geometry);
      materials.add(object.material);
    }
  });
  return {
    resize(width, height) {
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.position.z = (kind === 'iris' ? 5.25 : 6.25) / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render(progress, tilt) {
      model.pose(Math.max(-0.08, Math.min(1.08, progress)));
      pivot.rotation.y = tilt * 0.17;
      renderer.render(scene, camera);
    },
    dispose() {
      geometries.forEach(item => item.dispose());
      materials.forEach(item => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/* ---------------------------------------------------------------- 17.27: product stage */

export type StageModel = 'vessel' | 'puck' | 'knob';
/** The numbers of a physically based material, as the product stage takes them (colour as #rrggbb). */
export interface StageMaterial {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  anisotropy: number;
  iridescence: number;
  sheen: number;
  transmission: number;
}
export interface StageView {
  /** Size in CSS pixels; `ratio` caps the pixel ratio (lower it while dragging on a slow device). */
  resize(width: number, height: number, ratio?: number): void;
  setMaterial(material: StageMaterial): void;
  /** Turn (radians around the vertical), pitch (radians), zoom (1 = framed). */
  render(yaw: number, pitch: number, zoom: number): void;
  /** Rebuild what a lost WebGL context took with it (the reflections). */
  restore(): void;
  dispose(): void;
}

const v2 = (x: number, y: number) => new Vector2(x, y);
/** Half-profiles (radius, height) turned on a lathe; each closes on the axis so the solid is watertight. */
const profiles: Record<StageModel, Vector2[]> = {
  vessel: [v2(0, -1.1), v2(0.52, -1.1), v2(0.6, -1.04), v2(0.66, -0.7), v2(0.7, -0.2), v2(0.62, 0.32), v2(0.36, 0.66), v2(0.26, 0.86), v2(0.27, 1.02), v2(0.31, 1.08), v2(0.24, 1.1), v2(0.2, 1.02), v2(0, 1)],
  puck: [v2(0, -0.34), v2(0.94, -0.34), v2(1.04, -0.3), v2(1.1, -0.2), v2(1.12, 0), v2(1.1, 0.2), v2(1.04, 0.3), v2(0.94, 0.34), v2(0.4, 0.38), v2(0, 0.4)],
  knob: [v2(0, -0.62), v2(0.86, -0.62), v2(0.9, -0.56), v2(0.9, 0.3), v2(0.84, 0.42), v2(0.72, 0.5), v2(0.3, 0.56), v2(0, 0.58)],
};

/** A soft round shadow drawn once into a small canvas. */
function contactShadow(): CanvasTexture | null {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,.42)');
  grad.addColorStop(0.55, 'rgba(0,0,0,.16)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

function webgl(canvas: HTMLCanvasElement): WebGLRenderer {
  const options: WebGLContextAttributes = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw new Error('This view needs a WebGL2 context.');
  const renderer = new WebGLRenderer({ canvas, context, ...options });
  renderer.setClearColor(0, 0);
  return renderer;
}

/**
 * A product on a turntable under studio light: one lathe-turned model in a physically based material (metal,
 * clearcoat, brushed anisotropy, thin-film iridescence, sheen, transmission) lit by a room environment, with a soft
 * contact shadow. Rendered on demand; the caller owns input, visibility, sizing and the canvas.
 */
export function createStage(canvas: HTMLCanvasElement, kind: StageModel): StageView {
  const renderer = webgl(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 40);
  const pmrem = new PMREMGenerator(renderer);
  let env: Texture | null = null;
  const room = () => {
    env?.dispose();
    const r = new RoomEnvironment();
    env = pmrem.fromScene(r, 0.035).texture;
    r.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshStandardMaterial).dispose(); } });
    scene.environment = env;
  };
  room();
  const geometry = new LatheGeometry(profiles[kind] ?? profiles.vessel, 96);
  geometry.computeVertexNormals();
  const material = new MeshPhysicalMaterial({ color: '#c9ccd1', metalness: 1, roughness: 0.3 });
  const body = new Mesh(geometry, material);
  const pivot = new Group();
  pivot.add(body);
  const extras: BufferGeometry[] = [geometry];
  if (kind === 'knob') {
    // the pointer notch on the knob's face
    const dot = new Mesh(new SphereGeometry(0.07, 16, 10), material);
    dot.position.set(0, 0.57, -0.56);
    dot.scale.y = 0.35;
    pivot.add(dot);
    extras.push(dot.geometry);
  }
  const lowest = Math.min(...(profiles[kind] ?? profiles.vessel).map(p => p.y));
  const shadowTex = contactShadow();
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new Mesh(new PlaneGeometry(2.8, 2.8), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = lowest - 0.005;
  extras.push(shadow.geometry);
  const key = new DirectionalLight('#ffffff', 1.6);
  key.position.set(-2.5, 4, 3);
  scene.add(pivot, shadow, key);
  // which optional layers are on: only a change here needs the shader rebuilt
  let layers = '';
  return {
    resize(width, height, cap) {
      if (width <= 0 || height <= 0) return;
      renderer.setPixelRatio(Math.min(cap ?? 2, globalThis.devicePixelRatio || 1));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    setMaterial(m) {
      material.color.set(m.color);
      material.metalness = m.metalness;
      material.roughness = m.roughness;
      material.clearcoat = m.clearcoat;
      material.clearcoatRoughness = 0.08;
      material.anisotropy = m.anisotropy;
      material.iridescence = m.iridescence;
      material.iridescenceIOR = 1.32;
      material.iridescenceThicknessRange = [180, 620];
      material.sheen = m.sheen;
      material.sheenRoughness = 0.55;
      material.sheenColor.set(m.color).lerp(new Color('#ffffff'), 0.4);
      material.transmission = m.transmission;
      material.thickness = m.transmission ? 0.6 : 0;
      material.ior = 1.5;
      const next = [m.clearcoat, m.anisotropy, m.iridescence, m.sheen, m.transmission].map(v => (v > 0 ? 1 : 0)).join('');
      if (next !== layers) {
        layers = next;
        material.needsUpdate = true;
      }
    },
    render(yaw, pitch, zoom) {
      pivot.rotation.set(Math.max(-0.7, Math.min(0.7, pitch)), yaw, 0);
      const z = Math.max(0.5, Math.min(3, zoom || 1));
      const dist = 6.4 / z / Math.min(1, camera.aspect);
      camera.position.set(0, dist * 0.22, dist);
      camera.lookAt(0, -0.05, 0);
      renderer.render(scene, camera);
    },
    restore() {
      room();
    },
    dispose() {
      extras.forEach(g => g.dispose());
      material.dispose();
      shadowMat.dispose();
      shadowTex?.dispose();
      env?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/* ---------------------------------------------------------------- 17.27: fluid orb */

/** What drives the orb each frame. */
export interface OrbFrame {
  /** Seconds. */
  time: number;
  /** Surface swell as a share of the radius, 0–0.4. */
  amp: number;
  /** How fast the surface churns. */
  speed: number;
  /** How much the flow twists. */
  swirl: number;
  /** Base hue, 0–360. */
  hue: number;
}
export interface OrbView {
  resize(width: number, height: number, ratio?: number): void;
  render(frame: OrbFrame): void;
  dispose(): void;
}

const orbVertex = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform float uSwirl;
varying vec3 vNormal; varying vec3 vView; varying float vSwell;
float wave(vec3 p, float t) {
  return sin(p.x * 2.1 + t * 1.3) * 0.5 + sin(p.y * 2.7 - t * 1.1 + p.z) * 0.32 + sin((p.z + p.x) * 3.3 + t * 1.7) * 0.18;
}
void main() {
  vec3 p = position;
  float a = uSwirl * p.y * 1.4 + uTime * 0.25 * uSwirl;
  vec3 q = vec3(p.x * cos(a) - p.z * sin(a), p.y, p.x * sin(a) + p.z * cos(a));
  float n = wave(q * 1.3, uTime);
  vSwell = n;
  p += normal * n * uAmp;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const orbFragment = /* glsl */ `
uniform float uHue; uniform float uTime;
varying vec3 vNormal; varying vec3 vView; varying float vSwell;
vec3 hsl(float h, float s, float l) {
  vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
}
void main() {
  float c = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
  float fres = 0.04 + 0.96 * pow(1.0 - c, 5.0);
  float h = uHue / 360.0;
  vec3 deep = hsl(h, 0.75, 0.34);
  vec3 glow = hsl(fract(h + 0.12 + vSwell * 0.06), 0.9, 0.62);
  vec3 film = hsl(fract(h - 0.18 + c * 0.35 + uTime * 0.02), 0.8, 0.7);
  vec3 col = mix(deep, glow, smoothstep(0.1, 0.95, c));
  col = mix(col, film, fres * 0.85);
  float spec = pow(max(0.0, dot(reflect(-normalize(vView), normalize(vNormal)), normalize(vec3(-0.4, 0.7, 0.6)))), 24.0);
  gl_FragColor = vec4(col + spec * 0.55, 0.96);
}`;

/** A liquid orb drawn by a small shader: a swelling, swirling surface with a Fresnel rim and a thin-film sheen. */
export function createOrb(canvas: HTMLCanvasElement): OrbView {
  const renderer = webgl(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.z = 4.4;
  const geometry = new IcosahedronGeometry(1, 24);
  const uniforms = { uTime: { value: 0 }, uAmp: { value: 0.2 }, uSwirl: { value: 0.3 }, uHue: { value: 220 } };
  const material = new ShaderMaterial({ uniforms, vertexShader: orbVertex, fragmentShader: orbFragment, transparent: true });
  scene.add(new Mesh(geometry, material));
  return {
    resize(width, height, cap) {
      if (width <= 0 || height <= 0) return;
      renderer.setPixelRatio(Math.min(cap ?? 2, globalThis.devicePixelRatio || 1));
      camera.aspect = width / height;
      camera.position.z = 4.4 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render(f) {
      uniforms.uTime.value = f.time * Math.max(0, f.speed);
      uniforms.uAmp.value = Math.max(0, Math.min(0.4, f.amp));
      uniforms.uSwirl.value = Math.max(0, Math.min(2, f.swirl));
      uniforms.uHue.value = ((f.hue % 360) + 360) % 360;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export interface SpatialInstrumentsApi {
  createInstrument: typeof createInstrument;
  createStage: typeof createStage;
  createOrb: typeof createOrb;
}
export const spatialInstruments: RuntimeModule<SpatialInstrumentsApi> = {
  id: 'spatial-instruments', version: RUNTIME_VERSION, tier: 'advanced', requires: ['core'], api: { createInstrument, createStage, createOrb },
};
