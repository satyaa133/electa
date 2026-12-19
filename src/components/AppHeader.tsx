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
    <header className="sticky top-0 z-30 px-4 md:px-8 py-3 bg-[#FAFAFC]/60 dark:bg-[#030206]/75 backdrop-blur-xl border-b border-zinc-200/40 dark:border-white/5 transition-all">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto flex items-center justify-between gap-4"
      >
        <img
          src={logoIcon}
          alt="Electa Logo"
          className="h-20 md:h-24 w-auto drop-shadow-sm hover:scale-105 transition-transform cursor-pointer origin-left"
          onClick={onLogoClick}
        />

        <div className="flex items-center gap-2.5 md:gap-3">
          <div className="flex items-center bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-800/80 rounded-full p-1 shadow-sm">
            <button
              onClick={onLocationClick}
              className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 px-3 py-1.5 rounded-full hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80 transition-colors"
              title="Click to set location manually"
            >
              {isLocating ? (
                <Loader2 size={13} className="animate-spin text-rose-500" />
              ) : (
                <MapPin
                  size={13}
                  className={cn(
                    location && !location.includes("unavailable")
                      ? "text-rose-500"
                      : "text-zinc-400 dark:text-zinc-500",
                  )}
                />
              )}
              <span className="truncate max-w-[90px] md:max-w-[150px]">
                {isLocating ? "Locating..." : location || "Set Location"}
              </span>
            </button>
            <button
              onClick={onRefreshLocation}
              className="p-1.5 text-zinc-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 rounded-full transition-colors"
              title="Refresh automatic location"
            >
              <Zap size={13} className={cn(isLocating && "animate-pulse text-amber-500")} />
            </button>
          </div>

          <button
            onClick={onProfileOpen}
            className="w-10 h-10 rounded-full bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-center text-zinc-700 dark:text-zinc-300 font-bold shadow-sm hover:ring-2 hover:ring-rose-500/30 transition-all overflow-hidden"
            title="Profile & Saved"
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
            className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-500 dark:text-zinc-400 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-800/80 hover:text-rose-500 dark:hover:text-rose-400 transition-colors shadow-sm"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </motion.div>
    </header>
  );
};

export default AppHeader;
