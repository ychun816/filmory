import * as THREE from "three";
import { EffectComposer, RenderPass, UnrealBloomPass } from "three/examples/jsm/Addons.js";
import { createGlowTexture } from "./createGlowTexture";
import { Trail } from "./createTrail";

interface CreateIntroParams {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
}

export function createIntro({ renderer, scene, camera }: CreateIntroParams) {
  // ---------- Parameters ---------- //
  const PULSE_PERIOD = 3; // 從亮至暗循環一次所花的秒數
  const BASE_SCALE = 0.28; // 球的初始大小
  const ORBIT_BLEND_FRAMES = 40; // 銜接花幾幀，越大越慢
  const WHITEOUT_DELAY = 2; // Orbit 開始後幾秒才開始變亮
  const WHITEOUT_DURATION = 3; // 從開始變亮到全白花幾秒
  const bloomStrength = 0.9;

  // ----------- Ball ------------- //
  const texture = createGlowTexture();
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const ball = new THREE.Sprite(material);
  const orbitGroup = new THREE.Group();
  orbitGroup.add(ball);
  scene.add(orbitGroup);

  // ----------- Trail ------------- //
  const trail = new Trail({
    lifetime: 0.7,
    width: 0.3,
    color: new THREE.Color(0.98, 0.15, 0.1),
    taper: true,
    fadePower: 3,
  });
  scene.add(trail.mesh); // 軌跡是世界座標，要加在 scene 而非 orbitGroup

  const ballWorldPositions = new THREE.Vector3();

  // ----------- Post Processing ------------- //
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), bloomStrength, 1, 0);

  composer.addPass(renderPass);
  composer.addPass(bloomPass);

  // ----------- Animation Status ------------- //
  let phase = "float";
  let floatAngle = 0;
  let orbitAngle = 0;
  let orbitRadius = 0;
  let orbitSpeed = 0.02;
  const orbitStart = new THREE.Vector3(); // 切換到 orbit 那一刻，球的位置（銜接的起點）
  const orbitTarget = new THREE.Vector3(); // orbit 公式算出來的位置（銜接的終點，每幀都會變）
  let orbitBlend = 0; // 銜接進度 0 → 1
  let orbitStartTime = 0; // 旋轉開始時間

  /**
   * 每幀由首頁呼叫一次
   * param now 目前時間(秒)
   * returns 白化進度 0 → 1 。到 1 代表畫面全白，可換手給首頁。
   */

  function update(now: number): number {
    const pulse = 0.5 + 0.5 * Math.sin((now * Math.PI * 2) / PULSE_PERIOD);

    // 白化進度 0 → 1，只在 orbit 階段才會開始
    const w =
      phase === "orbit" ? THREE.MathUtils.clamp((now - orbitStartTime - WHITEOUT_DELAY) / WHITEOUT_DURATION, 0, 1) : 0;
    const wEase = w * w; // 先慢後快，像光越聚越強
    material.opacity = 0.5 + 0.5 * pulse; // 亮度 0.7 ~ 1.0
    material.color.setScalar(1 + wEase * 9); // 亮度超過 1，各色彩通道飽和後會趨近白色

    const s = BASE_SCALE * (0.85 + 0.3 * pulse) * (1 + wEase * 12); // 大小 92% ~ 108%
    ball.scale.set(s, s, 1);
    bloomPass.strength = bloomStrength * (0.8 + 0.4 * pulse) + wEase * 2.5; // Bloom 80% ~ 120%

    if (phase === "float") {
      floatAngle += 0.02;
      ball.position.x = Math.sin(floatAngle) * 1;
      ball.position.y = Math.sin(floatAngle * 2) * 0.4;

      if (floatAngle >= Math.PI * 2) {
        phase = "flyhigh";
      }
    }

    if (phase === "flyhigh") {
      floatAngle += 0.04;
      ball.position.x = Math.sin(floatAngle) * 0.2;
      ball.position.y = Math.sin(floatAngle) * 0.7;

      if (floatAngle >= Math.PI * 2.5) {
        phase = "dive";
      }
    }

    if (phase === "dive") {
      floatAngle -= 0.04;
      ball.position.y = Math.sin(floatAngle) * 0.7;

      if (floatAngle <= Math.PI * 2.05) {
        // 切換時，先記下球體目前位置作為銜接起點，並將漸變進度初始化為 0
        orbitStart.copy(ball.position);
        orbitBlend = 0;
        orbitStartTime = now; // 記下切換成旋轉狀態的時間點

        phase = "orbit";
      }
    }

    if (phase === "orbit") {
      orbitSpeed = Math.min(orbitSpeed + 0.004, 0.4);
      orbitAngle += orbitSpeed;
      orbitRadius += 0.005;

      const radius = Math.min(orbitRadius, 0.7); // return orbitRadius or 0.3, depends on which is the smallest number
      const x = Math.cos(orbitAngle) * radius;
      const z = Math.sin(orbitAngle) * radius;

      orbitBlend = Math.min(orbitBlend + 1 / ORBIT_BLEND_FRAMES, 1);

      // 新增 e 作為 ease-out 曲線
      const e = 1 - (1 - orbitBlend) * (1 - orbitBlend);

      // 依進度 e 曲線，混合球體最初位置 (orbitStart) 與目標位置 (x, 0, z)
      ball.position.copy(orbitStart).lerp(orbitTarget.set(x, 0, z), e);

      // 群組旋轉也依 e 漸變，避免視覺上的跳動
      orbitGroup.rotation.x = THREE.MathUtils.degToRad(25) * e;
    }

    // ----------- Update Trail ------------- //
    // 用 getWorldPosition 而不是 ball.position，之後 orbitGroup 旋轉時軌跡才會正確
    ball.getWorldPosition(ballWorldPositions);
    trail.update(ballWorldPositions, now, camera);

    return w;
  }

  function render() {
    composer.render();
  }

  function resize(width: number, height: number) {
    composer.setSize(width, height);
  }

  // ----------- Clean Up ------------- //
  function dispose() {
    scene.remove(orbitGroup); // 一定要從 scene 拿掉，否則球還是會被首頁的 renderer 畫出來。
    scene.remove(trail.mesh);
    trail.dispose();
    material.dispose();
    texture.dispose();
    renderPass.dispose();
    bloomPass.dispose();
    composer.dispose();
  }
  return { update, render, resize, dispose };
}

export type Intro = ReturnType<typeof createIntro>;
