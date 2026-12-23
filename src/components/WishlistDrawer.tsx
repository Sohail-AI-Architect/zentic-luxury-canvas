import { ShoppingBag, Trash2 } from "lucide-react";

import Drawer from "@/components/Drawer";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";

export default function WishlistDrawer() {
  const { wishlistProducts, wishlistOpen, setWishlistOpen, toggleWishlist, addToCart } = useStore();

  const handleClose = () => setWishlistOpen(false);

  const handleAdd = (productId: number) => {
    setWishlistOpen(false);
    addToCart(productId);
  };

  return (
    <Drawer open={wishlistOpen} onClose={handleClose} title="Your Wishlist">
      {wishlistProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="font-serif text-2xl italic">Nothing saved yet.</p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Tap the heart on any piece to keep it close for later.
          </p>
          <button type="button" className="btn-outline-ink mt-8" onClick={handleClose}>
            Continue exploring
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            {wishlistProducts.length} saved {wishlistProducts.length === 1 ? "piece" : "pieces"}
          </p>
          <ul className="divide-y divide-foreground/20 border-y border-foreground/20">
            {wishlistProducts.map((product) => (
              <li key={product.id} className="flex gap-4 py-4">
                <img
                  src={product.image}
                  alt={product.name}
                  width={80}
                  height={100}
                  loading="lazy"
                  className="h-24 w-20 shrink-0 border border-foreground object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                        {product.category}
                      </p>
                      <h3 className="mt-1 truncate text-sm font-semibold">{product.name}</h3>
                      <p className="mt-1 text-sm tabular-nums">{formatPrice(product.price)}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name} from wishlist`}
                      onClick={() => toggleWishlist(product.id)}
                      className="p-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(product.id)}
                    className="btn-outline-ink mt-3 w-full"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Add to bag
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Drawer>
  );
}
