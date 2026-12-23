import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { api } from "@/lib/api";
import { FALLBACK_PRODUCTS, hydrateProducts, type Category, type Product } from "@/lib/products";

const CART_STORAGE_KEY = "zyentic.cart.v1";
const WISHLIST_STORAGE_KEY = "zyentic.wishlist.v1";

export type CategoryFilter = "All" | Category;

type CartLine = {
  productId: number;
  quantity: number;
};

export type CartItem = CartLine & {
  product: Product;
  lineTotal: number;
};

type StoreContextValue = {
  products: Product[];
  catalogSource: "fallback" | "api";
  activeCategory: CategoryFilter;
  searchQuery: string;
  visibleProducts: Product[];
  setActiveCategory: (category: CategoryFilter) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (productId: number, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  wishlistIds: number[];
  wishlistProducts: Product[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readStoredCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is { productId: number; quantity: number } =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as { productId?: unknown }).productId === "number" &&
          typeof (item as { quantity?: unknown }).quantity === "number" &&
          (item as { quantity: number }).quantity > 0,
      )
      .map((item) => ({
        productId: item.productId,
        quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
      }));
  } catch {
    return [];
  }
}

function readStoredWishlist(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is number => typeof id === "number");
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [catalogSource, setCatalogSource] = useState<"fallback" | "api">("fallback");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getProducts()
      .then((items) => {
        if (!active || items.length === 0) return;
        setProducts(hydrateProducts(items));
        setCatalogSource("api");
      })
      .catch(() => {
        // Fallback catalog keeps the storefront usable when the API is unreachable.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const storedCart = readStoredCart();
    const storedWishlist = readStoredWishlist();
    if (storedCart.length > 0) setCart(storedCart);
    if (storedWishlist.length > 0) setWishlistIds(storedWishlist);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore quota/storage errors; the in-memory cart remains functional.
    }
  }, [cart, wishlistIds, hydrated]);

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const cartItems = useMemo<CartItem[]>(() => {
    return cart.flatMap((line) => {
      const product = productMap.get(line.productId);
      if (!product) return [];
      return [{ ...line, product, lineTotal: product.price * line.quantity }];
    });
  }, [cart, productMap]);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );
  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.lineTotal, 0),
    [cartItems],
  );

  const visibleProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === "All" || product.category === activeCategory;
      const matchesQuery =
        !query ||
        `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [products, activeCategory, searchQuery]);

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => productMap.get(id))
        .filter((product): product is Product => product !== undefined),
    [wishlistIds, productMap],
  );

  const addToCart = useCallback((productId: number, quantity = 1) => {
    setCart((previous) => {
      const existing = previous.find((line) => line.productId === productId);
      if (existing) {
        return previous.map((line) =>
          line.productId === productId
            ? { ...line, quantity: Math.min(99, line.quantity + quantity) }
            : line,
        );
      }
      return [...previous, { productId, quantity: Math.min(99, Math.max(1, quantity)) }];
    });
    setCartOpen(true);
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setCart((previous) => {
      if (quantity <= 0) {
        return previous.filter((line) => line.productId !== productId);
      }
      return previous.map((line) =>
        line.productId === productId
          ? { ...line, quantity: Math.min(99, Math.floor(quantity)) }
          : line,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((previous) => previous.filter((line) => line.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlistIds((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId],
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const clearFilters = useCallback(() => {
    setActiveCategory("All");
    setSearchQuery("");
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      catalogSource,
      activeCategory,
      searchQuery,
      visibleProducts,
      setActiveCategory,
      setSearchQuery,
      clearFilters,
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      wishlistProducts,
      toggleWishlist,
      isWishlisted,
      cartOpen,
      setCartOpen,
      wishlistOpen,
      setWishlistOpen,
    }),
    [
      products,
      catalogSource,
      activeCategory,
      searchQuery,
      visibleProducts,
      clearFilters,
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      wishlistProducts,
      toggleWishlist,
      isWishlisted,
      cartOpen,
      wishlistOpen,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
}
