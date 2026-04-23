import { Menu, Search, Heart, User, ShoppingBag } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [q, setQ] = useState("");
  return (
    <header className="bg-background border-b border-foreground sticky top-0 z-40">
      <div className="grid grid-cols-3 items-center px-4 md:px-8 h-16 md:h-20">
        {/* Left */}
        <div className="flex items-center gap-4 md:gap-8">
          <button aria-label="Menu" className="hover:opacity-60 transition-opacity">
            <Menu strokeWidth={1.25} className="w-5 h-5" />
          </button>
          <div className="hidden md:flex items-center gap-2 border-b border-foreground pb-1 w-56">
            <Search strokeWidth={1.25} className="w-4 h-4" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the maison"
              className="bg-transparent outline-none text-xs uppercase tracking-[0.2em] placeholder:text-muted-foreground w-full"
            />
          </div>
        </div>

        {/* Center brand */}
        <a href="/" className="text-center font-serif text-2xl md:text-3xl font-bold tracking-[0.3em]">
          ZYENTIC
        </a>

        {/* Right */}
        <div className="flex items-center justify-end gap-5 md:gap-7">
          <button aria-label="Wishlist" className="hover:opacity-60 transition-opacity">
            <Heart strokeWidth={1.25} className="w-5 h-5" />
          </button>
          <button aria-label="Account" className="hover:opacity-60 transition-opacity hidden sm:block">
            <User strokeWidth={1.25} className="w-5 h-5" />
          </button>
          <button aria-label="Cart" className="relative hover:opacity-60 transition-opacity">
            <ShoppingBag strokeWidth={1.25} className="w-5 h-5" />
            <span className="absolute -top-2 -right-3 text-[10px] border border-foreground w-4 h-4 flex items-center justify-center">
              2
            </span>
          </button>
        </div>
      </div>

      {/* Sub nav */}
      <nav className="hidden md:flex items-center justify-center gap-10 border-t border-foreground h-11 text-[11px] uppercase tracking-[0.25em]">
        {["New Arrivals", "Pret", "Formals", "Fabrics", "Home", "Kids", "Editorial"].map((l) => (
          <a key={l} href="#" className="underline-link">
            {l}
          </a>
        ))}
      </nav>
    </header>
  );
}
