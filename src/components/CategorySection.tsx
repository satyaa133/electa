import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { CATEGORIES, FOOD_SUBCATEGORIES, MOVIE_SUBCATEGORIES } from "../constants";

interface CategorySectionProps {
  category: string;
  subCategory: string | null;
  onCategoryChange: (cat: string) => void;
  onSubCategoryChange: (sub: string | null) => void;
}

const CategorySection = ({
  category,
  subCategory,
  onCategoryChange,
  onSubCategoryChange,
}: CategorySectionProps) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
      className="mb-7"
    >
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/[0.025] backdrop-blur-xl border border-white/[0.06] rounded-full">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              onCategoryChange(cat.id);
              onSubCategoryChange(null);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-full text-xs md:text-sm font-normal transition-all",
              category === cat.id
                ? "bg-white/[0.1] text-zinc-100 border border-white/[0.12]"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent",
            )}
          >
            <cat.icon size={14} className={cn(category === cat.id ? "text-rose-300" : "text-zinc-500")} />
            {cat.label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {(category === "restaurants" || category === "movies") && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 flex flex-wrap items-center gap-1.5 overflow-hidden"
          >
            {(category === "movies"
              ? MOVIE_SUBCATEGORIES
              : FOOD_SUBCATEGORIES
            ).map((sub) => (
              <button
                key={sub.id}
                onClick={() =>
                  onSubCategoryChange(subCategory === sub.id ? null : sub.id)
                }
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-normal transition-all border",
                  subCategory === sub.id
                    ? "bg-rose-400/15 text-rose-200 border-rose-300/30"
                    : "bg-transparent text-zinc-500 border-white/[0.06] hover:text-zinc-300 hover:border-white/[0.12]",
                )}
              >
                {sub.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default CategorySection;
