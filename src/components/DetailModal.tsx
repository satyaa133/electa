import { ExternalLink, MapPin, Star, Sparkles } from "lucide-react";
import Modal from "./Modal";
import type { Recommendation } from "../services/gemini";

interface DetailModalProps {
  selectedRec: Recommendation | null;
  onClose: () => void;
}

const DetailModal = ({ selectedRec, onClose }: DetailModalProps) => {
  return (
    <Modal isOpen={!!selectedRec} onClose={onClose} zIndex={70}>
      {selectedRec && (
        <div className="flex flex-col bg-transparent min-h-full">
          <div className="h-32 flex-shrink-0 relative bg-white/5 dark:bg-black/20 flex items-center px-8 backdrop-blur-md border-b border-white/10">
            <div>
              <span className="px-3 py-1 bg-rose-500/20 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 border border-rose-500/30 mb-3 inline-block">
                {selectedRec.category}
              </span>
              <h2 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
                {selectedRec.title}
              </h2>
            </div>
          </div>
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {selectedRec.details?.rating && (
                  <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-500/10 dark:bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/20">
                    <Star size={18} fill="currentColor" />{" "}
                    {selectedRec.details.rating}
                  </div>
                )}
                {selectedRec.details?.year && (
                  <span className="text-zinc-400 dark:text-zinc-500 text-sm font-medium">
                    {selectedRec.details.year}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-8">
              <section>
                <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
                  Overview
                </h4>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {selectedRec.description}
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section>
                  <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
                    AI Reasoning
                  </h4>
                  <div className="p-4 bg-white/40 dark:bg-zinc-900/60 border border-white/10 dark:border-zinc-800/50 rounded-2xl text-sm text-zinc-600 dark:text-zinc-400 italic backdrop-blur-sm">
                    "{selectedRec.reason}"
                  </div>
                </section>
                {selectedRec.details?.tags &&
                  selectedRec.details.tags.length > 0 && (
                    <section>
                      <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
                        Tags
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedRec.details.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 bg-white/30 dark:bg-zinc-800/40 backdrop-blur-md border border-white/10 dark:border-zinc-700/30 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
              </div>

              {selectedRec.category === "Food" &&
                selectedRec.details?.address && (
                  <section>
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
                      Location
                    </h4>
                    <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400 bg-white/20 dark:bg-zinc-900/40 p-4 rounded-2xl border border-white/10 dark:border-zinc-800/50 backdrop-blur-sm">
                      <MapPin size={18} className="text-rose-500" />
                      {selectedRec.details.address}
                    </div>
                  </section>
                )}
            </div>

            <div className="flex items-center gap-4 mt-12 pt-8 border-t border-white/10 dark:border-zinc-800/50">
              <button
                onClick={() =>
                  window.open(
                    `https://www.google.com/search?q=${encodeURIComponent(selectedRec.title)}`,
                    "_blank",
                  )
                }
                className="flex-1 py-4 bg-rose-500/90 dark:bg-rose-500/80 backdrop-blur-md text-white rounded-[24px] font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-rose-500/20 border border-rose-400/20"
              >
                Explore Now <ExternalLink size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default DetailModal;
