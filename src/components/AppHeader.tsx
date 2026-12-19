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
    <header className="sticky top-0 z-30 px-4 md:px-8 py-3 bg-[#060608]/75 backdrop-blur-xl border-b border-white/[0.05] transition-all">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-6xl mx-auto flex items-center justify-between gap-4"
      >
        <img
          src={logoIcon}
          alt="Electa Logo"
          className="h-20 md:h-24 w-auto opacity-95 hover:opacity-100 transition-opacity cursor-pointer origin-left"
          onClick={onLogoClick}
        />

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/[0.03] border border-white/[0.07] rounded-full px-1 py-0.5">
            <button
              onClick={onLocationClick}
              className="flex items-center gap-1.5 text-xs font-normal text-zinc-300 px-2.5 py-1.5 rounded-full hover:text-white transition-colors"
              title="Set location"
            >
              {isLocating ? (
                <Loader2 size={12} className="animate-spin text-rose-300" />
              ) : (
                <MapPin
                  size={12}
                  className={cn(
                    location && !location.includes("unavailable")
                      ? "text-rose-300/90"
                      : "text-zinc-500",
                  )}
                />
              )}
              <span className="truncate max-w-[90px] md:max-w-[140px]">
                {isLocating ? "Locating..." : location || "Location"}
              </span>
            </button>
            <button
              onClick={onRefreshLocation}
              className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded-full transition-colors"
              title="Detect location"
            >
              <Zap size={12} className={cn(isLocating && "animate-pulse text-amber-300")} />
            </button>
          </div>

          <button
            onClick={onProfileOpen}
            className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-xs font-medium text-zinc-300 hover:border-white/20 transition-all overflow-hidden"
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
            className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 bg-white/[0.03] border border-white/[0.07] hover:text-rose-300 hover:border-white/15 transition-colors"
            title="Logout"
          >
            <LogOut size={14} />
          </button>
        </div>
      </motion.div>
    </header>
  );
};

export default AppHeader;
