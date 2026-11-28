import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import ToggleMode from "./ToggleMode";

interface MonolithStageProps {
  activeChapter: number;
  chapterLabel: string;
  resolvedTheme: "light" | "dark";
  wireframe: boolean;
  onToggleWireframe: () => void;
  exploded: boolean;
  onToggleExploded: () => void;
  onSelectChapter: (chapterId: string, index: number) => void;
}

interface NavSection {
  key: string;
  num: string;
  title: string;
  subtitle: string;
  chapterId: string;
}

const NAV_SECTIONS: NavSection[] = [
  { key: "Nav_00_Origin", num: "00", title: "HOME", subtitle: "ORIGIN & PROFILE", chapterId: "origin" },
  { key: "Nav_01_Dossier", num: "01", title: "ABOUT", subtitle: "BIO & FOCUS", chapterId: "dossier" },
  { key: "Nav_02_Chronicle", num: "02", title: "EXPERIENCE", subtitle: "WORK TIMELINE", chapterId: "chronicle" },
  { key: "Nav_03_Arsenal", num: "03", title: "STACK", subtitle: "TECH & TOOLS", chapterId: "arsenal" },
  { key: "Nav_04_Works", num: "04", title: "PROJECTS", subtitle: "4 LIVE APPS", chapterId: "works" },
  { key: "Nav_05_Terminal", num: "05", title: "TERMINAL", subtitle: "CLI & GITHUB", chapterId: "terminal" },
  { key: "Nav_06_Archive", num: "06", title: "GALLERY", subtitle: "PHOTO ARCHIVE", chapterId: "archive" },
];

interface PlateLabelEntry {
  section: NavSection;
  index: number;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
}

export default function MonolithStage({
  activeChapter,
  chapterLabel,
  resolvedTheme,
  wireframe,
  onToggleWireframe,
  exploded,
  onToggleExploded,
  onSelectChapter,
}: MonolithStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const activeChapterRef = useRef(activeChapter);
  const hoveredIndexRef = useRef<number | null>(hoveredIndex);
  const wireframeRef = useRef(wireframe);
  const themeRef = useRef(resolvedTheme);
  const isPausedRef = useRef(isPaused);
  const explodedRef = useRef(exploded);
  const onSelectChapterRef = useRef(onSelectChapter);

  const modelRootRef = useRef<THREE.Group | null>(null);
  const plateEntriesRef = useRef<PlateLabelEntry[]>([]);
  const lightsRef = useRef<{
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    fill: THREE.AmbientLight;
    scene: THREE.Scene;
  } | null>(null);

  useEffect(() => {
    activeChapterRef.current = activeChapter;
    redrawAllPlates(plateEntriesRef.current, activeChapter, hoveredIndexRef.current, themeRef.current);
  }, [activeChapter]);

  useEffect(() => {
    hoveredIndexRef.current = hoveredIndex;
    redrawAllPlates(plateEntriesRef.current, activeChapterRef.current, hoveredIndex, themeRef.current);
  }, [hoveredIndex]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    onSelectChapterRef.current = onSelectChapter;
  }, [onSelectChapter]);

  useEffect(() => {
    wireframeRef.current = wireframe;
    const root = modelRootRef.current;
    if (!root) return;
    applyWireframeMode(root, wireframe, themeRef.current);
  }, [wireframe]);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    const lights = lightsRef.current;
    if (lights) {
      const isDark = resolvedTheme === "dark";
      lights.key.intensity = isDark ? 2.4 : 2.0;
      lights.rim.intensity = isDark ? 2.8 : 1.7;
      lights.fill.intensity = isDark ? 0.55 : 0.95;
      lights.scene.environmentIntensity = isDark ? 0.9 : 1.05;
    }
    if (modelRootRef.current) {
      applyWireframeMode(modelRootRef.current, wireframeRef.current, resolvedTheme);
    }
    redrawAllPlates(
      plateEntriesRef.current,
      activeChapterRef.current,
      hoveredIndexRef.current,
      resolvedTheme
    );
  }, [resolvedTheme]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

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
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "block w-full h-full";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 7.1);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const isDarkInit = themeRef.current === "dark";
    scene.environmentIntensity = isDarkInit ? 0.9 : 1.05;

    const keyLight = new THREE.DirectionalLight(0xffffff, isDarkInit ? 2.4 : 2.0);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, isDarkInit ? 2.8 : 1.7);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight(0xe5e5e5, isDarkInit ? 0.55 : 0.95);
    scene.add(fillLight);

    lightsRef.current = { key: keyLight, rim: rimLight, fill: fillLight, scene };

    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    const plateNodes: Array<{
      index: number;
      section: NavSection;
      obj: THREE.Object3D;
      restPos: THREE.Vector3;
    }> = [];
    let activeHalo: THREE.Object3D | undefined;
    const clickableMeshes: THREE.Mesh[] = [];
    const createdDisposables: Array<{ dispose: () => void }> = [];

    let disposed = false;
    const loader = new GLTFLoader();
    const glbUrl = `${import.meta.env.BASE_URL}models/monolith.glb?v=nav3`;
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    loader.load(
      glbUrl,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        stagePivot.add(root);
        modelRootRef.current = root;

        activeHalo = root.getObjectByName("Active_Halo");
        const labelGeo = new THREE.PlaneGeometry(2.04, 0.36);
        createdDisposables.push(labelGeo);

        const entries: PlateLabelEntry[] = [];

        NAV_SECTIONS.forEach((section, index) => {
          const obj = root.getObjectByName(section.key);
          if (!obj) return;

          const canvas = document.createElement("canvas");
          canvas.width = 1024;
          canvas.height = 180;

          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = maxAniso;
          createdDisposables.push(texture);

          const labelMat = new THREE.MeshBasicMaterial({
            map: texture,
            toneMapped: false,
          });
          createdDisposables.push(labelMat);

          const labelMesh = new THREE.Mesh(labelGeo, labelMat);
          labelMesh.position.set(0, 0, 0.052);
          labelMesh.name = section.key;
          labelMesh.userData.navIndex = index;
          obj.add(labelMesh);

          obj.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.userData.navIndex = index;
              clickableMeshes.push(child);
            }
          });

          plateNodes.push({
            index,
            section,
            obj,
            restPos: obj.position.clone(),
          });
          entries.push({ section, index, canvas, texture });
        });

        if (plateNodes.length === 0) {
          setWebglFallback(true);
          return;
        }

        plateEntriesRef.current = entries;
        redrawAllPlates(entries, activeChapterRef.current, hoveredIndexRef.current, themeRef.current);
        void document.fonts?.ready.then(() => {
          if (!disposed) {
            redrawAllPlates(
              plateEntriesRef.current,
              activeChapterRef.current,
              hoveredIndexRef.current,
              themeRef.current
            );
          }
        });

        applyWireframeMode(root, wireframeRef.current, themeRef.current);
        setIsLoaded(true);
      },
      undefined,
      () => {
        if (!disposed) setWebglFallback(true);
      }
    );

    let targetCamZ = 7.1;
    const resize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = w / h;
      targetCamZ = aspect < 0.72 ? Math.min(7.3 / (aspect / 0.72), 9.6) : 7.1;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Raycasting for hover highlight & click-to-navigate + pointer drag-to-orbit
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const getNavIndexFromHit = (obj: THREE.Object3D | null): number | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (typeof cur.userData.navIndex === "number") {
          return cur.userData.navIndex;
        }
        cur = cur.parent;
      }
      return null;
    };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest("button")) return;
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        parallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.14;
        parallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.1;
      }

      if (!isDragging) {
        if (clickableMeshes.length > 0 && updateNdc(e.clientX, e.clientY)) {
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(clickableMeshes, false);
          const hitIdx = hits.length > 0 ? getNavIndexFromHit(hits[0].object) : null;
          container.style.cursor = hitIdx !== null ? "pointer" : "grab";
          if (hitIdx !== hoveredIndexRef.current) {
            setHoveredIndex(hitIdx);
          }
        }
        return;
      }

      container.style.cursor = "grabbing";
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragRotY = THREE.MathUtils.clamp(dragRotY + dx * 0.008, -1.35, 1.35);
      dragRotX = THREE.MathUtils.clamp(dragRotX + dy * 0.006, -0.55, 0.55);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        container.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }

      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 14 && clickableMeshes.length > 0 && updateNdc(e.clientX, e.clientY)) {
        stagePivot.updateMatrixWorld(true);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const hitIdx = getNavIndexFromHit(hits[0].object);
          if (hitIdx !== null && NAV_SECTIONS[hitIdx]) {
            onSelectChapterRef.current(NAV_SECTIONS[hitIdx].chapterId, hitIdx);
          }
        }
      }
      container.style.cursor = hoveredIndexRef.current !== null ? "pointer" : "grab";
    };

    const onPointerLeave = () => {
      if (hoveredIndexRef.current !== null) {
        setHoveredIndex(null);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);
    container.addEventListener("pointerleave", onPointerLeave);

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
    let floatAccum = 0;
    const targetPos = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (docHidden || !isVisible) return;

      const damp = 1 - Math.exp(-6.5 * dt);

      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, damp);
      camera.lookAt(0, 0, 0);

      if (!isPausedRef.current) {
        floatAccum += dt;
      }

      const idleYaw = isPausedRef.current ? 0 : Math.sin(floatAccum * 0.55) * 0.14;
      const targetPivotY = -0.14 + dragRotY + parallaxX + idleYaw;
      const targetPivotX = 0.05 + dragRotX + parallaxY;
      stagePivot.rotation.y = THREE.MathUtils.lerp(stagePivot.rotation.y, targetPivotY, damp);
      stagePivot.rotation.x = THREE.MathUtils.lerp(stagePivot.rotation.x, targetPivotX, damp);

      const isFanned = explodedRef.current;
      const activeIdx = activeChapterRef.current;
      const hovIdx = hoveredIndexRef.current;

      let activeTargetX = 0;
      let activeTargetY = 0;
      let activeTargetZ = 0;
      let activeTargetRotY = 0;

      plateNodes.forEach((p) => {
        const isActive = p.index === activeIdx;
        const isHovered = p.index === hovIdx;

        const fanX = isFanned ? Math.sin((p.index - 3) * 0.45) * 0.55 : 0;
        const fanZ = isFanned ? Math.cos((p.index - 3) * 0.45) * 0.25 - 0.15 : 0;
        const fanRotY = isFanned ? (p.index - 3) * -0.14 : 0;
        const extrudeZ = isHovered ? 0.34 : isActive ? 0.28 : 0;
        const tiltX = isHovered ? -0.05 : 0;

        targetPos.set(
          p.restPos.x + fanX,
          p.restPos.y,
          p.restPos.z + fanZ + extrudeZ
        );
        p.obj.position.lerp(targetPos, damp);
        p.obj.rotation.y = THREE.MathUtils.lerp(p.obj.rotation.y, fanRotY, damp);
        p.obj.rotation.x = THREE.MathUtils.lerp(p.obj.rotation.x, tiltX, damp);

        if (isActive) {
          activeTargetX = targetPos.x;
          activeTargetY = targetPos.y;
          activeTargetZ = targetPos.z;
          activeTargetRotY = fanRotY;
        }
      });

      if (activeHalo) {
        targetPos.set(activeTargetX, activeTargetY, activeTargetZ);
        activeHalo.position.lerp(targetPos, damp);
        activeHalo.rotation.y = THREE.MathUtils.lerp(activeHalo.rotation.y, activeTargetRotY, damp);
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
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      container.removeEventListener("pointerleave", onPointerLeave);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });

      createdDisposables.forEach((d) => d.dispose());
      plateEntriesRef.current = [];
      envRT.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      modelRootRef.current = null;
      lightsRef.current = null;
    };
  }, []);

  const currentSection = NAV_SECTIONS[activeChapter] ?? NAV_SECTIONS[0];
  const hoveredSection = hoveredIndex !== null ? NAV_SECTIONS[hoveredIndex] : null;

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none overflow-hidden bg-surface/40 border-b lg:border-b-0 lg:border-l border-border">
      {/* Subtle architectural concentric target lines behind 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15"
      >
        <div className="w-[78%] aspect-square rounded-full border border-foreground/20" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/10" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/10" />
      </div>

      {/* Top HUD Telemetry + Purpose Caption + Theme Polarity Switch */}
      <div className="relative z-20 border-b border-border/70 bg-background/85 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSelectChapter("origin", 0)}
              className="px-2 py-1 bg-foreground text-background font-display text-[10px] font-extrabold tracking-tight cursor-pointer shrink-0"
              title="Jump to 00 HOME"
            >
              MJP
            </button>
            <span className="font-bold truncate">3D NAVIGATOR</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-bold text-foreground hidden sm:inline">
              {currentSection.num} // {currentSection.title}
            </span>
            <ToggleMode />
          </div>
        </div>
        <p className="px-4 pb-2.5 font-mono text-[10px] text-muted-foreground leading-snug border-t border-border/40 pt-2">
          {hoveredSection
            ? `CLICK TO JUMP → ${hoveredSection.num} // ${hoveredSection.title} (${hoveredSection.subtitle})`
            : "Click any 3D section plate below to navigate · Drag to orbit in 3D"}
        </p>
      </div>

      {/* Accessible Screen-Reader / Keyboard fallback nav */}
      <nav aria-label="3D section shortcuts" className="sr-only">
        {NAV_SECTIONS.map((sec, idx) => (
          <button
            key={sec.key}
            type="button"
            onClick={() => onSelectChapter(sec.chapterId, idx)}
          >
            Jump to {sec.num} {sec.title} — {sec.subtitle}
          </button>
        ))}
      </nav>

      {/* 3D Canvas Viewport */}
      <div
        ref={containerRef}
        className="relative z-10 flex-1 w-full min-h-[280px] cursor-grab active:cursor-grabbing touch-pan-y lg:touch-none overflow-hidden"
        aria-label={`Interactive 3D Section Navigator currently highlighting ${chapterLabel}`}
      >
        {!isLoaded && !webglFallback && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground pointer-events-none">
            <span>LOADING 3D NAVIGATOR...</span>
          </div>
        )}

        {webglFallback && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6">
            {NAV_SECTIONS.map((sec, idx) => (
              <button
                key={sec.key}
                type="button"
                onClick={() => onSelectChapter(sec.chapterId, idx)}
                className={`w-full max-w-[260px] px-3 py-2 border font-mono text-[10px] flex items-center justify-between cursor-pointer ${
                  idx === activeChapter
                    ? "bg-foreground text-background border-foreground font-bold"
                    : "bg-background text-foreground border-border hover:bg-foreground hover:text-background"
                }`}
              >
                <span>{sec.num} // {sec.title}</span>
                <span>{sec.subtitle}</span>
              </button>
            ))}
          </div>
        )}

        {/* Corner registration marks */}
        <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 font-mono text-xs text-muted-foreground">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 font-mono text-xs text-muted-foreground">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 font-mono text-xs text-muted-foreground">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 font-mono text-xs text-muted-foreground">+</span>
      </div>

      {/* Bottom HUD Controls */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-border/70 font-mono text-[10px] tracking-[0.16em] uppercase bg-background/85 backdrop-blur-xs">
        <span className="text-muted-foreground hidden sm:inline">CLICK PLATES TO JUMP · DRAG TO ORBIT</span>
        <span className="text-muted-foreground sm:hidden">{chapterLabel}</span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleExploded}
            className={`px-2.5 py-1.5 border transition-colors cursor-pointer font-bold ${
              exploded
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-foreground hover:text-background"
            }`}
          >
            {exploded ? "STACK" : "FAN"}
          </button>

          <button
            type="button"
            onClick={onToggleWireframe}
            className="px-2.5 py-1.5 border border-border bg-background text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer font-bold"
          >
            {wireframe ? "MODE: WIRE" : "MODE: SOLID"}
          </button>

          {/* WCAG 2.2.2 Pause/Play control: label toggles, no aria-pressed */}
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="px-2.5 py-1.5 border border-foreground bg-foreground text-background hover:bg-background hover:text-foreground transition-colors cursor-pointer font-bold"
          >
            {isPaused ? "PLAY" : "PAUSE"}
          </button>
        </div>
      </div>
    </div>
  );
}

function drawPlateCanvas(
  canvas: HTMLCanvasElement,
  section: NavSection,
  opts: { isActive: boolean; isHovered: boolean; theme: "light" | "dark" }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const isHighlighted = opts.isActive || opts.isHovered;
  const isDark = opts.theme === "dark";

  // Polarity inversion for active/hovered plates
  const bg = isHighlighted
    ? isDark
      ? "#FAFAFA"
      : "#0A0A0A"
    : isDark
    ? "#111111"
    : "#F2F2F2";

  const fg = isHighlighted
    ? isDark
      ? "#080808"
      : "#FAFAFA"
    : isDark
    ? "#F5F5F5"
    : "#0D0D0D";

  const muted = isHighlighted
    ? isDark
      ? "#404040"
      : "#B8B8B8"
    : isDark
    ? "#8E8E8E"
    : "#5A5A5A";

  const border = isHighlighted
    ? fg
    : isDark
    ? "#363636"
    : "#CCCCCC";

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Crisp inner architectural frame
  ctx.strokeStyle = border;
  ctx.lineWidth = isHighlighted ? 4 : 2;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Left index accent block
  ctx.fillStyle = fg;
  ctx.fillRect(20, 26, 6, h - 52);

  // Section index: 00 //
  ctx.fillStyle = muted;
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(`${section.num} //`, 46, h / 2 + 2);

  // Section Title: ORIGIN, DOSSIER, ...
  ctx.fillStyle = fg;
  ctx.font = '800 54px "Syne", sans-serif';
  ctx.fillText(section.title, 185, h / 2 - 14);

  // Subtitle below title
  ctx.fillStyle = muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(section.subtitle, 188, h / 2 + 34);

  // Right status / jump cue
  ctx.textAlign = "right";
  ctx.fillStyle = fg;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  const rightCue = opts.isActive ? "ACTIVE ●" : opts.isHovered ? "JUMP ↗" : "↗";
  ctx.fillText(rightCue, w - 34, h / 2 + 2);
}

function redrawAllPlates(
  entries: PlateLabelEntry[],
  activeChapter: number,
  hoveredIndex: number | null,
  theme: "light" | "dark"
) {
  for (const entry of entries) {
    drawPlateCanvas(entry.canvas, entry.section, {
      isActive: entry.index === activeChapter,
      isHovered: entry.index === hoveredIndex,
      theme,
    });
    entry.texture.needsUpdate = true;
  }
}

function applyWireframeMode(root: THREE.Group, isWire: boolean, theme: "light" | "dark") {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((mat) => {
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.wireframe = isWire;
        if (mat.name === "Mat_Obsidian_Matte") {
          if (isWire && theme === "dark") {
            mat.emissive.setRGB(0.45, 0.45, 0.45);
          } else {
            mat.emissive.setRGB(0, 0, 0);
          }
        }
        mat.needsUpdate = true;
      }
    });
  });
}
