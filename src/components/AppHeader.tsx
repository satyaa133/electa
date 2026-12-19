import { Loader2, MapPin, LogOut, Zap } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import type { UserProfile } from "../types";
import logoIcon from "../assets/logo-icon.png";

interface AppHeaderProps {
  user: UserProfile;
  location: string | null;
  isLocating: boolean;
  apiContext: { weather: string; timeOfDay: string } | null;
  mood: string | null;
  isLoading: boolean;
  onRefresh: () => void;
  onLocationClick: () => void;
  onRefreshLocation: () => void;
  onProfileOpen: () => void;
  onLogout: () => void;
  onLogoClick?: () => void;
}

const AppHeader = ({
  user,
  location,
  isLocating,
  onLocationClick,
  onRefreshLocation,
  onProfileOpen,
  onLogout,
  onLogoClick,
}: AppHeaderProps) => {
  return (
    <header className="sticky top-0 z-30 px-4 md:px-6 pt-3 pb-2 transition-all">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto flex items-center justify-between bg-white/65 dark:bg-zinc-900/65 backdrop-blur-xl border border-white/30 dark:border-zinc-800/60 rounded-full px-4 md:px-6 py-2 shadow-lg shadow-zinc-200/20 dark:shadow-black/30"
      >
        <div className="flex items-center gap-3">
          <img
            src={logoIcon}
            alt="Electa Logo"
            className="h-10 md:h-12 w-auto drop-shadow-sm hover:scale-105 transition-transform cursor-pointer"
            onClick={onLogoClick}
          />
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          {isLocating ? (
            <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 rounded-full border border-zinc-100 dark:border-zinc-700">
              <Loader2 size={12} className="animate-spin" /> Locating...
            </div>
          ) : (
            <div className="flex items-center gap-2 md:gap-3 pl-3 md:pl-6 border-l border-white/5">
              <div className="flex items-center gap-2">
                <button
                  onClick={onLocationClick}
                  className="flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 dark:border-zinc-700/30 hover:bg-white/40 dark:hover:bg-zinc-700/60 transition-all group"
                  title="Click to set location manually"
                >
                  <MapPin
                    size={12}
                    className={cn(
                      "transition-colors",
                      location && !location.includes("unavailable")
                        ? "text-rose-500"
                        : "text-zinc-400 dark:text-zinc-500",
                    )}
                  />
                  <span className="inline truncate max-w-[100px] md:max-w-[150px]">
                    {location || "Set Location"}
                  </span>
                </button>
                <button
                  onClick={onRefreshLocation}
                  className="p-1.5 text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-white/20 dark:hover:bg-zinc-800/40 backdrop-blur-sm rounded-full transition-all border border-transparent hover:border-white/10"
                  title="Refresh automatic location"
                >
                  <Zap
                    size={14}
                    className={cn(
                      isLocating
                        ? "animate-pulse text-amber-500"
                        : "text-zinc-400 dark:text-zinc-500",
                    )}
                  />
                </button>
              </div>

              <button
                onClick={onProfileOpen}
                className="w-10 h-10 rounded-full bg-white/20 dark:bg-zinc-800/40 backdrop-blur-md border border-white/10 dark:border-zinc-700/30 flex items-center justify-center text-zinc-600 dark:text-zinc-400 font-bold shadow-sm hover:bg-white/40 dark:hover:bg-zinc-700/60 transition-all overflow-hidden"
              >
                {user?.profile_photo ? (
                  <img
                    src={user.profile_photo}
                    alt={user?.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  (user?.name || "U").charAt(0).toUpperCase()
                )}
              </button>

              <button
                onClick={onLogout}
                className="p-2.5 rounded-full text-zinc-500 dark:text-zinc-400 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-md border border-white/10 dark:border-zinc-700/30 hover:bg-white/40 dark:hover:bg-zinc-700/60 hover:text-rose-500 dark:hover:text-rose-400 transition-all shadow-sm"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </header>
  );
};

export default AppHeader;
