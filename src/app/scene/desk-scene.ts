import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, isDevMode, viewChild } from '@angular/core';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import gsap from 'gsap';
import { PROFILE } from '../content';

const SCREEN_W = 1.6;
const SCREEN_H = 1.0;
const SCREEN_Z = 0.1;
const DESK_Y = -0.95;
const TEX_W = 1600;
const TEX_H = 1000;

const screenVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const screenFrag = /* glsl */ `
uniform sampler2D map;
uniform float power;
varying vec2 vUv;
void main() {
  vec3 col = texture2D(map, vUv).rgb;
  float vig = mix(0.9, 1.0, smoothstep(0.85, 0.25, length(vUv - 0.5)));
  gl_FragColor = vec4(col * vig * power, 1.0);
}`;

@Component({
  selector: 'app-desk-scene',
  template: '<canvas #canvas></canvas>',
  styles: [':host{position:fixed;inset:0;display:block} canvas{width:100%;height:100%;display:block}'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeskSceneComponent implements AfterViewInit, OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  private composer!: EffectComposer;
  private bloom!: UnrealBloomPass;
  private dust!: THREE.Points;
  private screenLight!: THREE.RectAreaLight;
  private readonly clock = new THREE.Clock();

  private readonly uniforms = { map: { value: null as THREE.Texture | null }, power: { value: 0 } };
  private screenCtx!: CanvasRenderingContext2D;
  private screenTex!: THREE.CanvasTexture;
  private lastBlink = -1;
  private mode: 'idle' | 'connecting' = 'idle';
  private connectStart = 0;

  private readonly home = new THREE.Vector3(0.7, 0.12, 3.75);
  private readonly homeLook = new THREE.Vector3(-0.08, -0.2, 0);
  private readonly look = this.homeLook.clone();
  private readonly mouse = new THREE.Vector2();
  private idle = false;
  private portrait = false;

  ngAfterViewInit() {
    this.init();
    this.intro();
  }

  ngOnDestroy() {
    this.renderer?.setAnimationLoop(null);
    this.renderer?.dispose();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointer);
  }

  // ── API pública ─────────────────────────────────────────────
  /** Entra en la pantalla. `onNear` se dispara antes de llegar para solapar el fundido con la interfaz. */
  zoomIn(onNear?: () => void): Promise<void> {
    this.idle = false;
    this.setMode('connecting');
    gsap.killTweensOf([this.camera.position, this.look, this.uniforms.power]);
    return new Promise((done) => {
      gsap
        .timeline({ onComplete: () => { this.sleep(); done(); } })
        .to(this.look, { x: 0, y: 0, z: SCREEN_Z, duration: 1.6, ease: 'power2.inOut' }, 0)
        .to(this.camera.position, { x: 0, y: 0, z: SCREEN_Z + 0.62, duration: 2.1, ease: 'power3.inOut' }, 0)
        .to(this.dust.material, { opacity: 0, duration: 0.6 }, 0)
        // con la cámara pegada, la pantalla debe tener el mismo brillo que la interfaz HTML
        .to(this.uniforms.power, { value: 1.45, duration: 1.4, ease: 'sine.inOut' }, 0.2)
        .call(() => onNear?.(), [], 1.4);
    });
  }

  zoomOut(): Promise<void> {
    this.setMode('idle');
    this.wake();
    return new Promise((done) => {
      gsap
        .timeline({ onComplete: () => { this.idle = true; done(); } })
        .to(this.camera.position, { x: this.home.x, y: this.home.y, z: this.home.z, duration: 2.1, ease: 'power3.inOut' }, 0)
        .to(this.look, { x: this.homeLook.x, y: this.homeLook.y, z: this.homeLook.z, duration: 2.1, ease: 'power2.inOut' }, 0)
        .to(this.dust.material, { opacity: 0.2, duration: 1.2 }, 0.9)
        .to(this.uniforms.power, { value: 0.92, duration: 1.6, ease: 'sine.inOut' }, 0);
    });
  }

  // ── montaje ─────────────────────────────────────────────────
  private init() {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas().nativeElement, antialias: true }));
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;

    RectAreaLightUniformsLib.init();
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.18;
    this.scene.background = new THREE.Color(0x0a0908);
    this.scene.fog = new THREE.FogExp2(0x0a0908, 0.11);

    this.buildDesk();
    this.buildMonitor();
    this.buildPeripherals();
    this.buildLamp();
    this.buildDust();

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.45, 0.85);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.camera.position.set(1.5, 0.75, 6.2);
    this.onResize();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointer);
    if (isDevMode()) Object.assign(window, { __desk: this, __gsap: gsap }); // acceso para capturas de prueba
    this.wake();
  }

  private mat(color: number, roughness: number, metalness = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  private shadowed<T extends THREE.Object3D>(o: T): T {
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    return o;
  }

  private buildDesk() {
    const desk = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ map: this.woodTexture(), roughness: 0.5, metalness: 0 }),
    );
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = DESK_Y;
    desk.receiveShadow = true;

    const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), this.mat(0x12100e, 0.95));
    wall.position.set(0, 3, -1.9);
    wall.receiveShadow = true;

    const mat = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.008, 0.85, 2, 0.004), this.mat(0x1a1918, 0.95));
    mat.position.set(0.1, DESK_Y + 0.004, 0.78);
    mat.receiveShadow = true;

    this.scene.add(desk, wall, mat);
  }

  private woodTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const g = c.getContext('2d')!;
    g.fillStyle = '#2b1d13';
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 520; i++) {
      const y = Math.random() * 1024;
      const amp = 2 + Math.random() * 6;
      g.strokeStyle = Math.random() > 0.5 ? `rgba(70,45,28,${0.15 + Math.random() * 0.25})` : `rgba(15,9,5,${0.1 + Math.random() * 0.3})`;
      g.lineWidth = 0.5 + Math.random() * 2.5;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.006 + i) * amp);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = 8;
    return tex;
  }

  private buildMonitor() {
    const body = this.mat(0x3a3734, 0.42, 0.7);
    const g = new THREE.Group();

    const panel = new THREE.Mesh(new RoundedBoxGeometry(SCREEN_W + 0.06, SCREEN_H + 0.06, 0.04, 4, 0.015), body);
    panel.position.z = SCREEN_Z - 0.021;
    const back = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.62, 0.07, 4, 0.03), body);
    back.position.set(0, -0.05, SCREEN_Z - 0.07);
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.86, 0.035, 3, 0.012), body);
    arm.position.set(0, -0.5, SCREEN_Z - 0.17);
    arm.rotation.x = -0.1;
    const base = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.018, 0.34, 4, 0.008), body);
    base.position.set(0, DESK_Y + 0.009, SCREEN_Z - 0.15);

    const c = document.createElement('canvas');
    c.width = TEX_W;
    c.height = TEX_H;
    this.screenCtx = c.getContext('2d')!;
    this.screenTex = new THREE.CanvasTexture(c);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.anisotropy = 8;
    this.uniforms.map.value = this.screenTex;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(SCREEN_W, SCREEN_H),
      new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: screenVert, fragmentShader: screenFrag }),
    );
    screen.position.z = SCREEN_Z + 0.0005;

    // la pantalla ilumina de verdad el teclado y la mesa
    this.screenLight = new THREE.RectAreaLight(0xffe7c4, 0, SCREEN_W, SCREEN_H);
    this.screenLight.position.set(0, 0, SCREEN_Z + 0.01);
    this.screenLight.lookAt(0, -0.3, 3);

    g.add(this.shadowed(panel), this.shadowed(back), this.shadowed(arm), this.shadowed(base), screen, this.screenLight);
    this.scene.add(g);

    this.drawScreen(0, true);
    document.fonts?.load('600 120px "IBM Plex Sans"').then(() => this.drawScreen(0, true));
    document.fonts?.ready.then(() => this.drawScreen(0, true));
  }

  private buildPeripherals() {
    const graphite = this.mat(0x2e2c2a, 0.35, 0.7);
    const keyMat = this.mat(0x141312, 0.78);

    const kb = new THREE.Group();
    kb.add(new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.022, 0.36, 3, 0.008), graphite));
    const cols = 14, rows = 5;
    const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.066, 0.012, 0.062, 2, 0.006), keyMat, cols * rows);
    const m = new THREE.Matrix4();
    for (let rI = 0, n = 0; rI < rows; rI++) {
      for (let cI = 0; cI < cols; cI++, n++) {
        m.makeTranslation(-0.507 + cI * 0.078, 0.016, -0.14 + rI * 0.07);
        keys.setMatrixAt(n, m);
      }
    }
    kb.add(keys);
    kb.position.set(-0.05, DESK_Y + 0.019, 0.62);
    kb.rotation.y = 0.03;
    this.scene.add(this.shadowed(kb));

    const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), graphite);
    mouse.scale.set(0.055, 0.025, 0.095);
    mouse.position.set(0.78, DESK_Y + 0.012, 0.66);
    mouse.rotation.y = -0.15;
    this.scene.add(this.shadowed(mouse));

    // taza
    const mug = new THREE.Group();
    const ceramic = this.mat(0x8f877c, 0.55);
    mug.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.064, 0.17, 40), ceramic));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 12, 32, Math.PI), ceramic);
    handle.rotation.z = -Math.PI / 2;
    handle.position.x = 0.07;
    mug.add(handle);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 32), this.mat(0x1a0e07, 0.2));
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.07;
    mug.add(coffee);
    mug.position.set(-1.25, DESK_Y + 0.085, 0.45);
    mug.rotation.y = 0.9;
    this.scene.add(this.shadowed(mug));
  }

  private buildLamp() {
    const metal = this.mat(0x1f1e1d, 0.4, 0.8);
    const g = new THREE.Group();
    const rod = (a: THREE.Vector3, b: THREE.Vector3, r = 0.012) => {
      const dir = b.clone().sub(a);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 12), metal);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return mesh;
    };
    const joint = (p: THREE.Vector3) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), metal);
      s.position.copy(p);
      return s;
    };

    const B = new THREE.Vector3(-1.75, DESK_Y + 0.02, -0.55);
    const J = new THREE.Vector3(-1.62, DESK_Y + 0.9, -0.45);
    const H = new THREE.Vector3(-1.2, DESK_Y + 1.02, -0.05);
    const T = new THREE.Vector3(-0.75, DESK_Y, 0.55);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.03, 40), metal);
    base.position.copy(B);
    g.add(base, rod(B, J), joint(J), rod(J, H), joint(H));

    const dir = T.clone().sub(H).normalize();
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.12, 0.17, 40, 1, true), metal);
    shade.material = metal.clone();
    (shade.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    shade.position.copy(H).addScaledVector(dir, 0.08);
    shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 20, 16), new THREE.MeshBasicMaterial({ color: 0xd9b07a }));
    bulb.position.copy(H).addScaledVector(dir, 0.1);
    g.add(this.shadowed(shade), bulb);

    const spot = new THREE.SpotLight(0xffcf96, 14, 7, 0.7, 0.9, 1.6);
    spot.position.copy(bulb.position);
    spot.target.position.copy(T);
    spot.castShadow = true;
    spot.shadow.mapSize.set(2048, 2048);
    spot.shadow.bias = -0.0004;
    spot.shadow.radius = 4;
    g.add(spot, spot.target);

    this.shadowed(base);
    this.scene.add(g);

    this.scene.add(new THREE.AmbientLight(0xffe8cc, 0.05));
    // luz cálida detrás del monitor: recorta su silueta contra la pared
    const bias = new THREE.PointLight(0xffa850, 6, 4, 1.4);
    bias.position.set(0, 0.05, -0.75);
    this.scene.add(bias);
    const rim = new THREE.DirectionalLight(0x9fb3c8, 0.55);
    rim.position.set(3, 2, -3);
    this.scene.add(rim);
  }

  private buildDust() {
    const count = 70;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = -1.5 + Math.random() * 1.0;
      arr[i * 3 + 1] = DESK_Y + 0.1 + Math.random() * 0.9;
      arr[i * 3 + 2] = -0.3 + Math.random() * 1.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xffdcaa, size: 0.005, transparent: true, opacity: 0.2, depthWrite: false }),
    );
    this.scene.add(this.dust);
  }

  // ── contenido de la pantalla ────────────────────────────────
  private setMode(m: 'idle' | 'connecting') {
    this.mode = m;
    this.connectStart = this.clock.getElapsedTime();
    this.drawScreen(this.connectStart, true);
  }

  private drawScreen(t: number, force = false) {
    const blink = Math.floor(t * 1.6) % 2;
    if (this.mode === 'idle' && !force && blink === this.lastBlink) return;
    this.lastBlink = blink;

    const c = this.screenCtx;
    const sans = (s: number, w = 400) => `${w} ${s}px "IBM Plex Sans", system-ui, sans-serif`;
    const mono = (s: number, w = 400) => `${w} ${s}px "IBM Plex Mono", monospace`;

    const bg = c.createRadialGradient(TEX_W / 2, TEX_H * 0.4, 50, TEX_W / 2, TEX_H * 0.4, TEX_W * 0.75);
    bg.addColorStop(0, '#171410');
    bg.addColorStop(1, '#0f0d0b');
    c.fillStyle = bg;
    c.fillRect(0, 0, TEX_W, TEX_H);
    const glow = c.createRadialGradient(TEX_W * 0.7, 0, 0, TEX_W * 0.7, 0, TEX_W * 0.6);
    glow.addColorStop(0, 'rgba(255,176,0,0.06)');
    glow.addColorStop(1, 'rgba(255,176,0,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, TEX_W, TEX_H);
    c.textBaseline = 'alphabetic';

    if (this.mode === 'connecting') {
      const p = Math.min(1, (t - this.connectStart) / 1.4);
      c.fillStyle = 'rgba(236,228,216,0.12)';
      c.fillRect(TEX_W / 2 - 220, TEX_H / 2, 440, 3);
      c.fillStyle = '#ffb000';
      c.fillRect(TEX_W / 2 - 220, TEX_H / 2, 440 * (1 - Math.pow(1 - p, 3)), 3);
      this.screenTex.needsUpdate = true;
      return;
    }

    const x = 150;
    c.fillStyle = '#ffb000';
    c.font = mono(30, 500);
    c.fillText(PROFILE.base.es.toUpperCase().split('').join(' '), x, 330);

    c.fillStyle = '#ece4d8';
    c.font = sans(132, 600);
    c.fillText(PROFILE.name, x - 6, 480);

    c.font = sans(44, 300);
    c.fillText(`${PROFILE.role.es} · ${PROFILE.role.en}`, x, 560);
    c.fillStyle = '#9b9184';
    c.font = mono(30);
    c.fillText(PROFILE.focus, x, 620);

    // botón "Enter"
    const by = 760;
    c.strokeStyle = blink ? '#ffb000' : 'rgba(255,176,0,0.45)';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(x, by - 46, 150, 64, 32);
    c.stroke();
    c.fillStyle = '#ffb000';
    c.font = mono(28, 500);
    c.fillText('ENTER', x + 33, by - 4);
    c.fillStyle = '#9b9184';
    if (this.portrait) {
      c.font = sans(38, 400);
      c.fillText('Toca para entrar · Tap to enter', x + 185, by - 4);
    } else {
      c.font = sans(30, 300);
      c.fillText('Pulsa Enter o haz clic para entrar  ·  Press Enter or click', x + 185, by - 4);
    }

    this.screenTex.needsUpdate = true;
  }

  // ── bucle ───────────────────────────────────────────────────
  private intro() {
    gsap.to(this.camera.position, {
      x: this.home.x, y: this.home.y, z: this.home.z,
      duration: 3.4,
      ease: 'power3.out',
      onComplete: () => { this.idle = true; },
    });
    gsap.to(this.uniforms.power, { value: 0.92, duration: 1.4, delay: 0.5, ease: 'power2.out' });
    gsap.to(this.screenLight, { intensity: 2.2, duration: 1.4, delay: 0.5, ease: 'power2.out' });
  }

  private readonly tick = () => {
    const t = this.clock.getElapsedTime();
    this.drawScreen(t);
    if (this.idle) {
      const tx = this.home.x + this.mouse.x * 0.6 + Math.sin(t * 0.22) * 0.08;
      const ty = this.home.y + this.mouse.y * 0.3 + Math.sin(t * 0.3) * 0.04;
      this.camera.position.x += (tx - this.camera.position.x) * 0.035;
      this.camera.position.y += (ty - this.camera.position.y) * 0.035;
    }
    this.camera.lookAt(this.look);
    this.dust.rotation.y = Math.sin(t * 0.05) * 0.2;
    this.dust.position.y = Math.sin(t * 0.12) * 0.04;
    this.composer.render();
  };

  private sleep() {
    this.renderer.setAnimationLoop(null);
  }

  private wake() {
    this.renderer.setAnimationLoop(this.tick);
  }

  private readonly onResize = () => {
    const w = innerWidth, h = innerHeight;
    this.camera.aspect = w / h;
    const portrait = w / h < 1;
    this.camera.fov = portrait ? 50 : 32;
    // en vertical, cámara frontal y a la distancia justa para que el monitor quepa de lado a lado
    if (portrait) {
      const halfH = Math.atan(Math.tan(THREE.MathUtils.degToRad(25)) * (w / h));
      this.home.set(0.05, -0.05, Math.max(3.2, 0.95 / Math.tan(halfH)));
      this.homeLook.set(0, -0.12, 0);
    } else {
      this.home.set(0.7, 0.12, 3.75);
      this.homeLook.set(-0.08, -0.2, 0);
    }
    if (this.mode === 'idle') this.look.copy(this.homeLook);
    if (portrait !== this.portrait) { this.portrait = portrait; this.screenCtx && this.drawScreen(this.clock.getElapsedTime(), true); }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w, h);
  };

  private readonly onPointer = (e: PointerEvent) => {
    this.mouse.set(e.clientX / innerWidth - 0.5, -(e.clientY / innerHeight - 0.5));
  };
}
