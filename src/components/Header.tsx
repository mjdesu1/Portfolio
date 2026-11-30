import { useState } from "react";
import ProfileImage from "../assets/images/profile.png";
import { ReactComponent as VerifiedCheck } from "../assets/svg/verified-check.svg";
import { ArrowUpRight, FileText } from "lucide-react";

export default function Header() {
  const [showResumeNotice, setShowResumeNotice] = useState(false);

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
        </div>
        <div className="flex items-center gap-1.5 text-foreground font-bold">
          <VerifiedCheck className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>VERIFIED DEVELOPER</span>
        </div>
      </div>

      {/* Monumental Display Masthead */}
      <div className="py-8 lg:py-10">
        <h1 className="font-display text-[clamp(1.5rem,5.4vw,3.75rem)] font-extrabold uppercase tracking-[-0.035em] leading-[0.94] text-foreground">
          Michael Joshua
          <span className="block">B. Paloa</span>
        </h1>
      </div>

      {/* Asymmetric Portrait + Role Manifesto Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-6 border-t border-border/60 items-start">
        {/* Monochrome Architectural Portrait */}
        <div
          className="sm:col-span-4 lg:col-span-3 relative aspect-square max-w-[168px] w-full border border-border bg-surface overflow-hidden"
        >
          <img
            src={ProfileImage}
            alt="Michael Joshua B. Paloa"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-background/90 border border-border font-mono text-[8px] tracking-[0.2em] uppercase"
          >
            ID.01
          </span>
        </div>

        {/* Manifesto & Stark Actions */}
        <div className="sm:col-span-8 lg:col-span-9 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-foreground">
              Front-End Developer <span className="text-muted-foreground">/</span> Web Developer
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
              Entrepreneur, CIO, and Co-Founder at{" "}
              <span className="text-foreground font-semibold">Grit Golfers LLC</span>, based in
              Fort Wayne, Indiana, USA, building innovative solutions and growing businesses across
              the golf industry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowResumeNotice((visible) => !visible)}
              aria-expanded={showResumeNotice}
              className="h-10 px-5 bg-foreground text-background hover:bg-background hover:text-foreground border border-foreground transition-colors flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {showResumeNotice && (
              <p className="basis-full font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground" role="status">
                Resume access is exclusive to prospective business partners.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 pt-5 border-t border-border/60">
        <div className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Business Partners
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-border divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="h-24 px-5 flex items-center justify-center gap-3" aria-label="Freya">
            <img
              src="https://www.freyamedsolutions.com/assets/freyalogo-CugQEJSp.png"
              alt="Freya"
              className="max-h-14 max-w-[170px] w-auto object-contain"
            />
          </div>
          <div
            className="h-24 px-5 flex flex-col items-center justify-center gap-1"
            aria-label="Grit Golfers LLC"
          >
            <img
              src="https://gpgfc.onrender.com/assets/cursor1-DNLFl4Mp.png"
              alt="Grit Golfers LLC"
              className="max-h-12 max-w-[170px] w-auto object-contain"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
              Grit Golfers LLC
            </span>
          </div>
          <div
            className="h-24 px-5 flex flex-col items-center justify-center gap-1"
            aria-label="Nextec"
          >
            <img
              src="https://gpgfc.onrender.com/assets/nextec-D19jMPhe.jpg"
              alt="Nextec"
              className="max-h-12 max-w-[170px] w-auto object-contain"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">Nextec</span>
          </div>
        </div>
      </div>
    </header>
  );
}
