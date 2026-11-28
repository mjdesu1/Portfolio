import { useId, useRef } from "react";
import { achievementsData } from "../constants/achievements";
import { closeTopLayer } from "@/lib/topLayer";
import { ExternalLink, Trophy } from "lucide-react";

export default function AchievementButton() {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const achievement = achievementsData[0];

  return (
    <div className="relative inline-block">
      <button
        type="button"
        {...({ popoverTarget: popoverId } as Record<string, string>)}
        className="h-10 px-4 border border-border bg-background text-foreground hover:bg-foreground hover:text-background transition-colors flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase cursor-pointer"
      >
        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Achievements</span>
        <span className="text-muted-foreground">[01]</span>
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        {...({ popover: "auto" } as Record<string, string>)}
        className="achievement-popover w-[min(360px,calc(100vw-2rem))] border border-foreground bg-background text-foreground p-5"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground block mb-1">
                {achievement.tag} // {achievement.subtitle}
              </span>
              <h4 className="font-display text-base font-extrabold leading-tight tracking-tight">
                {achievement.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => void closeTopLayer(popoverRef.current)}
              className="font-mono text-[10px] font-bold tracking-[0.15em] uppercase px-2 py-1 border border-border hover:bg-foreground hover:text-background transition-colors cursor-pointer shrink-0"
            >
              [ CLOSE ]
            </button>
          </div>

          {achievement.mediaCoverages && (
            <details className="group border border-border" open>
              <summary className="list-none px-3 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] cursor-pointer flex items-center justify-between bg-surface hover:bg-foreground hover:text-background transition-colors">
                <span>Media Coverage</span>
                <span className="text-[10px]">[{achievement.mediaCoverages.length}]</span>
              </summary>
              <div className="flex flex-col divide-y divide-border border-t border-border">
                {achievement.mediaCoverages.map((media, idx) => (
                  <a
                    key={idx}
                    href={media.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2.5 font-mono text-[11px] hover:bg-foreground hover:text-background transition-colors"
                  >
                    <span className="truncate">{media.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
