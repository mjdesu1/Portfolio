import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Github,
  Linkedin,
  Facebook,
  Terminal as TerminalIcon,
} from "lucide-react";
import { experienceData } from "../constants/experience";
import { backEndStacks, frontEndStacks, otherStacks } from "../constants/stacks";
import { projects } from "../constants/projects";
import { galleryData } from "@/constants/gallery";
import { socialLinks } from "../constants/socials";
import { closeTopLayer } from "@/lib/topLayer";

interface ContentProps {
  wireframe: boolean;
  onToggleWireframe: () => void;
  exploded: boolean;
  onToggleExploded: () => void;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface GitHubData {
  total: {
    lastYear: number;
  };
  contributions: ContributionDay[];
}

const generateFallbackContributions = (): ContributionDay[] => {
  const today = new Date();
  const data: ContributionDay[] = [];
  for (let i = 365; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const rand = Math.random();
    let count = 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (rand > 0.8 && rand <= 0.92) {
      count = Math.floor(Math.random() * 3) + 1;
      level = 1;
    } else if (rand > 0.92 && rand <= 0.97) {
      count = Math.floor(Math.random() * 5) + 3;
      level = 2;
    } else if (rand > 0.97 && rand <= 0.995) {
      count = Math.floor(Math.random() * 8) + 6;
      level = 3;
    } else if (rand > 0.995) {
      count = Math.floor(Math.random() * 15) + 12;
      level = 4;
    }
    data.push({ date: dateStr, count, level });
  }
  return data;
};

const MONO_LEVEL_CLASSES = [
  "bg-foreground/[0.06] border border-border/50",
  "bg-foreground/25 border border-foreground/20",
  "bg-foreground/50 border border-foreground/40",
  "bg-foreground/75 border border-foreground/60",
  "bg-foreground border border-foreground",
] as const;

const GitHubContributionsCalendar = ({ data }: { data: GitHubData }) => {
  const days = data.contributions;
  if (!days || days.length === 0) return <div>No contribution data.</div>;

  const firstDayOfWeek = new Date(days[0].date).getDay();
  const paddedDays = [...Array(firstDayOfWeek).fill(null), ...days];

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const columnsCount = Math.ceil(paddedDays.length / 7);
  const monthLabels: Array<{ text: string; colSpan: number }> = [];

  let currentMonth = -1;
  let currentSpan = 0;

  for (let i = 0; i < columnsCount; i++) {
    const dayIndex = i * 7;
    const day = paddedDays[dayIndex];
    if (day) {
      const month = new Date(day.date).getMonth();
      if (month !== currentMonth) {
        if (currentSpan > 0) {
          monthLabels.push({ text: monthNames[currentMonth], colSpan: currentSpan });
        }
        currentMonth = month;
        currentSpan = 1;
      } else {
        currentSpan++;
      }
    } else {
      currentSpan++;
    }
  }
  if (currentSpan > 0 && currentMonth !== -1) {
    monthLabels.push({ text: monthNames[currentMonth], colSpan: currentSpan });
  }

  return (
    <div className="mt-2 p-3 border border-border bg-background text-foreground max-w-full overflow-hidden">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.15em]">GitHub Matrix</span>
          <span className="text-[10px] border border-border px-1.5 py-0.5 font-bold uppercase">
            @mjdesu1
          </span>
        </div>
        <a
          href="https://github.com/mjdesu1"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-bold uppercase tracking-[0.14em] flex items-center gap-1 hover:underline"
        >
          <span>Profile</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[620px] flex flex-col gap-1 select-none">
          <div className="grid grid-cols-[repeat(53,minmax(0,1fr))] text-[9px] text-muted-foreground font-mono mb-1">
            {monthLabels.map((lbl, idx) => (
              <div
                key={idx}
                style={{ gridColumn: `span ${lbl.colSpan} / span ${lbl.colSpan}` }}
                className="text-left font-bold uppercase"
              >
                {lbl.text}
              </div>
            ))}
          </div>

          <div className="grid grid-rows-7 grid-flow-col gap-[3px]">
            {paddedDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="w-2.5 h-2.5 bg-transparent" />;
              }

              return (
                <div
                  key={day.date}
                  className={`w-2.5 h-2.5 ${MONO_LEVEL_CLASSES[day.level]} transition-transform hover:scale-125`}
                  title={`${day.count} contributions on ${day.date}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-muted-foreground font-mono mt-2 pt-2 border-t border-border">
        <div>
          Total: <span className="text-foreground font-bold">{data.total.lastYear}</span> commits / last year
        </div>
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <span>0</span>
          {MONO_LEVEL_CLASSES.map((cls, i) => (
            <div key={i} className={`w-2.5 h-2.5 ${cls}`} />
          ))}
          <span>MAX</span>
        </div>
      </div>
    </div>
  );
};

export default function Content({
  wireframe,
  onToggleWireframe,
  exploded,
  onToggleExploded,
}: ContentProps) {
  const [selectedImage, setSelectedImage] = useState<{ src: string; label: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const galleryStripRef = useRef<HTMLDivElement>(null);

  const [terminalInput, setTerminalInput] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const [githubData, setGithubData] = useState<GitHubData | null>(null);
  const [hasAppendedStart, setHasAppendedStart] = useState(false);
  const [terminalHistory, setTerminalHistory] = useState<
    Array<{ type: "input" | "output"; text: string | React.ReactNode }>
  >([
    { type: "output", text: "AXIS-CLI v2.0 // Interactive Console Ready" },
    { type: "output", text: "Type 'help' for commands (try 'github', 'fan', or 'wireframe')." },
  ]);
  const terminalViewportRef = useRef<HTMLDivElement>(null);
  const hasInteractedWithTerminalRef = useRef(false);

  useEffect(() => {
    if (!hasInteractedWithTerminalRef.current) return;
    const viewport = terminalViewportRef.current;
    viewport?.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [terminalHistory]);

  useEffect(() => {
    const fetchGithubData = async () => {
      try {
        const response = await fetch("https://github-contributions-api.jogruber.de/v4/mjdesu1?y=last");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setGithubData(data);
      } catch {
        const fallbackContributions = generateFallbackContributions();
        const totalLastYear = fallbackContributions.reduce((acc, curr) => acc + curr.count, 0);
        setGithubData({
          total: { lastYear: totalLastYear },
          contributions: fallbackContributions,
        });
      }
    };
    fetchGithubData();
  }, []);

  useEffect(() => {
    if (githubData && !hasAppendedStart) {
      setTerminalHistory((prev) => [
        ...prev,
        { type: "output", text: <GitHubContributionsCalendar data={githubData} /> },
      ]);
      setHasAppendedStart(true);
    }
  }, [githubData, hasAppendedStart]);

  // Native <dialog> lightbox setup with Safari closedby fallback & top-layer exit cancel interception
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      setSelectedImage(null);
    };

    const onCancel = (event: Event) => {
      event.preventDefault();
      void closeTopLayer(dialog);
    };

    dialog.addEventListener("close", onClose);
    dialog.addEventListener("cancel", onCancel);

    // Mandatory fallback for browsers without <dialog closedby="any">
    const hasClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const onFallbackClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      void closeTopLayer(dialog);
    };

    if (!hasClosedBy) {
      dialog.addEventListener("click", onFallbackClick);
    }

    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("cancel", onCancel);
      if (!hasClosedBy) {
        dialog.removeEventListener("click", onFallbackClick);
      }
    };
  }, []);

  const openLightbox = (src: string, label: string) => {
    setSelectedImage({ src, label });
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const scrollGallery = (direction: -1 | 1) => {
    const strip = galleryStripRef.current;
    if (!strip) return;
    const step = Math.max(strip.clientWidth * 0.75, 260);
    strip.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;

    hasInteractedWithTerminalRef.current = true;
    const cleanCmd = cmd.toLowerCase();
    const newHistory = [...terminalHistory, { type: "input" as const, text: `$ ${cmd}` }];

    switch (cleanCmd) {
      case "help":
        newHistory.push({
          type: "output",
          text: "Commands: help, about, skills, experience, projects, github, contact, fan, stack, wireframe, clear",
        });
        break;
      case "about":
        newHistory.push({
          type: "output",
          text: "Joshua Paloa is an entrepreneur & web developer co-founding Grit Golfers LLC (CIO) & developing for Freya Trading Incorporated.",
        });
        break;
      case "skills":
        newHistory.push({
          type: "output",
          text: "Frontend: TypeScript, React, Vite.ts, Expo, MUI, Tailwind. Backend: Node.js, Supabase, MongoDB, MySQL. Tools: Figma, Git, Vercel, Gemini/Claude AI.",
        });
        break;
      case "experience":
        newHistory.push({
          type: "output",
          text: "CIO, Co-Founder & System Design Lead @ Grit Golfers LLC (2026) | Frontend Developer @ Grit Golfers LLC (2026) | Full Stack Developer @ Freya Trading Incorporated (2025) | UI/UX Designer @ Grit Golfers LLC (2024).",
        });
        break;
      case "projects":
        newHistory.push({
          type: "output",
          text: "Freya Website (freyamedsolutions.com) | Scorecard Golf (beta testing) | Golfpage Platform (beta testing) | Amberluxx — Travel & Tours (ongoing)",
        });
        break;
      case "github":
      case "git":
      case "contributions":
        if (githubData) {
          newHistory.push({
            type: "output",
            text: <GitHubContributionsCalendar data={githubData} />,
          });
        } else {
          newHistory.push({
            type: "output",
            text: "Loading GitHub contributions data...",
          });
        }
        break;
      case "contact":
        newHistory.push({
          type: "output",
          text: "Email: michaeljoshuabarazanpaloa@gmail.com | LinkedIn: linkedin.com/in/michael-joshua-paloa-277a3a259",
        });
        break;
      case "fan":
      case "stack":
      case "explode":
      case "assemble":
        onToggleExploded();
        newHistory.push({
          type: "output",
          text: `3D Section Navigator switched to ${!exploded ? "FAN" : "STACK"} layout.`,
        });
        break;
      case "wireframe":
      case "3d":
        onToggleWireframe();
        newHistory.push({
          type: "output",
          text: `MONOLITH.GLB render mode switched to ${!wireframe ? "WIREFRAME" : "SOLID"}.`,
        });
        break;
      case "clear":
        setTerminalHistory([]);
        setTerminalInput("");
        return;
      default:
        newHistory.push({
          type: "output",
          text: `Command not found: "${cmd}". Type "help" to see valid commands.`,
        });
    }

    setTerminalHistory(newHistory);
    setTerminalInput("");
  };

  return (
    <main className="w-full flex flex-col">
      {/* 01 // DOSSIER */}
      <section
        id="dossier"
        data-chapter="1"
        className="border-b border-border px-6 sm:px-10 lg:px-12 py-12"
      >
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">01 // ABOUT</span>
          <span className="text-muted-foreground">INNOVATOR</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 space-y-4">
            <p className="text-lg sm:text-xl font-semibold leading-snug tracking-tight">
              Entrepreneur shaping high-contrast digital products and
              impact-driven web systems.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              I continuously apply my skills beyond the textbook, architecting real-world platforms
              and learning directly in production. Currently co-founding{" "}
              <span className="text-foreground font-semibold">Grit Golfers LLC</span> as CIO, and
              designing modern systems as a Developer for{" "}
              <span className="text-foreground font-semibold">Freya Trading Incorporated</span>.
            </p>
          </div>

          <div className="md:col-span-5 border border-border divide-y divide-border font-mono text-[11px] h-fit">
            <div className="p-3.5 flex justify-between gap-3">
              <span className="text-muted-foreground uppercase tracking-[0.14em]">FOCUS</span>
              <span className="font-bold text-right">Full-Stack Web</span>
            </div>
            <div className="p-3.5 flex justify-between gap-3">
              <span className="text-muted-foreground uppercase tracking-[0.14em]">STATUS</span>
              <span className="font-bold text-right">CIO</span>
            </div>
            <div className="p-3.5 space-y-1.5">
              <span className="text-muted-foreground uppercase tracking-[0.14em] block">
                BEYOND PROGRAMMING
              </span>
              <p className="font-sans text-xs text-foreground leading-relaxed">
                Jogging, cycling around town, and online gaming with friends to keep problem solving sharp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 // CHRONICLE */}
      <section
        id="chronicle"
        data-chapter="2"
        className="border-b border-border px-6 sm:px-10 lg:px-12 py-12"
      >
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">02 // EXPERIENCE</span>
          <span className="text-muted-foreground">EXPERIENCE LEDGER</span>
        </div>

        <div className="border-t border-border divide-y divide-border">
          {experienceData.map((exp, index) => (
            <div
              key={index}
              className="grid grid-cols-12 gap-x-3 gap-y-2 py-4 px-2 hover:bg-foreground hover:text-background transition-colors group items-center"
            >
              <div className="col-span-3 sm:col-span-2 min-w-0 font-mono text-xs font-bold tracking-[0.15em]">
                {exp.date}
              </div>
              <div className="col-span-9 sm:col-span-5 min-w-0 break-words font-semibold text-sm sm:text-base">
                {exp.jobTitle}
              </div>
              <div className="col-span-8 sm:col-span-3 min-w-0 break-words font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground group-hover:text-background/80">
                {exp.companyName}
              </div>
              <div className="col-span-4 sm:col-span-2 min-w-0 whitespace-nowrap text-right font-mono text-[10px] font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase">
                {exp.current ? "● ACTIVE" : "ARCHIVED"}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 03 // ARSENAL */}
      <section
        id="arsenal"
        data-chapter="3"
        className="border-b border-border px-6 sm:px-10 lg:px-12 py-12"
      >
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">03 // STACK</span>
          <span className="text-muted-foreground">CORE COMPETENCIES</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-border divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="p-5 space-y-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] border-b border-border pb-2.5">
              01 // Frontend
            </h3>
            <div className="flex flex-wrap gap-2">
              {frontEndStacks.map((stack, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 border border-border font-mono text-[11px] hover:bg-foreground hover:text-background transition-colors cursor-default"
                >
                  {stack.name}
                </span>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] border-b border-border pb-2.5">
              02 // Backend &amp; Data
            </h3>
            <div className="flex flex-wrap gap-2">
              {backEndStacks.map((stack, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 border border-border font-mono text-[11px] hover:bg-foreground hover:text-background transition-colors cursor-default"
                >
                  {stack.name}
                </span>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] border-b border-border pb-2.5">
              03 // Tools &amp; AI
            </h3>
            <div className="flex flex-wrap gap-2">
              {otherStacks.map((stack, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 border border-border font-mono text-[11px] hover:bg-foreground hover:text-background transition-colors cursor-default"
                >
                  {stack.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 // WORKS */}
      <section
        id="works"
        data-chapter="4"
        className="border-b border-border px-6 sm:px-10 lg:px-12 py-12"
      >
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">04 // PROJECTS</span>
          <span className="text-muted-foreground">SELECTED DEPLOYMENTS</span>
        </div>

        <div className="border-t border-border divide-y divide-border">
          {projects.map((project, index) => {
            const idxStr = String(index + 1).padStart(2, "0");
            return (
              <a
                key={index}
                href={
                  project.status === "beta" || !project.link || project.link === "#"
                    ? undefined
                    : project.link
                }
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-12 gap-x-3 gap-y-3 py-5 px-2 sm:gap-4 sm:py-6 sm:px-3 hover:bg-foreground hover:text-background transition-colors items-start"
              >
                <div className="col-span-2 sm:col-span-1 min-w-0 font-display text-xl sm:text-2xl font-extrabold leading-none">
                  {idxStr}
                </div>

                <div className="col-span-10 sm:col-span-7 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className="min-w-0 break-words font-display text-lg sm:text-xl font-extrabold tracking-tight">
                      {project.title}
                    </h3>
                    {project.domainName && (
                      <span className="break-all font-mono text-[10px] tracking-[0.14em] uppercase text-muted-foreground group-hover:text-background/75">
                        {project.domainName}
                      </span>
                    )}
                  </div>
                  <p className="break-words text-xs sm:text-sm text-muted-foreground group-hover:text-background/85 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="col-span-10 col-start-3 sm:col-span-4 sm:col-start-auto flex justify-start sm:justify-end items-center min-w-0">
                  {project.status === "beta" ? (
                    <span className="max-w-full break-words font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] border border-border px-2 py-1">
                      BETA / INVESTORS
                    </span>
                  ) : project.status === "ongoing" ? (
                    <>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] hidden sm:inline mr-2 border border-border px-2 py-1">
                        ONGOING
                      </span>
                      <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </>
                  ) : project.link && project.link !== "#" ? (
                    <>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] hidden sm:inline mr-2">
                        LAUNCH
                      </span>
                      <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] border border-border px-2 py-1">
                      ONGOING
                    </span>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 05 // TERMINAL + CONNECT */}
      <section
        id="terminal"
        data-chapter="5"
        className="border-b border-border px-6 sm:px-10 lg:px-12 py-12 space-y-8"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">05 // TERMINAL</span>
          <span className="text-muted-foreground">INTERACTIVE SHELL + NETWORK</span>
        </div>

        <div className="border border-foreground bg-background text-foreground overflow-hidden">
          <div className="bg-surface border-b border-border px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() =>
                  setTerminalHistory([
                    { type: "output", text: "AXIS-CLI v2.0 // Console Reset" },
                    { type: "output", text: "Type 'help' for commands (try 'github' or 'wireframe')." },
                  ])
                }
                className="border border-border px-1.5 py-0.5 hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                RESET
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="border border-border px-1.5 py-0.5 hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                {isMinimized ? "OPEN" : "MIN"}
              </button>
            </div>
            <span className="min-w-0 truncate text-center font-bold">developer-terminal.exe</span>
            <TerminalIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </div>

          {!isMinimized && (
            <>
              <div
                ref={terminalViewportRef}
                className="p-4 h-[380px] overflow-y-auto font-mono text-[11px] leading-relaxed flex flex-col gap-2"
              >
                {terminalHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={
                      item.type === "input"
                        ? "font-bold text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {item.text}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleTerminalSubmit}
                className="border-t border-border bg-surface px-4 py-2.5 flex items-center gap-2 font-mono text-xs"
              >
                <label htmlFor="axis-cli-input" className="font-bold shrink-0">
                  $
                </label>
                <input
                  id="axis-cli-input"
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="type help, github, wireframe..."
                  className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
              </form>
            </>
          )}
        </div>

        {/* Connect Online Hairline Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-border divide-y sm:divide-y-0 sm:divide-x divide-border">
          {socialLinks.map((social, index) => {
            const IconComponent =
              social.name.toLowerCase() === "linkedin"
                ? Linkedin
                : social.name.toLowerCase() === "github"
                ? Github
                : Facebook;
            return (
              <a
                key={index}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-4 py-3.5 hover:bg-foreground hover:text-background transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <IconComponent className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                    {social.name}
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </section>

      {/* 06 // ARCHIVE */}
      <section
        id="archive"
        data-chapter="6"
        className="px-6 sm:px-10 lg:px-12 py-12"
      >
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase">
          <span className="font-bold">06 // GALLERY</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollGallery(-1)}
              aria-label="Scroll archive left"
              className="w-8 h-8 border border-border flex items-center justify-center hover:bg-foreground hover:text-background transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollGallery(1)}
              aria-label="Scroll archive right"
              className="w-8 h-8 border border-border flex items-center justify-center hover:bg-foreground hover:text-background transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={galleryStripRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3"
        >
          {galleryData.map((item, index) => {
            const frameLabel = `FRAME.${String(index + 1).padStart(2, "0")}${
              item.title ? ` // ${item.title}` : ""
            }`;
            const showFrameLabel = index === 0;
            if (!item.imgSrc) {
              return (
                <div
                  key={item.id}
                  className="snap-start shrink-0 w-[68%] sm:w-[42%] md:w-[32%] aspect-[4/5] border border-border bg-surface"
                  aria-hidden="true"
                />
              );
            }
            const imgSrc = item.imgSrc;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(imgSrc, showFrameLabel ? frameLabel : "")}
                className="snap-start shrink-0 w-[68%] sm:w-[42%] md:w-[32%] aspect-[4/5] border border-border bg-surface relative overflow-hidden group cursor-pointer text-left"
              >
                <img
                  src={imgSrc}
                  alt={item.title || `Gallery frame ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {showFrameLabel && (
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-background/90 border-t border-border flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                    <span className="truncate font-bold">{frameLabel}</span>
                    <span className="shrink-0 ml-2">EXPAND ↗</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Native Top-Layer <dialog> Lightbox */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-label="Gallery full-screen preview"
        className="m-auto max-w-[min(92vw,920px)] max-h-[90dvh] border border-foreground bg-background text-foreground p-0 overflow-hidden"
      >
        {selectedImage && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface font-mono text-[11px] uppercase tracking-[0.16em]">
              <span className="font-bold truncate">{selectedImage.label}</span>
              <button
                type="button"
                onClick={() => void closeTopLayer(dialogRef.current)}
                className="px-3 py-1 border border-foreground bg-foreground text-background hover:bg-background hover:text-foreground transition-colors font-bold cursor-pointer ml-4 shrink-0"
              >
                [ ESC // CLOSE ]
              </button>
            </div>
            <div className="p-3 bg-background flex items-center justify-center max-h-[80dvh] overflow-auto">
              <img
                src={selectedImage.src}
                alt={selectedImage.label}
                className="max-w-full max-h-[74dvh] object-contain"
              />
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
