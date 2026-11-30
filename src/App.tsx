import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Header from "./components/Header";
import Content from "./components/Content";
import MonolithStage from "./components/MonolithStage";
import SpaceCorridor from "./components/SpaceCorridor";
import { ThemeProvider } from "./components/theme-provider";
import { useTheme } from "./hooks/use-theme";

const CHAPTERS = [
  { id: "origin", num: "00", label: "HOME" },
  { id: "dossier", num: "01", label: "ABOUT" },
  { id: "chronicle", num: "02", label: "EXPERIENCE" },
  { id: "arsenal", num: "03", label: "STACK" },
  { id: "works", num: "04", label: "PROJECTS" },
  { id: "terminal", num: "05", label: "TERMINAL" },
  { id: "archive", num: "06", label: "GALLERY" },
] as const;

function MonolithShell() {
  const { theme } = useTheme();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );
  const [activeChapter, setActiveChapter] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [fanned, setFanned] = useState(false);

  const manualNavUntilRef = useRef(0);
  const horizontalProgressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "auto" });

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualNavUntilRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter"));
            if (!Number.isNaN(idx)) {
              setActiveChapter(idx);
            }
          }
        }
      },
      {
        rootMargin: "-20% 0px -50% 0px",
        threshold: 0.05,
      }
    );

    sections.forEach((sec) => observer.observe(sec));

    const onEdgeScroll = () => {
      if (Date.now() < manualNavUntilRef.current) return;
      if (window.scrollY < 40) {
        setActiveChapter(0);
      } else if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveChapter(CHAPTERS.length - 1);
      }
    };

    window.addEventListener("scroll", onEdgeScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onEdgeScroll);
    };
  }, []);

  // Scroll-driven progress fallback ONLY when native animation-timeline: scroll() is unsupported
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.CSS?.supports?.("animation-timeline", "scroll()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
      if (horizontalProgressRef.current) {
        horizontalProgressRef.current.style.transform = `scaleX(${pct})`;
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const jumpToChapter = (id: string, explicitIndex?: number) => {
    const idx = explicitIndex ?? CHAPTERS.findIndex((c) => c.id === id);
    if (idx >= 0) {
      setActiveChapter(idx);
      manualNavUntilRef.current = Date.now() + 700;
    }

    const el = document.getElementById(id);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const toggleFanned = () => {
    setFanned((f) => !f);
  };

  const currentChapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <div className="min-h-screen w-full bg-background text-foreground axis-blueprint-bg">
      {/* Minimal 2px top scroll progress hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-50 h-[2px] bg-border/40 pointer-events-none overflow-hidden"
      >
        <div
          ref={horizontalProgressRef}
          className="axis-progress-fill-horizontal absolute inset-0 bg-foreground origin-left"
        />
      </div>

      {/* Desktop Left Fixed 3D Space Corridor */}
      {isDesktop && (
        <aside
          aria-label="3D Deep Space Corridor"
          className="hidden lg:block fixed left-0 top-0 bottom-0 w-[210px] z-40 border-r border-border bg-background"
        >
          <SpaceCorridor
            resolvedTheme={theme}
            onGoHome={() => jumpToChapter("origin", 0)}
          />
        </aside>
      )}

      {/* Full-bleed Workspace: Space Corridor (left) + Editorial Content + Sticky 3D Navigator */}
      <div className="lg:pl-[210px] grid grid-cols-1 lg:grid-cols-12 min-h-screen">
        {/* Persistent Spatial 3D Navigator (first on mobile, sticky right column on desktop) */}
        {isDesktop && (
          <section
            aria-label="Interactive 3D Section Navigator"
            className="order-last lg:col-span-5 lg:sticky lg:top-0 lg:h-dvh"
          >
            <MonolithStage
              activeChapter={activeChapter}
              chapterLabel={`${currentChapter.num} // ${currentChapter.label}`}
              resolvedTheme={theme}
              wireframe={wireframe}
              onToggleWireframe={() => setWireframe((w) => !w)}
              exploded={fanned}
              onToggleExploded={toggleFanned}
              onSelectChapter={jumpToChapter}
            />
          </section>
        )}

        {/* Editorial Architecture Column */}
        <div className="lg:order-first lg:col-span-7 flex min-w-0 flex-col">
          <Header />
          <Content
            wireframe={wireframe}
            onToggleWireframe={() => setWireframe((w) => !w)}
            exploded={fanned}
            onToggleExploded={toggleFanned}
          />

          <footer className="border-t border-border px-6 sm:px-10 lg:px-12 py-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            <span>© 2026 MICHAEL JOSHUA B. PALOA</span>
            <span>MONOLITH AXIS // BLENDER + THREE.JS</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <MonolithShell />
    </ThemeProvider>
  );
}

export default App;
