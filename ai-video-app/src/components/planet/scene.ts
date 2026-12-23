/* eslint-disable @typescript-eslint/no-explicit-any */
// Scene WebGL planet — port dari referensi desain Ascend (three r0.143).
// Shader & parameter sengaja dipertahankan persis seperti referensi.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GammaCorrectionShader } from "three/examples/jsm/shaders/GammaCorrectionShader.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export const DEFAULT_ASSET_BASE =
  "https://api.getlayers.ai/storage/v1/object/public/public/assets/ascend-d9857ad1f2";

const CONFIG = {
  rimColor: "#c1faff", rimPower: 2.4, nightLights: 10, terrainDepth: 0.33, terrainShade: 1.3,
  oceanGlint: 0.45, oceanDeep: 0.12, oceanFlow: 3, oceanFlowSpeed: 0.8, oceanFlowScale: 2.1,
  glowColor: "#3a6cff", glowIntensity: 3.35, planetRadius: 1.95, spin: 0.03, initRotation: 2.07,
  tilt: 0.37, autoRotate: 0,
  cloud1Height: 1.005, cloud1Opacity: 0.6, cloud1Spin: 0.06,
  cloud2Height: 1.03, cloud2Opacity: 0.5, cloud2Spin: 0.14,
  cloud3Height: 1.075, cloud3Opacity: 0.5, cloud3Spin: 0.1,
  bgColor: "#040a1e", flameColor: "#3a6cff", flameColor2: "#c1faff", flameAmt: 0.15,
  atmoColor: "#9fc4ff", atmoCount: 320, atmoSize: 22, atmoSpeed: 0.8,
  starColor: "#cfe0ff", starCount: 1400, starSize: 1.6, starFlicker: 1,
  markerColor: "#ffd27a", markerCount: 60, markerSize: 16, markerSpeed: 0.5,
};
const LAYERS = { NONE: 0, TORUS_SCENE: 1, BLOOM_SCENE: 2, ENTIRE_SCENE: 3 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const hexToVec3 = (hex: string) => {
  const c = new THREE.Color(hex);
  return new THREE.Vector3(c.r, c.g, c.b);
};
type Stop = { p: number; v: number };
function sample(stops: Stop[], p: number) {
  if (p <= stops[0].p) return stops[0].v;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (p <= b.p) {
      const t = (p - a.p) / (b.p - a.p);
      return lerp(a.v, b.v, t * t * (3 - 2 * t));
    }
  }
  return stops[stops.length - 1].v;
}

const STOPS_X: Stop[] = [{ p: 0, v: 0 }, { p: 0.32, v: -3.1 }, { p: 0.64, v: 3.2 }, { p: 1, v: 0 }];
const STOPS_Y: Stop[] = [{ p: 0, v: -4.5 }, { p: 0.32, v: 0.55 }, { p: 0.64, v: 0.45 }, { p: 1, v: 0.15 }];
const STOPS_S: Stop[] = [{ p: 0, v: 2.15 }, { p: 0.32, v: 1.0 }, { p: 0.64, v: 0.92 }, { p: 1, v: 1.12 }];

const SNOISE = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy; vec4 y = y_ *ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy,h.x); vec3 p1 = vec3(a0.zw,h.y); vec3 p2 = vec3(a1.xy,h.z); vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}`;

const FINAL_FRAG = /* glsl */ `
uniform float iTime; uniform sampler2D tDiffuse; uniform sampler2D bloomTexture; uniform sampler2D torusTexture; uniform sampler2D haloTexture;
uniform vec3 uBg; uniform vec3 uFlameA; uniform vec3 uFlameB; uniform float uFlameAmt;
varying vec2 vUv;
vec3 warp3d(vec3 pos, float t){ float curv=.8,a=1.9,b=0.7; pos*=2.;
  pos.x+=curv*sin(t+a*pos.y)+t*b; pos.y+=curv*cos(t+a*pos.x);
  pos.y+=curv*sin(t+a*pos.z)+t*b; pos.z+=curv*cos(t+a*pos.y);
  pos.z+=curv*sin(t+a*pos.x)+t*b; pos.x+=curv*cos(t+a*pos.z);
  return 0.5+0.5*cos(pos.xyz+vec3(1,2,4)); }
void main(){
  vec2 uv = 2.*vUv - 1.;
  vec3 w = pow(warp3d(vec3(uv.x, sin(uv.y), uv.y), iTime*1.5), vec3(1.5));
  vec3 flame = 1.5*uFlameA*w.x; flame*=w.y; flame += uFlameB*w.z;
  flame *= smoothstep(0.25, 1., abs(uv.y));
  float md = smoothstep(-0.7, 1., -uv.y*uv.x); flame *= md*md;
  vec3 bg = uBg * (1.0 - 0.4 * length(uv));
  vec3 halo = texture2D(haloTexture, vUv).xyz;
  gl_FragColor = vec4(bg + flame*uFlameAmt + texture2D(bloomTexture, vUv).xyz + texture2D(torusTexture, vUv).xyz + texture2D(tDiffuse, vUv).xyz + halo, 1.);
}`;

const PLANET_FRAG_TAIL = /* glsl */ `
#include <dithering_fragment>
vec3 normalizedNormal = normalize(vNormal);
vec3 viewDir = normalize(vViewPosition);
float rim = 1.0 - max(dot(viewDir, normalizedNormal), 0.0);
rim = pow(rim, rimPower); rim = pow(rim, 1.5); rim *= 0.7;
vec3 currentColor = gl_FragColor.rgb;
float blueDom = currentColor.b - max(currentColor.r, currentColor.g);
float waterMask = clamp(smoothstep(-0.005, 0.03, blueDom), 0.0, 1.0);
float shimmer = snoise(vec3(vCustomUv.x * noiseScale + time * speedX, vCustomUv.y * noiseScale - time * speedY, time * speedZ));
gl_FragColor.rgb += waterMask * shimmer * 0.025;
float fT = time * oceanFlowSpeed * 4.0;
float fS = 4.0 * oceanFlowScale;
float warp = snoise(vec3(vCustomUv.x * fS - fT * 0.5, vCustomUv.y * fS + fT * 0.4, fT * 0.5));
float flow = snoise(vec3(vCustomUv.x * fS * 2.0 + fT * 0.6 + warp, vCustomUv.y * fS * 2.0 - fT * 0.5, fT * 0.7));
flow = warp * 0.6 + flow * 0.4;
gl_FragColor.rgb += waterMask * flow * 0.12 * oceanFlow;
gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.01, 0.06, 0.16), waterMask * oceanDeep);
vec3 finalColor = mix(gl_FragColor.rgb, rimColor, rim);
gl_FragColor = vec4(finalColor, 1.0);
vec3 surfPos = -vViewPosition;
float terrH = dot(texture2D(map, vCustomUv).rgb, vec3(0.299, 0.587, 0.114));
vec3 sigX = dFdx(surfPos), sigY = dFdy(surfPos);
vec3 vR1 = cross(sigY, normalizedNormal), vR2 = cross(normalizedNormal, sigX);
float fDet = dot(sigX, vR1);
vec3 vGrad = sign(fDet) * (dFdx(terrH) * vR1 + dFdy(terrH) * vR2);
vec3 bumpedNormal = normalize(abs(fDet) * normalizedNormal - terrainDepth * vGrad);
vec3 shadeNormal = mix(bumpedNormal, normalizedNormal, waterMask);
vec3 cityLights = texture2D(nightBlendTexture, vCustomUv).rgb * gl_FragColor.rgb * nightLights;
vec3 viewSunDir = normalize(vec3(-0.9, 0.18, 0.4));
float ndl = dot(normalizedNormal, viewSunDir);
float dayAmt = smoothstep(-0.05, 0.35, ndl);
float relief = dot(shadeNormal, viewSunDir) - ndl;
gl_FragColor.rgb *= clamp(1.0 + relief * terrainShade * dayAmt, 0.55, 1.6);
float nightFactor  = smoothstep(0.18, -0.30, ndl);
float lightsFactor = smoothstep(0.30, -0.35, ndl);
gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.08, nightFactor);
gl_FragColor.rgb += cityLights * lightsFactor;
vec3 halfDir = normalize(viewSunDir + viewDir);
float ripple = snoise(vec3(vCustomUv * 240.0, time * 4.0));
float ndh = max(dot(normalizedNormal, halfDir) + ripple * 0.02, 0.0);
float glint = pow(ndh, 140.0);
gl_FragColor.rgb += glint * waterMask * dayAmt * oceanGlint * vec3(1.0, 0.97, 0.88);
`;

const CLOUD_FRAG_TAIL = /* glsl */ `
#include <dithering_fragment>
gl_FragColor.rgb = vec3(1.0);
float cloudNoise = snoise(vec3(vCloudUv.x * noiseScale + uTime * uSpeedX + uPhase, vCloudUv.y * noiseScale - uTime * uSpeedY + uPhase, uTime * uSpeedZ + uPhase));
float cloudNdv = max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0);
float cloudEdge = pow(1.0 - cloudNdv, 3.0);
float cloudMod = mix(cloudNoise, 1.0, cloudEdge);
float cloudNdl = dot(normalize(vNormal), normalize(vec3(-0.9, 0.18, 0.4)));
float cloudDay = 1.0 - smoothstep(0.30, -0.30, cloudNdl) * 0.9;
gl_FragColor.a *= cloudMod * uOpacity * cloudDay;
`;

const VERT_MAIN = /void main\(\s*\)\s*\{/;

export type ProgressSource = { current: number | "scroll" };

export type PlanetScene = {
  setActive(active: boolean): void;
  dispose(): void;
};

export function createPlanetScene(
  canvas: HTMLCanvasElement,
  progressSource: ProgressSource,
  opts: { assetBase: string; reducedMotion: boolean }
): PlanetScene {
  const { assetBase, reducedMotion } = opts;

  const renderer = new THREE.WebGL1Renderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  (renderer as any).outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  let W = window.innerWidth, H = window.innerHeight;
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);
  camera.position.set(0, 0, 8);
  camera.layers.enable(LAYERS.TORUS_SCENE);
  camera.layers.enable(LAYERS.BLOOM_SCENE);
  camera.layers.enable(LAYERS.ENTIRE_SCENE);
  scene.add(camera);

  const ambient = new THREE.AmbientLight(0xffffff, 1.8);
  ambient.layers.set(LAYERS.ENTIRE_SCENE);
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(0, 10, 2);
  dir.layers.set(LAYERS.ENTIRE_SCENE);
  scene.add(ambient, dir);

  const uRes = { value: new THREE.Vector2() };
  const updateRes = () => {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    uRes.value.copy(size);
  };

  // ── composers ──
  const v2 = () => new THREE.Vector2(W, H);
  const torusComposer = new EffectComposer(renderer);
  torusComposer.renderToScreen = false;
  torusComposer.addPass(new RenderPass(scene, camera));
  torusComposer.addPass(new ShaderPass(GammaCorrectionShader));
  torusComposer.addPass(new UnrealBloomPass(v2(), 0.22, 0.2, 0));
  torusComposer.addPass(new ShaderPass(CopyShader));

  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(new RenderPass(scene, camera));
  bloomComposer.addPass(new UnrealBloomPass(v2(), 0.5, 0.6, 0));
  bloomComposer.addPass(new ShaderPass(GammaCorrectionShader));

  const finalMaterial = new THREE.ShaderMaterial({
    uniforms: {
      iTime: { value: 0 }, tDiffuse: { value: null },
      torusTexture: { value: torusComposer.renderTarget1.texture },
      bloomTexture: { value: bloomComposer.renderTarget1.texture },
      haloTexture: { value: null },
      uBg: { value: hexToVec3(CONFIG.bgColor) },
      uFlameA: { value: hexToVec3(CONFIG.flameColor) },
      uFlameB: { value: hexToVec3(CONFIG.flameColor2) },
      uFlameAmt: { value: CONFIG.flameAmt },
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }",
    fragmentShader: FINAL_FRAG,
  });
  const finalComposer = new EffectComposer(renderer);
  finalComposer.addPass(new RenderPass(scene, camera));
  const finalPass = new ShaderPass(finalMaterial, "tDiffuse");
  finalComposer.addPass(finalPass);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enabled = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = CONFIG.autoRotate;
  controls.minDistance = 3.5;
  controls.maxDistance = 16;
  controls.target.set(0, 0, 0);

  // ── hierarchy ──
  const worldGroup = new THREE.Group();
  const planetGroup = new THREE.Group();
  planetGroup.rotation.z = CONFIG.tilt;
  const cloudGroup = new THREE.Group();
  cloudGroup.rotation.z = CONFIG.tilt;
  cloudGroup.visible = false;
  worldGroup.add(planetGroup, cloudGroup);
  worldGroup.position.set(STOPS_X[0].v, STOPS_Y[0].v, 0);
  worldGroup.scale.setScalar(STOPS_S[0].v);
  scene.add(worldGroup);

  // ── atmosphere halo ──
  const glowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uGlow: { value: hexToVec3(CONFIG.glowColor) }, uIntensity: { value: CONFIG.glowIntensity } },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: /* glsl */ `
        uniform vec3 uGlow; uniform float uIntensity; varying vec2 vUv;
        void main(){
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
          gl_FragColor = vec4(uGlow * a * uIntensity, a);
        }`,
    })
  );
  glowMesh.scale.setScalar(CONFIG.planetRadius * 2.3);
  worldGroup.add(glowMesh);

  // ── time uniforms ──
  const planetTime = { value: 0 };
  const cloudTime = { value: 0 };
  const starTime = { value: 0 };
  const markerTime = { value: 0 };

  // ── clouds ──
  const disposables: { dispose(): void }[] = [];
  const cloudSpins: { mesh: THREE.Mesh; spin: number }[] = [];
  const cloudTex = new THREE.TextureLoader().load(`${assetBase}/planet-clouds.png`);
  cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping;
  cloudTex.repeat.set(5, 5);
  disposables.push(cloudTex);
  [
    { h: CONFIG.cloud1Height, o: CONFIG.cloud1Opacity, s: CONFIG.cloud1Spin, ry: 0.0, phase: 0.0 },
    { h: CONFIG.cloud2Height, o: CONFIG.cloud2Opacity, s: CONFIG.cloud2Spin, ry: 2.2, phase: 13.0 },
    { h: CONFIG.cloud3Height, o: CONFIG.cloud3Opacity, s: CONFIG.cloud3Spin, ry: 4.3, phase: 27.0 },
  ].forEach((layer) => {
    const geo = new THREE.SphereGeometry(CONFIG.planetRadius * layer.h, 64, 64);
    const mat = new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false });
    mat.onBeforeCompile = (shader: any) => {
      shader.uniforms.uTime = cloudTime;
      shader.uniforms.noiseScale = { value: 20 };
      shader.uniforms.uSpeedX = { value: 1 };
      shader.uniforms.uSpeedY = { value: 2 };
      shader.uniforms.uSpeedZ = { value: 2 };
      shader.uniforms.uOpacity = { value: layer.o };
      shader.uniforms.uPhase = { value: layer.phase };
      shader.vertexShader = "varying vec2 vCloudUv;\n" + shader.vertexShader.replace(VERT_MAIN, (m: string) => `${m}\n vCloudUv = uv;`);
      shader.fragmentShader =
        "varying vec2 vCloudUv; uniform float uTime; uniform float noiseScale; uniform float uSpeedX; uniform float uSpeedY; uniform float uSpeedZ; uniform float uOpacity; uniform float uPhase;\n" +
        SNOISE + "\n" +
        shader.fragmentShader.replace("#include <dithering_fragment>", CLOUD_FRAG_TAIL);
    };
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = layer.ry;
    mesh.renderOrder = 2;
    cloudGroup.add(mesh);
    cloudSpins.push({ mesh, spin: layer.s });
    disposables.push(geo, mat);
  });

  // ── motes ──
  const atmoGeo = new THREE.BufferGeometry();
  {
    const n = CONFIG.atmoCount;
    const pos = new Float32Array(n * 3), size = new Float32Array(n), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = Math.random() * 2 - 1; pos[i * 3 + 1] = Math.random() * 2 - 1; pos[i * 3 + 2] = Math.random() * 2 - 1;
      size[i] = CONFIG.atmoSize * (0.4 + Math.random());
      seed[i] = Math.random() * 100;
    }
    atmoGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    atmoGeo.setAttribute("size", new THREE.BufferAttribute(size, 1));
    atmoGeo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  }
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false,
    uniforms: { uTime: { value: 0 }, uRes, uColor: { value: hexToVec3(CONFIG.atmoColor) } },
    vertexShader: /* glsl */ `
      attribute float size; attribute float seed; uniform float uTime; uniform vec2 uRes;
      varying float vA;
      vec3 warp(vec3 p, float t){ float c=0.9,a=1.9,b=0.02,s=0.05; p*=2.;
        p.x+=c*sin(s*t+a*p.y)+t*b; p.y+=c*cos(s*t+a*p.x); p.y+=c*sin(s*t+a*p.z)+t*b;
        p.z+=c*cos(s*t+a*p.y); p.z+=c*sin(s*t+a*p.x)+t*b; p.x+=c*cos(s*t+a*p.z);
        return cos(p+vec3(1,2,4)); }
      void main(){
        vec3 v = position*4.0 + warp(position, uTime)*1.2;
        vec4 mv = modelViewMatrix * vec4(v, 1.0);
        float r = length(v); float farF = 1.0 - smoothstep(5.0, 6.5, r); float nearF = smoothstep(0.0, 0.5, -mv.z);
        vA = farF * nearF;
        gl_PointSize = size * uRes.y / 900.0 / -mv.z; gl_PointSize = max(gl_PointSize, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vA;
      void main(){ vec2 p = gl_PointCoord - 0.5; float l = length(p); if (l > 0.5) discard;
        float tex = smoothstep(0.5, 0.0, l); gl_FragColor = vec4(uColor * tex, tex * vA * 0.55); }`,
  });
  const atmoPoints = new THREE.Points(atmoGeo, atmoMat);
  atmoPoints.frustumCulled = false;
  atmoPoints.onBeforeRender = () => {
    const t = performance.now() / 1000;
    atmoMat.uniforms.uTime.value = t * CONFIG.atmoSpeed * 8;
    atmoPoints.position.copy(camera.position);
    finalMaterial.uniforms.iTime.value = t;
  };
  scene.add(atmoPoints);
  disposables.push(atmoGeo, atmoMat);

  // ── stars ──
  const starGeo = new THREE.BufferGeometry();
  {
    const n = CONFIG.starCount;
    const pos = new Float32Array(n * 3), seed = new Float32Array(n), bright = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const z = Math.random() * 2 - 1, phi = Math.random() * Math.PI * 2, r = Math.sqrt(1 - z * z);
      pos[i * 3] = Math.cos(phi) * r * 90; pos[i * 3 + 1] = z * 90; pos[i * 3 + 2] = Math.sin(phi) * r * 90;
      seed[i] = Math.random() * 100;
      bright[i] = 0.35 + Math.random() * 0.65;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
    starGeo.setAttribute("bright", new THREE.BufferAttribute(bright, 1));
  }
  const starMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true,
    uniforms: {
      uTime: starTime, uSize: { value: CONFIG.starSize }, uFlicker: { value: CONFIG.starFlicker },
      uColor: { value: hexToVec3(CONFIG.starColor) }, uRes,
    },
    vertexShader: /* glsl */ `
      attribute float seed; attribute float bright;
      uniform float uTime; uniform float uSize; uniform float uFlicker; uniform vec2 uRes;
      varying float vTw;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float tw = 0.6 + 0.4 * sin(uTime * uFlicker + seed);
        vTw = bright * tw;
        gl_PointSize = max(uSize * uRes.y / 900.0 * (90.0 / max(-mv.z, 1.0)), 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vTw;
      void main(){
        vec2 p = gl_PointCoord - 0.5; float l = length(p); if (l > 0.5) discard;
        float core = smoothstep(0.5, 0.0, l);
        gl_FragColor = vec4(uColor, core * vTw);
      }`,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);
  disposables.push(starGeo, starMat);

  // semua objek tampil di layer ENTIRE_SCENE (layer 1 & 2 sengaja kosong, sesuai referensi)
  const setLayerDeep = (o: THREE.Object3D) => o.traverse((c) => c.layers.set(LAYERS.ENTIRE_SCENE));
  setLayerDeep(worldGroup); setLayerDeep(atmoPoints); setLayerDeep(stars);

  // ── planet ──
  let disposed = false;
  let entryStart = -1;
  const ENTRY_DUR = 1.9, ENTRY_START_Y = -6.5;

  const draco = new DRACOLoader();
  draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.5/");
  const gltf = new GLTFLoader();
  gltf.setDRACOLoader(draco);

  const firstMesh = (root: THREE.Object3D): THREE.Mesh | null => {
    let found: THREE.Mesh | null = null;
    root.traverse((c) => { if (!found && (c as THREE.Mesh).isMesh) found = c as THREE.Mesh; });
    return found;
  };

  function buildMarkers(mesh: THREE.Mesh) {
    try {
      const map = (mesh.material as THREE.MeshStandardMaterial).map;
      const img: any = map?.image;
      const geo = mesh.geometry;
      const posA = geo.getAttribute("position"), uvA = geo.getAttribute("uv");
      if (!img || !posA || !uvA) return;

      const cw = Math.min(1024, img.width), ch = Math.max(1, Math.round(cw * (img.height / img.width)));
      const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
      const ctx = cv.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, cw, ch);

      const index = geo.getIndex();
      const triCount = (index ? index.count : posA.count) / 3;
      const vi = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k);
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
      const cum = new Float64Array(triCount);
      let total = 0;
      for (let t = 0; t < triCount; t++) {
        a.fromBufferAttribute(posA, vi(t, 0)); b.fromBufferAttribute(posA, vi(t, 1)); c.fromBufferAttribute(posA, vi(t, 2));
        total += e1.subVectors(b, a).cross(e2.subVectors(c, a)).length() * 0.5;
        cum[t] = total;
      }

      const out: number[] = [], seeds: number[] = [];
      let tries = 0;
      while (out.length / 3 < CONFIG.markerCount && tries++ < 6000) {
        const target = Math.random() * total;
        let lo = 0, hi = triCount - 1;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < target) lo = mid + 1; else hi = mid; }
        const i0 = vi(lo, 0), i1 = vi(lo, 1), i2 = vi(lo, 2);
        let r1 = Math.random(), r2 = Math.random();
        if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
        const w0 = 1 - r1 - r2;
        const u = w0 * uvA.getX(i0) + r1 * uvA.getX(i1) + r2 * uvA.getX(i2);
        const v = w0 * uvA.getY(i0) + r1 * uvA.getY(i1) + r2 * uvA.getY(i2);
        const px = clamp(Math.floor((u - Math.floor(u)) * cw), 0, cw - 1);
        const py = clamp(Math.floor((v - Math.floor(v)) * ch), 0, ch - 1);
        const [cr, cg, cb] = ctx.getImageData(px, py, 1, 1).data;
        if (cb > cr + 6 && cb > cg + 6) continue; // laut
        a.fromBufferAttribute(posA, i0); b.fromBufferAttribute(posA, i1); c.fromBufferAttribute(posA, i2);
        const p = a.multiplyScalar(w0).addScaledVector(b, r1).addScaledVector(c, r2).multiplyScalar(1.012);
        out.push(p.x, p.y, p.z);
        seeds.push(Math.random());
      }
      if (!out.length) return;

      const mg = new THREE.BufferGeometry();
      mg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3));
      mg.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(seeds), 1));
      const mm = new THREE.ShaderMaterial({
        transparent: true, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false,
        uniforms: {
          uTime: markerTime, uColor: { value: hexToVec3(CONFIG.markerColor) },
          uSize: { value: CONFIG.markerSize }, uSpeed: { value: CONFIG.markerSpeed }, uRes,
        },
        vertexShader: /* glsl */ `
          attribute float seed; uniform float uSize; uniform vec2 uRes;
          varying float vSeed; varying float vFade;
          void main(){
            vSeed = seed;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vec3 vn = normalize(normalMatrix * normalize(position));
            vec3 vd = normalize(-mv.xyz);
            vFade = smoothstep(0.15, 0.5, dot(vn, vd));
            gl_PointSize = max(uSize * uRes.y / 900.0 * (7.0 / max(-mv.z, 1.0)), 2.0);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uTime; uniform float uSpeed;
          varying float vSeed; varying float vFade;
          void main(){
            if (vFade <= 0.001) discard;
            vec2 p = gl_PointCoord - 0.5;
            float d = length(p) * 2.0;
            if (d > 1.0) discard;
            float core = smoothstep(0.30, 0.0, d) * 1.2;
            float ph = fract(uTime * uSpeed + vSeed);
            float ring = smoothstep(0.07, 0.0, abs(d - ph)) * (1.0 - ph);
            gl_FragColor = vec4(uColor, clamp(core + ring, 0.0, 1.0) * vFade);
          }`,
      });
      const pts = new THREE.Points(mg, mm);
      pts.frustumCulled = false;
      pts.layers.set(LAYERS.ENTIRE_SCENE);
      mesh.add(pts);
      disposables.push(mg, mm);
    } catch (e) {
      console.warn("[planet] marker darat dilewati:", e);
    }
  }

  function buildPlanet(mesh: THREE.Mesh, nightTex: THREE.Texture | null) {
    mesh.geometry.computeBoundingSphere();
    const bs = mesh.geometry.boundingSphere!;
    const s = CONFIG.planetRadius / bs.radius;
    mesh.scale.setScalar(s);
    mesh.position.copy(bs.center).multiplyScalar(-s);

    const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
    mat.metalness = 0; mat.roughness = 1; mat.envMapIntensity = 0;
    (mat as any).extensions = { derivatives: true };
    mat.onBeforeCompile = (shader: any) => {
      Object.assign(shader.uniforms, {
        time: planetTime, noiseScale: { value: 30 }, speedX: { value: 1.5 }, speedY: { value: 2.0 }, speedZ: { value: 2.5 },
        rimColor: { value: hexToVec3(CONFIG.rimColor) }, rimPower: { value: CONFIG.rimPower },
        nightBlendTexture: { value: nightTex }, nightLights: { value: CONFIG.nightLights },
        terrainDepth: { value: CONFIG.terrainDepth }, terrainShade: { value: CONFIG.terrainShade },
        oceanGlint: { value: CONFIG.oceanGlint }, oceanDeep: { value: CONFIG.oceanDeep },
        oceanFlow: { value: CONFIG.oceanFlow }, oceanFlowSpeed: { value: CONFIG.oceanFlowSpeed },
        oceanFlowScale: { value: CONFIG.oceanFlowScale },
      });
      shader.vertexShader = "varying vec2 vCustomUv;\n" + shader.vertexShader.replace(VERT_MAIN, (m: string) => `${m}\n vCustomUv = uv;`);
      shader.fragmentShader =
        "varying vec2 vCustomUv; uniform float time; uniform float noiseScale; uniform float speedX; uniform float speedY; uniform float speedZ;\n" +
        "uniform vec3 rimColor; uniform float rimPower; uniform sampler2D nightBlendTexture; uniform float nightLights;\n" +
        "uniform float terrainDepth; uniform float terrainShade; uniform float oceanGlint; uniform float oceanDeep;\n" +
        "uniform float oceanFlow; uniform float oceanFlowSpeed; uniform float oceanFlowScale;\n" +
        SNOISE + "\n" +
        shader.fragmentShader.replace("#include <dithering_fragment>", PLANET_FRAG_TAIL);
    };
    mesh.material = mat;
    disposables.push(mat);
    planetGroup.add(mesh);
    buildMarkers(mesh);
    setLayerDeep(worldGroup);
    cloudGroup.visible = true;
    entryStart = performance.now() / 1000;
  }

  gltf.load(
    `${assetBase}/planet-lights.glb`,
    (lights) => {
      if (disposed) return;
      const lm = firstMesh(lights.scene);
      const nightTex = ((lm?.material as THREE.MeshStandardMaterial | undefined)?.map as THREE.Texture) ?? null;
      gltf.load(
        `${assetBase}/planet.glb`,
        (g) => {
          if (disposed) return;
          const m = firstMesh(g.scene);
          if (m) buildPlanet(m, nightTex);
        },
        undefined,
        (e) => console.warn("[planet] planet.glb gagal dimuat:", e)
      );
    },
    undefined,
    (e) => console.warn("[planet] planet-lights.glb gagal dimuat:", e)
  );

  // ── resize ──
  function onResize() {
    W = window.innerWidth; H = window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    [torusComposer, bloomComposer, finalComposer].forEach((c) => { c.setPixelRatio(pr); c.setSize(W, H); });
    updateRes();
  }
  onResize();
  window.addEventListener("resize", onResize);

  // ── loop ──
  let curP = 0, curX = STOPS_X[0].v, curY = STOPS_Y[0].v, curS = STOPS_S[0].v;
  let spinPhase = 0;
  let last = performance.now() / 1000;
  let raf = 0;
  let active = true;

  function targetProgress() {
    if (progressSource.current === "scroll") {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    }
    return clamp(progressSource.current, 0, 1);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const now = performance.now() / 1000;
    const dt = Math.min(now - last, 0.05);
    last = now;

    planetTime.value += dt / 12;
    cloudTime.value += dt / 20;
    starTime.value += dt;
    markerTime.value += dt;

    curP += (targetProgress() - curP) * Math.min(1, dt * 4.5);
    const sideScale = clamp(window.innerWidth / 1200, 0.5, 1);
    const k = Math.min(1, dt * 3.2);
    curX += (sample(STOPS_X, curP) * sideScale - curX) * k;
    curY += (sample(STOPS_Y, curP) - curY) * k;
    curS += (sample(STOPS_S, curP) - curS) * k;

    let entryY = 0;
    if (entryStart >= 0 && !reducedMotion) {
      const t = clamp((now - entryStart) / ENTRY_DUR, 0, 1);
      entryY = ENTRY_START_Y * Math.pow(1 - t, 3);
    }
    worldGroup.position.set(curX, curY + entryY, 0);
    worldGroup.scale.setScalar(curS);

    spinPhase += dt * CONFIG.spin;
    planetGroup.rotation.y = CONFIG.initRotation + spinPhase + curP * Math.PI * 1.6;
    cloudSpins.forEach((c) => { c.mesh.rotation.y += dt * c.spin; });
    glowMesh.quaternion.copy(camera.quaternion);

    controls.update();
    camera.layers.set(LAYERS.TORUS_SCENE); torusComposer.render();
    camera.layers.set(LAYERS.BLOOM_SCENE); bloomComposer.render();
    camera.layers.set(LAYERS.ENTIRE_SCENE); finalComposer.render();
  }
  raf = requestAnimationFrame(frame);

  return {
    setActive(next: boolean) {
      if (next === active || disposed) return;
      active = next;
      if (active) { last = performance.now() / 1000; raf = requestAnimationFrame(frame); }
      else cancelAnimationFrame(raf);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      draco.dispose();
      disposables.forEach((d) => d.dispose());
      [torusComposer, bloomComposer, finalComposer].forEach((c) => { c.renderTarget1.dispose(); c.renderTarget2.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
