import { AnimatePresence, motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";

import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";
import { CATEGORIES } from "@/lib/products";

const TABS = ["All", ...CATEGORIES] as const;

export default function TrendingGrid() {
  const {
    visibleProducts,
    activeCategory,
    setActiveCategory,
    searchQuery,
    clearFilters,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const hasFilters = activeCategory !== "All" || searchQuery.trim().length > 0;

  return (
    <section
      id="trending"
      className="scroll-mt-28 border-t border-foreground px-4 py-16 md:px-8 md:py-24"
    >
      <div className="mb-10 flex flex-col items-center text-center md:mb-14">
        <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
          Most Trending
        </p>
        <h2 className="font-serif text-4xl italic md:text-6xl">The Selection.</h2>
        <p
          className="mt-4 text-xs uppercase tracking-[0.22em] text-muted-foreground"
          aria-live="polite"
        >
          {visibleProducts.length} {visibleProducts.length === 1 ? "piece" : "pieces"}
          {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ""}
        </p>
      </div>

      <div className="mb-10 flex flex-wrap items-center justify-center gap-2 md:mb-14 md:gap-3">
        {TABS.map((tab) => {
          const isActive = tab === activeCategory;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(tab)}
              className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-transparent hover:border-foreground"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {visibleProducts.length === 0 ? (
        <div className="mx-auto max-w-md border border-foreground px-6 py-14 text-center">
          <p className="font-serif text-3xl italic">No pieces found.</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Try a different search or return to the full collection.
          </p>
          <button type="button" className="btn-outline-ink mt-7" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4"
          >
            {visibleProducts.map((product, index) => {
              const saved = isWishlisted(product.id);
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[4/5] overflow-hidden border border-foreground bg-bone">
                    <img
                      src={product.image}
                      alt={product.name}
                      width={800}
                      height={1000}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <button
                      type="button"
                      aria-label={
                        saved
                          ? `Remove ${product.name} from wishlist`
                          : `Save ${product.name} to wishlist`
                      }
                      aria-pressed={saved}
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-foreground bg-background transition-colors duration-300 hover:bg-foreground hover:text-background"
                    >
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={1.25}
                        fill={saved ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Add ${product.name} to bag`}
                      onClick={() => addToCart(product.id)}
                      className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center border border-foreground bg-background transition-colors duration-300 hover:bg-foreground hover:text-background"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.25} />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-1 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                        {product.category}
                      </p>
                      <h3 className="text-sm font-semibold">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {product.description}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-light tabular-nums">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      )}

      {hasFilters && visibleProducts.length > 0 && (
        <div className="mt-14 flex justify-center">
          <button type="button" className="btn-outline-ink" onClick={clearFilters}>
            View all pieces
          </button>
        </div>
      )}
    </section>
  );
}
