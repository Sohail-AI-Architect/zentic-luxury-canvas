import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import { useAuth } from "@/context/AuthContext";
import { useStore, type CategoryFilter } from "@/context/StoreContext";
import { getInitials } from "@/lib/format";

const NAV_ITEMS: { label: string; category: CategoryFilter; hash: string }[] = [
  { label: "New Arrivals", category: "New Arrivals", hash: "trending" },
  { label: "Pret", category: "Luxury Pret", hash: "trending" },
  { label: "Formals", category: "Luxury Formals", hash: "trending" },
  { label: "Fabrics", category: "M.Luxe Fabrics", hash: "trending" },
  { label: "Home", category: "Home Accessories", hash: "trending" },
  { label: "Kids", category: "Kidswear", hash: "trending" },
  { label: "Editorial", category: "All", hash: "lookbook" },
];

export default function Navbar() {
  const { user, status, signOut } = useAuth();
  const navigate = useNavigate();
  const {
    activeCategory,
    searchQuery,
    setActiveCategory,
    setSearchQuery,
    cartCount,
    wishlistIds,
    setCartOpen,
    setWishlistOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountOpen]);

  const goToCollection = (category: CategoryFilter) => {
    setActiveCategory(category);
    setSearchQuery("");
    setMobileMenuOpen(false);
    setAccountOpen(false);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setActiveCategory("All");
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveCategory("All");
    setMobileMenuOpen(false);
    setAccountOpen(false);
    navigate({
      to: "/",
      hash: "trending",
      hashScrollIntoView: { behavior: "smooth" },
    });
  };

  const handleSignOut = () => {
    signOut();
    setAccountOpen(false);
    setMobileMenuOpen(false);
  };

  const firstName = user?.full_name.split(/\s+/)[0] ?? "";

  return (
    <header className="sticky top-0 z-40 border-b border-foreground bg-background">
      <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:h-20 md:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-60 md:hidden"
          >
            {mobileMenuOpen ? (
              <X strokeWidth={1.25} className="h-5 w-5" />
            ) : (
              <Menu strokeWidth={1.25} className="h-5 w-5" />
            )}
          </button>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden w-56 items-center gap-2 border-b border-foreground pb-1 lg:flex"
          >
            <Search strokeWidth={1.25} className="h-4 w-4 shrink-0" aria-hidden="true" />
            <label htmlFor="desktop-search" className="sr-only">
              Search the collection
            </label>
            <input
              id="desktop-search"
              type="search"
              name="search"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search the maison"
              className="w-full bg-transparent text-xs uppercase tracking-[0.2em] outline-none placeholder:text-muted-foreground"
            />
          </form>
        </div>

        <Link
          to="/"
          onClick={() => {
            setMobileMenuOpen(false);
            setAccountOpen(false);
          }}
          aria-label="Zyentic home"
          className="text-center font-serif text-xl font-bold tracking-[0.28em] sm:text-2xl md:text-3xl md:tracking-[0.3em]"
        >
          ZYENTIC
        </Link>

        <div className="flex items-center justify-end gap-3 md:gap-5">
          <button
            type="button"
            aria-label={`Wishlist (${wishlistIds.length} saved)`}
            onClick={() => setWishlistOpen(true)}
            className="relative flex h-8 w-8 items-center justify-center transition-opacity hover:opacity-60"
          >
            <Heart strokeWidth={1.25} className="h-5 w-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center border border-foreground bg-background px-1 text-[9px] tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label={`Shopping bag (${cartCount} items)`}
            onClick={() => setCartOpen(true)}
            className="relative flex h-8 w-8 items-center justify-center transition-opacity hover:opacity-60"
          >
            <ShoppingBag strokeWidth={1.25} className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center border border-foreground bg-background px-1 text-[9px] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {status === "loading" && (
            <span
              aria-label="Restoring session"
              className="h-8 w-8 animate-pulse border border-foreground/30"
            />
          )}

          {status === "anonymous" && (
            <>
              <Link
                to="/signin"
                className="hidden border border-foreground px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors hover:bg-foreground hover:text-background sm:inline-flex"
              >
                Sign In
              </Link>
              <Link
                to="/signin"
                aria-label="Sign In"
                className="flex h-8 w-8 items-center justify-center border border-foreground transition-colors hover:bg-foreground hover:text-background sm:hidden"
              >
                <User strokeWidth={1.25} className="h-4 w-4" />
              </Link>
            </>
          )}

          {status === "authenticated" && user && (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                aria-label={`Account menu for ${user.full_name}`}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
                className="flex items-center gap-2 border border-foreground py-1 pl-1 pr-1.5 transition-colors hover:bg-foreground hover:text-background md:pr-2.5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold tracking-[0.08em] text-background">
                  {getInitials(user.full_name)}
                </span>
                <span className="hidden max-w-24 truncate text-[10px] uppercase tracking-[0.16em] md:inline">
                  {firstName}
                </span>
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-64 border border-foreground bg-background p-4 text-foreground shadow-2xl"
                >
                  <p className="truncate font-serif text-lg">{user.full_name}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
                  <div className="my-4 h-px bg-foreground/20" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-between border border-foreground px-3 py-2.5 text-[10px] uppercase tracking-[0.22em] transition-colors hover:bg-foreground hover:text-background"
                  >
                    Sign Out
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <nav
        aria-label="Primary"
        className="hidden h-10 items-center justify-center gap-6 border-t border-foreground px-4 text-[10px] uppercase tracking-[0.2em] md:flex lg:gap-8 lg:text-[11px] lg:tracking-[0.25em]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.hash === "trending" && item.category !== "All" && activeCategory === item.category;
          return (
            <Link
              key={item.label}
              to="/"
              hash={item.hash}
              hashScrollIntoView={{ behavior: "smooth" }}
              onClick={() => goToCollection(item.category)}
              aria-current={isActive ? "true" : undefined}
              className={`underline-link whitespace-nowrap ${isActive ? "font-semibold" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-foreground bg-background px-4 py-5 md:hidden"
        >
          <form onSubmit={handleSearchSubmit} role="search" className="mb-5">
            <label
              htmlFor="mobile-search"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-muted-foreground"
            >
              Search the maison
            </label>
            <div className="flex border border-foreground">
              <input
                id="mobile-search"
                type="search"
                name="search"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Silk, cashmere, gown…"
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex w-11 items-center justify-center border-l border-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <Search className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </form>

          <nav aria-label="Mobile primary" className="grid grid-cols-2 gap-x-4 gap-y-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to="/"
                hash={item.hash}
                hashScrollIntoView={{ behavior: "smooth" }}
                onClick={() => goToCollection(item.category)}
                className="underline-link w-fit text-[11px] uppercase tracking-[0.2em]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 border-t border-foreground/20 pt-5">
            {user ? (
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
                    {getInitials(user.full_name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn-outline-ink mt-4 w-full"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-fill-ink"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-outline-ink"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <CartDrawer />
      <WishlistDrawer />
    </header>
  );
}
