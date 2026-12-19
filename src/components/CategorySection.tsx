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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
      className="mb-8"
    >
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-800/70 rounded-2xl shadow-sm">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              onCategoryChange(cat.id);
              onSubCategoryChange(null);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all",
              category === cat.id
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-zinc-800/60",
            )}
          >
            <cat.icon size={15} />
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
            className="mt-3 flex flex-wrap items-center gap-2"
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
                  "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
                  subCategory === sub.id
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                    : "bg-white/40 dark:bg-zinc-900/40 text-zinc-500 dark:text-zinc-400 border-zinc-200/60 dark:border-zinc-800/60 hover:bg-white/70 dark:hover:bg-zinc-800/60",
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
