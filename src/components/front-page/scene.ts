import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshLambertMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Sphere,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  VideoTexture,
  WebGLRenderer,
} from 'three';
import { COMPACT, WIDE, loadPressFonts, photoRect, storyRects, typeset, type Ink, type PageSize } from './typeset';
import { alsoInside, type Edition } from './editions';

/**
 * The table: folded newspapers in WebGL, drawn over the page so they can lie on top of real HTML
 * type and cast shadows on it. One world unit is one CSS pixel at table height, which is how the
 * paper lines up with the DOM slot it is meant to land in.
 */

const FOV = 28;
const PILE = 3;
const TOSS_S = 1.15;
const TOSS_GAP_S = 0.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
/** Frame-rate independent easing toward a target */
const chase = (from: number, to: number, rate: number, dt: number) => mix(from, to, 1 - Math.exp(-rate * dt));

export const INKS: Record<string, Ink> = {
  day: { paper: '#e9e4d6', ink: '#17171a', mute: '#c9c2b0', accent: '#b8301f' },
  night: { paper: '#1a1a1e', ink: '#e8e4d9', mute: '#3a3a40', accent: '#f0705a' },
  sepia: { paper: '#f4ecd8', ink: '#4c3a2d', mute: '#d8c9a8', accent: '#94392c' },
};

/* ── One sheet of paper ─────────────────────────────────────────── */

const COLS = 26;
/** Radius of the outermost sheet where the shut paper turns back on itself */
const FOLD_R = 15;

interface SheetPose {
  /** How far the lower half is folded behind the upper: PI is shut, 0 is open */
  fold: number;
  /** Extra bend in the lower half while it swings */
  lag: number;
  /** Lift of the two lower corners while the paper is being opened */
  foot: number;
  /** Lift of the two free top corners and the overall ripple */
  curlLeft: number;
  curlRight: number;
  ripple: number;
  time: number;
}

class Sheet {
  readonly geometry = new BufferGeometry();
  private readonly arc: number[] = [];
  private readonly position: BufferAttribute;

  constructor(
    private readonly size: PageSize,
    /** Radius of the fold; inner sheets nest inside outer ones */
    private readonly radius: number,
    private readonly inset: number,
    private readonly give: number
  ) {
    const { w, half } = size;
    const bend = Math.PI * FOLD_R;
    // Rows are packed tightly around the fold so the bend stays round
    for (let i = 0; i <= 26; i++) this.arc.push(((half - bend / 2) * i) / 26);
    for (let i = 1; i <= 20; i++) this.arc.push(half - bend / 2 + (bend * i) / 20);
    for (let i = 1; i <= 34; i++) this.arc.push(half + bend / 2 + ((half - bend / 2) * i) / 34);

    const rows = this.arc.length;
    this.position = new BufferAttribute(new Float32Array(rows * (COLS + 1) * 3), 3);
    const uv = new Float32Array(rows * (COLS + 1) * 2);
    const index: number[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= COLS; c++) {
        const i = r * (COLS + 1) + c;
        uv[i * 2] = c / COLS;
        uv[i * 2 + 1] = 1 - this.arc[r] / (half * 2);
        if (r < rows - 1 && c < COLS) index.push(i, i + COLS + 1, i + 1, i + 1, i + COLS + 1, i + COLS + 2);
      }
    }
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    this.geometry.setIndex(index);
    // Roomy enough for the sheet in any pose, so clicks still find it once it is open
    this.geometry.boundingSphere = new Sphere(new Vector3(0, -half, 0), half * 2);
    this.w = w;
  }
  private readonly w: number;

  bend({ fold, lag, foot: lift, curlLeft, curlRight, ripple, time }: SheetPose) {
    const { half } = this.size;
    const start = half - (Math.PI * FOLD_R) / 2;
    // Every sheet turns about the same centre, so inner ones never poke through the outer one
    const bend = Math.PI * FOLD_R - (FOLD_R - this.radius) * fold;
    const open = 1 - fold / Math.PI;
    const p = this.position.array as Float32Array;
    let y = -this.inset;
    let z = this.radius;
    let prev = 0;
    let prevAngle = 0;
    for (let r = 0; r < this.arc.length; r++) {
      const s = this.arc[r];
      const below = clamp((s - half) / half);
      const angle = fold * clamp((s - start) / bend) + lag * below * below;
      const mid = (angle + prevAngle) / 2;
      const ds = s - prev;
      y -= Math.cos(mid) * ds;
      z -= Math.sin(mid) * ds;
      prev = s;
      prevAngle = angle;
      const ny = -Math.sin(angle);
      const nz = Math.cos(angle);
      const up = clamp(1 - s / half);
      // The hidden half stays flat against the table until it is opened out
      const free = s <= half ? 1 : open * open;
      for (let c = 0; c <= COLS; c++) {
        const u = c / COLS;
        const right = clamp(u + up * 0.82 - 1.12);
        const left = clamp(1 - u + up * 0.82 - 1.2);
        const foot = below > 0 ? clamp(u * 0.7 + below - 1.15) + clamp((1 - u) * 0.7 + below - 1.25) : 0;
        const off =
          (right * right * curlRight * 620 + left * left * curlLeft * 620 + foot * foot * 420 * lift) * this.give +
          Math.sin(u * 5.2 + s * 0.0032 + time * 0.9) * ripple * (0.35 + 0.65 * Math.abs(u - 0.5) * 2) +
          Math.sin(u * Math.PI) * 5;
        const i = (r * (COLS + 1) + c) * 3;
        p[i] = (u - 0.5) * this.w + this.inset * 0.6;
        p[i + 1] = y + ny * off * free;
        p[i + 2] = z + nz * off * free;
      }
    }
    this.position.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }
}

/* ── One folded newspaper ───────────────────────────────────────── */

const PHOTO_GLSL = /* glsl */ `
  vec4 ink4 = texture2D(map, vMapUv);
  if (!gl_FrontFacing) ink4.rgb = uPaper * 0.97;
  vec2 q = (vMapUv - uRect.xy) / uRect.zw;
  // Coverage at the edge of the plate, so it stays clean when the paper lies at an angle
  vec2 rim = min(q, 1.0 - q) / fwidth(q);
  float inside = clamp(min(rim.x, rim.y) + 0.5, 0.0, 1.0);
  if (gl_FrontFacing && inside > 0.0) {
    vec2 crop = vec2(1.0, uCrop);
    vec2 v = vec2(q.x, 1.0 - (1.0 - q.y) * crop.y);
    vec3 live = photo(v);

    // The same picture as ink dots on a 45 degree screen
    vec2 grid = vec2(q.x * uDots.x, q.y * uDots.y);
    vec2 rot = mat2(0.7071, -0.7071, 0.7071, 0.7071) * grid;
    vec2 cell = fract(rot) - 0.5;
    vec2 centre = mat2(0.7071, 0.7071, -0.7071, 0.7071) * (floor(rot) + 0.5) / uDots;
    vec3 c0 = photo(vec2(clamp(centre.x, 0.0, 1.0), 1.0 - (1.0 - clamp(centre.y, 0.0, 1.0)) * crop.y));
    float lum = pow(dot(c0, vec3(0.2126, 0.7152, 0.0722)), 0.4545);
    float amount = uDark > 0.5 ? lum : 1.0 - lum;
    float d = length(cell);
    float aa = fwidth(d);
    float dot1 = 1.0 - smoothstep(0.0, aa * 1.4, d - sqrt(amount) * 0.68);
    vec3 print = mix(uPaper, uInk, dot1 * 0.94);

    // It comes alive from the middle outwards, one dot at a time
    float noise = fract(sin(dot(floor(rot), vec2(12.9898, 78.233))) * 43758.5453);
    float reach = length((centre - uFrom) * vec2(uDots.x / uDots.y, 1.0));
    float on = smoothstep(0.0, 0.12, uAlive * 1.7 - reach - noise * 0.22);
    ink4.rgb = mix(ink4.rgb, mix(print, live, on), inside);
  }
  diffuseColor *= ink4;
`;

interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
}

class Newspaper {
  readonly group = new Group();
  readonly sheets: Sheet[];
  readonly front: Mesh;
  readonly video = document.createElement('video');
  edition: Edition | null = null;
  /** 0 is the bottom of the pile */
  order = 0;
  lift = 0;
  /** Seconds since it was thrown; negative while it waits its turn */
  clock = Infinity;
  alive = 0;
  curlLeft = 0;
  curlRight = 0;
  rest = 0;
  drift = { x: 0, y: 0 };
  side = 1;
  settled = false;

  private readonly canvas = document.createElement('canvas');
  private readonly page: CanvasTexture;
  private readonly live: VideoTexture;
  private still: Texture | null = null;
  readonly uniforms = {
    uPhoto: { value: null as Texture | null },
    uRect: { value: new Vector4() },
    uCrop: { value: 1 },
    uDots: { value: new Vector2(92, 50) },
    uAlive: { value: 0 },
    uFrom: { value: new Vector2(0.5, 0.5) },
    uDark: { value: 0 },
    uFilm: { value: 0 },
    uPaper: { value: new Color() },
    uInk: { value: new Color() },
  };
  private readonly inner: MeshLambertMaterial;

  constructor(
    readonly size: PageSize,
    private readonly scale: number,
    anisotropy: number
  ) {
    this.page = new CanvasTexture(this.canvas);
    // Once it is on the GPU the drawing itself can go; reprinting sizes the canvas again
    this.page.onUpdate = () => {
      this.canvas.width = this.canvas.height = 1;
    };
    this.page.colorSpace = SRGBColorSpace;
    this.page.anisotropy = anisotropy;
    this.page.minFilter = LinearMipmapLinearFilter;

    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.preload = 'none';
    this.video.crossOrigin = 'anonymous';
    this.live = new VideoTexture(this.video);
    this.live.colorSpace = SRGBColorSpace;
    this.live.minFilter = LinearFilter;

    const photo = photoRect(size);
    const h = size.half * 2;
    this.uniforms.uRect.value.set(photo.x / size.w, 1 - (photo.y + photo.h) / h, photo.w / size.w, photo.h / h);
    this.uniforms.uCrop.value = 1.6 / (photo.w / photo.h);
    this.uniforms.uDots.value.set(96, Math.round((96 * photo.h) / photo.w));

    const material = new MeshLambertMaterial({ map: this.page, side: DoubleSide });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uPhoto; uniform vec4 uRect; uniform float uCrop; uniform vec2 uDots;
          uniform float uAlive; uniform vec2 uFrom; uniform float uDark; uniform vec3 uPaper; uniform vec3 uInk; uniform float uFilm;
          // Stills are decoded to linear light by the GPU, video frames are not
          vec3 photo(vec2 at) {
            vec4 c = texture2D(uPhoto, at);
            return (uFilm > 0.5 ? sRGBTransferEOTF(c) : c).rgb;
          }`
        )
        .replace('#include <map_fragment>', PHOTO_GLSL);
    };
    this.inner = new MeshLambertMaterial({ side: DoubleSide });

    // The outer sheet carries the print; the ones inside only show at the edges
    this.sheets = [new Sheet(size, FOLD_R, 0, 1), new Sheet(size, 10.5, 3, 0.62), new Sheet(size, 6, -3, 0.36), new Sheet(size, 2, 7, 0.16)];
    const meshes = this.sheets.map((s, i) => {
      const mesh = new Mesh(s.geometry, i === 0 ? material : this.inner);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      return mesh;
    });
    this.front = meshes[0];
    this.group.add(...meshes);
    this.group.visible = false;
  }

  /** Sets the type and loads the still; the video only starts once the paper is on top. */
  async print(edition: Edition, ink: Ink, dark: boolean, shots: Map<string, HTMLImageElement>, loader: TextureLoader) {
    this.edition = edition;
    const c = this.canvas.getContext('2d');
    if (c) {
      this.canvas.width = Math.round(this.size.w * this.scale);
      this.canvas.height = Math.round(this.size.half * 2 * this.scale);
      c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      typeset(c, { edition, size: this.size, ink, shots });
      this.page.needsUpdate = true;
    }
    this.uniforms.uPaper.value.set(ink.paper);
    this.uniforms.uInk.value.set(ink.ink);
    this.uniforms.uDark.value = dark ? 1 : 0;
    this.inner.color.set(ink.paper).multiplyScalar(0.94);
    const still = await loader.loadAsync(`/press/${edition.slug}.jpg`).catch(() => null);
    if (!still || this.edition !== edition) return;
    still.colorSpace = SRGBColorSpace;
    this.still?.dispose();
    this.still = still;
    if (this.video.paused || !this.video.src.includes(edition.slug)) this.show(still);
  }

  private show(photo: Texture) {
    this.uniforms.uPhoto.value = photo;
    this.uniforms.uFilm.value = photo === this.live ? 1 : 0;
  }

  play() {
    if (!this.edition) return;
    const src = `/press/${this.edition.slug}.mp4`;
    if (!this.video.src.endsWith(src)) this.video.src = src;
    const slug = this.edition.slug;
    this.video.onplaying = () => {
      if (this.edition?.slug === slug) this.show(this.live);
    };
    void this.video.play().catch(() => undefined);
  }

  pause() {
    this.video.pause();
  }

  dispose() {
    this.pause();
    this.video.removeAttribute('src');
    this.page.dispose();
    this.live.dispose();
    this.still?.dispose();
    this.sheets.forEach((s) => s.geometry.dispose());
    (this.front.material as MeshLambertMaterial).dispose();
    this.inner.dispose();
  }
}

/* ── The table ──────────────────────────────────────────────────── */

export interface TableOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  slot: HTMLElement;
  editions: Edition[];
  reducedMotion: boolean;
  onChange: (index: number) => void;
  onOpen: (slug: string) => void;
}

export class NewsTable {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 10, 8000);
  private readonly sun = new DirectionalLight(0xffffff, 1);
  private readonly shade = new ShadowMaterial({ opacity: 0.4 });
  private readonly loader = new TextureLoader();
  private readonly ray = new Raycaster();
  private papers: Newspaper[] = [];
  private size: PageSize = WIDE;
  private readonly shots = new Map<string, HTMLImageElement>();
  private vw = 1;
  private vh = 1;
  private depth = 1;
  private slot = { x: 0, y: 0, w: 1 };
  private pointer = { x: 0, y: 0, inside: false };
  private look = { x: 0, y: 0 };
  private progress = 0;
  private shown = 0;
  private index = 0;
  private raf = 0;
  private last = 0;
  private running = false;
  private disposed = false;
  private quality = 1;
  private slow = 0;
  private busyUntil = 0;
  /** A press that came while a paper was still in the air. The next one is thrown when it lands. */
  private again = false;
  private skip = false;
  private readonly cleanups: (() => void)[] = [];

  constructor(private readonly o: TableOptions) {
    this.renderer = new WebGLRenderer({ canvas: o.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    // Ambient plus sun adds up to exactly the printed colour on a flat sheet
    this.scene.add(new AmbientLight(0xffffff, Math.PI * 0.6), this.sun, this.sun.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 5;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 1.2;
    const table = new Mesh(new PlaneGeometry(9000, 9000), this.shade);
    table.receiveShadow = true;
    table.renderOrder = -1;
    this.scene.add(table);
  }

  async start() {
    const pictures = Promise.all(
      this.o.editions.map(
        ({ slug }) =>
          new Promise<void>((done) => {
            const img = new Image();
            img.onload = () => {
              this.shots.set(slug, img);
              done();
            };
            img.onerror = () => done();
            img.src = `/press/${slug}.jpg`;
          })
      )
    );
    // The pictures below the fold can follow later; a slow line shouldn't hold up the papers
    const inTime = await Promise.race([
      Promise.all([loadPressFonts(), pictures]).then(() => true),
      Promise.all([loadPressFonts(), new Promise((r) => setTimeout(r, 1200))]).then(() => false),
    ]);
    if (this.disposed) return;
    if (!inTime) void pictures.then(() => !this.disposed && this.reprint());
    this.measure();
    this.build();

    const ro = new ResizeObserver(() => {
      this.measure();
      if ((this.vw < 768) !== this.size.compact) this.build(true);
      this.draw();
    });
    ro.observe(this.o.stage);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? this.run() : this.stop()));
    io.observe(this.o.stage);
    const theme = new MutationObserver(() => this.reprint());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.cleanups.push(() => ro.disconnect(), () => io.disconnect(), () => theme.disconnect());

    const { canvas } = this.o;
    const move = (e: PointerEvent) => {
      this.wake();
      this.pointer = { x: (e.clientX / this.vw) * 2 - 1, y: 1 - (e.clientY / this.vh) * 2, inside: true };
      if (e.pointerType === 'mouse') canvas.style.cursor = this.hit() ? 'pointer' : '';
    };
    const leave = () => {
      this.pointer.inside = false;
      this.wake();
    };
    const restored = () => this.reprint();
    const click = (e: MouseEvent) => {
      this.pointer = { x: (e.clientX / this.vw) * 2 - 1, y: 1 - (e.clientY / this.vh) * 2, inside: true };
      const slug = this.hit();
      if (slug) this.o.onOpen(slug);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    canvas.addEventListener('click', click);
    canvas.addEventListener('webglcontextrestored', restored);
    this.cleanups.push(
      () => window.removeEventListener('pointermove', move),
      () => document.documentElement.removeEventListener('pointerleave', leave),
      () => canvas.removeEventListener('click', click),
      () => canvas.removeEventListener('webglcontextrestored', restored)
    );
  }

  private get top() {
    return this.papers.find((p) => p.order === this.papers.length - 1);
  }

  private get theme() {
    const name = document.documentElement.getAttribute('data-theme') ?? 'day';
    return { ink: INKS[name] ?? INKS.day, dark: name === 'night' };
  }

  /** The project under the pointer: the lead story above the fold, or one of the others below it. */
  private hit() {
    const top = this.top;
    if (!top?.settled || !top.edition) return null;
    this.ray.setFromCamera(new Vector2(this.pointer.x, this.pointer.y), this.camera);
    const uv = this.ray.intersectObject(top.front, false)[0]?.uv;
    if (!uv) return null;
    const x = uv.x * this.size.w;
    const y = (1 - uv.y) * this.size.half * 2;
    if (y <= this.size.half) return top.edition.slug;
    const i = storyRects(this.size).findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    return alsoInside(top.edition.slug)[i]?.slug ?? null;
  }

  private measure() {
    const { stage, slot } = this.o;
    this.vw = stage.clientWidth;
    this.vh = stage.clientHeight;
    this.depth = this.vh / 2 / Math.tan((FOV * Math.PI) / 360);
    const s = stage.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    this.slot = { x: r.left - s.left + r.width / 2 - this.vw / 2, y: this.vh / 2 - (r.top - s.top + r.height / 2), w: r.width };
    this.renderer.setPixelRatio(Math.max(1, Math.min(window.devicePixelRatio || 1, this.vw < 768 ? 2 : 1.75) * this.quality));
    this.renderer.setSize(this.vw, this.vh, false);
    this.camera.aspect = this.vw / this.vh;
    this.camera.position.set(0, 0, this.depth);
    this.camera.updateProjectionMatrix();

    this.sun.position.set(-this.vw * 0.34, this.vh * 0.62, 1500);
    this.sun.intensity = (Math.PI * 0.4) / (1500 / this.sun.position.length());
    const cam = this.sun.shadow.camera;
    const reach = Math.max(this.vw, this.vh) * 0.75;
    Object.assign(cam, { left: -reach, right: reach, top: reach, bottom: -reach, near: 200, far: 2600 });
    cam.updateProjectionMatrix();
  }

  /** Lays out the pile. `instant` skips the throw, for resizes across the phone breakpoint. */
  private build(instant = false) {
    this.papers.forEach((p) => {
      this.scene.remove(p.group);
      p.dispose();
    });
    this.size = this.vw < 768 ? COMPACT : WIDE;
    const limit = this.renderer.capabilities.maxTextureSize;
    // Sharp enough for the moment the open paper spans the whole window
    const wanted = (this.vw * this.renderer.getPixelRatio()) / this.size.w;
    const scale = Math.min(clamp(wanted, 0.9, 1.45), limit / (this.size.half * 2));
    const anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const still = instant || this.o.reducedMotion;
    const { ink, dark } = this.theme;
    const n = this.o.editions.length;
    this.papers = Array.from({ length: PILE }, (_, i) => {
      const p = new Newspaper(this.size, scale, anisotropy);
      p.order = i;
      p.lift = i;
      p.rest = REST[i];
      p.drift = DRIFT[i];
      p.side = i % 2 ? -1 : 1;
      p.clock = still ? Infinity : -i * TOSS_GAP_S - 0.05;
      void p.print(this.o.editions[(this.index + PILE - 1 - i) % n], ink, dark, this.shots, this.loader).then(() => this.draw());
      this.scene.add(p.group);
      return p;
    });
    if (still) this.settleTop();
  }

  private reprint() {
    const { ink, dark } = this.theme;
    this.papers.forEach((p) => p.edition && void p.print(p.edition, ink, dark, this.shots, this.loader).then(() => this.draw()));
  }

  private settleTop() {
    const top = this.top;
    if (!top) return;
    if (this.o.reducedMotion) {
      top.alive = 1.2;
      top.settled = true;
      return;
    }
    top.play();
  }

  /** Throws the next newspaper onto the pile. */
  next() {
    const top = this.top;
    if (!top) return;
    if (!top.settled && !this.o.reducedMotion) {
      this.again = true;
      return;
    }
    const n = this.o.editions.length;
    this.index = (this.index + 1) % n;
    const fresh = this.papers.find((p) => p.order === 0);
    if (!fresh) return;
    this.papers.forEach((p) => p !== fresh && p.order--);
    fresh.order = this.papers.length - 1;
    fresh.lift = fresh.order;
    fresh.alive = 0;
    fresh.settled = false;
    fresh.pause();
    fresh.side = -top.side;
    fresh.rest = NEXT_REST[this.index % NEXT_REST.length];
    fresh.drift = { x: 0, y: 0 };
    fresh.clock = this.o.reducedMotion ? Infinity : 0;
    const { ink, dark } = this.theme;
    void fresh.print(this.o.editions[this.index], ink, dark, this.shots, this.loader).then(() => this.draw());
    if (this.o.reducedMotion) this.settleTop();
    this.o.onChange(this.index);
    this.draw();
  }

  /** How far the visitor has scrolled through the hero, 0 to 1. */
  setProgress(p: number) {
    this.progress = p;
    this.wake();
    if (!this.running) this.draw();
  }

  private run() {
    if (this.running || this.o.reducedMotion) {
      this.draw();
      return;
    }
    this.running = true;
    this.last = performance.now();
    if (this.top?.settled) this.top.play();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      if (this.again && this.top?.settled) {
        this.again = false;
        this.next();
      }
      const busy = now < this.busyUntil || !this.top?.settled || this.top.alive < 1.2;
      // At rest only the film moves, and that is 24 frames a second
      this.skip = !busy && !this.skip;
      if (this.skip) return;
      const gap = now - this.last;
      if (busy && this.top?.settled) this.adapt(gap);
      this.renderer.shadowMap.autoUpdate = busy;
      this.frame(Math.min(0.05, gap / 1000), now / 1000);
      this.last = now;
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Trades sharpness for smoothness on machines that cannot keep up. */
  private adapt(gap: number) {
    if (gap > 400) return;
    this.slow = clamp(this.slow + (gap > 26 ? 1 : -0.5), 0, 40);
    if (this.slow < 40 || this.quality <= 0.5) return;
    this.slow = 0;
    this.quality -= 0.25;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null;
    this.measure();
  }

  private wake() {
    this.busyUntil = performance.now() + 1200;
  }

  private stop() {
    this.running = false;
    this.again = false;
    cancelAnimationFrame(this.raf);
    this.papers.forEach((p) => p.pause());
  }

  private draw() {
    if (!this.running && !this.disposed && this.papers.length) this.frame(0, 0);
  }

  private frame(dt: number, time: number) {
    const target = this.pointer.inside && !this.o.reducedMotion ? this.pointer : { x: 0, y: 0 };
    this.look.x = chase(this.look.x, target.x, 4, dt);
    this.look.y = chase(this.look.y, target.y, 4, dt);
    this.shown = dt === 0 ? this.progress : chase(this.shown, this.progress, 9, dt);
    for (const p of this.papers) this.pose(p, dt, time);
    this.renderer.render(this.scene, this.camera);
  }

  private pose(p: Newspaper, dt: number, time: number) {
    const s = this.slot.w / this.size.w;
    const isTop = p.order === this.papers.length - 1;
    p.clock += dt;
    p.group.visible = p.clock > 0;
    if (!p.group.visible) return;
    p.lift = dt === 0 ? p.order : chase(p.lift, p.order, 10, dt);

    const height = this.size.half * s;
    const rest: Pose = {
      x: this.slot.x + p.drift.x * this.slot.w,
      y: this.slot.y + p.drift.y * height,
      z: (17 + p.lift * 40) * s,
      rx: 0,
      ry: 0,
      rz: p.rest,
    };

    // ── The throw: in from the side, spinning, then a slide to a stop ──
    const t = clamp(p.clock / TOSS_S);
    const air = clamp(t / 0.62);
    const slide = outCubic(t);
    const flying = 1 - air;
    let slap = 0;
    if (t < 1) {
      rest.x += p.side * (1 - slide) * this.vw * 0.95;
      rest.y += (1 - slide) * this.vh * 0.5;
      rest.z += (1 - air * air) * 620 + Math.sin(clamp((t - 0.62) / 0.2) * Math.PI) * 14;
      rest.rz += p.side * -(1 - slide) * 2.7;
      rest.rx = Math.sin(t * 9) * 0.5 * flying;
      rest.ry = Math.cos(t * 7) * 0.55 * flying * p.side;
      slap = Math.sin(clamp((t - 0.55) / 0.45) * Math.PI) * (1 - t);
    } else if (!p.settled && isTop && p.clock !== Infinity) {
      p.settled = true;
      p.play();
    } else if (p.clock === Infinity) {
      p.settled = true;
    }
    if (t > 0.6 && isTop && !this.o.reducedMotion) p.alive = Math.min(1.2, p.alive + dt * 0.85);
    if (!isTop) {
      // Buried papers go back to being ink
      p.alive = Math.max(0, p.alive - dt * 2.5);
      if (p.alive === 0 && !p.video.paused) p.pause();
    }
    p.uniforms.uAlive.value = p.alive;

    // ── Scrolling picks the top paper up and opens it out ──
    // A phone shows the whole open sheet at once, so there the opening takes the full scroll
    const opened = this.size.compact ? 0.88 : 0.55;
    const k = isTop ? clamp(this.shown / opened) : 0;
    const move = smooth(k);
    const rise = smooth(clamp(k / 0.72));
    const unfold = smooth(clamp((k - 0.12) / 0.88));
    const swing = unfold > 0 && unfold < 1 ? Math.sin(unfold * Math.PI) : 0;

    if (move > 0) {
      const full = this.size.half * 2;
      // Wide enough to fill the window, and long enough to reach from the nav bar to its foot
      const end = Math.max(this.vw * (this.size.compact ? 1.01 : 1.02), ((this.vh - 60) / full) * this.size.w);
      const zEnd = this.depth * (1 - this.slot.w / end);
      const seen = (this.vh / end) * this.size.w;
      const lastRow = full - seen / 2 - 6;
      const first = Math.min(lastRow, this.size.half - 24 + seen / 2);
      const pan = smooth(clamp((this.shown - 0.55) / 0.35));
      const row = mix(first, lastRow, pan);
      // The group hangs from the middle of its upper half, so convert from page rows
      const yEnd = (row - this.size.half / 2) * s;
      rest.x = mix(rest.x, 0, move);
      rest.y = mix(rest.y, yEnd, move);
      rest.z = mix(rest.z, zEnd, rise);
      rest.rz = mix(rest.rz, 0, move);
      rest.rx -= swing * 0.22;
    }

    const calm = 1 - move;
    const near = isTop && p.settled ? calm : 0;
    const curlR = isTop ? 0.62 + near * 0.55 * clamp(this.look.x * 0.8 + this.look.y * 0.8) : 0.14;
    const curlL = isTop ? 0.24 + near * 0.6 * clamp(-this.look.x * 0.8 + this.look.y * 0.8) : 0.06;
    p.curlRight = dt === 0 ? curlR : chase(p.curlRight, curlR, 6, dt);
    p.curlLeft = dt === 0 ? curlL : chase(p.curlLeft, curlL, 6, dt);

    p.group.scale.setScalar(s);
    const tiltX = -this.look.y * near * 0.04;
    const tiltY = this.look.x * near * 0.05;
    // Tilting drops the far edge, so lift by as much and it never dips into the pile
    const clear = (Math.abs(tiltY) * this.size.w + Math.abs(tiltX) * this.size.half) * 0.5 * s;
    p.group.position.set(rest.x + this.look.x * near * 5, rest.y + this.look.y * near * 4, rest.z + clear);
    p.group.rotation.set(rest.rx + tiltX, rest.ry + tiltY, rest.rz);

    const still = p.settled && !isTop && Math.abs(p.lift - p.order) < 0.002 && Math.abs(p.curlRight - curlR) < 0.004 && p.group.userData.set;
    if (!still) {
      p.sheets.forEach((sheet, i) => {
        sheet.bend({
          fold: Math.PI * (1 - unfold) - (t < 1 ? flying * 0.5 + slap * 0.12 : 0) * (1 - i * 0.12),
          foot: swing,
          lag: swing * -0.9 + Math.sin(time * 1.2) * 0.01 * unfold,
          curlRight: (p.curlRight + slap * 2.2) * mix(1, 0.35, move),
          curlLeft: (p.curlLeft + slap * 1.6) * mix(1, 0.35, move),
          ripple: 3 * calm + flying * 26 + swing * 10,
          time: isTop ? time : 0,
        });
        const mesh = p.group.children[i];
        // Sheets hang from the middle of the upper half so the paper spins about its own centre
        mesh.position.y = this.size.half / 2;
        // Once it fills the screen only the printed sheet matters
        if (i > 0) mesh.visible = unfold < 0.98;
      });
      p.group.userData.set = p.settled;
    }
    if (isTop) this.shade.opacity = 0.42 * (1 - rise * 0.8);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.cleanups.forEach((f) => f());
    this.papers.forEach((p) => p.dispose());
    this.renderer.dispose();
  }
}

/** Resting angles and offsets of the opening pile, bottom first */
const REST = [0.12, -0.085, 0.03];
const DRIFT = [
  { x: 0.02, y: -0.01 },
  { x: -0.015, y: 0.02 },
  { x: 0, y: 0 },
];
/** Angles later papers land at, so the pile never looks squared up */
const NEXT_REST = [0.045, -0.05, 0.07, -0.03, 0.055];
