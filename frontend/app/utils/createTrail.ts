import * as THREE from "three";

export interface TrailOptions {
  /** 軌跡最多保留幾個點（高更新率螢幕請調大） */
  maxPoints?: number;
  /** 軌跡點的壽命（秒），也就是「0.5 秒後從尾端開始消失」的那個 0.5 */
  lifetime?: number;
  /** 緞帶寬度（世界座標單位） */
  width?: number;
  /** 軌跡顏色，可以用大於 1 的值讓亮度超過 bloom threshold */
  color?: THREE.ColorRepresentation;
  /** alpha 漸層曲線指數，越大尾端消失越快 */
  fadePower?: number;
  /** 尾端是否也逐漸變細 */
  taper?: boolean;
}

interface TrailPoint {
  pos: THREE.Vector3;
  t: number;
}

export class Trail {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

  private readonly maxPoints: number;
  private readonly lifetime: number;
  private readonly width: number;
  private readonly color: THREE.Color;
  private readonly fadePower: number;
  private readonly taper: boolean;
  private readonly points: TrailPoint[] = []; // index 0 是最新的點
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;

  // 重複使用的暫存向量，避免每幀 new 造成 GC 壓力
  private readonly tangent = new THREE.Vector3();
  private readonly view = new THREE.Vector3();
  private readonly side = new THREE.Vector3();

  constructor({
    maxPoints = 128,
    lifetime = 0.5,
    width = 0.4,
    color = new THREE.Color(1.0, 0.1, 0.1),
    fadePower = 1.5,
    taper = false,
  }: TrailOptions = {}) {
    this.maxPoints = maxPoints;
    this.lifetime = lifetime;
    this.width = width;
    this.color = new THREE.Color(color);
    this.fadePower = fadePower;
    this.taper = taper;
    this.positions = new Float32Array(maxPoints * 2 * 3);
    this.colors = new Float32Array(maxPoints * 2 * 4); // rgba

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute("color", new THREE.BufferAttribute(this.colors, 4).setUsage(THREE.DynamicDrawUsage));

    // 建立漸層羽化貼圖 (中間實心，兩側透明)
    const uvs = new Float32Array(maxPoints * 2 * 2);
    for (let i = 0; i < maxPoints; i++) uvs.set([0.5, 0, 0.5, 1], i * 4);
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    // 每相鄰兩組頂點組成一個四邊形（兩個三角形）
    const indices: number[] = [];
    for (let i = 0; i < maxPoints - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    geometry.setIndex(indices);
    geometry.setDrawRange(0, 0);

    const material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      alphaMap: createFeatherTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false; // 頂點每幀都在變，避免被錯誤裁切
  }

  /** 每幀呼叫一次
   * @param headPos 光球目前的世界座標
   * @param now 目前時間（秒），例如 clock.getElapsedTime()
   * @param camera 用來讓緞帶永遠面向相機
   */
  update(headPos: THREE.Vector3, now: number, camera: THREE.Camera): void {
    const { points, positions, colors, tangent, view, side } = this;

    // 1. 記錄新的點
    points.unshift({ pos: headPos.clone(), t: now });

    // 2. 移除過期的點（尾端消失就是靠這裡）
    while (points.length > 0 && now - points[points.length - 1].t > this.lifetime) {
      points.pop();
    }
    if (points.length > this.maxPoints) points.length = this.maxPoints;

    const n = points.length;

    for (let i = 0; i < n; i++) {
      const p = points[i];
      const prev = points[Math.max(i - 1, 0)].pos;
      const next = points[Math.min(i + 1, n - 1)].pos;

      // 3. 計算緞帶兩側的位置
      tangent.subVectors(prev, next);
      if (tangent.lengthSq() < 1e-10) tangent.set(1, 0, 0); // 球靜止時避免 NaN
      view.subVectors(camera.position, p.pos);
      side.crossVectors(tangent, view).normalize();

      const age = Math.min((now - p.t) / this.lifetime, 1); // 0(新) → 1(舊)
      const alpha = Math.pow(1 - age, this.fadePower) * THREE.MathUtils.smoothstep(age, 0, 0.45); // 4. 漸層透明度
      const w = this.width * 0.5 * (this.taper ? 1 - age : 1);

      const o = i * 6;
      positions[o] = p.pos.x + side.x * w;
      positions[o + 1] = p.pos.y + side.y * w;
      positions[o + 2] = p.pos.z + side.z * w;
      positions[o + 3] = p.pos.x - side.x * w;
      positions[o + 4] = p.pos.y - side.y * w;
      positions[o + 5] = p.pos.z - side.z * w;

      const c = i * 8;
      for (let k = 0; k < 2; k++) {
        colors[c + k * 4] = this.color.r;
        colors[c + k * 4 + 1] = this.color.g;
        colors[c + k * 4 + 2] = this.color.b;
        colors[c + k * 4 + 3] = alpha;
      }
    }

    const geometry = this.mesh.geometry;
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.setDrawRange(0, Math.max(n - 1, 0) * 6);
  }

  /** 清空軌跡（例如光球瞬間傳送時） */
  reset(): void {
    this.points.length = 0;
    this.mesh.geometry.setDrawRange(0, 0);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.material.alphaMap?.dispose();
  }
}

// 建立軌道羽化
function createFeatherTexture() {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 64;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  [
    [0, 0],
    [0.125, 40],
    [0.25, 128],
    [0.375, 215],
    [0.5, 255],
    [0.625, 215],
    [0.75, 128],
    [0.875, 40],
    [1, 0],
  ].forEach(([p, v]) => g.addColorStop(p, `rgb(${v},${v},${v})`));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 64);
  const feather = new THREE.CanvasTexture(cv);

  return feather;
}
