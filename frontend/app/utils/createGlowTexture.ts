import * as THREE from "three";

export function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const imageData = ctx.createImageData(size, size);

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2;

  // smoothstep: 兩端斜率都是 0,不會有轉折
  const smoothstep = (edge0: number, edge1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  // 核心白色
  const coreColor = { r: 253, g: 220, b: 200 };
  // 外圈橘色
  const outerColor = { r: 220, g: 87, b: 54 };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy) / maxR; // 0 (中心) ~ 1 (貼圖邊界)

      // 顏色:白 -> 橘,用 smoothstep 平滑過渡(對應你原本 0.1~0.35 那段)
      const colorT = smoothstep(0.0, 0.25, r);
      const cr = coreColor.r + (outerColor.r - coreColor.r) * colorT;
      const cg = coreColor.g + (outerColor.g - coreColor.g) * colorT;
      const cb = coreColor.b + (outerColor.b - coreColor.b) * colorT;

      // 透明度:高斯衰減,中心平坦(斜率為0)、往外連續趨近0,沒有轉折點
      const sigma = 0.5; // 越小,球看起來越「紮實」;越大,暈開範圍越廣
      const alpha = Math.exp(-Math.pow(r / sigma, 2));

      const i = (y * size + x) * 4;
      imageData.data[i] = cr;
      imageData.data[i + 1] = cg;
      imageData.data[i + 2] = cb;
      imageData.data[i + 3] = Math.min(255, alpha * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return new THREE.CanvasTexture(canvas);
}
