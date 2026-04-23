import { ArrowRight, Instagram, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-foreground bg-background">
      <div className="px-4 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-serif text-3xl tracking-[0.2em] mb-4">ZYENTIC</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              A maison of considered objects. Crafted in small editions for a slower wardrobe.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-5">The House</h4>
            <ul className="space-y-3 text-sm">
              {["About", "Atelier", "Sustainability", "Editorial", "Stockists"].map((l) => (
                <li key={l}><a href="#" className="underline-link">{l}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-5">Customer Care</h4>
            <ul className="space-y-3 text-sm">
              {["Shipping", "Returns", "Size Guide", "Care Guide", "Contact"].map((l) => (
                <li key={l}><a href="#" className="underline-link">{l}</a></li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-5">The Letter</h4>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              Field notes, new arrivals and private previews — sent fortnightly.
            </p>
            <form className="flex border border-foreground" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="bg-foreground text-background px-4 transition-colors duration-300 hover:bg-background hover:text-foreground border-l border-foreground"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
              </button>
            </form>
            <div className="flex items-center gap-4 mt-6">
              <a href="#" aria-label="Instagram" className="hover:opacity-60"><Instagram className="w-4 h-4" strokeWidth={1.25} /></a>
              <a href="#" aria-label="Twitter" className="hover:opacity-60"><Twitter className="w-4 h-4" strokeWidth={1.25} /></a>
              <a href="#" aria-label="YouTube" className="hover:opacity-60"><Youtube className="w-4 h-4" strokeWidth={1.25} /></a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-foreground px-4 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.25em]">
        <p>© {new Date().getFullYear()} Zyentic Maison. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="underline-link">Privacy</a>
          <a href="#" className="underline-link">Terms</a>
          <a href="#" className="underline-link">Cookies</a>
        </div>
      </div>
    </footer>
  );
}
