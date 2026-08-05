import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  Bookmark,
  Sparkles,
  LogOut,
  X,
  Upload,
  MessageSquare,
  Activity,
  ThumbsDown,
} from "lucide-react";
import { cn } from "../lib/utils";
import Modal from "./Modal";
import type { UserProfile } from "../types";
import type { Recommendation } from "../services/gemini";

interface ProfileModalProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onSaveProfile: (bio: string, photo: string, prefs: UserProfile["preferences"]) => void;
  onRecClick: (rec: Recommendation) => void;
  onAsk: (rec: Recommendation) => void;
  onRemoveBookmark: (id: string) => void;
  onRemoveActivity: (id: string) => void;
  onLogout: () => void;
}

const ProfileModal = ({
  user,
  isOpen,
  onClose,
  onSaveProfile,
  onRecClick,
  onAsk,
  onRemoveBookmark,
  onRemoveActivity,
  onLogout,
}: ProfileModalProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    bio: user.bio || "",
    profile_photo: user.profile_photo || "",
    preferences: { ...user.preferences },
  });
  const [tagInputs, setTagInputs] = useState({
    genres: "",
    dietary: "",
    interests: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Re-sync form when user data changes externally
  useEffect(() => {
    setEditForm({
      bio: user.bio || "",
      profile_photo: user.profile_photo || "",
      preferences: { ...user.preferences },
    });
  }, [user]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm((prev) => ({
          ...prev,
          profile_photo: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        onClose();
        setIsEditing(false);
      }}
    >
      {user && (
        <div className="flex flex-col bg-transparent min-h-full">
          <div className="h-32 bg-white/5 dark:bg-black/20 flex-shrink-0 relative overflow-hidden backdrop-blur-md border-b border-white/10">
            {user.profile_photo && (
              <img
                src={user.profile_photo}
                alt="Cover"
                className="w-full h-full object-cover opacity-30 blur-sm"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
          <div className="px-8 pb-8 -mt-12">
            <div className="flex items-end justify-between mb-8">
              <div
                className={cn(
                  "w-24 h-24 rounded-[32px] border-4 border-white/20 dark:border-zinc-800/50 shadow-2xl overflow-hidden flex items-center justify-center text-3xl font-bold text-zinc-900 dark:text-white relative bg-white/20 dark:bg-zinc-800/40 backdrop-blur-md",
                  isEditing && "cursor-pointer group",
                )}
                onClick={() => isEditing && fileInputRef.current?.click()}
              >
                {isEditing && (
                  <div className="absolute inset-0 bg-black/50 z-10 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Upload size={20} className="mb-1" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">
                      Upload
                    </span>
                  </div>
                )}
                {editForm.profile_photo && isEditing ? (
                  <img
                    src={editForm.profile_photo}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : user.profile_photo && !isEditing ? (
                  <img
                    src={user.profile_photo}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  user.name[0].toUpperCase()
                )}
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-6 py-2 border border-white/10 dark:border-zinc-700/30 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-md rounded-xl text-sm font-bold hover:bg-white/40 dark:hover:bg-zinc-700/60 transition-all dark:text-white shadow-sm"
              >
                {isEditing ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-6">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
                <div>
                  <label className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 block">
                    Bio
                  </label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bio: e.target.value })
                    }
                    className="w-full p-4 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border border-white/10 dark:border-zinc-700/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all text-sm dark:text-white"
                    rows={3}
                  />
                </div>

                {/* Preferences Editor */}
                <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Edit Preferences
                  </h4>

                  {(["genres", "dietary", "interests"] as const).map(
                    (prefType) => (
                      <div
                        key={prefType}
                        className="bg-white/20 dark:bg-zinc-900/40 backdrop-blur-sm p-4 rounded-2xl border border-white/10 dark:border-zinc-800/50"
                      >
                        <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3 block">
                          {prefType}
                        </label>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {editForm.preferences[prefType].map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-medium flex items-center gap-1 group"
                            >
                              {tag}
                              <button
                                onClick={() =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    preferences: {
                                      ...prev.preferences,
                                      [prefType]: prev.preferences[
                                        prefType
                                      ].filter((t) => t !== tag),
                                    },
                                  }))
                                }
                                className="opacity-50 hover:opacity-100 hover:text-rose-500 transition-colors"
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={tagInputs[prefType]}
                            onChange={(e) =>
                              setTagInputs((prev) => ({
                                ...prev,
                                [prefType]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && tagInputs[prefType].trim()) {
                                e.preventDefault();
                                const newTag = tagInputs[prefType].trim();
                                if (!editForm.preferences[prefType].includes(newTag)) {
                                  setEditForm((prev) => ({
                                    ...prev,
                                    preferences: {
                                      ...prev.preferences,
                                      [prefType]: [
                                        ...prev.preferences[prefType],
                                        newTag,
                                      ],
                                    },
                                  }));
                                }
                                setTagInputs((prev) => ({
                                  ...prev,
                                  [prefType]: "",
                                }));
                              }
                            }}
                            placeholder={`Add ${prefType}... (Press Enter)`}
                            className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-600 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-400 dark:text-white"
                          />
                        </div>
                      </div>
                    ),
                  )}
                </div>

                <button
                  onClick={() => {
                    onSaveProfile(
                      editForm.bio,
                      editForm.profile_photo,
                      editForm.preferences,
                    );
                    setIsEditing(false);
                  }}
                  className="w-full mt-6 py-4 bg-zinc-900/80 dark:bg-white/80 backdrop-blur-md text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-zinc-900 dark:hover:bg-white transition-all shadow-xl border border-white/10 dark:border-zinc-800/50"
                >
                  Save Profile
                </button>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                    {user.name}
                  </h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                    {user.email}
                  </p>
                  <p className="mt-4 text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                    {user.bio}
                  </p>
                </div>

                <div className="space-y-8">
                  <section>
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Heart size={14} /> My Preferences
                    </h4>
                    <div className="space-y-4">
                      {[
                        {
                          key: "genres",
                          label: "Genres",
                          classes:
                            "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30",
                        },
                        {
                          key: "dietary",
                          label: "Dietary",
                          classes:
                            "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30",
                        },
                        {
                          key: "interests",
                          label: "Interests",
                          classes:
                            "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30",
                        },
                      ].map(({ key, label, classes }) => (
                        <div key={key}>
                          <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase mb-2">
                            {label}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {user.preferences[
                              key as keyof typeof user.preferences
                            ].length > 0 ? (
                              user.preferences[
                                key as keyof typeof user.preferences
                              ].map((item) => (
                                <span
                                  key={item}
                                  className={`px-3 py-1 rounded-lg text-xs font-medium ${classes}`}
                                >
                                  {item}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-zinc-400 italic">
                                No {label.toLowerCase()} added.
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Bookmark size={14} /> Saved Bookmarks
                    </h4>
                    {user.bookmarks && user.bookmarks.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {user.bookmarks.map((rec) => (
                          <div
                            key={rec.id}
                            className="group relative flex gap-3 p-3 bg-white/20 dark:bg-zinc-900/40 backdrop-blur-sm rounded-2xl border border-white/10 dark:border-zinc-800/50 hover:bg-white/40 dark:hover:bg-zinc-800/60 transition-all cursor-pointer"
                            onClick={() => onRecClick(rec)}
                          >
                            <div className="w-10 h-10 rounded-xl flex-shrink-0 bg-white/30 dark:bg-zinc-800/40 backdrop-blur-md flex items-center justify-center border border-white/10 dark:border-zinc-700/30">
                              <Sparkles size={16} className="text-zinc-400" />
                            </div>
                            <div className="flex flex-col justify-center overflow-hidden">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
                                {rec.category}
                              </span>
                              <h5 className="font-bold text-sm text-zinc-900 dark:text-white truncate">
                                {rec.title}
                              </h5>
                            </div>
                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAsk(rec);
                                }}
                                className="p-1.5 bg-white dark:bg-zinc-700 rounded-full text-zinc-400 hover:text-rose-500 shadow-sm"
                                title="Ask AI"
                              >
                                <MessageSquare size={12} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveBookmark(rec.id);
                                }}
                                className="p-1.5 bg-white dark:bg-zinc-700 rounded-full text-zinc-400 hover:text-rose-500 shadow-sm"
                                title="Remove bookmark"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700 text-center">
                        <Bookmark
                          size={24}
                          className="mx-auto text-zinc-300 dark:text-zinc-600 mb-2"
                        />
                        <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
                          No saved bookmarks yet
                        </p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                          Click the bookmark icon on any recommendation to save
                          it here.
                        </p>
                      </div>
                    )}
                  </section>

                  {/* My Activity Section */}
                  <section>
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Activity size={14} /> My Activity
                    </h4>
                    {user.activities && user.activities.length > 0 ? (
                      <div className="space-y-3">
                        {user.activities.map((act, i) => (
                          <div
                            key={act.id || i}
                            className="group flex items-center gap-4 p-3 bg-white/10 dark:bg-zinc-900/20 rounded-xl border border-white/5 dark:border-zinc-800/30 hover:bg-white/20 dark:hover:bg-zinc-800/40 transition-all cursor-pointer"
                            onClick={() => act.rec && onRecClick(act.rec)}
                          >
                            <div
                              className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                act.type === "like"
                                  ? "bg-rose-50 dark:bg-rose-900/20"
                                  : "bg-zinc-100 dark:bg-zinc-800",
                              )}
                            >
                              {act.type === "like" ? (
                                <Heart size={12} className="text-rose-500" />
                              ) : (
                                <ThumbsDown
                                  size={12}
                                  className="text-zinc-500"
                                />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                                You {act.type}d{" "}
                                <span className="font-bold text-zinc-900 dark:text-white truncate block sm:inline">
                                  {act.itemTitle}
                                </span>
                              </p>
                              <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest mt-0.5">
                                {act.category} •{" "}
                                {new Date(act.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveActivity(act.id);
                                }}
                                className="p-1.5 text-zinc-400 hover:text-rose-500 bg-white/50 dark:bg-zinc-800 rounded-lg transition-colors"
                                title="Delete activity"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-zinc-500 text-sm italic border border-dashed border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl text-center">
                        No recent activity.
                      </p>
                    )}
                  </section>
                </div>
              </>
            )}

            <div className="mt-12 pt-8 border-t border-zinc-100">
              <button
                onClick={onLogout}
                className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-bold hover:bg-rose-100 transition-all flex items-center justify-center gap-2"
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ProfileModal;
