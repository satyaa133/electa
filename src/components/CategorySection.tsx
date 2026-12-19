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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="mb-10"
    >
      <div className="mb-4">
        <h3 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-white">
          Select a Category
        </h3>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              onCategoryChange(cat.id);
              onSubCategoryChange(null);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 rounded-2xl text-xs md:text-sm font-bold transition-all",
              category === cat.id
                ? "bg-rose-500/20 backdrop-blur-xl text-rose-600 dark:text-rose-400 border border-rose-500/30 shadow-xl shadow-rose-500/10"
                : "bg-white/30 dark:bg-zinc-800/30 backdrop-blur-md text-zinc-500 dark:text-zinc-400 border border-white/10 dark:border-zinc-700/20 hover:bg-white/50 dark:hover:bg-zinc-800/50",
            )}
          >
            <cat.icon size={16} />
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
            className="mt-6 flex flex-wrap items-center gap-3"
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
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                  subCategory === sub.id
                    ? "bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-200 dark:shadow-emerald-900/10"
                    : "bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-100 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700",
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
