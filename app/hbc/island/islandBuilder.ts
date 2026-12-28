import * as THREE from "three";

export type SurfaceStyle = "illustrated" | "lowpoly";

export interface IslandBuildOptions {
  blurPasses: number;
  innerLagoon: boolean;
  treeMode: "ridge" | "full" | "none";
  surfaceStyle: SurfaceStyle;
}

export interface IslandTerrainResult {
  terrainMesh: THREE.Mesh;
  trunkMesh: THREE.InstancedMesh | null;
  foliageMesh: THREE.InstancedMesh | null;
  texture: THREE.CanvasTexture;
  oceanEdgeColor: number;
  stats: {
    treeCount: number;
    maxElevation: number;
  };
}

export const WORLD_SIZE = 150;
const GRID_SIZE = 240;
const TEXTURE_SIZE = 1024;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Draws the source image centered onto a square canvas with seamless
 * edge-stretched ocean padding so the portrait map fills a square UV grid
 * without harsh borders.
 */
function drawPaddedSquareCanvas(
  image: HTMLImageElement,
  size: number,
  padRatio = 0.06
): { canvas: HTMLCanvasElement; oceanEdgeColor: number } {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { canvas, oceanEdgeColor: 0x1e6e8c };

  const pad = Math.round(size * padRatio);
  const maxDim = size - pad * 2;
  const aspect = image.width / image.height;
  let drawW = maxDim;
  let drawH = maxDim;
  if (aspect > 1) {
    drawH = maxDim / aspect;
  } else {
    drawW = maxDim * aspect;
  }

  const offsetX = Math.round((size - drawW) / 2);
  const offsetY = Math.round((size - drawH) / 2);
  const w = Math.round(drawW);
  const h = Math.round(drawH);

  // Sample outer ocean tone from the top-left corner of the map
  ctx.drawImage(image, offsetX, offsetY, w, h);
  const corner = ctx.getImageData(offsetX + 4, offsetY + 4, 1, 1).data;
  const edgeRgb = `rgb(${corner[0]}, ${corner[1]}, ${corner[2]})`;
  const oceanEdgeColor = (corner[0] << 16) | (corner[1] << 8) | corner[2];
  ctx.fillStyle = edgeRgb;
  ctx.fillRect(0, 0, size, size);

  // Draw centered image
  ctx.drawImage(image, offsetX, offsetY, w, h);

  // Extend image edge pixels seamlessly into outer square margins
  if (offsetX > 0) {
    ctx.drawImage(image, 0, 0, 2, image.height, 0, offsetY, offsetX + 1, h);
    ctx.drawImage(
      image,
      image.width - 2,
      0,
      2,
      image.height,
      offsetX + w - 1,
      offsetY,
      size - (offsetX + w) + 1,
      h
    );
  }
  if (offsetY > 0) {
    ctx.drawImage(image, 0, 0, image.width, 2, offsetX, 0, w, offsetY + 1);
    ctx.drawImage(
      image,
      0,
      image.height - 2,
      image.width,
      2,
      offsetX,
      offsetY + h - 1,
      w,
      size - (offsetY + h) + 1
    );
  }

  // Fill the 4 small corners seamlessly using the extended edge strips
  if (offsetX > 0 && offsetY > 0) {
    ctx.drawImage(canvas, offsetX, 0, 2, offsetY, 0, 0, offsetX, offsetY);
    ctx.drawImage(
      canvas,
      offsetX + w - 2,
      0,
      2,
      offsetY,
      offsetX + w,
      0,
      size - (offsetX + w),
      offsetY
    );
    ctx.drawImage(
      canvas,
      offsetX,
      offsetY + h,
      2,
      size - (offsetY + h),
      0,
      offsetY + h,
      offsetX,
      size - (offsetY + h)
    );
    ctx.drawImage(
      canvas,
      offsetX + w - 2,
      offsetY + h,
      2,
      size - (offsetY + h),
      offsetX + w,
      offsetY + h,
      size - (offsetX + w),
      size - (offsetY + h)
    );
  }

  // Feather the outer perimeter smoothly into edgeRgb so the terrain tile blends into the seabed
  const feather = Math.round(size * 0.08);
  const topGrad = ctx.createLinearGradient(0, 0, 0, feather);
  topGrad.addColorStop(0, edgeRgb);
  topGrad.addColorStop(1, `rgba(${corner[0]}, ${corner[1]}, ${corner[2]}, 0)`);
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, feather);

  const botGrad = ctx.createLinearGradient(0, size, 0, size - feather);
  botGrad.addColorStop(0, edgeRgb);
  botGrad.addColorStop(1, `rgba(${corner[0]}, ${corner[1]}, ${corner[2]}, 0)`);
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, size - feather, size, feather);

  const leftGrad = ctx.createLinearGradient(0, 0, feather, 0);
  leftGrad.addColorStop(0, edgeRgb);
  leftGrad.addColorStop(1, `rgba(${corner[0]}, ${corner[1]}, ${corner[2]}, 0)`);
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, feather, size);

  const rightGrad = ctx.createLinearGradient(size, 0, size - feather, 0);
  rightGrad.addColorStop(0, edgeRgb);
  rightGrad.addColorStop(1, `rgba(${corner[0]}, ${corner[1]}, ${corner[2]}, 0)`);
  ctx.fillStyle = rightGrad;
  ctx.fillRect(size - feather, 0, feather, size);

  return { canvas, oceanEdgeColor };
}

function isWaterColor(r: number, g: number, b: number): boolean {
  const lum = (r + g + b) / 3;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);

  // Deep ocean & shallow turquoise lagoon/reef
  if (b - r >= 16 && b >= g - 16) {
    return true;
  }

  // Cool white seafoam / breaking waves
  if (
    lum > 168 &&
    b >= r - 5 &&
    (b + g) * 0.5 > r + 2 &&
    maxC - minC < 42
  ) {
    return true;
  }

  return false;
}

function blurMap(
  src: Float32Array,
  size: number,
  passes: number
): Float32Array<ArrayBuffer> {
  const curr = new Float32Array(src);
  const next = new Float32Array(src.length);

  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let sum = 0;
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
              sum += curr[ny * size + nx];
              count++;
            }
          }
        }
        next[y * size + x] = sum / count;
      }
    }
    curr.set(next);
  }

  return curr;
}

function buildHeightData(
  image: HTMLImageElement,
  options: IslandBuildOptions
): {
  heightMap: Float32Array;
  logoMask: Float32Array;
  texCanvas: HTMLCanvasElement;
  oceanEdgeColor: number;
} {
  const { canvas: texCanvas, oceanEdgeColor } = drawPaddedSquareCanvas(
    image,
    TEXTURE_SIZE
  );

  // Downsample aligned square canvas to heightmap resolution
  const gridCanvas = document.createElement("canvas");
  gridCanvas.width = GRID_SIZE;
  gridCanvas.height = GRID_SIZE;
  const gridCtx = gridCanvas.getContext("2d", { willReadFrequently: true });
  if (!gridCtx) {
    return {
      heightMap: new Float32Array(GRID_SIZE * GRID_SIZE),
      logoMask: new Float32Array(GRID_SIZE * GRID_SIZE),
      texCanvas,
      oceanEdgeColor,
    };
  }
  gridCtx.drawImage(texCanvas, 0, 0, GRID_SIZE, GRID_SIZE);

  const pixels = gridCtx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const total = GRID_SIZE * GRID_SIZE;

  const isWater = new Uint8Array(total);
  const lumArr = new Float32Array(total);
  const warmthArr = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const r = pixels[i * 4];
    const g = pixels[i * 4 + 1];
    const b = pixels[i * 4 + 2];
    lumArr[i] = (r + g + b) / 3;
    warmthArr[i] = r - b;
    isWater[i] = isWaterColor(r, g, b) ? 1 : 0;
  }

  // Flood-fill from borders to separate Exterior Ocean from interior land & lagoons
  const isOcean = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueOcean = (idx: number) => {
    if (!isOcean[idx] && isWater[idx]) {
      isOcean[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < GRID_SIZE; x++) {
    enqueueOcean(x);
    enqueueOcean((GRID_SIZE - 1) * GRID_SIZE + x);
  }
  for (let y = 0; y < GRID_SIZE; y++) {
    enqueueOcean(y * GRID_SIZE);
    enqueueOcean(y * GRID_SIZE + (GRID_SIZE - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % GRID_SIZE;
    const y = (idx / GRID_SIZE) | 0;
    if (x > 0) enqueueOcean(idx - 1);
    if (x < GRID_SIZE - 1) enqueueOcean(idx + 1);
    if (y > 0) enqueueOcean(idx - GRID_SIZE);
    if (y < GRID_SIZE - 1) enqueueOcean(idx + GRID_SIZE);
  }

  // Filter tiny isolated coral specks in the outer sea so they stay submerged reefs
  const visited = new Uint8Array(total);
  const comp = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (isOcean[i] || visited[i]) continue;
    let cHead = 0;
    let cTail = 0;
    visited[i] = 1;
    comp[cTail++] = i;
    while (cHead < cTail) {
      const idx = comp[cHead++];
      const x = idx % GRID_SIZE;
      const y = (idx / GRID_SIZE) | 0;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x < GRID_SIZE - 1 ? idx + 1 : -1,
        y > 0 ? idx - GRID_SIZE : -1,
        y < GRID_SIZE - 1 ? idx + GRID_SIZE : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !isOcean[n] && !visited[n]) {
          visited[n] = 1;
          comp[cTail++] = n;
        }
      }
    }
    if (cTail < 12) {
      for (let k = 0; k < cTail; k++) {
        isOcean[comp[k]] = 1;
      }
    }
  }

  const rawHeightMap = new Float32Array(total);
  const logoMask = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    if (isOcean[i]) {
      rawHeightMap[i] = -3.6;
      continue;
    }

    // Interior water (eye lagoons / inland stream)
    if (isWater[i]) {
      rawHeightMap[i] = -1.5;
      continue;
    }

    const lum = lumArr[i];
    const warmth = warmthArr[i];

    // Sandy beach / pale shore
    if (warmth > 18 && lum > 152) {
      rawHeightMap[i] = 0.72;
    } else if (lum > 124) {
      // Brighter inner grassy valley, paths, and fields
      rawHeightMap[i] = options.innerLagoon ? -1.5 : 2.1;
    } else {
      // Darker green canopies and rocky mountain ridges forming the HBC ape silhouette
      const ridgeStrength = clamp((124 - lum) / 76, 0, 1);
      rawHeightMap[i] = 4.2 + ridgeStrength * 4.2;
      logoMask[i] = ridgeStrength > 0.16 ? 1.0 : 0.45;
    }
  }

  const heightMap = blurMap(rawHeightMap, GRID_SIZE, options.blurPasses);

  // Subtle organic undulation above shoreline
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const i = y * GRID_SIZE + x;
      if (heightMap[i] > 0.35) {
        const wave =
          Math.sin(x * 0.18) * Math.cos(y * 0.18) * 0.34 +
          Math.sin(x * 0.43 + y * 0.31) * 0.14;
        heightMap[i] += wave;
      }
    }
  }

  return { heightMap, logoMask, texCanvas, oceanEdgeColor };
}

function createInstancedTrees(
  heightMap: Float32Array,
  logoMask: Float32Array,
  treeMode: IslandBuildOptions["treeMode"]
): {
  trunkMesh: THREE.InstancedMesh | null;
  foliageMesh: THREE.InstancedMesh | null;
  count: number;
} {
  if (treeMode === "none") {
    return { trunkMesh: null, foliageMesh: null, count: 0 };
  }

  const MAX_TREES = treeMode === "ridge" ? 1600 : 2200;

  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.19, 0.85, 6);
  trunkGeo.translate(0, 0.42, 0);

  // Layered two-cone tropical/conifer canopy merged via vertex attributes
  const lowerCone = new THREE.ConeGeometry(0.78, 1.55, 7);
  lowerCone.translate(0, 1.45, 0);
  const upperCone = new THREE.ConeGeometry(0.56, 1.35, 7);
  upperCone.translate(0, 2.25, 0);

  const foliageGeo = mergeTwoGeometries(lowerCone, upperCone);
  lowerCone.dispose();
  upperCone.dispose();

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.92,
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.8,
    flatShading: true,
  });

  const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, MAX_TREES);
  const foliageMesh = new THREE.InstancedMesh(
    foliageGeo,
    foliageMat,
    MAX_TREES
  );
  trunkMesh.castShadow = true;
  foliageMesh.castShadow = true;
  foliageMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const treeColor = new THREE.Color();
  let count = 0;

  // Deterministic pseudo-random generator so tree layout stays consistent across option tweaks
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const sampleHeight = (px: number, py: number) =>
    heightMap[py * GRID_SIZE + px];

  for (let attempt = 0; attempt < 16000 && count < MAX_TREES; attempt++) {
    const px = 2 + Math.floor(rand() * (GRID_SIZE - 4));
    const py = 2 + Math.floor(rand() * (GRID_SIZE - 4));
    const idx = py * GRID_SIZE + px;
    const h = heightMap[idx];

    if (h < 1.25) continue;

    const slope = Math.max(
      Math.abs(sampleHeight(px + 1, py) - h),
      Math.abs(sampleHeight(px - 1, py) - h),
      Math.abs(sampleHeight(px, py + 1) - h),
      Math.abs(sampleHeight(px, py - 1) - h)
    );
    if (slope > 0.85) continue;

    const isOnRidge = logoMask[idx] > 0.5;
    if (treeMode === "ridge" && !isOnRidge) continue;
    if (treeMode === "full" && !isOnRidge && rand() > 0.28) continue;

    const worldX =
      (px / (GRID_SIZE - 1) - 0.5) * WORLD_SIZE + (rand() - 0.5) * 0.45;
    const worldZ =
      (py / (GRID_SIZE - 1) - 0.5) * WORLD_SIZE + (rand() - 0.5) * 0.45;

    dummy.position.set(worldX, h - 0.12, worldZ);
    dummy.rotation.y = rand() * Math.PI * 2;
    const scale = (isOnRidge ? 0.72 : 0.55) + rand() * 0.55;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();

    trunkMesh.setMatrixAt(count, dummy.matrix);
    foliageMesh.setMatrixAt(count, dummy.matrix);

    if (isOnRidge) {
      treeColor.setHSL(0.31 + rand() * 0.05, 0.52, 0.2 + rand() * 0.1);
    } else {
      treeColor.setHSL(0.27 + rand() * 0.06, 0.52, 0.32 + rand() * 0.12);
    }
    foliageMesh.setColorAt(count, treeColor);

    count++;
  }

  trunkMesh.count = count;
  foliageMesh.count = count;
  trunkMesh.instanceMatrix.needsUpdate = true;
  foliageMesh.instanceMatrix.needsUpdate = true;
  if (foliageMesh.instanceColor) {
    foliageMesh.instanceColor.needsUpdate = true;
  }

  return { trunkMesh, foliageMesh, count };
}

function mergeTwoGeometries(
  g1: THREE.BufferGeometry,
  g2: THREE.BufferGeometry
): THREE.BufferGeometry {
  const a = g1.toNonIndexed();
  const b = g2.toNonIndexed();

  const posA = a.attributes.position.array as Float32Array;
  const posB = b.attributes.position.array as Float32Array;
  const normA = a.attributes.normal.array as Float32Array;
  const normB = b.attributes.normal.array as Float32Array;

  const pos = new Float32Array(posA.length + posB.length);
  pos.set(posA, 0);
  pos.set(posB, posA.length);

  const norm = new Float32Array(normA.length + normB.length);
  norm.set(normA, 0);
  norm.set(normB, normA.length);

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(norm, 3));

  a.dispose();
  b.dispose();

  return merged;
}

export function buildIslandTerrain(
  image: HTMLImageElement,
  options: IslandBuildOptions
): IslandTerrainResult {
  const { heightMap, logoMask, texCanvas, oceanEdgeColor } = buildHeightData(
    image,
    options
  );

  const segs = GRID_SIZE - 1;
  const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const color = new THREE.Color();
  let maxElevation = 0;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    const u = (x + WORLD_SIZE / 2) / WORLD_SIZE;
    const v = (z + WORLD_SIZE / 2) / WORLD_SIZE;
    const px = clamp(Math.round(u * (GRID_SIZE - 1)), 0, GRID_SIZE - 1);
    const py = clamp(Math.round(v * (GRID_SIZE - 1)), 0, GRID_SIZE - 1);
    const idx = py * GRID_SIZE + px;

    const h = heightMap[idx];
    pos.setY(i, h);
    if (h > maxElevation) maxElevation = h;

    if (options.surfaceStyle === "lowpoly") {
      if (h < -0.3) {
        color.setHex(0x1f5f7a);
      } else if (h < 0.85) {
        color.setHex(0xe8d6a3);
      } else if (h < 3.4) {
        color.setHex(0x6ab04c);
      } else if (h < 5.6) {
        color.setHex(0x3d7a37);
      } else {
        color.setHex(logoMask[idx] ? 0x2d5a27 : 0x4b8b3b);
      }
    } else {
      color.setRGB(1, 1, 1);
    }

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    map: options.surfaceStyle === "illustrated" ? texture : null,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.04,
    flatShading: options.surfaceStyle === "lowpoly",
  });

  const terrainMesh = new THREE.Mesh(geo, mat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;

  const { trunkMesh, foliageMesh, count } = createInstancedTrees(
    heightMap,
    logoMask,
    options.treeMode
  );

  return {
    terrainMesh,
    trunkMesh,
    foliageMesh,
    texture,
    oceanEdgeColor:
      options.surfaceStyle === "lowpoly" ? 0x1f5f7a : oceanEdgeColor,
    stats: {
      treeCount: count,
      maxElevation: Number(maxElevation.toFixed(1)),
    },
  };
}
