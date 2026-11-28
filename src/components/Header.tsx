import { useState } from "react";
import ProfileImage from "../assets/images/profile.png";
import ProfileImageHover from "../assets/images/profile1.png";
import { ReactComponent as VerifiedCheck } from "../assets/svg/verified-check.svg";
import { ReactComponent as Location } from "../assets/svg/location.svg";
import { personalLinks } from "../constants/personal";
import AchievementButton from "./AchievementButton";
import { ArrowUpRight, FileText, Award } from "lucide-react";

export default function Header() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <header
      id="origin"
      data-chapter="0"
      className="w-full border-b border-border px-6 sm:px-10 lg:px-12 pt-10 pb-12"
    >
      {/* Eyebrow Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-border/60 font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="font-bold text-foreground">00 // HOME</span>
          <span>—</span>
          <Location className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" />
          <span>Libertad, Bunawan, Agusan del Sur, PH</span>
        </div>
        <div className="flex items-center gap-1.5 text-foreground font-bold">
          <VerifiedCheck className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>VERIFIED DEVELOPER</span>
        </div>
      </div>

      {/* Monumental Display Masthead */}
      <div className="py-8 lg:py-10">
        <h1 className="font-display text-[clamp(2.6rem,6.4vw,5.4rem)] font-extrabold uppercase tracking-[-0.045em] leading-[0.88] text-foreground">
          Michael Joshua
          <span className="block">B. Paloa</span>
        </h1>
      </div>

      {/* Asymmetric Portrait + Role Manifesto Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-6 border-t border-border/60 items-start">
        {/* Monochrome Architectural Portrait */}
        <div
          className="sm:col-span-4 lg:col-span-3 relative aspect-square max-w-[168px] w-full border border-border bg-surface overflow-hidden group cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
        >
          <img
            src={ProfileImage}
            alt="Michael Joshua B. Paloa"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
              isHovered ? "opacity-0 scale-105" : "opacity-100 scale-100"
            }`}
          />
          <img
            src={ProfileImageHover}
            alt="Michael Joshua B. Paloa alternate portrait"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
              isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-background/90 border border-border font-mono text-[8px] tracking-[0.2em] uppercase"
          >
            {isHovered ? "ALT.02" : "ID.01"}
          </span>
        </div>

        {/* Manifesto & Stark Actions */}
        <div className="sm:col-span-8 lg:col-span-9 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-foreground">
              Front-End Developer <span className="text-muted-foreground">/</span> Web Developer
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
              BS Information Technology undergraduate &amp; CIO / Co-Founder at{" "}
              <span className="text-foreground font-semibold">Grit Golfers LLC</span>, engineering
              monochrome-grade digital architecture and production systems for{" "}
              <span className="text-foreground font-semibold">Freya Trading Incorporated</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={personalLinks.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-5 bg-foreground text-background hover:bg-background hover:text-foreground border border-foreground transition-colors flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <a
              href="#chronicle"
              className="h-10 px-4 border border-border bg-background text-foreground hover:bg-foreground hover:text-background transition-colors flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase"
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Certificates</span>
            </a>

            <AchievementButton />
          </div>
        </div>
      </div>
    </header>
  );
}
