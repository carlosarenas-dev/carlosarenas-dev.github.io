import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Fondo de las secciones: un campo de puntos en perspectiva que ondula despacio.
 * Los puntos cercanos al cursor se levantan un poco y se tiñen del color de acento;
 * el scroll desplaza la cámara para dar algo de profundidad. Pensado para ser discreto.
 */
export class BgScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  private readonly material: THREE.ShaderMaterial;
  private readonly geometry: THREE.BufferGeometry;
  private readonly ray = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly ro: ResizeObserver;
  private readonly mouse = new THREE.Vector2(0, 0);
  private readonly mouseWorld = new THREE.Vector3(0, 0, -100);
  private readonly mouseSmooth = new THREE.Vector3(0, 0, -100);
  private scroll = 0;
  private active = false;
  private readonly start = performance.now();

  constructor(private readonly host: HTMLElement, accent: string, private readonly still = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    host.appendChild(this.renderer.domElement);
    Object.assign(this.renderer.domElement.style, { display: 'block', width: '100%', height: '100%' });

    // rejilla de puntos sobre el plano XZ
    const cols = 150;
    const rows = 70;
    const gap = 0.42;
    const pos = new Float32Array(cols * rows * 3);
    const seed = new Float32Array(cols * rows);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pos[i * 3] = (c - cols / 2) * gap;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = -r * gap + 4;
        seed[i] = Math.random();
        i++;
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector3(0, 0, -100) },
        uAccent: { value: new THREE.Color(accent) },
        uInk: { value: new THREE.Color('#f1f0ea') },
        uPixel: { value: this.renderer.getPixelRatio() },
      },
      vertexShader: /* glsl */ `
        attribute float seed;
        uniform float uTime;
        uniform vec3 uMouse;
        uniform float uPixel;
        varying float vAlpha;
        varying float vHeat;
        void main() {
          vec3 p = position;
          float t = uTime * 0.25;
          p.y = sin(p.x * 0.22 + t) * cos(p.z * 0.18 + t * 0.8) * 0.55
              + sin(p.x * 0.07 - p.z * 0.11 + t * 0.6) * 0.45;
          float d = distance(p.xz, uMouse.xz);
          float heat = smoothstep(3.2, 0.0, d);
          p.y += heat * 0.55;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float depth = -mv.z;
          gl_PointSize = (1.6 + heat * 1.6 + seed * 0.6) * uPixel * (14.0 / depth);
          // se desvanece a lo lejos y en los bordes cercanos
          vAlpha = smoothstep(32.0, 8.0, depth) * smoothstep(1.5, 5.0, depth) * (0.16 + seed * 0.12);
          vAlpha += heat * 0.35;
          vHeat = heat;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uAccent;
        uniform vec3 uInk;
        varying float vAlpha;
        varying float vHeat;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.15, r);
          gl_FragColor = vec4(mix(uInk, uAccent, vHeat), vAlpha * soft);
        }
      `,
    });
    this.scene.add(new THREE.Points(this.geometry, this.material));

    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    addEventListener('pointermove', this.onMove, { passive: true });
    gsap.ticker.add(this.tick);
  }

  /** La portada indica cuándo se ve (opacidad > 0) para no dibujar en balde, y el progreso del scroll. */
  setActive(on: boolean) {
    this.active = on;
  }

  setScroll(progress: number) {
    this.scroll = progress;
  }

  private readonly onMove = (e: PointerEvent) => {
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    this.ray.ray.intersectPlane(this.plane, this.mouseWorld);
  };

  private resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private readonly tick = () => {
    if (!this.active && !this.still) return;
    const t = this.still ? 0 : (performance.now() - this.start) / 1000;
    this.material.uniforms['uTime'].value = t;
    this.mouseSmooth.lerp(this.mouseWorld, 0.08);
    this.material.uniforms['uMouse'].value.copy(this.mouseSmooth);
    // la cámara avanza un poco sobre el campo a medida que se baja por la página, y se inclina con el ratón
    const s = this.scroll;
    this.camera.position.set(this.mouse.x * 0.6, 3.2 + s * 0.8, 6 - s * 9);
    this.camera.lookAt(this.mouse.x * 0.3, 0, -6 - s * 9);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    gsap.ticker.remove(this.tick);
    this.ro.disconnect();
    removeEventListener('pointermove', this.onMove);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
