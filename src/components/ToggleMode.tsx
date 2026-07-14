import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

const ToggleMode = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="absolute right-4 sm:right-10 lg:right-16 top-4 sm:top-8 lg:top-12 z-50">
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="w-11 h-11 rounded-2xl glass-panel flex items-center justify-center cursor-pointer hover:border-foreground/30 hover:shadow-md active:scale-95 transition-all duration-300 relative overflow-hidden"
        aria-label="Toggle theme"
      >
        <motion.div
          initial={false}
          animate={{ rotate: isDark ? 90 : 0, scale: isDark ? 0 : 1 }}
          transition={{ duration: 0.35, ease: "backOut" }}
          className="absolute text-amber-500"
        >
          <Sun className="w-5 h-5 fill-amber-500/20" />
        </motion.div>
        <motion.div
          initial={false}
          animate={{ rotate: isDark ? 0 : -90, scale: isDark ? 1 : 0 }}
          transition={{ duration: 0.35, ease: "backOut" }}
          className="absolute text-violet-400"
        >
          <Moon className="w-5 h-5 fill-violet-400/20" />
        </motion.div>
      </button>
    </div>
  );
};

export default ToggleMode;
