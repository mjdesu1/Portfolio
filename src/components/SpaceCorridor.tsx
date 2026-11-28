import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface SpaceCorridorProps {
  resolvedTheme: "light" | "dark";
  onGoHome: () => void;
}

interface DroneFlyby {
  group: THREE.Group;
  plume: THREE.Mesh;
  laneX: number;
  laneY: number;
  z: number;
  speed: number;
  phase: number;
  scale: number;
}

export default function SpaceCorridor({ resolvedTheme, onGoHome }: SpaceCorridorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [isWarp, setIsWarp] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const [isPaused, setIsPaused] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const themeRef = useRef(resolvedTheme);
  const isWarpRef = useRef(isWarp);
  const isPausedRef = useRef(isPaused);
  const boostUntilRef = useRef(0);

  const sceneVisualsRef = useRef<{
    starMat: THREE.PointsMaterial;
    streakMat: THREE.LineBasicMaterial;
    outerPlumeMats: THREE.MeshBasicMaterial[];
    innerPlumeMats: THREE.MeshBasicMaterial[];
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    fill: THREE.AmbientLight;
    thrusterLight: THREE.PointLight;
    scene: THREE.Scene;
  } | null>(null);

  useEffect(() => {
    isWarpRef.current = isWarp;
  }, [isWarp]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    const vis = sceneVisualsRef.current;
    if (!vis) return;
    const isDark = resolvedTheme === "dark";
    vis.starMat.color.setHex(isDark ? 0xffffff : 0x171717);
    vis.starMat.opacity = isDark ? 0.9 : 0.45;
    vis.streakMat.color.setHex(isDark ? 0xe5e5e5 : 0x262626);
    vis.streakMat.opacity = isDark ? 0.45 : 0.25;
    vis.outerPlumeMats.forEach((m) => {
      m.color.setHex(isDark ? 0xd4d4d4 : 0x262626);
      m.opacity = isDark ? 0.42 : 0.28;
    });
    vis.innerPlumeMats.forEach((m) => {
      m.color.setHex(isDark ? 0xffffff : 0x0a0a0a);
      m.opacity = isDark ? 0.9 : 0.65;
    });
    vis.key.intensity = isDark ? 3.2 : 2.3;
    vis.rim.intensity = isDark ? 4.2 : 2.1;
    vis.fill.intensity = isDark ? 0.5 : 0.95;
    vis.thrusterLight.intensity = isDark ? 2.6 : 1.0;
    vis.scene.environmentIntensity = isDark ? 1.05 : 1.2;
  }, [resolvedTheme]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => {
      setIsPaused(e.matches);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFallback(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "block w-full h-full";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const baseFov = 46;
    const camera = new THREE.PerspectiveCamera(
      baseFov,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      80
    );

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const isDarkInit = themeRef.current === "dark";
    scene.environmentIntensity = isDarkInit ? 1.05 : 1.2;

    // 3-point high-contrast aerospace lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, isDarkInit ? 3.2 : 2.3);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, isDarkInit ? 4.2 : 2.1);
    rimLight.position.set(-6, 3, -7);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight(0xe5e5e5, isDarkInit ? 0.5 : 0.95);
    scene.add(fillLight);

    // 340 Z-depth Starfield rushing toward the chase camera (+Z)
    const starCount = 340;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 9.0;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 18.0;
      starPositions[i * 3 + 2] = -36 + Math.random() * 44;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: isDarkInit ? 0xffffff : 0x171717,
      size: 0.085,
      transparent: true,
      opacity: isDarkInit ? 0.9 : 0.45,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // 72 Z-axis Hyper-Speed Warp Streaks flying out of deep space (+Z)
    const streakCount = 72;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakSeeds: Array<{ x: number; y: number; z: number; len: number; speed: number }> = [];
    for (let i = 0; i < streakCount; i++) {
      const x = (Math.random() - 0.5) * 7.5;
      const y = (Math.random() - 0.5) * 16.0;
      const z = -34 + Math.random() * 42;
      const len = 0.8 + Math.random() * 1.4;
      const speed = 10 + Math.random() * 12;
      streakSeeds.push({ x, y, z, len, speed });

      streakPositions[i * 6] = x;
      streakPositions[i * 6 + 1] = y;
      streakPositions[i * 6 + 2] = z;
      streakPositions[i * 6 + 3] = x;
      streakPositions[i * 6 + 4] = y;
      streakPositions[i * 6 + 5] = z - len;
    }
    const streakGeo = new THREE.BufferGeometry();
    const streakAttr = new THREE.BufferAttribute(streakPositions, 3);
    streakGeo.setAttribute("position", streakAttr);
    const streakMat = new THREE.LineBasicMaterial({
      color: isDarkInit ? 0xe5e5e5 : 0x262626,
      transparent: true,
      opacity: isDarkInit ? 0.45 : 0.25,
    });
    scene.add(new THREE.LineSegments(streakGeo, streakMat));

    // Live afterburner point light mounted behind the hero ship's nozzles
    const thrusterLight = new THREE.PointLight(0xffffff, isDarkInit ? 2.6 : 1.0, 5.0);
    thrusterLight.position.set(0, 0.06, 1.15);

    const outerPlumeMats: THREE.MeshBasicMaterial[] = [];
    const innerPlumeMats: THREE.MeshBasicMaterial[] = [];
    sceneVisualsRef.current = {
      starMat,
      streakMat,
      outerPlumeMats,
      innerPlumeMats,
      key: keyLight,
      rim: rimLight,
      fill: fillLight,
      thrusterLight,
      scene,
    };

    // Dual-layer volumetric afterburner cone geometries pointing +Z (rearward behind nozzles)
    const outerPlumeGeo = new THREE.ConeGeometry(0.085, 0.72, 14);
    outerPlumeGeo.rotateX(Math.PI / 2);
    outerPlumeGeo.translate(0, 0, 0.36);

    const innerPlumeGeo = new THREE.ConeGeometry(0.048, 0.44, 12);
    innerPlumeGeo.rotateX(Math.PI / 2);
    innerPlumeGeo.translate(0, 0, 0.22);

    const dronePlumeGeo = new THREE.ConeGeometry(0.055, 0.48, 12);
    dronePlumeGeo.rotateX(Math.PI / 2);
    dronePlumeGeo.translate(0, 0, 0.24);

    let heroGroup: THREE.Group | null = null;
    const heroPlumes: THREE.Mesh[] = [];
    const drones: DroneFlyby[] = [];

    let disposed = false;
    const loader = new GLTFLoader();
    const glbUrl = `${import.meta.env.BASE_URL}models/spaceship.glb?v=space2`;

    loader.load(
      glbUrl,
      (gltf) => {
        if (disposed) return;
        const interceptorTpl = gltf.scene.getObjectByName("Ship_Interceptor");
        const droneTpl = gltf.scene.getObjectByName("Ship_Drone");
        if (!interceptorTpl && !droneTpl) {
          setWebglFallback(true);
          return;
        }

        // Hero Ship_Interceptor cruising front-center in dramatic 3/4 perspective
        heroGroup = new THREE.Group();
        const heroMesh = (interceptorTpl ?? droneTpl!).clone(true);
        heroGroup.add(heroMesh);
        heroGroup.add(thrusterLight);
        heroGroup.scale.setScalar(0.76);

        const outerMat = new THREE.MeshBasicMaterial({
          color: themeRef.current === "dark" ? 0xd4d4d4 : 0x262626,
          transparent: true,
          opacity: themeRef.current === "dark" ? 0.42 : 0.28,
          depthWrite: false,
        });
        const innerMat = new THREE.MeshBasicMaterial({
          color: themeRef.current === "dark" ? 0xffffff : 0x0a0a0a,
          transparent: true,
          opacity: themeRef.current === "dark" ? 0.9 : 0.65,
          depthWrite: false,
        });
        outerPlumeMats.push(outerMat);
        innerPlumeMats.push(innerMat);

        [-0.20, 0.20].forEach((nx) => {
          const outer = new THREE.Mesh(outerPlumeGeo, outerMat);
          outer.position.set(nx, -0.005, 0.90);
          heroGroup!.add(outer);
          heroPlumes.push(outer);

          const inner = new THREE.Mesh(innerPlumeGeo, innerMat);
          inner.position.set(nx, -0.005, 0.90);
          heroGroup!.add(inner);
          heroPlumes.push(inner);
        });

        scene.add(heroGroup);

        // 3 Escort Stealth Wingman Drones streaking in true Z-depth past the hero ship
        const droneSpecs = [
          { laneX: -0.78, laneY: 1.55, z: -18, speed: 7.2, phase: 0.4, scale: 0.56 },
          { laneX: 0.82, laneY: -1.45, z: -8, speed: 8.6, phase: 2.3, scale: 0.52 },
          { laneX: -0.45, laneY: 2.35, z: -27, speed: 6.4, phase: 4.1, scale: 0.46 },
        ];

        droneSpecs.forEach((spec) => {
          const dGroup = new THREE.Group();
          const dMesh = (droneTpl ?? interceptorTpl!).clone(true);
          dGroup.add(dMesh);
          dGroup.scale.setScalar(spec.scale);

          const dPlume = new THREE.Mesh(dronePlumeGeo, outerMat);
          dPlume.position.set(0, 0.015, 0.34);
          dGroup.add(dPlume);

          scene.add(dGroup);
          drones.push({
            group: dGroup,
            plume: dPlume,
            laneX: spec.laneX,
            laneY: spec.laneY,
            z: spec.z,
            speed: spec.speed,
            phase: spec.phase,
            scale: spec.scale,
          });
        });

        setIsLoaded(true);
      },
      undefined,
      () => {
        if (!disposed) setWebglFallback(true);
      }
    );

    // Compute responsive 3/4 aerospace chase-cam distance so full wingspan never clips
    const camDir = new THREE.Vector3(0.32, 0.40, 0.86).normalize();
    let baseCamDist = 8.4;
    const resize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      const minHalfW = 0.88;
      const neededDist =
        minHalfW / (Math.tan(THREE.MathUtils.degToRad(baseFov * 0.5)) * Math.max(aspect, 0.16));
      baseCamDist = THREE.MathUtils.clamp(neededDist, 4.4, 10.2);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }
    };

    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest("button")) return;
      boostUntilRef.current = performance.now() + 1400;
      setIsBoosting(true);
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("click", onClick);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let docHidden = document.hidden;
    const onVisibility = () => {
      docHidden = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let boostActiveState = false;
    let currentFov = baseFov;
    const desiredCamPos = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (docHidden || !isVisible) return;

      const damp = 1 - Math.exp(-5.5 * dt);
      const isBoostActive = now < boostUntilRef.current;
      if (isBoostActive !== boostActiveState) {
        boostActiveState = isBoostActive;
        setIsBoosting(isBoostActive);
      }

      const speedMult = isPausedRef.current
        ? 0
        : (isWarpRef.current ? 2.4 : 1.0) * (isBoostActive ? 2.5 : 1.0);

      if (!isPausedRef.current) {
        elapsed += dt;
      }

      // Dynamic FOV warp kick & gentle chase-cam parallax
      const targetFov = baseFov + (isWarpRef.current ? 6 : 0) + (isBoostActive ? 8 : 0);
      currentFov = THREE.MathUtils.lerp(currentFov, targetFov, damp);
      if (Math.abs(camera.fov - currentFov) > 0.02) {
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      const boostDistOffset = isBoostActive ? 0.55 : 0;
      desiredCamPos
        .copy(camDir)
        .multiplyScalar(baseCamDist + boostDistOffset)
        .add(new THREE.Vector3(pointerX * 0.45, -pointerY * 0.35, 0));
      camera.position.lerp(desiredCamPos, damp);
      camera.lookAt(0, -0.05, -1.8);

      // Animate Hero Interceptor — aerospace weave, mouse-steered banking & boost roll
      if (heroGroup) {
        const swayX = isPausedRef.current ? 0 : Math.sin(elapsed * 0.9) * 0.24;
        const swayY = isPausedRef.current ? 0 : Math.cos(elapsed * 1.15) * 0.28;
        const targetX = swayX + pointerX * 0.22;
        const targetY = swayY - pointerY * 0.25;
        const targetZ = isBoostActive ? -0.75 : isWarpRef.current ? -0.35 : 0.1;

        heroGroup.position.x = THREE.MathUtils.lerp(heroGroup.position.x, targetX, damp);
        heroGroup.position.y = THREE.MathUtils.lerp(heroGroup.position.y, targetY, damp);
        heroGroup.position.z = THREE.MathUtils.lerp(heroGroup.position.z, targetZ, damp);

        const bankRoll =
          -(isPausedRef.current ? 0 : Math.cos(elapsed * 0.9) * 0.26) -
          pointerX * 0.42 +
          (isBoostActive ? Math.sin(elapsed * 7.0) * 0.38 : 0);
        const pitch =
          (isPausedRef.current ? 0 : -Math.sin(elapsed * 1.15) * 0.12) - pointerY * 0.22 + 0.08;
        const yaw = -pointerX * 0.18 + (isPausedRef.current ? 0 : Math.sin(elapsed * 0.5) * 0.12);

        heroGroup.rotation.z = THREE.MathUtils.lerp(heroGroup.rotation.z, bankRoll, damp);
        heroGroup.rotation.x = THREE.MathUtils.lerp(heroGroup.rotation.x, pitch, damp);
        heroGroup.rotation.y = THREE.MathUtils.lerp(heroGroup.rotation.y, yaw, damp);

        const flicker = isPausedRef.current ? 1.0 : 0.86 + Math.sin(now * 0.038) * 0.16;
        const plumeZ =
          flicker * (isWarpRef.current ? 1.75 : 1.0) * (isBoostActive ? 2.15 : 1.0);
        heroPlumes.forEach((p) => {
          p.scale.set(1.0, 1.0, plumeZ);
        });
        thrusterLight.intensity =
          (themeRef.current === "dark" ? 2.6 : 1.0) *
          flicker *
          (isBoostActive ? 1.9 : isWarpRef.current ? 1.4 : 1.0);
      }

      // Animate 3 Escort Stealth Wingman Drones flying in true Z-depth
      drones.forEach((d) => {
        if (!isPausedRef.current) {
          d.z += dt * d.speed * speedMult;
          if (d.z > baseCamDist + 3.5) {
            d.z = -30 - Math.random() * 8;
          }
        }
        const dx = d.laneX + Math.sin(elapsed * 1.3 + d.phase) * 0.28;
        const dy = d.laneY + Math.cos(elapsed * 1.0 + d.phase) * 0.24;
        d.group.position.set(dx, dy, d.z);
        // Drones fly opposite/overtaking along +Z or alongside along -Z; orient flying forward (-Z) overtaking past camera
        d.group.rotation.set(0.06, Math.PI, Math.sin(elapsed * 1.3 + d.phase) * 0.35);

        const dPlumeScale =
          (isPausedRef.current ? 1.0 : 0.85 + Math.sin(now * 0.03 + d.phase) * 0.18) *
          (isWarpRef.current ? 1.7 : 1.0) *
          (isBoostActive ? 1.9 : 1.0);
        d.plume.scale.set(1.0, 1.0, dPlumeScale);
      });

      // Animate Z-depth starfield & warp speed lines rushing past camera (+Z)
      if (!isPausedRef.current) {
        const starArr = starGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < starCount; i++) {
          let sz = starArr[i * 3 + 2];
          sz += dt * 7.5 * speedMult;
          if (sz > baseCamDist + 2) {
            sz = -36;
          }
          starArr[i * 3 + 2] = sz;
        }
        starGeo.attributes.position.needsUpdate = true;

        const sArr = streakAttr.array as Float32Array;
        const lenMult = (isWarpRef.current ? 2.4 : 1.0) * (isBoostActive ? 2.2 : 1.0);
        for (let i = 0; i < streakCount; i++) {
          const seed = streakSeeds[i];
          seed.z += dt * seed.speed * speedMult;
          if (seed.z > baseCamDist + 4) {
            seed.z = -34;
          }
          const len = seed.len * lenMult;
          sArr[i * 6 + 2] = seed.z;
          sArr[i * 6 + 5] = seed.z - len;
        }
        streakAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("click", onClick);

      starGeo.dispose();
      starMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      outerPlumeGeo.dispose();
      innerPlumeGeo.dispose();
      dronePlumeGeo.dispose();
      outerPlumeMats.forEach((m) => m.dispose());
      innerPlumeMats.forEach((m) => m.dispose());

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });

      envRT.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      sceneVisualsRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none overflow-hidden bg-background">
      {/* Top Minimal Space HUD */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-3 border-b border-border bg-background/85 backdrop-blur-xs">
        <button
          type="button"
          onClick={onGoHome}
          title="Jump to 00 HOME"
          className="px-2.5 py-1 border border-foreground bg-foreground text-background font-display text-[11px] font-extrabold tracking-tight cursor-pointer hover:bg-background hover:text-foreground transition-colors"
        >
          MJP
        </button>
        <span className="font-mono text-[9px] font-bold tracking-[0.18em] uppercase text-muted-foreground">
          {isBoosting ? "AFTERBURNER!" : isWarp ? "WARP // MACH" : "FLEET // 3D"}
        </span>
      </div>

      {/* 3D Deep-Space Chase-Cam Viewport */}
      <div
        ref={containerRef}
        title="Move mouse to bank · Click to ignite Afterburner Boost"
        className="relative z-10 flex-1 w-full cursor-crosshair overflow-hidden"
        aria-label="Interactive 3D aerospace starfighter flight corridor"
      >
        {!isLoaded && !webglFallback && (
          <div className="absolute inset-0 flex items-center justify-center font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground pointer-events-none text-center px-3">
            IGNITING THRUSTERS...
          </div>
        )}

        {webglFallback && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <svg
              viewBox="0 0 80 120"
              className="w-16 h-24 stroke-foreground fill-none"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <polygon points="40,8 66,86 48,74 40,92 32,74 14,86" />
              <line x1="40" y1="12" x2="40" y2="108" strokeDasharray="3 3" />
            </svg>
            <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground">
              SPACE CORRIDOR
            </span>
          </div>
        )}

        {/* Corner flight reticle ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-2.5 font-mono text-[10px] text-muted-foreground/60"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-2.5 font-mono text-[10px] text-muted-foreground/60"
        >
          +
        </span>
      </div>

      {/* Bottom Minimal Flight Controls */}
      <div className="relative z-20 flex flex-col gap-1.5 px-3 py-3 border-t border-border bg-background/85 backdrop-blur-xs font-mono text-[9px] tracking-[0.16em] uppercase">
        <span className="text-muted-foreground text-center">HOVER: STEER · CLICK: BOOST</span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setIsWarp((w) => !w)}
            className={`py-1.5 border font-bold transition-colors cursor-pointer ${
              isWarp
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-foreground hover:text-background"
            }`}
          >
            {isWarp ? "CRUISE" : "WARP"}
          </button>

          {/* WCAG 2.2.2 Pause/Play control: label toggles, no aria-pressed */}
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="py-1.5 border border-foreground bg-foreground text-background hover:bg-background hover:text-foreground transition-colors font-bold cursor-pointer"
          >
            {isPaused ? "PLAY" : "PAUSE"}
          </button>
        </div>
      </div>
    </div>
  );
}
