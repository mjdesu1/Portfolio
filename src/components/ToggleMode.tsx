import { useTheme } from "@/hooks/use-theme";

export default function ToggleMode() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Polarity: Black / White (Switch to W/B)" : "Polarity: White / Black (Switch to B/W)"}
      className="h-9 px-2.5 border border-border bg-background text-foreground hover:bg-foreground hover:text-background transition-colors flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase cursor-pointer"
    >
      <span
        aria-hidden="true"
        className="inline-block w-3 h-3 rounded-full border border-current"
        style={{
          background: isDark
            ? "linear-gradient(90deg, currentColor 50%, transparent 50%)"
            : "linear-gradient(90deg, transparent 50%, currentColor 50%)",
        }}
      />
      <span>{isDark ? "B/W" : "W/B"}</span>
    </button>
  );
}
