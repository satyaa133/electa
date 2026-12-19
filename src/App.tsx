import React, { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { ShieldCheck, Zap } from "lucide-react";
import { motion } from "motion/react";
import { askFollowUp } from "./services/gemini";
import type { Recommendation } from "./services/gemini";
import type { UserProfile } from "./types";
import { normalizeTitle } from "./constants";

// Components
import AppBackground from "./components/AppBackground";
import AppHeader from "./components/AppHeader";
import MoodSection from "./components/MoodSection";
import CategorySection from "./components/CategorySection";
import RecommendationsGrid from "./components/RecommendationsGrid";

const AuthPage = lazy(() => import("./components/AuthPage"));
const DetailModal = lazy(() => import("./components/DetailModal"));
const ProfileModal = lazy(() => import("./components/ProfileModal"));
const LocationModal = lazy(() => import("./components/LocationModal"));
const ChatModal = lazy(() => import("./components/ChatModal"));
const LandingPage = lazy(() => import("./components/LandingPage"));

export default function App() {
  // Landing Page State
  const [hasEntered, setHasEntered] = useState(() => {
    return localStorage.getItem("electa_has_entered") === "true";
  });
  // Auth & User
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("electa_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authForm, setAuthForm] = useState({ email: "", password: "", name: "" });
  const [authError, setAuthError] = useState<string | null>(null);
  const [emailFormError, setEmailFormError] = useState<string | null>(null);

  // Discovery State
  const [mood, setMood] = useState<string | null>(null);
  const [customVibe, setCustomVibe] = useState<string>("");
  const [category, setCategory] = useState<string>("movies");
  const [subCategory, setSubCategory] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [apiContext, setApiContext] = useState<{ weather: string; timeOfDay: string } | null>(null);

  // Feedback
  const [likedIds, setLikedIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("electa_liked");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [dislikedIds, setDislikedIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("electa_disliked");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [history, setHistory] = useState<string[]>([]);

  // Location
  const [location, setLocation] = useState<string | null>(() => user?.location || null);
  const [isLocating, setIsLocating] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // Modals
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Chat
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatTarget, setChatTarget] = useState<Recommendation | null>(null);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Cache & CSRF
  const [recCache, setRecCache] = useState<Record<string, Recommendation[]>>(() => {
    try {
      const saved = localStorage.getItem("electa_rec_cache");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [csrfToken, setCsrfToken] = useState<string>("");
  const [toast, setToast] = useState<{ message: string; type: "info" | "error" } | null>(null);

  const showToast = useCallback((message: string, type: "info" | "error" = "info") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Persistence Effects

  useEffect(() => {
    if (user) {
      // Hygiene: deduplicate bookmarks
      const clean = (user.bookmarks || []).filter(
        (b, idx, self) =>
          b && b.title && self.findIndex((t) => t.title === b.title || (t.id && t.id === b.id)) === idx,
      );
      if (clean.length !== (user.bookmarks || []).length) {
        setUser({ ...user, bookmarks: clean });
      }
      localStorage.setItem("electa_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("electa_user");
    }
  }, [user]);

  useEffect(() => { localStorage.setItem("electa_liked", JSON.stringify([...likedIds])); }, [likedIds]);
  useEffect(() => { localStorage.setItem("electa_disliked", JSON.stringify([...dislikedIds])); }, [dislikedIds]);
  useEffect(() => { localStorage.setItem("electa_rec_cache", JSON.stringify(recCache)); }, [recCache]);

  const refreshCsrfToken = useCallback(async () => {
    try {
      const r = await fetch("/api/csrf-token", { credentials: "include" });
      const d = await r.json();
      const token = d.csrfToken || "";
      setCsrfToken(token);
      return token;
    } catch {
      return "";
    }
  }, []);

  useEffect(() => {
    refreshCsrfToken();
  }, [refreshCsrfToken]);

  useEffect(() => { setRefreshCount(0); }, [mood, category, subCategory]);

  // Location Helpers

  const handleSetLocation = (newLoc: string | null) => {
    setLocation(newLoc);
    if (user && newLoc) {
      const updated = { ...user, location: newLoc };
      setUser(updated);
      fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
        credentials: "include",
        body: JSON.stringify({ email: user.email, bio: user.bio, profile_photo: user.profile_photo, preferences: user.preferences, bookmarks: user.bookmarks, location: newLoc }),
      }).catch(() => {});
    }
  };

  const fetchIPLocation = async () => {
    try {
      const res = await fetch("/api/location");
      if (!res.ok) return false;
      const data = await res.json();
      if (data.location) { handleSetLocation(data.location); return true; }
    } catch { }
    return false;
  };

  const requestLocation = (): Promise<string | null> => {
    setIsLocating(true);
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        fetchIPLocation().then((ok) => {
          if (!ok) handleSetLocation("Location not supported");
          setIsLocating(false);
          resolve(null);
        });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
              { headers: { "Accept-Language": "en-US,en;q=0.9" } },
            );
            if (!res.ok) throw new Error("Geocoding error");
            const data = await res.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.suburb || addr.city_district || addr.county || "Unknown Location";
            const state = addr.state || addr.region || "";
            const country = addr.country || "";
            let loc = city;
            if (state) loc += `, ${state}`;
            else if (country) loc += `, ${country}`;
            handleSetLocation(loc);
            resolve(loc);
          } catch {
            const ok = await fetchIPLocation();
            if (!ok) {
              const fallbackLoc = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
              handleSetLocation(fallbackLoc);
              resolve(fallbackLoc);
            } else {
              resolve(null);
            }
          } finally {
            setIsLocating(false);
          }
        },
        async () => {
          const ok = await fetchIPLocation();
          if (!ok) handleSetLocation("Location unavailable");
          setIsLocating(false);
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
      );
    });
  };

  // Backend Sync Helper with silent 401 refresh + toast feedback

  const postUserUpdate = useCallback(
    async (payload: Record<string, unknown>) => {
      const send = (token: string) =>
        fetch("/api/user/update", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-csrf-token": token },
          credentials: "include",
          body: JSON.stringify(payload),
        });

      try {
        let res = await send(csrfToken);
        if (res.status === 401) {
          const refreshRes = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
          if (refreshRes.ok) {
            const newToken = await refreshCsrfToken();
            res = await send(newToken || csrfToken);
          }
        }
        if (!res.ok) {
          if (res.status === 401) {
            showToast("Session expired — please sign in again to save changes", "error");
          } else {
            showToast("Could not sync changes to cloud", "error");
          }
          return null;
        }
        return await res.json();
      } catch {
        showToast("Offline — changes saved locally only", "error");
        return null;
      }
    },
    [csrfToken, refreshCsrfToken, showToast],
  );

  const syncUser = useCallback(
    (updated: UserProfile) => {
      setUser(updated);
      if (user) {
        postUserUpdate(updated as unknown as Record<string, unknown>);
      }
    },
    [user, postUserUpdate],
  );

  // Recommendations

  const handleFetchRecommendations = useCallback(
    async (forceRefresh = false) => {
      if (!mood) return;
      const vibeSlug = customVibe ? `-${customVibe.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "";
      const cacheKey = `${mood}-${category}-${subCategory || "all"}${vibeSlug}`;
      if (!forceRefresh && recCache[cacheKey]) {
        setRecommendations(recCache[cacheKey]);
        setApiError(null);
        return;
      }
      const nextCount = forceRefresh ? refreshCount + 1 : refreshCount;
      if (forceRefresh) setRefreshCount(nextCount);

      const currentRecs = recommendations;
      const updatedHistory = forceRefresh
        ? [...new Set([...history, ...currentRecs.map((r) => r.title)])].slice(-150)
        : history;
      if (forceRefresh) {
        setHistory(updatedHistory);
      }
      setIsLoading(true);
      setRecommendations([]);
      setApiError(null);

      // Ask for location permission only when searching for food/restaurants if not yet determined
      let activeLocation = location;
      const isFoodCategory = category === "restaurants" || category === "food" || category === "restaurant";
      if (isFoodCategory && (!activeLocation || activeLocation.includes("unavailable") || activeLocation.includes("not supported"))) {
        try {
          const resolvedLoc = await requestLocation();
          if (resolvedLoc) {
            activeLocation = resolvedLoc;
          }
        } catch { }
      }

      try {
        const prefs = user
          ? [...(user.preferences?.genres || []), ...(user.preferences?.dietary || []), ...(user.preferences?.interests || [])]
          : [];
        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
          body: JSON.stringify({
            mood, category, subCategory, preferences: prefs,
            history: [...new Set([
              ...Array.from(likedIds),
              ...Array.from(dislikedIds),
              ...(user?.activities?.map((a) => a.itemTitle) || []),
              ...updatedHistory,
            ])].slice(-150),
            location: activeLocation || undefined,
            customVibe: customVibe || undefined,
            userHour: new Date().getHours(),
            refresh: forceRefresh,
            _t: Date.now(),
          }),
        });
        if (!res.ok) {
          let err;
          try { err = await res.json(); } catch { }
          throw new Error(err?.error || "Failed to fetch recommendations");
        }
        const data = await res.json();
        const seen = new Set<string>();
        const recs = (data.recommendations || [])
          .map((r: Recommendation) => ({
            ...r,
            title: r.title || "Recommendation",
            details: r.details || {},
          }))
          .filter((r: Recommendation) => {
            const key = normalizeTitle(r.title);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        setRecommendations(recs);
        setHistory((prev) => [...new Set([...prev, ...recs.map((r: Recommendation) => r.title)])].slice(-150));
        setRecCache((prev) => ({ ...prev, [cacheKey]: recs }));
        if (data.context) setApiContext(data.context);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "";
        setApiError(msg === "RATE_LIMIT" ? "Limit reached." : msg || "Try after few hours");
        setRecommendations([]);
      } finally {
        setIsLoading(false);
      }
    },
    [mood, customVibe, category, subCategory, likedIds, dislikedIds, history, refreshCount, location, user, recCache, csrfToken, recommendations],
  );

  useEffect(() => {
    if (mood) {
      handleFetchRecommendations(false);
    }
  }, [mood, customVibe, category, subCategory]);

  // Background prefetch other non-location categories for the active mood so tab switches are instant
  useEffect(() => {
    if (!mood) return;
    const prefetchCategories = ["movies", "music", "books", "games"].filter((c) => c !== category);
    let cancelled = false;

    const timer = setTimeout(async () => {
      for (const cat of prefetchCategories) {
        if (cancelled) break;
        const key = `${mood}-${cat}-all`;
        if (recCache[key]) continue;
        try {
          const prefs = user
            ? [...(user.preferences?.genres || []), ...(user.preferences?.dietary || []), ...(user.preferences?.interests || [])]
            : [];
          const res = await fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
            body: JSON.stringify({
              mood,
              category: cat,
              subCategory: null,
              preferences: prefs,
              history: Array.from(likedIds).slice(-50),
              userHour: new Date().getHours(),
              refresh: false,
            }),
          });
          if (!res.ok || cancelled) continue;
          const data = await res.json();
          const recs = (data.recommendations || []).map((r: Recommendation) => ({
            ...r,
            title: r.title || "Recommendation",
            details: r.details || {},
          }));
          if (!cancelled && recs.length > 0) {
            setRecCache((prev) => (prev[key] ? prev : { ...prev, [key]: recs }));
          }
        } catch {}
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mood]);

  // Chat

  const handleAsk = (rec: Recommendation) => {
    setChatTarget(rec);
    setChatMessages([]);
    setChatInput("");
    setIsChatOpen(true);
  };

  const handleSendMessage = async () => {
    const questionText = chatInput.trim();
    if (!questionText || !chatTarget || isChatLoading) return;
    const userMsg = { role: "user" as const, content: questionText };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);
    try {
      const answer = await askFollowUp(chatTarget, questionText, chatMessages);
      setChatMessages((prev) => [...prev, { role: "assistant" as const, content: answer }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      const fallback = msg.includes("429")
        ? "API rate limit reached — please wait a moment and try again."
        : "Sorry, Electa encountered an issue. Please try again.";
      setChatMessages((prev) => [...prev, { role: "assistant" as const, content: fallback }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Feedback

  const handleFeedback = async (id: string, type: "like" | "dislike" | "save") => {
    const item = recommendations.find((r) => r.id === id);
    if (!item) return;
    const titleKey = normalizeTitle(item.title);

    if (type === "like") {
      setLikedIds((prev) => { const n = new Set(prev); n.has(titleKey) ? n.delete(titleKey) : n.add(titleKey); return n; });
      setDislikedIds((prev) => { const n = new Set(prev); n.delete(titleKey); return n; });

      if (!likedIds.has(titleKey)) {
        setHistory((h) => [...h, item.title].slice(-5));
        if (user) {
          const newPrefs = { ...user.preferences };
          let toAdd: string[] = [];
          if (item.details?.tags && Array.isArray(item.details.tags)) toAdd = [...item.details.tags];
          else if (item.details?.genres && Array.isArray(item.details.genres)) toAdd = [...(item.details.genres as string[])];
          else if (item.details?.genre) toAdd = typeof item.details.genre === "string" ? item.details.genre.split(",").map((s: string) => s.trim()) : [];
          else if (item.details?.cuisine) toAdd = [item.details.cuisine as string];
          if (toAdd.length > 0) {
            if (["movies", "movie", "music", "books", "book"].includes(item.category)) newPrefs.genres = [...new Set([...(newPrefs.genres || []), ...toAdd])];
            else if (["restaurants", "food", "restaurant"].includes(item.category)) newPrefs.dietary = [...new Set([...(newPrefs.dietary || []), ...toAdd])];
            else newPrefs.interests = [...new Set([...(newPrefs.interests || []), ...toAdd])];
          }
          const newActivities = [
            { id: `${Date.now()}${Math.random().toString(36).substr(2, 9)}`, type: "like", itemTitle: item.title, category: item.category, timestamp: new Date().toISOString(), rec: item },
            ...(user.activities || []),
          ].slice(0, 50);
          syncUser({ ...user, preferences: newPrefs, activities: newActivities });
        }
      } else if (user) {
        syncUser({ ...user, activities: (user.activities || []).filter((a) => normalizeTitle(a.itemTitle) !== titleKey) });
      }
    }

    if (type === "dislike") {
      setDislikedIds((prev) => { const n = new Set(prev); n.has(titleKey) ? n.delete(titleKey) : n.add(titleKey); return n; });
      setLikedIds((prev) => { const n = new Set(prev); n.delete(titleKey); return n; });
      if (!dislikedIds.has(titleKey) && user) {
        const newActivities = [
          { id: `${Date.now()}${Math.random().toString(36).substr(2, 9)}`, type: "dislike", itemTitle: item.title, category: item.category, timestamp: new Date().toISOString(), rec: item },
          ...(user.activities || []).filter((a) => normalizeTitle(a.itemTitle) !== titleKey),
        ].slice(0, 50);
        syncUser({ ...user, activities: newActivities });
      } else if (user) {
        syncUser({ ...user, activities: (user.activities || []).filter((a) => normalizeTitle(a.itemTitle) !== titleKey) });
      }
    }

    if (type === "save" && user) {
      const isBookmarked = user.bookmarks.some((b) => b.id === id || normalizeTitle(b.title) === titleKey);
      const newBookmarks = isBookmarked
        ? user.bookmarks.filter((b) => b.id !== id && normalizeTitle(b.title) !== titleKey)
        : [item, ...user.bookmarks];
      syncUser({ ...user, bookmarks: newBookmarks });
    }
  };

  // Auth

  const ALLOWED_SIGNUP_DOMAINS = new Set([
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "ymail.com",
    "outlook.com", "hotmail.com", "live.com", "msn.com", "icloud.com", "me.com", "mac.com",
    "proton.me", "protonmail.com", "aol.com", "zoho.com", "gmx.com", "mail.com", "yandex.com", "rediffmail.com",
  ]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailFormError(null);
    setAuthError(null);
    const trimmedEmail = authForm.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailFormError("Please enter a valid email address");
      return;
    }
    if (authMode === "signup") {
      const domain = trimmedEmail.split("@")[1]?.toLowerCase();
      if (!domain || !ALLOWED_SIGNUP_DOMAINS.has(domain)) {
        setEmailFormError("Please sign up with Gmail, Yahoo, Outlook, iCloud, Proton, etc.");
        return;
      }
    }
    setIsLoading(true);
    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
        credentials: "include",
        body: JSON.stringify(authForm),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        refreshCsrfToken();
      } else {
        setAuthError(data.error || "Authentication failed");
      }
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: "google" | "github") => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const res = await fetch(`/api/auth/${provider}/url?origin=${encodeURIComponent(window.location.origin)}`);
      if (!res.ok) throw new Error("Failed to get auth URL");
      const { url } = await res.json();
      const w = 500, h = 600;
      const left = window.screenX + (window.outerWidth - w) / 2;
      const top = window.screenY + (window.outerHeight - h) / 2;
      const popup = window.open(url, `${provider}_oauth`, `width=${w},height=${h},left=${left},top=${top}`);
      if (popup) {
        const check = setInterval(() => { if (popup.closed) { clearInterval(check); setIsLoading(false); } }, 500);
      } else {
        // Popup blocked — redirect in the current tab; callback redirects back after login
        window.location.href = url;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setAuthError(`Failed to initiate ${provider} Sign-in: ${msg}`);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const processOAuthPayload = (data: any) => {
      if (!data?.type) return;
      if (data.type === "OAUTH_SUCCESS") {
        setUser(data.user);
        refreshCsrfToken();
        setIsLoading(false);
      } else if (data.type === "OAUTH_ERROR") {
        setAuthError(data.error);
        setIsLoading(false);
      } else if (data.type === "OAUTH_CANCELLED") {
        setAuthError(null);
        setIsLoading(false);
      }
    };

    const handler = (event: MessageEvent) => {
      const isSame = event.origin === window.location.origin;
      const isLocal = event.origin.includes("localhost") && window.location.origin.includes("localhost");
      if (!isSame && !isLocal) return;
      processOAuthPayload(event.data);
    };

    const storageHandler = (event: StorageEvent) => {
      if (event.key === "electa_oauth_result" && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed?.payload) processOAuthPayload(parsed.payload);
        } catch {}
      }
    };

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel("electa_oauth");
      bc.onmessage = (event) => processOAuthPayload(event.data);
    } catch {}

    window.addEventListener("message", handler);
    window.addEventListener("storage", storageHandler);
    return () => {
      window.removeEventListener("message", handler);
      window.removeEventListener("storage", storageHandler);
      if (bc) bc.close();
    };
  }, [refreshCsrfToken]);

  const handleLogout = async () => {
    fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
    localStorage.removeItem("electa_user");
    localStorage.removeItem("electa_has_entered");
    setUser(null);
    setHasEntered(false);
    setMood(null);
    setCustomVibe("");
    setRecommendations([]);
    await refreshCsrfToken();
  };

  const handleUpdateProfile = async (bio: string, photo: string, prefs: UserProfile["preferences"]) => {
    if (!user) return;
    const data = await postUserUpdate({
      email: user.email,
      bio,
      profile_photo: photo,
      preferences: prefs,
      bookmarks: user.bookmarks,
      activities: user.activities || [],
    });
    if (data?.user) {
      setUser(data.user);
      showToast("Profile updated", "info");
    }
  };

  const handleRemoveBookmark = (id: string) => {
    if (!user) return;
    const newBookmarks = user.bookmarks.filter((b) => b.id !== id);
    syncUser({ ...user, bookmarks: newBookmarks });
  };

  const handleRemoveActivity = (actId: string) => {
    if (!user) return;
      const newActivities = (user.activities || []).filter((a) => a.id !== actId);
    syncUser({ ...user, activities: newActivities });
  };

  // Render: Landing Page
  if (!hasEntered) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#05030A]" />}>
        <LandingPage
          onEnter={(mode) => {
            setAuthMode(mode);
            localStorage.setItem("electa_has_entered", "true");
            setHasEntered(true);
          }}
        />
      </Suspense>
    );
  }

  // Render: Auth Screen

  if (!user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950" />}>
        <AuthPage
          authMode={authMode}
          setAuthMode={setAuthMode}
          authForm={authForm}
          setAuthForm={setAuthForm}
          authError={authError}
          emailFormError={emailFormError}
          setEmailFormError={setEmailFormError}
          isLoading={isLoading}
          handleAuth={handleAuth}
          handleOAuthSignIn={handleOAuthSignIn}
          onBackToLanding={() => {
            localStorage.removeItem("electa_has_entered");
            setHasEntered(false);
          }}
        />
      </Suspense>
    );
  }

  // Render: Main App

  return (
    <div className="min-h-screen bg-[#FAFAFC] dark:bg-[#030206] text-zinc-900 dark:text-white font-sans overflow-x-hidden relative">
      <AppBackground />

      <AppHeader
        user={user}
        location={location}
        isLocating={isLocating}
        apiContext={apiContext}
        mood={mood}
        isLoading={isLoading}
        onRefresh={() => handleFetchRecommendations(true)}
        onLocationClick={() => setShowLocationModal(true)}
        onRefreshLocation={requestLocation}
        onProfileOpen={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
        onLogoClick={() => {
          localStorage.removeItem("electa_has_entered");
          setHasEntered(false);
        }}
      />

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-7xl mx-auto px-4 md:px-6 pt-2 pb-8 md:pt-4 md:pb-12"
      >
        <MoodSection
          mood={mood}
          onMoodSelect={setMood}
          customVibe={customVibe}
          onCustomVibeApply={(vibe) => {
            setCustomVibe(vibe);
            if (!mood && vibe) setMood("relaxed");
          }}
          isLoading={isLoading}
          apiContext={apiContext}
          onRefresh={() => handleFetchRecommendations(true)}
        />

        <CategorySection
          category={category}
          subCategory={subCategory}
          onCategoryChange={(cat) => { setCategory(cat); setApiError(null); }}
          onSubCategoryChange={setSubCategory}
        />

        <RecommendationsGrid
          isLoading={isLoading}
          mood={mood}
          apiError={apiError}
          recommendations={recommendations}
          likedIds={likedIds}
          dislikedIds={dislikedIds}
          user={user}
          onRecClick={setSelectedRec}
          onFeedback={handleFeedback}
          onAsk={handleAsk}
          onRetry={() => handleFetchRecommendations(true)}
        />
      </motion.main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-zinc-100 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-8 text-zinc-400 text-xs font-medium uppercase tracking-widest">
        <div className="flex items-center gap-6">
          <span>© 2026 Electa</span>
          <span className="w-1 h-1 rounded-full bg-zinc-200 dark:bg-zinc-700" />
          <span>Powered by Gemini 3.0</span>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} /> Privacy First
          </div>
          <div className="flex items-center gap-2">
            <Zap size={14} /> Real-time Inference
          </div>
        </div>
      </footer>

      {/* Modals */}
      <Suspense fallback={null}>
        {selectedRec && (
          <DetailModal selectedRec={selectedRec} onClose={() => setSelectedRec(null)} />
        )}

        {isProfileOpen && (
          <ProfileModal
            user={user}
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            onSaveProfile={handleUpdateProfile}
            onRecClick={setSelectedRec}
            onAsk={handleAsk}
            onRemoveBookmark={handleRemoveBookmark}
            onRemoveActivity={handleRemoveActivity}
            onLogout={handleLogout}
          />
        )}

        {showLocationModal && (
          <LocationModal
            isOpen={showLocationModal}
            onClose={() => setShowLocationModal(false)}
            onSaveLocation={handleSetLocation}
            onRequestLocation={requestLocation}
          />
        )}

        {isChatOpen && (
          <ChatModal
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            chatTarget={chatTarget}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            isChatLoading={isChatLoading}
            onSendMessage={handleSendMessage}
          />
        )}
      </Suspense>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl backdrop-blur-xl border transition-all ${
            toast.type === "error"
              ? "bg-rose-500/90 text-white border-rose-400/50"
              : "bg-zinc-900/90 dark:bg-white/90 text-white dark:text-zinc-900 border-white/10"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
