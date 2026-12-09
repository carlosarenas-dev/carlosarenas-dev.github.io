import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import gsap from 'gsap';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SIZE = 1.6;
const HEIGHT = 0.8;
const PITCH = 1.84;
const CURSOR_R = 0.8;

interface Key {
  mesh: THREE.Mesh;
  body: CANNON.Body;
  home: CANNON.Vec3;
  enter: boolean;
}

export interface KeysOptions {
  accent: string;
  intro: boolean;
  onEnter: () => void;
}

/** Teclas de teclado con física (cannon-es) que forman el nombre; el cursor las empuja. */
export class KeysScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  private readonly world = new CANNON.World({ gravity: new CANNON.Vec3(0, -30, 0) });
  private readonly keys: Key[] = [];
  private readonly ray = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45);
  private readonly cursor: CANNON.Body;
  private readonly cursorLight: THREE.PointLight;
  private readonly cursorTarget = new THREE.Vector3(0, -20, 0);
  private walls: CANNON.Body[] = [];
  private pointerIn = false;
  private visible = true;
  private resetting = false;
  private downAt = { x: 0, y: 0, t: 0 };
  private readonly io: IntersectionObserver;
  private readonly ro: ResizeObserver;
  private readonly disposables: { dispose(): void }[] = [];

  constructor(private readonly host: HTMLElement, private readonly opts: KeysOptions) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    host.appendChild(this.renderer.domElement);
    const cv = this.renderer.domElement;
    cv.style.display = 'block';
    cv.style.width = '100%';
    cv.style.height = '100%';
    cv.style.touchAction = 'pan-y';

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    this.disposables.push(env, pmrem);

    // luces
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(-6, 14, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -16; sc.right = 16; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 40;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    this.scene.add(sun);
    const rim = new THREE.DirectionalLight(new THREE.Color(opts.accent), 0.9);
    rim.position.set(8, 4, -10);
    this.scene.add(rim);
    this.cursorLight = new THREE.PointLight(new THREE.Color(opts.accent), 0, 9, 1.6);
    this.cursorLight.position.set(0, 2.4, 0);
    this.scene.add(this.cursorLight);

    // suelo (solo recibe sombras)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.55 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // física
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = false;
    const mat = new CANNON.Material('key');
    this.world.defaultContactMaterial.friction = 0.25;
    this.world.defaultContactMaterial.restitution = 0.1;
    this.world.addContactMaterial(new CANNON.ContactMaterial(mat, mat, { friction: 0.35, restitution: 0.1 }));
    const ground = new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), material: mat });
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(ground);

    this.cursor = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(CURSOR_R) });
    this.cursor.position.set(0, -20, 0);
    this.world.addBody(this.cursor);

    this.buildKeys(mat);
    this.resize();
    if (opts.intro) this.flyHome({ duration: 1.5, stagger: 0.07, lift: 0, ease: 'bounce.out', delay: 0.3 });

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    this.io.observe(host);

    cv.addEventListener('pointermove', this.onMove);
    cv.addEventListener('pointerleave', this.onLeave);
    cv.addEventListener('pointerdown', this.onDown);
    cv.addEventListener('pointerup', this.onUp);
    gsap.ticker.add(this.tick);
  }

  /* ── teclas ──────────────────────────────────────────────────── */

  private layout(): { ch: string; x: number; z: number; w: number; enter: boolean }[] {
    const portrait = this.host.clientWidth / Math.max(1, this.host.clientHeight) < 0.85;
    const rows: string[][] = [[...'CARLOS'], [...'ARENAS']];
    const out: { ch: string; x: number; z: number; w: number; enter: boolean }[] = [];
    const enterW = SIZE * 1.6;
    rows.forEach((row, r) => {
      const withEnter = r === 1 && !portrait;
      const width = row.length * PITCH + (withEnter ? enterW + (PITCH - SIZE) : 0) - (PITCH - SIZE);
      // la fila con ↵ es la más ancha y va centrada; la de arriba arranca un poco desplazada, como en un teclado
      const full = row.length * PITCH + enterW;
      let x = portrait ? -width / 2 + SIZE / 2 : r === 1 ? -width / 2 + SIZE / 2 : -full / 2 + SIZE / 2 + 0.6;
      const z = (portrait ? -1.9 : -0.95) + r * (portrait ? 1.9 : 1.9);
      for (const ch of row) {
        out.push({ ch, x, z, w: SIZE, enter: false });
        x += PITCH;
      }
      if (withEnter) out.push({ ch: '↵', x: x - SIZE / 2 + enterW / 2, z, w: enterW, enter: true });
    });
    if (portrait) out.push({ ch: '↵', x: 0, z: 1.9, w: SIZE * 1.6, enter: true });
    return out;
  }

  private legend(ch: string, dark: boolean, w: number): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = Math.round(256 * (w / SIZE));
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = dark ? '#ffffff' : '#f1f0ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${ch === '↵' ? 120 : 150}px "Bricolage Grotesque", system-ui, sans-serif`;
    ctx.fillText(ch, c.width / 2, 138);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    this.disposables.push(tex);
    return tex;
  }

  private buildKeys(mat: CANNON.Material) {
    const capMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1e, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.4, envMapIntensity: 0.6 });
    // el tono se aclara con la luz y el tone mapping: se oscurece para que en pantalla se vea el rojo del acento
    const accentMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(this.opts.accent).multiplyScalar(0.5), roughness: 0.55, clearcoat: 0.2, envMapIntensity: 0.25, toneMapped: false });
    this.disposables.push(capMat, accentMat);

    this.layout().forEach((k, i) => {
      const geo = new RoundedBoxGeometry(k.w, HEIGHT, SIZE, 5, 0.22);
      const mesh = new THREE.Mesh(geo, k.enter ? accentMat : capMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const lm = new THREE.MeshStandardMaterial({ map: this.legend(k.ch, k.enter, k.w), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
      const lg = new THREE.PlaneGeometry(k.w - 0.5, SIZE - 0.5);
      const label = new THREE.Mesh(lg, lm);
      label.rotation.x = -Math.PI / 2;
      label.position.y = HEIGHT / 2 + 0.004;
      mesh.add(label);
      this.disposables.push(geo, lm, lg);
      this.scene.add(mesh);

      const body = new CANNON.Body({
        mass: 1,
        // la tecla ↵ no se mueve: es cinemática (empuja a las demás pero nada la desplaza)
        type: k.enter ? CANNON.Body.KINEMATIC : CANNON.Body.DYNAMIC,
        shape: new CANNON.Box(new CANNON.Vec3(k.w / 2, HEIGHT / 2, SIZE / 2)),
        material: mat,
        linearDamping: 0.45,
        angularDamping: 0.6,
      });
      const home = new CANNON.Vec3(k.x, HEIGHT / 2, k.z);
      if (this.opts.intro) {
        // empiezan arriba, giradas; flyHome() las deja caer en su sitio con rebote
        body.position.set(k.x + (Math.random() - 0.5) * 3, 9 + i * 0.4, k.z - 2 - Math.random() * 2);
        body.quaternion.setFromEuler((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
      } else body.position.copy(home);
      this.world.addBody(body);
      mesh.position.copy(body.position as unknown as THREE.Vector3);
      this.keys.push({ mesh, body, home, enter: k.enter });
    });
  }

  /* ── cámara y paredes ────────────────────────────────────────── */

  private resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    const portrait = aspect < 0.85;
    const spanX = portrait ? 6 * PITCH + 1.2 : 8.4 * PITCH + 2.4;
    const spanZ = portrait ? 7.5 : 5;
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const d = Math.max(spanX / (2 * tan * aspect), spanZ / (2 * tan * 0.62), 11);
    const dir = new THREE.Vector3(0, 1, 0.62).normalize();
    const look = new THREE.Vector3(0, 0, portrait ? 0.35 : 0.25);
    this.camera.position.copy(look).addScaledVector(dir, d);
    this.camera.lookAt(look);
    this.camera.updateProjectionMatrix();
    this.buildWalls();
  }

  /** Paredes invisibles en los bordes de lo que ve la cámara, para que ninguna tecla se escape. */
  private buildWalls() {
    for (const b of this.walls) this.world.removeBody(b);
    this.walls = [];
    const hit = (x: number, y: number) => {
      this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
      const p = new THREE.Vector3();
      return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) ? p : null;
    };
    const bl = hit(-1, -1);
    const br = hit(1, -1);
    const tl = hit(-1, 0.85);
    if (!bl || !br || !tl) return;
    // nunca más dentro que la propia formación de teclas (en vertical la vista es más estrecha)
    const xs = this.keys.map((k) => Math.abs(k.home.x)).concat(0);
    const zs = this.keys.map((k) => k.home.z).concat(0);
    const reachX = Math.max(...xs) + SIZE * 1.2;
    const minX = Math.min(Math.max(bl.x, tl.x) + 0.6, -reachX);
    const maxX = Math.max(Math.min(br.x, -tl.x) - 0.6, reachX);
    const minZ = Math.min(tl.z + 0.4, Math.min(...zs) - SIZE);
    const maxZ = Math.max(bl.z - 0.6, Math.max(...zs) + SIZE);
    const add = (pos: CANNON.Vec3, euler: [number, number, number]) => {
      const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
      b.position.copy(pos);
      b.quaternion.setFromEuler(...euler);
      this.world.addBody(b);
      this.walls.push(b);
    };
    add(new CANNON.Vec3(minX, 0, 0), [0, Math.PI / 2, 0]);
    add(new CANNON.Vec3(maxX, 0, 0), [0, -Math.PI / 2, 0]);
    add(new CANNON.Vec3(0, 0, minZ), [0, 0, 0]);
    add(new CANNON.Vec3(0, 0, maxZ), [0, Math.PI, 0]);
  }

  /* ── entrada ─────────────────────────────────────────────────── */

  private pick(e: PointerEvent): Key | undefined {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const hits = this.ray.intersectObjects(this.keys.map((k) => k.mesh), true);
    if (!hits.length) return undefined;
    let o: THREE.Object3D | null = hits[0].object;
    while (o && !this.keys.some((k) => k.mesh === o)) o = o.parent;
    return this.keys.find((k) => k.mesh === o);
  }

  private readonly onMove = (e: PointerEvent) => {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const p = new THREE.Vector3();
    if (this.ray.ray.intersectPlane(this.floorPlane, p)) {
      if (!this.pointerIn) this.cursor.position.set(p.x, CURSOR_R * 0.7, p.z);
      this.cursorTarget.copy(p);
      this.pointerIn = true;
    }
    if (e.pointerType === 'mouse') this.renderer.domElement.style.cursor = this.pick(e) ? 'pointer' : 'default';
  };

  private readonly onLeave = () => {
    this.pointerIn = false;
    this.leftAt = performance.now();
  };

  private readonly onDown = (e: PointerEvent) => {
    this.downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private readonly onUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
    if (moved > 8 || performance.now() - this.downAt.t > 500) return;
    const k = this.pick(e);
    if (!k) return;
    if (k.enter) {
      if (!this.resetting) {
        const b = k.body;
        const o = { y: k.home.y };
        gsap.timeline({ onUpdate: () => b.position.set(k.home.x, o.y, k.home.z) })
          .to(o, { y: k.home.y - 0.28, duration: 0.09, ease: 'power2.in' })
          .to(o, { y: k.home.y, duration: 0.5, ease: 'elastic.out(1, 0.45)' });
      }
      this.opts.onEnter();
      return;
    }
    const off = new CANNON.Vec3((Math.random() - 0.5) * 0.8, 0, (Math.random() - 0.5) * 0.8);
    k.body.applyImpulse(new CANNON.Vec3((Math.random() - 0.5) * 0.8, 5.5, (Math.random() - 0.5) * 0.8), k.body.position.vadd(off));
  };

  /** Devuelve cada tecla a su sitio. */
  reset() {
    this.flyHome({ duration: 1.1, stagger: 0.04, lift: 2.2, ease: 'power3.inOut', delay: 0 });
  }

  /** Lleva las teclas a su posición (cinemáticas mientras dura) y luego les devuelve la física. */
  private flyHome(o: { duration: number; stagger: number; lift: number; ease: string; delay: number }) {
    if (this.resetting) return;
    this.resetting = true;
    const tl = gsap.timeline({
      delay: o.delay,
      onComplete: () => {
        for (const k of this.keys) {
          if (k.enter) {
            k.body.position.copy(k.home);
            k.body.quaternion.set(0, 0, 0, 1);
            continue;
          }
          k.body.type = CANNON.Body.DYNAMIC;
          k.body.updateMassProperties();
          k.body.velocity.setZero();
          k.body.angularVelocity.setZero();
          k.body.wakeUp();
        }
        this.resetting = false;
      },
    });
    this.keys.forEach((k, i) => {
      const b = k.body;
      b.type = CANNON.Body.KINEMATIC;
      b.velocity.setZero();
      b.angularVelocity.setZero();
      const from = b.position.clone();
      const q0 = new THREE.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
      const q1 = new THREE.Quaternion();
      const q = new THREE.Quaternion();
      const p = { t: 0 };
      const r = { t: 0 };
      // la altura sigue la curva (rebote en la intro); el giro y el desplazamiento, una curva suave.
      // Las dos interpolaciones llaman a apply() para que nunca quede una posición a medias.
      const apply = () => {
        const lift = Math.sin(r.t * Math.PI) * o.lift;
        b.position.set(from.x + (k.home.x - from.x) * r.t, from.y + (k.home.y - from.y) * p.t + lift, from.z + (k.home.z - from.z) * r.t);
        q.slerpQuaternions(q0, q1, r.t);
        b.quaternion.set(q.x, q.y, q.z, q.w);
      };
      tl.to(p, { t: 1, duration: o.duration, ease: o.ease, onUpdate: apply }, i * o.stagger);
      tl.to(r, { t: 1, duration: o.duration * 0.7, ease: 'power3.out', onUpdate: apply }, i * o.stagger);
    });
  }

  /* ── bucle ───────────────────────────────────────────────────── */

  private last = performance.now();
  private leftAt = performance.now();
  private readonly tick = () => {
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    if (!this.visible) return;

    // el cursor es una esfera cinemática: se mueve con velocidad para empujar bien
    const c = this.cursor;
    if (this.pointerIn) {
      const vx = (this.cursorTarget.x - c.position.x) / Math.max(dt, 1 / 120);
      const vz = (this.cursorTarget.z - c.position.z) / Math.max(dt, 1 / 120);
      // sigue al ratón sin retraso; la suavidad del empuje la dan la amortiguación y el poco rebote de las teclas
      const max = 25;
      c.velocity.set(THREE.MathUtils.clamp(vx, -max, max), 0, THREE.MathUtils.clamp(vz, -max, max));
      c.position.y = CURSOR_R * 0.7;
    } else {
      c.velocity.setZero();
      c.position.set(0, -20, 0);
    }
    this.world.step(1 / 60, dt, 4);

    this.cursorLight.position.set(c.position.x, 2.4, c.position.z);
    this.cursorLight.intensity += ((this.pointerIn ? 22 : 0) - this.cursorLight.intensity) * 0.08;

    // sin botón de ordenar: si el cursor se fue hace un rato y hay teclas desordenadas, vuelven solas
    if (!this.pointerIn && !this.resetting && now - this.leftAt > 4500 && this.displaced()) {
      this.leftAt = now;
      this.reset();
    }

    for (const k of this.keys) {
      // red de seguridad: si una tecla se escapa, vuelve a caer desde arriba
      if (k.body.position.y < -5 || Math.abs(k.body.position.x) > 60) {
        k.body.position.set(k.home.x, 6, k.home.z);
        k.body.velocity.setZero();
      }
      k.mesh.position.set(k.body.position.x, k.body.position.y, k.body.position.z);
      k.mesh.quaternion.set(k.body.quaternion.x, k.body.quaternion.y, k.body.quaternion.z, k.body.quaternion.w);
    }
    this.renderer.render(this.scene, this.camera);
  };

  private displaced(): boolean {
    return this.keys.some((k) => {
      const p = k.body.position;
      const q = k.body.quaternion;
      return Math.hypot(p.x - k.home.x, p.z - k.home.z) > 0.35 || Math.abs(q.w) < 0.985;
    });
  }

  dispose() {
    gsap.ticker.remove(this.tick);
    this.io.disconnect();
    this.ro.disconnect();
    const cv = this.renderer.domElement;
    cv.removeEventListener('pointermove', this.onMove);
    cv.removeEventListener('pointerleave', this.onLeave);
    cv.removeEventListener('pointerdown', this.onDown);
    cv.removeEventListener('pointerup', this.onUp);
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
    cv.remove();
  }
}
