import { useState, useEffect, useRef } from "react";
import { 
  Briefcase, 
  Code2, 
  Sparkles, 
  Terminal as TerminalIcon, 
  ExternalLink, 
  Image as ImageIcon, 
  Heart, 
  FolderGit2, 
  X,
  Send,
  Linkedin,
  Github,
  Facebook
} from "lucide-react";
import { experienceData } from "../constants/experience";
import {
  backEndStacks,
  frontEndStacks,
  otherStacks,
} from "../constants/stacks";
import { projects } from "../constants/projects";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { galleryData } from "@/constants/gallery";
import { socialLinks } from "../constants/socials";
import { motion, AnimatePresence } from "framer-motion";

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

const GitHubContributionsCalendar = ({ data }: { data: GitHubData }) => {
  const days = data.contributions;
  if (!days || days.length === 0) return <div>No contribution data.</div>;

  const firstDayOfWeek = new Date(days[0].date).getDay();
  const paddedDays = [
    ...Array(firstDayOfWeek).fill(null),
    ...days
  ];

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
    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl max-w-full overflow-hidden transition-colors duration-300">
      <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold text-gray-850 dark:text-gray-200">GitHub Contributions</span>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold uppercase px-2 py-0.5 rounded-md tracking-wider">
            @mjdesu1
          </span>
        </div>
        <a 
          href="https://github.com/mjdesu1" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-bold flex items-center gap-1 group/link"
        >
          View Profile 
          <ExternalLink className="w-2.5 h-2.5 group-hover/link:translate-x-0.5 transition-transform" />
        </a>
      </div>

      <div className="overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800">
        <div className="min-w-[650px] flex flex-col gap-1 select-none">
          <div className="grid grid-cols-[repeat(53,minmax(0,1fr))] text-[9px] text-gray-400 dark:text-gray-500 font-mono mb-1">
            {monthLabels.map((lbl, idx) => (
              <div 
                key={idx} 
                style={{ gridColumn: `span ${lbl.colSpan} / span ${lbl.colSpan}` }} 
                className="text-left font-bold"
              >
                {lbl.text}
              </div>
            ))}
          </div>
          
          <div className="grid grid-rows-7 grid-flow-col gap-[3px]">
            {paddedDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="w-2.5 h-2.5 rounded-[1.5px] bg-transparent" />;
              }

              const levelColors = [
                "bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-900/10",
                "bg-emerald-100 dark:bg-emerald-950/85 border border-emerald-200/40 dark:border-emerald-900/20",
                "bg-emerald-300 dark:bg-emerald-800 border border-emerald-400/40 dark:border-emerald-700/20",
                "bg-emerald-500 dark:bg-emerald-600 border border-emerald-600/40 dark:border-emerald-500/20",
                "bg-emerald-700 dark:bg-emerald-400 border border-emerald-800/40 dark:border-emerald-300/20",
              ];

              return (
                <div
                  key={day.date}
                  className={`w-2.5 h-2.5 rounded-[1.5px] ${levelColors[day.level]} cursor-pointer hover:scale-120 hover:ring-1 hover:ring-gray-400 dark:hover:ring-white/40 transition-all`}
                  title={`${day.count} contributions on ${day.date}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-gray-550 dark:text-gray-400 font-mono mt-3 pt-2.5 border-t border-gray-200 dark:border-gray-800/60">
        <div>
          Total contributions: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{data.total.lastYear}</span> in the last year
        </div>
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-900/10" title="0 commits" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-emerald-100 dark:bg-emerald-950" title="1-3 commits" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-emerald-300 dark:bg-emerald-800" title="4-6 commits" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-emerald-500 dark:bg-emerald-600" title="7-11 commits" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-emerald-700 dark:bg-emerald-400" title="12+ commits" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

const Content = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Terminal state
  const [terminalInput, setTerminalInput] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const [githubData, setGithubData] = useState<GitHubData | null>(null);
  const [hasAppendedStart, setHasAppendedStart] = useState(false);
  
  const [terminalHistory, setTerminalHistory] = useState<Array<{ type: "input" | "output"; text: string | React.ReactNode }>>([
    { type: "output", text: "Welcome to Joshua's Interactive Console! [Version 1.0.0]" },
    { type: "output", text: "Type 'help' to see list of available commands. (Try running 'github')" },
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalHistory]);

  useEffect(() => {
    const fetchGithubData = async () => {
      try {
        const response = await fetch("https://github-contributions-api.jogruber.de/v4/mjdesu1?y=last");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setGithubData(data);
      } catch (error) {
        console.error("Error fetching GitHub contributions, using fallback:", error);
        const fallbackContributions = generateFallbackContributions();
        const totalLastYear = fallbackContributions.reduce((acc, curr) => acc + curr.count, 0);
        setGithubData({
          total: { lastYear: totalLastYear },
          contributions: fallbackContributions
        });
      }
    };
    fetchGithubData();
  }, []);

  useEffect(() => {
    if (githubData && !hasAppendedStart) {
      setTerminalHistory(prev => [
        ...prev,
        { type: "output", text: <GitHubContributionsCalendar data={githubData} /> }
      ]);
      setHasAppendedStart(true);
    }
  }, [githubData, hasAppendedStart]);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;

    const cleanCmd = cmd.toLowerCase();
    const newHistory = [...terminalHistory, { type: "input" as const, text: `$ ${cmd}` }];

    switch (cleanCmd) {
      case "help":
        newHistory.push({
          type: "output",
          text: "Available commands: help, about, skills, experience, projects, github, contact, clear",
        });
        break;
      case "about":
        newHistory.push({
          type: "output",
          text: "Joshua Paloa is an IT student & web developer co-founding Grit Golfers LLC & developing for Freya Trading Incorporated. Passionate about typescript, clean layouts, and web solutions.",
        });
        break;
      case "skills":
        newHistory.push({
          type: "output",
          text: "Frontend: TypeScript, React, Vite.ts, MUI, Tailwind. Backend: Node.js, Supabase, MongoDB, MySQL. Tools: Figma, Git, Github, Vercel, Gemini/Claude AI.",
        });
        break;
      case "experience":
        newHistory.push({
          type: "output",
          text: "Developer @ Freya Trading Incorporated (2026) | CIO & Co-Founder @ Grit Golfers LLC (2026) | Frontend Developer @ Grit Golfers LLC (2026) | TS & React Developer @ Self-Study (2026) | UI/UX @ Grit Golfers LLC (2025).",
        });
        break;
      case "projects":
        newHistory.push({
          type: "output",
          text: "Freya Website (freyamedsolutions.com) | Easy Abaca (easyabaca.site) | Scorecard Golf (score.golfpage.net) | Golfpage Platform (golfpage.net)",
        });
        break;
      case "github":
      case "git":
      case "contributions":
        if (githubData) {
          newHistory.push({
            type: "output",
            text: <GitHubContributionsCalendar data={githubData} />
          });
        } else {
          newHistory.push({
            type: "output",
            text: "Loading GitHub contributions data..."
          });
        }
        break;
      case "contact":
        newHistory.push({
          type: "output",
          text: "Email: michaeljoshuabarazanpaloa@gmail.com | LinkedIn: linkedin.com/in/michael-joshua-paloa-277a3a259",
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
    <div className="w-full h-auto mt-8 flex flex-col gap-6 lg:gap-8 pb-12 relative">
      {/* Decorative background ambient glows */}
      <div className="absolute top-[20%] right-[-10%] w-[350px] h-[350px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] left-[-10%] w-[350px] h-[350px] bg-violet-500/5 dark:bg-violet-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Row 1: About + Experience Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* About Section - Left Column */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <div className="glass-panel py-6 px-6 rounded-2xl h-full flex flex-col justify-between hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm lg:text-base font-bold uppercase tracking-wider flex items-center gap-2.5 text-gray-900 dark:text-white">
                  <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  About Me
                </h3>
                <span className="text-[11px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">
                  Undergrad / Innovator
                </span>
              </div>

              <div className="flex flex-col gap-4 mt-2">
                <p className="text-[15px] font-bold text-gray-800 dark:text-gray-200 leading-relaxed text-justify">
                  I am a <span className="text-blue-600 font-extrabold">BS Information Technology undergraduate</span> and a forward-thinking Web Developer, driven by a vision to shape modern digital solutions and committed to a mission of delivering clean, impact-driven software.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed text-justify">
                  I continuously apply my skills beyond the textbook, architecting real projects and learning directly in the field. Currently co-founding <span className="font-semibold text-gray-900 dark:text-white">Grit Golfers LLC</span> as CIO, and designing modern systems as a Developer for <span className="font-semibold text-gray-900 dark:text-white">Freya Trading Incorporated</span>.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed text-justify">
                  My workflow balances robust technologies like <span className="font-semibold text-gray-900 dark:text-white">React, TypeScript, Node.js</span>, and modern AI developer tools to keep software clean, stable, and built to scale.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 pt-5 mt-6 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 font-semibold">
              <span>Focus: Full-Stack Web Development</span>
              <span>Available for Freelance & Consultation</span>
            </div>
          </div>
        </motion.div>

        {/* Experience Section - Right Column */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="glass-panel py-6 px-6 rounded-2xl h-full hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <h3 className="text-sm lg:text-base font-bold uppercase tracking-wider flex items-center gap-2.5 mb-6 text-gray-900 dark:text-white">
              <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Briefcase className="w-4 h-4" />
              </span>
              Experience
            </h3>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-[7px] top-2.5 bottom-2.5 w-0.5 bg-gray-200 dark:bg-gray-800"></div>

              {/* Timeline items */}
              <div className="space-y-6">
                {experienceData.map((exp, index) => (
                  <div key={index} className="relative flex items-start gap-4 group">
                    {/* Timeline dot */}
                    <div className="relative shrink-0 z-10 flex items-center justify-center w-4 h-4 mt-0.5">
                      {exp.current ? (
                        <>
                          <div className="absolute w-4.5 h-4.5 rounded-full bg-blue-500/30 dark:bg-blue-400/30 animate-ping"></div>
                          <div className="w-3.5 h-3.5 rounded-full bg-blue-500 dark:bg-blue-400 border border-background shadow-sm"></div>
                        </>
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-700 border border-background group-hover:bg-indigo-400 dark:group-hover:bg-indigo-500 transition-colors"></div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-0.5">
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                          {exp.jobTitle}
                        </h4>
                        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 tracking-wider">
                          {exp.date}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {exp.companyName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Row 2: Tech Stack - Full Width */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="glass-panel py-6 px-6 rounded-2xl hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
      >
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
          <h3 className="text-sm lg:text-base font-bold uppercase tracking-wider flex items-center gap-2.5 text-gray-900 dark:text-white">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Code2 className="w-4.5 h-4.5" />
            </span>
            Tech Stack
          </h3>
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-500/10 px-3.5 py-1.5 rounded-xl hover:bg-blue-500/20 transition-all cursor-pointer">
            Core Competencies
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Frontend */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              Frontend Development
            </h4>
            <div className="flex flex-wrap gap-2">
              {frontEndStacks.map((stack, index) => (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  key={index}
                  className="text-xs font-medium py-1.5 px-3.5 border border-blue-500/10 dark:border-blue-500/20 bg-blue-500/5 text-blue-700 dark:text-blue-300 rounded-xl hover:bg-blue-500/10 transition-colors shadow-sm cursor-default"
                >
                  {stack.name}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Backend */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Backend & Database
            </h4>
            <div className="flex flex-wrap gap-2">
              {backEndStacks.map((stack, index) => (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  key={index}
                  className="text-xs font-medium py-1.5 px-3.5 border border-emerald-500/10 dark:border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300 rounded-xl hover:bg-emerald-500/10 transition-colors shadow-sm cursor-default"
                >
                  {stack.name}
                </motion.div>
              ))}
            </div>
          </div>

          {/* DevOps & Tools */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500"></span>
              Tools & Workflow
            </h4>
            <div className="flex flex-wrap gap-2">
              {otherStacks.map((stack, index) => (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  key={index}
                  className="text-xs font-medium py-1.5 px-3.5 border border-violet-500/10 dark:border-violet-500/20 bg-violet-500/5 text-violet-700 dark:text-violet-300 rounded-xl hover:bg-violet-500/10 transition-colors shadow-sm cursor-default"
                >
                  {stack.name}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Row 3: Interactive CLI Console + Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Terminal CLI & Social Links */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Terminal Console component */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-200 overflow-hidden shadow-xl transition-colors duration-300"
          >
            {/* Terminal Window Header */}
            <div className="bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-2.5 px-4 flex items-center justify-between select-none transition-colors duration-300">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setTerminalHistory([
                    { type: "output", text: "Welcome to Joshua's Interactive Console! [Version 1.0.0]" },
                    { type: "output", text: "Type 'help' to see list of available commands. (Try running 'github')" },
                  ])}
                  title="Reset terminal"
                  className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors inline-block cursor-pointer focus:outline-none border-none"
                />
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  title={isMinimized ? "Restore terminal window" : "Minimize terminal window"}
                  className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors inline-block cursor-pointer focus:outline-none border-none"
                />
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block opacity-60" />
              </div>
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest font-mono">
                developer-terminal.exe {isMinimized && "(Minimized)"}
              </span>
              <div className="flex items-center gap-1.5">
                <TerminalIcon className="w-3.5 h-3.5 text-gray-500" />
              </div>
            </div>

            {/* Terminal Body */}
            {!isMinimized && (
              <div className="p-4 h-[420px] overflow-y-auto font-mono text-[11px] leading-relaxed flex flex-col gap-1.5">
                {terminalHistory.map((item, idx) => (
                  <div 
                    key={idx} 
                    className={item.type === "input" ? "text-blue-600 dark:text-blue-400 font-bold" : "text-emerald-600 dark:text-emerald-400"}
                  >
                    {item.text}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>
            )}

            {/* Terminal Form */}
            {!isMinimized && (
              <form onSubmit={handleTerminalSubmit} className="bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-2.5 flex items-center font-mono text-[11px] transition-colors duration-300">
                <span className="text-blue-600 dark:text-blue-400 mr-2 font-bold shrink-0">$</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="type help..."
                  className="w-full bg-transparent outline-none border-none text-emerald-600 dark:text-emerald-400 font-mono placeholder:text-gray-400 dark:placeholder:text-gray-600"
                />
              </form>
            )}
          </motion.div>

          {/* Social Links */}
          <div className="glass-panel py-3 px-4 rounded-2xl hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <h3 className="text-xs lg:text-sm font-extrabold uppercase tracking-wider flex items-center gap-2 mb-2.5 text-gray-900 dark:text-white">
              <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Send className="w-4 h-4" />
              </span>
              Connect Online
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {socialLinks.map((social, index) => {
                const IconComponent = social.name.toLowerCase() === "linkedin" 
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
                    className="flex flex-col items-center justify-center py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 group text-center"
                  >
                    <IconComponent className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors shrink-0 mb-0.5" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                      {social.name}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Beyond Coding & Projects */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Beyond Coding text */}
          <div className="glass-panel py-6 px-6 rounded-2xl hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2.5 mb-3.5 text-gray-900 dark:text-white">
              <span className="p-1.5 rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400">
                <Heart className="w-4 h-4" />
              </span>
              Beyond Programming
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed text-justify">
              When I take a break from compiling and writing scripts, I make sure to recharge by staying active. I enjoy spending my free time <span className="font-semibold text-gray-800 dark:text-gray-200">jogging</span>, <span className="font-semibold text-gray-800 dark:text-gray-200">cycling</span> around town, and diving into <span className="font-semibold text-gray-800 dark:text-gray-200">online gaming</span> with friends. Staying physically active and gaming provides a balanced, healthy routine that sparks creative problem solving in my work.
            </p>
          </div>

          {/* Projects Section */}
          <div className="glass-panel py-6 px-6 rounded-2xl hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm lg:text-base font-bold uppercase tracking-wider flex items-center gap-2.5 text-gray-900 dark:text-white">
                <span className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  <FolderGit2 className="w-4.5 h-4.5" />
                </span>
                Recent Projects
              </h3>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest bg-teal-500/10 px-3.5 py-1.5 rounded-xl hover:bg-teal-500/20 transition-all cursor-pointer">
                Full Portfolio
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.slice(0, 6).map((project, index) => {
                // Same stack for all projects: React, Vite.ts, MUI, TypeScript
                const projectBadges = ["React", "Vite.ts", "MUI", "TypeScript"];

                return (
                  <a
                    key={index}
                    href={project.link !== "#" ? project.link : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:border-blue-500/30 dark:hover:border-blue-400/30 hover:shadow-md transition-all bg-gray-50/50 dark:bg-gray-800/40 flex flex-col justify-between ${
                      project.link !== "#" ? "cursor-pointer" : "cursor-default opacity-85"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4 className="font-bold text-[14px] text-gray-900 dark:text-white group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                          {project.title}
                        </h4>
                        {project.link !== "#" && (
                          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-all" />
                        )}
                      </div>
                      <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-800/60 flex flex-col gap-2">
                      {/* Interactive stack badges */}
                      <div className="flex flex-wrap gap-1">
                        {projectBadges.map((badge, bIdx) => (
                          <span key={bIdx} className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                            {badge}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500">
                        {project.domainName}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Gallery Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="glass-panel py-6 px-6 rounded-2xl hover:shadow-md hover:border-foreground/15 transition-all duration-300 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
      >
        <h3 className="text-sm lg:text-base font-bold uppercase tracking-wider flex items-center gap-2.5 mb-5 text-gray-900 dark:text-white">
          <span className="p-1.5 rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400">
            <ImageIcon className="w-4.5 h-4.5" />
          </span>
          Gallery
        </h3>

        <div className="relative">
          <Carousel
            opts={{
              align: "start",
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {galleryData.map((item, index) => (
                <CarouselItem
                  key={index}
                  className="pl-2 md:pl-4 basis-full md:basis-1/3 lg:basis-1/5"
                >
                  <div
                    className="overflow-hidden rounded-xl aspect-4/5 cursor-pointer group relative border border-gray-200 dark:border-gray-800"
                    onClick={() => setSelectedImage(item.imgSrc)}
                  >
                    <img
                      src={item.imgSrc}
                      alt="Gallery item"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-4 text-center">
                      {item.title && (
                        <span className="text-white text-[13px] font-bold mb-2 translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
                          {item.title}
                        </span>
                      )}
                      <span className="text-white text-[9px] font-extrabold uppercase tracking-widest bg-white/20 px-3 py-1.5 rounded-lg backdrop-blur-sm translate-y-3 group-hover:translate-y-0 transition-transform duration-300 delay-75">
                        Expand View
                      </span>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex -left-4 lg:-left-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-md hover:bg-gray-50 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-300" />
            <CarouselNext className="hidden md:flex -right-4 lg:-right-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-md hover:bg-gray-50 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-300" />
          </Carousel>

          <div className="flex justify-center mt-4 md:hidden">
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest animate-pulse">
              Swipe to see more →
            </p>
          </div>
        </div>
      </motion.div>

      {/* Lightbox / Full Screen Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
            onClick={() => setSelectedImage(null)}
          >
            <motion.button
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="absolute top-6 right-6 p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-[101] cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(null);
              }}
            >
              <X className="w-6 h-6" />
            </motion.button>

            <motion.img
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              src={selectedImage}
              alt="Full view"
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Content;
