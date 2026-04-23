import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/products";

const TABS: ("All" | Category)[] = ["All", ...CATEGORIES];

export default function TrendingGrid() {
  const [active, setActive] = useState<(typeof TABS)[number]>("All");
  const items = active === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === active);

  return (
    <section id="trending" className="border-t border-foreground px-4 md:px-8 py-16 md:py-24">
      <div className="flex flex-col items-center text-center mb-10 md:mb-14">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-3">Most Trending</p>
        <h2 className="font-serif text-4xl md:text-6xl italic">The Selection.</h2>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mb-10 md:mb-14">
        {TABS.map((t) => {
          const isActive = t === active;
          return (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={`text-[11px] uppercase tracking-[0.2em] px-4 py-2 border transition-colors duration-300 ${
                isActive
                  ? "bg-foreground text-background border-foreground"
                  : "border-transparent hover:border-foreground"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {items.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group"
            >
              <div className="relative border border-foreground overflow-hidden aspect-[4/5] bg-bone">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <button
                  aria-label={`Add ${p.name}`}
                  className="absolute bottom-3 right-3 w-10 h-10 border border-foreground bg-background flex items-center justify-center transition-colors duration-300 hover:bg-foreground hover:text-background"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.25} />
                </button>
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1">{p.category}</p>
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                </div>
                <p className="text-sm font-light tabular-nums">${p.price}</p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center mt-14">
        <a href="#" className="btn-outline-ink">View All Pieces</a>
      </div>
    </section>
  );
}
