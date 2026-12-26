import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type ProgressCallback = (progress: number, stageIndex: number) => void;

interface BrickInstanceData {
  targetPos: THREE.Vector3;
  startPos: THREE.Vector3;
  targetRotY: number;
  startRot: THREE.Euler;
  scale: THREE.Vector3;
  delay: number;
  duration: number;
  color: THREE.Color;
}

interface DustMoteData {
  radius: number;
  angle: number;
  speed: number;
  yOffset: number;
  bobAmp: number;
  bobFreq: number;
  scale: number;
  rotSpeed: THREE.Vector3;
}

interface AnimatedElement {
  object: THREE.Object3D;
  targetPos: THREE.Vector3;
  offset: THREE.Vector3;
  targetScale?: THREE.Vector3;
  startScale?: THREE.Vector3;
  start: number;
  end: number;
  ease: (t: number) => number;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function segment(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function stageIndexFromProgress(p: number): number {
  if (p < 0.15) return 0;
  if (p < 0.38) return 1;
  if (p < 0.60) return 2;
  if (p < 0.80) return 3;
  return 4;
}

interface ProceduralTextureSet {
  brickColor: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  concreteColor: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  stuccoColor: THREE.CanvasTexture;
  stuccoBump: THREE.CanvasTexture;
  paverColor: THREE.CanvasTexture;
  paverBump: THREE.CanvasTexture;
  disposeAll: () => void;
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural texture.');
  }
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createProceduralTextures(): ProceduralTextureSet {
  const rand = seededRandom(20261226);

  // 1. Terracotta Brick (color + bump)
  const brickSize = 512;
  const [bColorC, bColorCtx] = createCanvas(brickSize);
  const [bBumpC, bBumpCtx] = createCanvas(brickSize);

  // Subtle recessed mortar rim
  bColorCtx.fillStyle = '#5c3124';
  bColorCtx.fillRect(0, 0, brickSize, brickSize);
  bBumpCtx.fillStyle = '#383838';
  bBumpCtx.fillRect(0, 0, brickSize, brickSize);

  // Main warm clay face
  const inset = 14;
  const grad = bColorCtx.createLinearGradient(0, 0, brickSize, brickSize);
  grad.addColorStop(0, '#b5563b');
  grad.addColorStop(0.5, '#a84b32');
  grad.addColorStop(1, '#923d28');
  bColorCtx.fillStyle = grad;
  bColorCtx.fillRect(inset, inset, brickSize - inset * 2, brickSize - inset * 2);

  bBumpCtx.fillStyle = '#d4d4d4';
  bBumpCtx.fillRect(inset, inset, brickSize - inset * 2, brickSize - inset * 2);

  // Dark firing bands
  for (let i = 0; i < 48; i++) {
    const x = inset + rand() * (brickSize - inset * 2);
    const y = inset + rand() * (brickSize - inset * 2);
    const w = 24 + rand() * 140;
    const h = 10 + rand() * 52;
    const dark = rand() > 0.45;
    bColorCtx.fillStyle = dark
      ? `rgba(68, 26, 16, ${0.06 + rand() * 0.14})`
      : `rgba(218, 122, 82, ${0.05 + rand() * 0.12})`;
    bColorCtx.fillRect(x - w * 0.5, y - h * 0.5, w, h);
  }

  // Sandy kiln speckle + pits
  for (let i = 0; i < 4200; i++) {
    const x = rand() * brickSize;
    const y = rand() * brickSize;
    const r = 0.6 + rand() * 2.1;
    const light = rand() > 0.52;
    bColorCtx.fillStyle = light
      ? `rgba(225, 160, 124, ${0.08 + rand() * 0.18})`
      : `rgba(54, 21, 13, ${0.12 + rand() * 0.24})`;
    bColorCtx.beginPath();
    bColorCtx.arc(x, y, r, 0, Math.PI * 2);
    bColorCtx.fill();

    const bv = Math.floor(light ? 200 + rand() * 50 : 75 + rand() * 70);
    bBumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bBumpCtx.fillRect(x, y, r * 1.4, r * 1.4);
  }

  // 2. Architectural Concrete (color + bump)
  const concSize = 512;
  const [cColorC, cColorCtx] = createCanvas(concSize);
  const [cBumpC, cBumpCtx] = createCanvas(concSize);

  cColorCtx.fillStyle = '#9ea3a8';
  cColorCtx.fillRect(0, 0, concSize, concSize);
  cBumpCtx.fillStyle = '#bdbdbd';
  cBumpCtx.fillRect(0, 0, concSize, concSize);

  // Subtle tonal mottling
  for (let i = 0; i < 90; i++) {
    const x = rand() * concSize;
    const y = rand() * concSize;
    const r = 20 + rand() * 85;
    const shade = 140 + Math.floor(rand() * 38);
    cColorCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 5}, ${0.06 + rand() * 0.08})`;
    cColorCtx.beginPath();
    cColorCtx.arc(x, y, r, 0, Math.PI * 2);
    cColorCtx.fill();
  }

  // Formwork seam lines + tie-rod holes
  cColorCtx.strokeStyle = 'rgba(72, 76, 82, 0.34)';
  cColorCtx.lineWidth = 2;
  cBumpCtx.strokeStyle = '#606060';
  cBumpCtx.lineWidth = 3;

  for (let x = 0; x <= concSize; x += 128) {
    cColorCtx.beginPath();
    cColorCtx.moveTo(x, 0);
    cColorCtx.lineTo(x, concSize);
    cColorCtx.stroke();
    cBumpCtx.beginPath();
    cBumpCtx.moveTo(x, 0);
    cBumpCtx.lineTo(x, concSize);
    cBumpCtx.stroke();
  }
  for (let y = 0; y <= concSize; y += 256) {
    cColorCtx.beginPath();
    cColorCtx.moveTo(0, y);
    cColorCtx.lineTo(concSize, y);
    cColorCtx.stroke();
    cBumpCtx.beginPath();
    cBumpCtx.moveTo(0, y);
    cBumpCtx.lineTo(concSize, y);
    cBumpCtx.stroke();
  }
  for (let x = 64; x < concSize; x += 128) {
    for (let y = 64; y < concSize; y += 128) {
      cColorCtx.fillStyle = 'rgba(65, 69, 75, 0.45)';
      cColorCtx.beginPath();
      cColorCtx.arc(x, y, 2.6, 0, Math.PI * 2);
      cColorCtx.fill();
      cBumpCtx.fillStyle = '#404040';
      cBumpCtx.beginPath();
      cBumpCtx.arc(x, y, 3, 0, Math.PI * 2);
      cBumpCtx.fill();
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 3600; i++) {
    const x = rand() * concSize;
    const y = rand() * concSize;
    const v = 128 + Math.floor((rand() - 0.5) * 60);
    cColorCtx.fillStyle = `rgba(${v},${v + 1},${v + 3},0.16)`;
    cColorCtx.fillRect(x, y, 1.6, 1.6);
    cBumpCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    cBumpCtx.fillRect(x, y, 1.6, 1.6);
  }

  // 3. White Stucco Facade (color + bump)
  const stuccoSize = 256;
  const [sColorC, sColorCtx] = createCanvas(stuccoSize);
  const [sBumpC, sBumpCtx] = createCanvas(stuccoSize);

  sColorCtx.fillStyle = '#f2f1ed';
  sColorCtx.fillRect(0, 0, stuccoSize, stuccoSize);
  sBumpCtx.fillStyle = '#c8c8c8';
  sBumpCtx.fillRect(0, 0, stuccoSize, stuccoSize);

  for (let i = 0; i < 2800; i++) {
    const x = rand() * stuccoSize;
    const y = rand() * stuccoSize;
    const sz = 0.8 + rand() * 1.8;
    const dark = rand() > 0.48;
    sColorCtx.fillStyle = dark
      ? `rgba(214, 210, 202, ${0.18 + rand() * 0.16})`
      : `rgba(252, 251, 248, ${0.22 + rand() * 0.18})`;
    sColorCtx.fillRect(x, y, sz, sz);
    const bv = Math.floor(dark ? 155 + rand() * 35 : 210 + rand() * 40);
    sBumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    sBumpCtx.fillRect(x, y, sz, sz);
  }

  // 4. Stone Driveway Pavers (color + bump)
  const paverSize = 512;
  const [pColorC, pColorCtx] = createCanvas(paverSize);
  const [pBumpC, pBumpCtx] = createCanvas(paverSize);

  pColorCtx.fillStyle = '#1f2328';
  pColorCtx.fillRect(0, 0, paverSize, paverSize);
  pBumpCtx.fillStyle = '#2e2e2e';
  pBumpCtx.fillRect(0, 0, paverSize, paverSize);

  const cols = 4;
  const rows = 4;
  const cellW = paverSize / cols;
  const cellH = paverSize / rows;
  const gap = 6;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? cellW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const px = c * cellW + offset + gap * 0.5;
      const py = r * cellH + gap * 0.5;
      const pw = cellW - gap;
      const ph = cellH - gap;
      const tone = 44 + Math.floor(rand() * 16);
      pColorCtx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 9})`;
      pColorCtx.fillRect(px, py, pw, ph);

      const bt = 175 + Math.floor(rand() * 45);
      pBumpCtx.fillStyle = `rgb(${bt},${bt},${bt})`;
      pBumpCtx.fillRect(px, py, pw, ph);
    }
  }

  // Fine stone speckle
  for (let i = 0; i < 3200; i++) {
    const x = rand() * paverSize;
    const y = rand() * paverSize;
    const v = 35 + Math.floor(rand() * 45);
    pColorCtx.fillStyle = `rgba(${v},${v + 3},${v + 7},0.28)`;
    pColorCtx.fillRect(x, y, 2, 2);
    const bv = 130 + Math.floor(rand() * 90);
    pBumpCtx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    pBumpCtx.fillRect(x, y, 2, 2);
  }

  const brickColor = configureTexture(bColorC, 1, 1, true);
  const brickBump = configureTexture(bBumpC, 1, 1, false);
  const concreteColor = configureTexture(cColorC, 2, 1, true);
  const concreteBump = configureTexture(cBumpC, 2, 1, false);
  const stuccoColor = configureTexture(sColorC, 3, 2, true);
  const stuccoBump = configureTexture(sBumpC, 3, 2, false);
  const paverColor = configureTexture(pColorC, 4, 3, true);
  const paverBump = configureTexture(pBumpC, 4, 3, false);

  return {
    brickColor,
    brickBump,
    concreteColor,
    concreteBump,
    stuccoColor,
    stuccoBump,
    paverColor,
    paverBump,
    disposeAll: () => {
      brickColor.dispose();
      brickBump.dispose();
      concreteColor.dispose();
      concreteBump.dispose();
      stuccoColor.dispose();
      stuccoBump.dispose();
      paverColor.dispose();
      paverBump.dispose();
    },
  };
}

export class BrickVillaStage {
  private readonly canvas: HTMLCanvasElement;
  private readonly onProgress?: ProgressCallback;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly envRT: THREE.WebGLRenderTarget;
  private readonly textures: ProceduralTextureSet;
  private readonly fog: THREE.FogExp2;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private readonly skyUniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uBottomColor: { value: THREE.Color };
  };

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly interiorLightGround: THREE.PointLight;
  private readonly interiorLightUpper: THREE.PointLight;

  private readonly heroBrick: THREE.Mesh;
  private readonly heroBrickBasePos = new THREE.Vector3(2.35, 2.7, 2.2);
  private readonly heroBrickDockPos = new THREE.Vector3(-3.75, 0.56, 1.98);
  private readonly heroBrickDockScale = 0.255;

  private readonly dustMesh: THREE.InstancedMesh;
  private readonly dustData: DustMoteData[] = [];

  private readonly masonryMesh: THREE.InstancedMesh;
  private readonly brickData: BrickInstanceData[] = [];

  private readonly animatedElements: AnimatedElement[] = [];
  private readonly stuccoMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly glassMaterials: THREE.MeshPhysicalMaterial[] = [];
  private readonly interiorGlowMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly bollardGlowMaterials: THREE.MeshStandardMaterial[] = [];

  private readonly dummy = new THREE.Object3D();
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpLook = new THREE.Vector3();
  private readonly tmpColorA = new THREE.Color();

  private readonly daySkyTop = new THREE.Color('#0c1729');
  private readonly daySkyMid = new THREE.Color('#162946');
  private readonly daySkyBottom = new THREE.Color('#050608');

  private readonly duskSkyTop = new THREE.Color('#03050b');
  private readonly duskSkyMid = new THREE.Color('#060912');
  private readonly duskSkyBottom = new THREE.Color('#020306');

  private readonly daySunColor = new THREE.Color('#f4f1ea');
  private readonly duskSunColor = new THREE.Color('#5f7cb3');
  private readonly dayHemiSky = new THREE.Color('#8cb0e0');
  private readonly duskHemiSky = new THREE.Color('#1e2d4a');

  private targetProgress = 0;
  private currentProgress = 0;
  private lastReportedStage = -1;
  private lastReportedProgress = -1;
  private elapsed = 0;
  private lastFrameTime = 0;
  private rafId: number | null = null;
  private isActive = true;
  private isDisposed = false;
  private isMobile = false;
  private reducedMotion = false;
  private readonly reducedMotionQuery: MediaQueryList;
  private readonly handleResizeBound: () => void;
  private readonly handleReducedMotionBound: (e: MediaQueryListEvent) => void;

  constructor(canvas: HTMLCanvasElement, onProgress?: ProgressCallback) {
    this.canvas = canvas;
    this.onProgress = onProgress;

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.reducedMotionQuery.matches;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#050608');
    this.fog = new THREE.FogExp2('#0d1626', 0.021);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 140);
    this.camera.position.set(0.2, 3.0, 9.8);

    // Environment reflections (no external downloads)
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();

    this.textures = createProceduralTextures();

    // Sky gradient dome
    this.skyUniforms = {
      uTopColor: { value: this.daySkyTop.clone() },
      uMidColor: { value: this.daySkyMid.clone() },
      uBottomColor: { value: this.daySkyBottom.clone() },
    };
    const skyGeo = this.trackGeo(new THREE.SphereGeometry(92, 32, 20));
    const skyMat = this.trackMat(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: this.skyUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uBottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float up = smoothstep(-0.08, 0.62, h);
            float down = smoothstep(-0.02, -0.45, h);
            vec3 col = mix(uMidColor, uTopColor, up);
            col = mix(col, uBottomColor, down);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(skyDome);

    // Lighting rig
    this.hemiLight = new THREE.HemisphereLight('#8cb0e0', '#181c22', 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#f4f1ea', 2.4);
    this.sunLight.position.set(14, 18, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 52;
    const d = 14;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight('#6c8ec4', 0.9);
    this.rimLight.position.set(-12, 8, -10);
    this.scene.add(this.rimLight);

    this.interiorLightGround = new THREE.PointLight('#ffb969', 0, 16, 1.6);
    this.interiorLightGround.position.set(1.0, 2.0, 2.4);
    this.scene.add(this.interiorLightGround);

    this.interiorLightUpper = new THREE.PointLight('#ffc078', 0, 16, 1.6);
    this.interiorLightUpper.position.set(1.1, 4.9, 3.6);
    this.scene.add(this.interiorLightUpper);

    // Ground plane
    const groundGeo = this.trackGeo(new THREE.PlaneGeometry(140, 140));
    const groundMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0e131b',
        roughness: 0.94,
        metalness: 0.04,
      })
    );
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Build hero beveled terracotta brick
    const heroGeo = this.trackGeo(new RoundedBoxGeometry(2.65, 0.92, 1.24, 5, 0.1));
    const heroMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: this.textures.brickColor,
        bumpMap: this.textures.brickBump,
        bumpScale: 0.035,
        roughness: 0.82,
        metalness: 0.04,
      })
    );
    this.heroBrick = new THREE.Mesh(heroGeo, heroMat);
    this.heroBrick.position.copy(this.heroBrickBasePos);
    this.heroBrick.castShadow = true;
    this.heroBrick.receiveShadow = true;
    this.scene.add(this.heroBrick);

    // Build orbiting terracotta shards / dust motes
    this.dustMesh = this.buildDustMotes();
    this.scene.add(this.dustMesh);

    // Build instanced masonry walls
    this.masonryMesh = this.buildMasonryWalls();
    this.scene.add(this.masonryMesh);

    // Build architectural structure, slabs, mullions, glass, stucco & landscaping
    this.buildConcreteAndSteel();
    this.buildGlassAndInterior();
    this.buildStuccoCladding();
    this.buildLandscaping();

    this.handleResizeBound = () => this.resize();
    this.handleReducedMotionBound = (e: MediaQueryListEvent) => {
      this.reducedMotion = e.matches;
    };

    window.addEventListener('resize', this.handleResizeBound);
    this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionBound);

    this.resize();
    this.updateScene(0, 0);
    this.renderer.render(this.scene, this.camera);
    this.reportProgress(0);
    this.startLoop();
  }

  public setProgress(p: number): void {
    this.targetProgress = clamp01(p);
  }

  public setActive(active: boolean): void {
    if (this.isDisposed || this.isActive === active) return;
    this.isActive = active;
    if (active) {
      this.lastFrameTime = performance.now();
      this.startLoop();
    } else if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize(): void {
    if (this.isDisposed) return;
    const width = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.isMobile = width <= 768;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    this.isActive = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this.handleResizeBound);
    this.reducedMotionQuery.removeEventListener('change', this.handleReducedMotionBound);

    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materials) mat.dispose();
    this.textures.disposeAll();
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  private buildDustMotes(): THREE.InstancedMesh {
    const count = 36;
    const geo = this.trackGeo(new RoundedBoxGeometry(0.14, 0.08, 0.1, 2, 0.02));
    const mat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#b45a3d',
        roughness: 0.78,
        metalness: 0.05,
        transparent: true,
        opacity: 0.85,
      })
    );
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    const rand = seededRandom(88412);

    for (let i = 0; i < count; i++) {
      this.dustData.push({
        radius: 1.65 + rand() * 1.95,
        angle: (i / count) * Math.PI * 2 + rand() * 0.4,
        speed: (0.14 + rand() * 0.22) * (rand() > 0.5 ? 1 : -1),
        yOffset: (rand() - 0.5) * 2.1,
        bobAmp: 0.08 + rand() * 0.16,
        bobFreq: 0.7 + rand() * 1.1,
        scale: 0.45 + rand() * 1.25,
        rotSpeed: new THREE.Vector3(
          (rand() - 0.5) * 0.8,
          (rand() - 0.5) * 0.9,
          (rand() - 0.5) * 0.6
        ),
      });
    }
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return mesh;
  }

  private buildMasonryWalls(): THREE.InstancedMesh {
    const brickW = 0.66;
    const brickH = 0.27;
    const brickD = 0.34;
    const gap = 0.025;
    const stepX = brickW + gap;
    const stepY = brickH + gap;

    const specs: Array<{ pos: THREE.Vector3; rotY: number; rowNorm: number }> = [];

    const addWall = (
      startX: number,
      endX: number,
      z: number,
      baseY: number,
      rows: number,
      rotY: number,
      swapXZ = false
    ): void => {
      const length = Math.abs(endX - startX);
      const count = Math.max(2, Math.floor(length / stepX));
      for (let r = 0; r < rows; r++) {
        const y = baseY + brickH * 0.5 + r * stepY;
        const rowShift = r % 2 === 1 ? stepX * 0.35 : 0;
        for (let c = 0; c < count; c++) {
          const t = count === 1 ? 0.5 : c / (count - 1);
          const along = startX + t * (endX - startX) + (c < count - 1 ? rowShift * 0.35 : 0);
          const pos = swapXZ
            ? new THREE.Vector3(z, y, along)
            : new THREE.Vector3(along, y, z);
          specs.push({ pos, rotY, rowNorm: (y - 0.35) / 5.9 });
        }
      }
    };

    // Ground floor masonry (accent wall bay on left front + left flank + right pier + back band)
    addWall(-4.0, -1.85, 2.02, 0.35, 9, 0); // Front-left terracotta accent bay
    addWall(3.35, 4.05, 2.02, 0.35, 9, 0); // Front-right structural brick pier
    addWall(-2.35, 1.9, -4.05, 0.35, 9, Math.PI / 2, true); // Left flank wall
    addWall(-4.0, 4.0, -2.42, 0.35, 6, 0); // Back wall lower-mid band

    // Upper floor cantilevered masonry (left accent bay + upper right return + back wall)
    addWall(-4.65, -1.35, 3.22, 3.57, 8, 0); // Upper front-left brick accent wall
    addWall(-2.2, 3.05, -4.72, 3.57, 8, Math.PI / 2, true); // Upper left side wall
    addWall(-4.6, 3.85, -2.25, 3.57, 6, 0); // Upper back wall

    const rand = seededRandom(77331);
    const baseColors = [
      new THREE.Color('#a84b32'),
      new THREE.Color('#9c422c'),
      new THREE.Color('#b6593e'),
      new THREE.Color('#8e3c27'),
      new THREE.Color('#c06344'),
    ];

    const total = specs.length;
    const geo = this.trackGeo(new RoundedBoxGeometry(brickW, brickH, brickD, 2, 0.03));
    const mat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: this.textures.brickColor,
        bumpMap: this.textures.brickBump,
        bumpScale: 0.025,
        roughness: 0.84,
        metalness: 0.03,
      })
    );

    const mesh = new THREE.InstancedMesh(geo, mat, total);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < total; i++) {
      const s = specs[i];
      const spreadX = (rand() - 0.5) * 6.5;
      const spreadZ = (rand() - 0.5) * 5.0;
      const startPos = new THREE.Vector3(
        s.pos.x + spreadX,
        10.5 + s.rowNorm * 5.5 + rand() * 5.2,
        s.pos.z + spreadZ
      );
      const delay = clamp01(s.rowNorm * 0.58 + rand() * 0.14);
      const duration = 0.28 + rand() * 0.12;
      const col = baseColors[Math.floor(rand() * baseColors.length)].clone();

      this.brickData.push({
        targetPos: s.pos,
        startPos,
        targetRotY: s.rotY,
        startRot: new THREE.Euler(
          (rand() - 0.5) * 2.2,
          s.rotY + (rand() - 0.5) * 2.4,
          (rand() - 0.5) * 1.8
        ),
        scale: new THREE.Vector3(1, 1, 1),
        delay,
        duration,
        color: col,
      });

      mesh.setColorAt(i, col);
    }

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    return mesh;
  }

  private addAnimatedBox(
    size: [number, number, number],
    pos: [number, number, number],
    material: THREE.Material,
    offset: [number, number, number],
    start: number,
    end: number,
    ease: (t: number) => number = easeOutCubic,
    castShadow = true,
    receiveShadow = true
  ): THREE.Mesh {
    const geo = this.trackGeo(new THREE.BoxGeometry(size[0], size[1], size[2]));
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.scene.add(mesh);

    this.animatedElements.push({
      object: mesh,
      targetPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      offset: new THREE.Vector3(offset[0], offset[1], offset[2]),
      start,
      end,
      ease,
    });
    return mesh;
  }

  private buildConcreteAndSteel(): void {
    const concreteMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: this.textures.concreteColor,
        bumpMap: this.textures.concreteBump,
        bumpScale: 0.02,
        roughness: 0.82,
        metalness: 0.06,
      })
    );
    const steelMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1b1f26',
        roughness: 0.34,
        metalness: 0.82,
      })
    );

    // Ground plinth concrete slab
    this.addAnimatedBox([9.8, 0.35, 6.2], [0.0, 0.175, 0.25], concreteMat, [0, -1.8, 0], 0.36, 0.48);

    // Entry floating concrete steps
    this.addAnimatedBox([3.4, 0.14, 0.9], [1.1, 0.07, 3.65], concreteMat, [0, -1.2, 0.6], 0.40, 0.50);
    this.addAnimatedBox([3.4, 0.14, 0.7], [1.1, 0.21, 3.25], concreteMat, [0, -1.2, 0.6], 0.42, 0.52);

    // Cantilevered second-floor concrete slab
    this.addAnimatedBox([10.5, 0.42, 6.8], [-0.35, 3.36, 0.68], concreteMat, [-4.5, 0.4, 0], 0.41, 0.55);

    // Roof overhang concrete slab & dark steel fascia parapet
    this.addAnimatedBox([11.0, 0.38, 7.35], [-0.25, 6.46, 0.76], concreteMat, [0, 3.4, 0], 0.46, 0.59);
    this.addAnimatedBox([11.08, 0.14, 7.42], [-0.25, 6.72, 0.76], steelMat, [0, 3.8, 0], 0.49, 0.60);

    // Corner structural steel columns
    const columnPositions: Array<[number, number, number]> = [
      [3.92, 1.75, 2.28],
      [-1.78, 1.75, 2.28],
      [3.92, 1.75, -2.35],
      [3.78, 4.92, 3.45],
      [-1.25, 4.92, 3.45],
      [-4.82, 4.92, 3.45],
    ];
    for (let i = 0; i < columnPositions.length; i++) {
      const [cx, cy, cz] = columnPositions[i];
      this.addAnimatedBox(
        [0.16, cy < 3 ? 2.84 : 2.74, 0.16],
        [cx, cy, cz],
        steelMat,
        [0, 2.6, 0],
        0.44 + i * 0.015,
        0.58 + i * 0.015
      );
    }

    // Dark anodized window mullions (ground & upper)
    const groundMullions = [-0.6, 0.85, 2.35];
    for (let i = 0; i < groundMullions.length; i++) {
      this.addAnimatedBox(
        [0.07, 2.8, 0.1],
        [groundMullions[i], 1.75, 2.18],
        steelMat,
        [0, 1.8, 0],
        0.49 + i * 0.018,
        0.60
      );
    }
    const upperMullions = [0.05, 1.35, 2.6];
    for (let i = 0; i < upperMullions.length; i++) {
      this.addAnimatedBox(
        [0.07, 2.72, 0.1],
        [upperMullions[i], 4.92, 3.35],
        steelMat,
        [0, 1.8, 0],
        0.51 + i * 0.018,
        0.61
      );
    }

    // Horizontal dark transom beams
    this.addAnimatedBox([5.72, 0.09, 0.14], [1.08, 3.12, 2.18], steelMat, [2.2, 0, 0], 0.48, 0.59);
    this.addAnimatedBox([5.08, 0.09, 0.14], [1.26, 6.24, 3.35], steelMat, [2.2, 0, 0], 0.50, 0.60);
  }

  private buildGlassAndInterior(): void {
    const createGlassMat = (): THREE.MeshPhysicalMaterial => {
      const mat = this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#a8c2d8',
          roughness: 0.07,
          metalness: 0.18,
          transmission: 0.25,
          thickness: 0.18,
          transparent: true,
          opacity: 0,
          envMapIntensity: 1.5,
        })
      );
      this.glassMaterials.push(mat);
      return mat;
    };

    const gMatGround = createGlassMat();
    const gMatUpper = createGlassMat();

    // Ground floor curtain wall panels
    this.addAnimatedBox([5.65, 2.78, 0.06], [1.08, 1.74, 2.16], gMatGround, [0, 0, 2.2], 0.60, 0.74, easeInOutCubic, false, false);
    // Side glass return on ground floor
    this.addAnimatedBox([0.06, 2.78, 4.3], [3.9, 1.74, 0.02], gMatGround, [2.2, 0, 0], 0.62, 0.76, easeInOutCubic, false, false);

    // Upper floor curtain wall panels
    this.addAnimatedBox([5.0, 2.7, 0.06], [1.26, 4.92, 3.34], gMatUpper, [0, 0, 2.4], 0.63, 0.78, easeInOutCubic, false, false);
    // Upper side glass return
    this.addAnimatedBox([0.06, 2.7, 5.4], [3.76, 4.92, 0.64], gMatUpper, [2.2, 0, 0], 0.65, 0.79, easeInOutCubic, false, false);

    // Interior warm glowing room planes (dark during day, warm amber at twilight)
    const createGlowMat = (): THREE.MeshStandardMaterial => {
      const mat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: '#1f232a',
          emissive: '#ffb969',
          emissiveIntensity: 0,
          roughness: 0.9,
          metalness: 0.0,
        })
      );
      this.interiorGlowMaterials.push(mat);
      return mat;
    };

    const groundGlowMat = createGlowMat();
    const upperGlowMat = createGlowMat();

    const gRoomGeo = this.trackGeo(new THREE.BoxGeometry(5.3, 2.6, 3.4));
    const gRoom = new THREE.Mesh(gRoomGeo, groundGlowMat);
    gRoom.position.set(1.05, 1.72, 0.15);
    this.scene.add(gRoom);

    const uRoomGeo = this.trackGeo(new THREE.BoxGeometry(4.7, 2.52, 4.0));
    const uRoom = new THREE.Mesh(uRoomGeo, upperGlowMat);
    uRoom.position.set(1.22, 4.9, 1.05);
    this.scene.add(uRoom);
  }

  private buildStuccoCladding(): void {
    const createStuccoMat = (): THREE.MeshStandardMaterial => {
      const mat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: '#f2f1ed',
          map: this.textures.stuccoColor,
          bumpMap: this.textures.stuccoBump,
          bumpScale: 0.012,
          roughness: 0.88,
          metalness: 0.02,
          transparent: true,
          opacity: 0,
        })
      );
      this.stuccoMaterials.push(mat);
      return mat;
    };

    const sMat = createStuccoMat();

    // Sweeping white stucco facade panels — intentionally leave the left terracotta accent bay exposed!
    // Right-front ground pier cladding cap
    this.addAnimatedBox([0.85, 2.78, 0.18], [3.85, 1.74, 2.26], sMat, [1.8, 0, 0], 0.66, 0.78);
    // Upper left wrap trim panel (frames the exposed terracotta brick wall bay cleanly)
    this.addAnimatedBox([1.25, 2.72, 0.22], [-4.32, 4.92, 3.44], sMat, [-2.4, 0, 0], 0.68, 0.80);
    // Upper fascia front-right architectural wing
    this.addAnimatedBox([0.78, 2.72, 0.24], [3.68, 4.92, 3.46], sMat, [2.2, 0, 0], 0.67, 0.79);
    // Upper left side stucco return (partial, keeping masonry accent peeking out)
    this.addAnimatedBox([0.24, 2.72, 3.4], [-4.9, 4.92, -0.45], sMat, [-1.8, 0, 0], 0.69, 0.80);
    // Ground right stucco rear side volume
    this.addAnimatedBox([0.22, 2.78, 2.6], [-4.16, 1.74, -1.0], sMat, [-1.8, 0, 0], 0.68, 0.79);
    // Sculptural crisp white entry frame blade
    this.addAnimatedBox([0.36, 2.8, 1.15], [-1.72, 1.75, 2.62], sMat, [0, 1.4, 0], 0.70, 0.81);
  }

  private buildLandscaping(): void {
    const paverMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#30353d',
        map: this.textures.paverColor,
        bumpMap: this.textures.paverBump,
        bumpScale: 0.025,
        roughness: 0.76,
        metalness: 0.12,
      })
    );
    const planterMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2a2e35',
        map: this.textures.concreteColor,
        bumpMap: this.textures.concreteBump,
        bumpScale: 0.015,
        roughness: 0.86,
        metalness: 0.06,
      })
    );
    const trunkMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#46382f',
        roughness: 0.92,
        metalness: 0.0,
      })
    );
    const foliageDarkMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2f4535',
        roughness: 0.88,
        metalness: 0.0,
      })
    );
    const foliageLightMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#415c44',
        roughness: 0.86,
        metalness: 0.0,
      })
    );
    const bollardBodyMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#171a20',
        roughness: 0.36,
        metalness: 0.78,
      })
    );

    // Stone driveway & courtyard terrace
    this.addAnimatedBox([15.2, 0.12, 11.8], [0.55, 0.02, 2.55], paverMat, [0, -0.9, 0], 0.80, 0.89, easeOutCubic, false, true);

    // Low architectural planter walls
    this.addAnimatedBox([3.4, 0.52, 0.95], [-3.4, 0.28, 3.65], planterMat, [0, -0.9, 0], 0.82, 0.91);
    this.addAnimatedBox([2.8, 0.44, 0.9], [5.8, 0.24, 3.25], planterMat, [0, -0.9, 0], 0.83, 0.92);

    // 3 stylized modern olive/cypress architectural trees
    const treeConfigs: Array<{ pos: [number, number, number]; scale: number; start: number }> = [
      { pos: [-5.7, 0.04, 1.9], scale: 1.05, start: 0.83 },
      { pos: [6.0, 0.04, 2.75], scale: 0.92, start: 0.85 },
      { pos: [6.3, 0.04, -1.6], scale: 1.18, start: 0.87 },
    ];

    const trunkGeo = this.trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 2.1, 8));
    const canopyGeoA = this.trackGeo(new THREE.IcosahedronGeometry(0.85, 1));
    const canopyGeoB = this.trackGeo(new THREE.IcosahedronGeometry(0.62, 1));

    for (const cfg of treeConfigs) {
      const group = new THREE.Group();
      group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.05 * cfg.scale;
      trunk.scale.set(cfg.scale, cfg.scale, cfg.scale);
      trunk.castShadow = true;
      group.add(trunk);

      const c1 = new THREE.Mesh(canopyGeoA, foliageDarkMat);
      c1.position.set(0.08 * cfg.scale, 2.25 * cfg.scale, 0);
      c1.scale.set(cfg.scale * 1.15, cfg.scale * 0.92, cfg.scale * 1.05);
      c1.castShadow = true;
      group.add(c1);

      const c2 = new THREE.Mesh(canopyGeoB, foliageLightMat);
      c2.position.set(-0.48 * cfg.scale, 2.55 * cfg.scale, 0.25 * cfg.scale);
      c2.scale.setScalar(cfg.scale);
      c2.castShadow = true;
      group.add(c2);

      const c3 = new THREE.Mesh(canopyGeoB, foliageDarkMat);
      c3.position.set(0.55 * cfg.scale, 2.02 * cfg.scale, -0.18 * cfg.scale);
      c3.scale.setScalar(cfg.scale * 0.88);
      c3.castShadow = true;
      group.add(c3);

      this.scene.add(group);
      this.animatedElements.push({
        object: group,
        targetPos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
        offset: new THREE.Vector3(0, -0.8, 0),
        targetScale: new THREE.Vector3(1, 1, 1),
        startScale: new THREE.Vector3(0.01, 0.01, 0.01),
        start: cfg.start,
        end: cfg.start + 0.11,
        ease: easeOutBack,
      });
    }

    // 4 warm pathway bollards
    const bollardBodyGeo = this.trackGeo(new THREE.CylinderGeometry(0.06, 0.065, 0.62, 10));
    const bollardCapGeo = this.trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 0.09, 10));
    const bollardPositions: Array<[number, number, number]> = [
      [-0.55, 0.08, 4.75],
      [2.85, 0.08, 4.75],
      [-0.55, 0.08, 6.4],
      [2.85, 0.08, 6.4],
    ];

    for (let i = 0; i < bollardPositions.length; i++) {
      const [bx, by, bz] = bollardPositions[i];
      const glowMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: '#2c2520',
          emissive: '#ffb866',
          emissiveIntensity: 0,
          roughness: 0.35,
          metalness: 0.1,
        })
      );
      this.bollardGlowMaterials.push(glowMat);

      const group = new THREE.Group();
      group.position.set(bx, by, bz);

      const body = new THREE.Mesh(bollardBodyGeo, bollardBodyMat);
      body.position.y = 0.31;
      body.castShadow = true;
      group.add(body);

      const cap = new THREE.Mesh(bollardCapGeo, glowMat);
      cap.position.y = 0.59;
      group.add(cap);

      this.scene.add(group);
      this.animatedElements.push({
        object: group,
        targetPos: new THREE.Vector3(bx, by, bz),
        offset: new THREE.Vector3(0, -0.5, 0),
        start: 0.85 + i * 0.015,
        end: 0.96,
        ease: easeOutCubic,
      });
    }
  }

  private startLoop(): void {
    if (this.rafId !== null || this.isDisposed || !this.isActive) return;
    this.lastFrameTime = performance.now();

    const tick = (now: number): void => {
      if (!this.isActive || this.isDisposed) {
        this.rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      this.elapsed += dt;

      // Exponential lerp damping for buttery-smooth scroll scrubbing
      const damping = 1 - Math.exp(-7.5 * dt);
      this.currentProgress += (this.targetProgress - this.currentProgress) * damping;
      if (Math.abs(this.targetProgress - this.currentProgress) < 0.0002) {
        this.currentProgress = this.targetProgress;
      }

      this.updateScene(this.currentProgress, this.elapsed);
      this.renderer.render(this.scene, this.camera);
      this.reportProgress(this.currentProgress);

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private reportProgress(p: number): void {
    if (!this.onProgress) return;
    const stageIndex = stageIndexFromProgress(p);
    if (
      stageIndex !== this.lastReportedStage ||
      Math.abs(p - this.lastReportedProgress) > 0.004
    ) {
      this.lastReportedStage = stageIndex;
      this.lastReportedProgress = p;
      this.onProgress(p, stageIndex);
    }
  }

  private updateScene(p: number, t: number): void {
    const motionScale = this.reducedMotion ? 0.15 : 1;

    // --- 1. Hero brick motion (floats right-center, then dives into foundation corner) ---
    const diveT = easeInOutCubic(segment(p, 0.13, 0.30));
    const bobY = Math.sin(t * 1.1) * 0.14 * motionScale * (1 - diveT);
    const mobileHeroX = this.isMobile ? 0.0 : this.heroBrickBasePos.x;

    this.heroBrick.position.set(
      THREE.MathUtils.lerp(mobileHeroX, this.heroBrickDockPos.x, diveT),
      THREE.MathUtils.lerp(this.heroBrickBasePos.y + bobY, this.heroBrickDockPos.y, diveT),
      THREE.MathUtils.lerp(this.heroBrickBasePos.z, this.heroBrickDockPos.z, diveT)
    );
    this.heroBrick.scale.setScalar(THREE.MathUtils.lerp(1.0, this.heroBrickDockScale, diveT));
    this.heroBrick.rotation.set(
      THREE.MathUtils.lerp(0.26 + Math.sin(t * 0.65) * 0.06 * motionScale, 0, diveT),
      THREE.MathUtils.lerp(-0.48 + t * 0.18 * motionScale, 0, diveT),
      THREE.MathUtils.lerp(0.08 + Math.cos(t * 0.55) * 0.04 * motionScale, 0, diveT)
    );

    // --- 2. Orbiting terracotta shards / dust motes ---
    const dustFade = 1 - segment(p, 0.18, 0.34);
    this.dustMesh.visible = dustFade > 0.01;
    if (this.dustMesh.visible) {
      const centerX = this.heroBrick.position.x;
      const centerY = this.heroBrick.position.y;
      const centerZ = this.heroBrick.position.z;
      const spreadOut = 1 + segment(p, 0.12, 0.32) * 1.8;

      for (let i = 0; i < this.dustData.length; i++) {
        const d = this.dustData[i];
        const a = d.angle + t * d.speed * motionScale;
        const r = d.radius * spreadOut;
        this.dummy.position.set(
          centerX + Math.cos(a) * r,
          centerY + d.yOffset * spreadOut + Math.sin(t * d.bobFreq + i) * d.bobAmp * motionScale,
          centerZ + Math.sin(a) * r * 0.72
        );
        this.dummy.rotation.set(
          t * d.rotSpeed.x * motionScale + i,
          t * d.rotSpeed.y * motionScale,
          t * d.rotSpeed.z * motionScale
        );
        this.dummy.scale.setScalar(d.scale * dustFade);
        this.dummy.updateMatrix();
        this.dustMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.dustMesh.instanceMatrix.needsUpdate = true;
    }

    // --- 3. Brick rain & rising masonry walls (p: 0.14 -> 0.40) ---
    const rainGlobal = segment(p, 0.14, 0.40);
    this.masonryMesh.visible = rainGlobal > 0.002;
    if (this.masonryMesh.visible) {
      for (let i = 0; i < this.brickData.length; i++) {
        const b = this.brickData[i];
        const localT = clamp01((rainGlobal - b.delay) / b.duration);
        if (localT <= 0.001) {
          this.dummy.scale.setScalar(0.0001);
          this.dummy.position.copy(b.startPos);
          this.dummy.updateMatrix();
          this.masonryMesh.setMatrixAt(i, this.dummy.matrix);
          continue;
        }
        const eased = easeOutBack(localT);
        const clampedPos = Math.min(eased, 1.06);
        this.dummy.position.lerpVectors(b.startPos, b.targetPos, clampedPos);
        this.dummy.rotation.set(
          THREE.MathUtils.lerp(b.startRot.x, 0, easeOutCubic(localT)),
          THREE.MathUtils.lerp(b.startRot.y, b.targetRotY, easeOutCubic(localT)),
          THREE.MathUtils.lerp(b.startRot.z, 0, easeOutCubic(localT))
        );
        const s = easeOutCubic(Math.min(1, localT * 2.4));
        this.dummy.scale.set(s, s, s);
        this.dummy.updateMatrix();
        this.masonryMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.masonryMesh.instanceMatrix.needsUpdate = true;
    }

    // --- 4. Animated structural, facade & landscape elements ---
    for (let i = 0; i < this.animatedElements.length; i++) {
      const el = this.animatedElements[i];
      const localT = segment(p, el.start, el.end);
      el.object.visible = localT > 0.002;
      if (!el.object.visible) continue;

      const eased = el.ease(localT);
      this.tmpVec.copy(el.offset).multiplyScalar(1 - eased);
      el.object.position.copy(el.targetPos).add(this.tmpVec);

      if (el.startScale && el.targetScale) {
        el.object.scale.lerpVectors(el.startScale, el.targetScale, eased);
      }
    }

    // --- 5. Glass & stucco fade-ins ---
    const glassOpacity = 0.58 * easeInOutCubic(segment(p, 0.60, 0.78));
    for (const gm of this.glassMaterials) {
      gm.opacity = glassOpacity;
    }
    const stuccoOpacity = easeInOutCubic(segment(p, 0.65, 0.80));
    for (const sm of this.stuccoMaterials) {
      sm.opacity = stuccoOpacity;
    }

    // --- 6. Twilight dusk sky & warm hospitality lighting ---
    const duskT = easeInOutCubic(segment(p, 0.78, 1.0));

    this.skyUniforms.uTopColor.value.copy(this.daySkyTop).lerp(this.duskSkyTop, duskT);
    this.skyUniforms.uMidColor.value.copy(this.daySkyMid).lerp(this.duskSkyMid, duskT);
    this.skyUniforms.uBottomColor.value.copy(this.daySkyBottom).lerp(this.duskSkyBottom, duskT);

    this.tmpColorA.copy(this.daySkyMid).lerp(this.duskSkyMid, duskT);
    this.fog.color.copy(this.tmpColorA).multiplyScalar(0.72);
    this.fog.density = THREE.MathUtils.lerp(0.02, 0.026, duskT);

    this.sunLight.color.copy(this.daySunColor).lerp(this.duskSunColor, duskT);
    this.sunLight.intensity = THREE.MathUtils.lerp(2.4, 0.68, duskT);
    this.hemiLight.color.copy(this.dayHemiSky).lerp(this.duskHemiSky, duskT);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.36, duskT);
    this.rimLight.intensity = THREE.MathUtils.lerp(0.88, 1.15, duskT);

    const glowT = easeInOutCubic(segment(p, 0.80, 0.98));
    for (const im of this.interiorGlowMaterials) {
      im.emissiveIntensity = glowT * 2.15;
    }
    for (const bm of this.bollardGlowMaterials) {
      bm.emissiveIntensity = glowT * 2.8;
    }
    this.interiorLightGround.intensity = glowT * 36;
    this.interiorLightUpper.intensity = glowT * 32;

    // --- 7. Dynamic camera choreography ---
    this.updateCamera(p, t, motionScale);
  }

  private updateCamera(p: number, t: number, motionScale: number): void {
    const swayX = Math.sin(t * 0.35) * 0.22 * motionScale;
    const swayY = Math.cos(t * 0.28) * 0.12 * motionScale;

    if (this.isMobile) {
      // Portrait framing: centered and slightly further back
      const t1 = easeInOutCubic(segment(p, 0.10, 0.36));
      const t2 = easeInOutCubic(segment(p, 0.36, 0.68));
      const t3 = easeInOutCubic(segment(p, 0.68, 1.0));

      const camX = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, 6.2, t1), -4.5, t2),
        10.5,
        t3
      );
      const camY = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(3.2, 6.4, t1), 5.6, t2),
        4.6,
        t3
      );
      const camZ = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(11.6, 18.8, t1), 19.6, t2),
        21.8,
        t3
      );

      const lookX = THREE.MathUtils.lerp(0.0, 0.1, t1);
      const lookY = THREE.MathUtils.lerp(2.7, 3.0, t1);

      this.camera.position.set(camX + swayX, camY + swayY, camZ);
      this.tmpLook.set(lookX, lookY, 0.6);
      this.camera.lookAt(this.tmpLook);
      return;
    }

    // Desktop editorial framing:
    // Stage 0 (0.00 -> 0.14): hero brick right-center, left side clear for contact block
    // Stage 1 (0.14 -> 0.38): dynamic sweep framing rising masonry
    // Stage 2 (0.38 -> 0.60): elevated 3/4 view for cantilevered slabs & steel
    // Stage 3 (0.60 -> 0.80): crisp architectural elevation sweep for glass & stucco
    // Stage 4 (0.80 -> 1.00): twilight finale shifted so villa rests cleanly right-center
    const t1 = easeInOutCubic(segment(p, 0.12, 0.38));
    const t2 = easeInOutCubic(segment(p, 0.38, 0.62));
    const t3 = easeInOutCubic(segment(p, 0.62, 0.82));
    const t4 = easeInOutCubic(segment(p, 0.82, 1.0));

    let camX = 0.0;
    let camY = 3.05;
    let camZ = 9.4;

    let lookX = 0.45;
    let lookY = 2.6;
    let lookZ = 1.6;

    // 0 -> 1
    camX = THREE.MathUtils.lerp(camX, 8.6, t1);
    camY = THREE.MathUtils.lerp(camY, 6.2, t1);
    camZ = THREE.MathUtils.lerp(camZ, 15.8, t1);
    lookX = THREE.MathUtils.lerp(lookX, -0.8, t1);
    lookY = THREE.MathUtils.lerp(lookY, 2.9, t1);
    lookZ = THREE.MathUtils.lerp(lookZ, 0.6, t1);

    // 1 -> 2
    camX = THREE.MathUtils.lerp(camX, -7.8, t2);
    camY = THREE.MathUtils.lerp(camY, 5.4, t2);
    camZ = THREE.MathUtils.lerp(camZ, 16.4, t2);
    lookX = THREE.MathUtils.lerp(lookX, -0.6, t2);
    lookY = THREE.MathUtils.lerp(lookY, 3.2, t2);
    lookZ = THREE.MathUtils.lerp(lookZ, 0.7, t2);

    // 2 -> 3
    camX = THREE.MathUtils.lerp(camX, 10.6, t3);
    camY = THREE.MathUtils.lerp(camY, 4.6, t3);
    camZ = THREE.MathUtils.lerp(camZ, 15.4, t3);
    lookX = THREE.MathUtils.lerp(lookX, -1.3, t3);
    lookY = THREE.MathUtils.lerp(lookY, 3.1, t3);
    lookZ = THREE.MathUtils.lerp(lookZ, 0.7, t3);

    // 3 -> 4 (finale: push camera slightly left-looking so villa sits cleanly right-center!)
    camX = THREE.MathUtils.lerp(camX, 8.2, t4);
    camY = THREE.MathUtils.lerp(camY, 4.15, t4);
    camZ = THREE.MathUtils.lerp(camZ, 17.2, t4);
    lookX = THREE.MathUtils.lerp(lookX, -2.15, t4);
    lookY = THREE.MathUtils.lerp(lookY, 2.95, t4);
    lookZ = THREE.MathUtils.lerp(lookZ, 0.9, t4);

    this.camera.position.set(camX + swayX, camY + swayY, camZ);
    this.tmpLook.set(lookX, lookY, lookZ);
    this.camera.lookAt(this.tmpLook);
  }
}
