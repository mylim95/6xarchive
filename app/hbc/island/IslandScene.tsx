"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  buildIslandTerrain,
  type IslandBuildOptions,
  type IslandTerrainResult,
  type SurfaceStyle,
} from "./islandBuilder";
import styles from "./page.module.css";

const ISLAND_IMAGE_SRC = "/hbc/island/HBC_island.jpg";

type CameraPresetKey = "overview" | "top" | "lagoon" | "crown";

interface CameraPreset {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  overview: {
    label: "ISOMETRIC",
    position: [0, 108, 126],
    target: [0, 2, 4],
  },
  top: {
    label: "SILHOUETTE",
    position: [0, 168, 16],
    target: [0, 0, 0],
  },
  lagoon: {
    label: "PIPE COVE",
    position: [-52, 38, 76],
    target: [-8, 1, 16],
  },
  crown: {
    label: "CROWN PEAKS",
    position: [52, 46, -72],
    target: [0, 4, -14],
  },
};

interface CloudItem {
  group: THREE.Group;
  speed: number;
  baseY: number;
  phase: number;
}

interface BirdItem {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  radius: number;
  centerX: number;
  centerZ: number;
  y: number;
  speed: number;
  phase: number;
}

function createClouds(): { cloudRoot: THREE.Group; clouds: CloudItem[] } {
  const cloudRoot = new THREE.Group();
  const clouds: CloudItem[] = [];

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.82,
    flatShading: true,
  });

  const puffGeo = new THREE.IcosahedronGeometry(1, 1);

  const specs = [
    { x: -65, y: 31, z: -48, scale: 3.4, speed: 1.3 },
    { x: 58, y: 35, z: -62, scale: 4.0, speed: 1.0 },
    { x: -82, y: 29, z: 32, scale: 3.0, speed: 1.5 },
    { x: 74, y: 33, z: 42, scale: 3.6, speed: 1.15 },
    { x: 12, y: 38, z: -88, scale: 4.4, speed: 0.9 },
    { x: -24, y: 34, z: 78, scale: 3.2, speed: 1.25 },
  ];

  specs.forEach((spec, idx) => {
    const group = new THREE.Group();
    const offsets: [number, number, number, number, number][] = [
      [0, 0, 0, 1.35, 0.85],
      [-1.1, -0.15, 0.25, 1.0, 0.72],
      [1.15, -0.1, -0.2, 1.05, 0.75],
      [0.25, 0.25, 0.45, 0.9, 0.65],
    ];

    offsets.forEach(([ox, oy, oz, sx, sy]) => {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      puff.position.set(ox, oy, oz);
      puff.scale.set(sx, sy, sx * 0.85);
      puff.castShadow = false;
      group.add(puff);
    });

    group.position.set(spec.x, spec.y, spec.z);
    group.scale.setScalar(spec.scale);
    cloudRoot.add(group);
    clouds.push({
      group,
      speed: spec.speed,
      baseY: spec.y,
      phase: idx * 1.1,
    });
  });

  return { cloudRoot, clouds };
}

function createSeabirds(): { birdRoot: THREE.Group; birds: BirdItem[] } {
  const birdRoot = new THREE.Group();
  const birds: BirdItem[] = [];

  const wingGeo = new THREE.BoxGeometry(0.9, 0.05, 0.24);
  wingGeo.translate(0.45, 0, 0);
  const birdMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    roughness: 0.6,
  });

  for (let i = 0; i < 9; i++) {
    const group = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, birdMat);
    const rightWing = new THREE.Mesh(wingGeo, birdMat);
    leftWing.rotation.y = -0.32;
    rightWing.scale.x = -1;
    rightWing.rotation.y = 0.32;

    group.add(leftWing);
    group.add(rightWing);

    const radius = 26 + (i % 4) * 14;
    const y = 16 + (i % 3) * 4.5;
    const centerX = ((i % 3) - 1) * 16;
    const centerZ = ((i % 2) * 2 - 1) * 14;

    birdRoot.add(group);
    birds.push({
      group,
      leftWing,
      rightWing,
      radius,
      centerX,
      centerZ,
      y,
      speed: 0.16 + (i % 3) * 0.04,
      phase: (i / 9) * Math.PI * 2,
    });
  }

  return { birdRoot, birds };
}

function disposeTerrainResult(res: IslandTerrainResult | null) {
  if (!res) return;
  res.terrainMesh.geometry.dispose();
  if (Array.isArray(res.terrainMesh.material)) {
    res.terrainMesh.material.forEach((m) => m.dispose());
  } else {
    res.terrainMesh.material.dispose();
  }
  res.texture.dispose();

  if (res.trunkMesh) {
    res.trunkMesh.geometry.dispose();
    if (Array.isArray(res.trunkMesh.material)) {
      res.trunkMesh.material.forEach((m) => m.dispose());
    } else {
      res.trunkMesh.material.dispose();
    }
  }
  if (res.foliageMesh) {
    res.foliageMesh.geometry.dispose();
    if (Array.isArray(res.foliageMesh.material)) {
      res.foliageMesh.material.forEach((m) => m.dispose());
    } else {
      res.foliageMesh.material.dispose();
    }
  }
}

export default function IslandScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const islandGroupRef = useRef<THREE.Group | null>(null);
  const currentTerrainRef = useRef<IslandTerrainResult | null>(null);
  const seabedMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraTransitionRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.position),
    targetLook: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [activePreset, setActivePreset] = useState<CameraPresetKey>("overview");
  const [autoRotate, setAutoRotate] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [stats, setStats] = useState({ treeCount: 0, maxElevation: 0 });

  const [options, setOptions] = useState<IslandBuildOptions>({
    blurPasses: 2,
    innerLagoon: false,
    treeMode: "ridge",
    surfaceStyle: "illustrated",
  });

  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setStatus("error"));
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8ed8f6);
    scene.fog = new THREE.FogExp2(0x8ed8f6, 0.0022);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 1000);
    camera.position.set(...CAMERA_PRESETS.overview.position);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.12;
    controls.minDistance = 38;
    controls.maxDistance = 260;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.autoRotate = !prefersReducedMotion && autoRotateRef.current;
    controls.autoRotateSpeed = 0.45;
    controlsRef.current = controls;

    const cancelTransition = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener("start", cancelTransition);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x2e5e46, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.85);
    sunLight.position.set(85, 128, 65);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 360;
    const d = 115;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ce2ff, 0.4);
    rimLight.position.set(-80, 45, -70);
    scene.add(rimLight);

    // Island Group
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);
    islandGroupRef.current = islandGroup;

    // Continuous deep seabed extending to horizon so terrain edges never show a square seam
    const seabedGeo = new THREE.PlaneGeometry(1800, 1800);
    seabedGeo.rotateX(-Math.PI / 2);
    const seabedMat = new THREE.MeshStandardMaterial({
      color: 0x1f5f7a,
      roughness: 0.92,
      metalness: 0.04,
    });
    seabedMatRef.current = seabedMat;
    const seabedMesh = new THREE.Mesh(seabedGeo, seabedMat);
    seabedMesh.position.y = -3.62;
    seabedMesh.receiveShadow = true;
    scene.add(seabedMesh);

    // Animated Sea
    const seaGeo = new THREE.PlaneGeometry(1600, 1600, 128, 128);
    seaGeo.rotateX(-Math.PI / 2);
    const seaBaseY = new Float32Array(seaGeo.attributes.position.count);
    for (let i = 0; i < seaBaseY.length; i++) {
      seaBaseY[i] = seaGeo.attributes.position.getY(i);
    }

    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x0a86a6,
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.78,
      flatShading: true,
    });
    const seaMesh = new THREE.Mesh(seaGeo, seaMat);
    seaMesh.receiveShadow = true;
    scene.add(seaMesh);

    // Clouds & Seabirds
    const { cloudRoot, clouds } = createClouds();
    scene.add(cloudRoot);

    const { birdRoot, birds } = createSeabirds();
    scene.add(birdRoot);

    // Load island map image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = ISLAND_IMAGE_SRC;
    img.onload = () => {
      loadedImageRef.current = img;
      const result = buildIslandTerrain(img, options);
      currentTerrainRef.current = result;
      seabedMat.color.setHex(result.oceanEdgeColor);
      islandGroup.add(result.terrainMesh);
      if (result.trunkMesh) islandGroup.add(result.trunkMesh);
      if (result.foliageMesh) islandGroup.add(result.foliageMesh);
      setStats(result.stats);
      setStatus("ready");
    };
    img.onerror = () => {
      setStatus("error");
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Ocean waves
        const pos = seaGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const wave =
            Math.sin(x * 0.08 + t * 1.35) * 0.18 +
            Math.cos(z * 0.09 + t * 1.1) * 0.18 +
            Math.sin((x + z) * 0.05 - t * 0.8) * 0.08;
          pos.setY(i, seaBaseY[i] + wave);
        }
        pos.needsUpdate = true;
        seaGeo.computeVertexNormals();

        // Drifting clouds
        for (const c of clouds) {
          c.group.position.x += c.speed * dt;
          c.group.position.y = c.baseY + Math.sin(t * 0.4 + c.phase) * 0.5;
          if (c.group.position.x > 165) {
            c.group.position.x = -165;
          }
        }

        // Circling seabirds
        for (const b of birds) {
          const angle = t * b.speed + b.phase;
          const nx = b.centerX + Math.cos(angle) * b.radius;
          const nz = b.centerZ + Math.sin(angle) * b.radius;
          b.group.position.set(
            nx,
            b.y + Math.sin(t * 1.4 + b.phase) * 0.65,
            nz
          );
          b.group.rotation.y = -angle;
          const flap = Math.sin(t * 7.5 + b.phase * 3) * 0.42;
          b.leftWing.rotation.z = flap;
          b.rightWing.rotation.z = -flap;
        }
      }

      // Smooth camera preset transition
      if (cameraTransitionRef.current.active) {
        camera.position.lerp(cameraTransitionRef.current.targetPos, 0.07);
        controls.target.lerp(cameraTransitionRef.current.targetLook, 0.07);
        if (
          camera.position.distanceTo(cameraTransitionRef.current.targetPos) <
          0.35
        ) {
          cameraTransitionRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.removeEventListener("start", cancelTransition);
      controls.dispose();

      disposeTerrainResult(currentTerrainRef.current);
      currentTerrainRef.current = null;
      islandGroupRef.current = null;

      seaGeo.dispose();
      seaMat.dispose();
      seabedGeo.dispose();
      seabedMat.dispose();
      seabedMatRef.current = null;

      cloudRoot.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      birdRoot.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Initial scene setup runs once; terrain updates run in the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild terrain mesh & trees smoothly when controls change
  useEffect(() => {
    const img = loadedImageRef.current;
    const islandGroup = islandGroupRef.current;
    if (!img || !islandGroup) return;

    const prev = currentTerrainRef.current;
    if (prev) {
      islandGroup.remove(prev.terrainMesh);
      if (prev.trunkMesh) islandGroup.remove(prev.trunkMesh);
      if (prev.foliageMesh) islandGroup.remove(prev.foliageMesh);
      disposeTerrainResult(prev);
    }

    const next = buildIslandTerrain(img, options);
    currentTerrainRef.current = next;
    seabedMatRef.current?.color.setHex(next.oceanEdgeColor);
    islandGroup.add(next.terrainMesh);
    if (next.trunkMesh) islandGroup.add(next.trunkMesh);
    if (next.foliageMesh) islandGroup.add(next.foliageMesh);
    setStats(next.stats);
  }, [options]);

  const handlePresetClick = (key: CameraPresetKey) => {
    const preset = CAMERA_PRESETS[key];
    setActivePreset(key);
    cameraTransitionRef.current.targetPos.set(...preset.position);
    cameraTransitionRef.current.targetLook.set(...preset.target);
    cameraTransitionRef.current.active = true;
  };

  return (
    <div className={styles.stage}>
      <div
        ref={mountRef}
        className={styles.canvasMount}
        aria-label="Interactive 3D HBC Ape Island rendered with Three.js"
      />

      {status === "loading" && (
        <div className={styles.statusOverlay} role="status">
          <p className={styles.statusCode}>TERRAIN SURVEY / 240×240</p>
          <p className={styles.statusText}>Sculpting Ape Island…</p>
        </div>
      )}

      {status === "error" && (
        <div className={styles.statusOverlay} role="alert">
          <p className={styles.statusCode}>RENDER NOTICE</p>
          <p className={styles.statusText}>
            Unable to initialize 3D WebGL view or load island map.
          </p>
        </div>
      )}

      {/* EXHIBIT CAPTION */}
      <aside className={styles.caption} aria-label="Exhibit summary">
        <p className={styles.captionKicker}>DIV-02 / WORLD PROJECTION</p>
        <h1 className={styles.captionTitle}>HBC APE ISLAND</h1>
        <p className={styles.captionMeta}>
          {stats.treeCount > 0
            ? `${stats.treeCount.toLocaleString()} TREES · PEAK +${stats.maxElevation}M`
            : "ELEVATION RELIEF · DRAG TO ORBIT · SCROLL TO ZOOM"}
        </p>
      </aside>

      {/* CAMERA PRESET BAR */}
      <div className={styles.hudBottom}>
        <nav className={styles.presetBar} aria-label="Camera viewpoints">
          {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetClick(key)}
              className={`${styles.hudBtn} ${
                activePreset === key ? styles.hudBtnActive : ""
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`${styles.hudBtn} ${
              autoRotate ? styles.hudBtnActive : ""
            }`}
            aria-pressed={autoRotate}
          >
            {autoRotate ? "ORBIT: ON" : "ORBIT: OFF"}
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            className={styles.hudBtn}
            aria-expanded={panelOpen}
          >
            {panelOpen ? "HIDE TOOLS" : "TERRAIN TOOLS"}
          </button>
        </nav>
      </div>

      {/* TERRAIN SCULPTING PANEL */}
      {panelOpen && (
        <section className={styles.panel} aria-label="Terrain controls">
          <div className={styles.panelGroup}>
            <span className={styles.panelLabel}>SURFACE</span>
            <div className={styles.segmented}>
              {(["illustrated", "lowpoly"] as SurfaceStyle[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setOptions((o) => ({ ...o, surfaceStyle: mode }))
                  }
                  className={`${styles.segBtn} ${
                    options.surfaceStyle === mode ? styles.segBtnActive : ""
                  }`}
                >
                  {mode === "illustrated" ? "MAP TEXTURE" : "LOW-POLY"}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.panelGroup}>
            <span className={styles.panelLabel}>INNER FACE</span>
            <div className={styles.segmented}>
              <button
                type="button"
                onClick={() =>
                  setOptions((o) => ({ ...o, innerLagoon: false }))
                }
                className={`${styles.segBtn} ${
                  !options.innerLagoon ? styles.segBtnActive : ""
                }`}
              >
                VALLEY
              </button>
              <button
                type="button"
                onClick={() =>
                  setOptions((o) => ({ ...o, innerLagoon: true }))
                }
                className={`${styles.segBtn} ${
                  options.innerLagoon ? styles.segBtnActive : ""
                }`}
              >
                LAGOON
              </button>
            </div>
          </div>

          <div className={styles.panelGroup}>
            <span className={styles.panelLabel}>FOREST</span>
            <div className={styles.segmented}>
              {(
                [
                  ["ridge", "SILHOUETTE"],
                  ["full", "FULL"],
                  ["none", "NONE"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, treeMode: mode }))}
                  className={`${styles.segBtn} ${
                    options.treeMode === mode ? styles.segBtnActive : ""
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.panelGroup}>
            <label htmlFor="ridge-smoothness" className={styles.panelLabel}>
              RIDGE BLUR ({options.blurPasses})
            </label>
            <input
              id="ridge-smoothness"
              type="range"
              min={1}
              max={5}
              step={1}
              value={options.blurPasses}
              onChange={(e) =>
                setOptions((o) => ({
                  ...o,
                  blurPasses: Number(e.target.value),
                }))
              }
              className={styles.slider}
            />
          </div>
        </section>
      )}
    </div>
  );
}
