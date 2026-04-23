import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import home from "@/assets/cat-home.jpg";
import kids from "@/assets/cat-kids.jpg";
import formal from "@/assets/cat-formal.jpg";
import pret from "@/assets/cat-pret.jpg";
import fabric from "@/assets/cat-fabric.jpg";
import unstitched from "@/assets/cat-unstitched.jpg";
import g1 from "@/assets/gallery-1.jpg";

const CARDS = [
  { title: "New Arrivals", count: "32 pieces", image: g1 },
  { title: "Luxury Pret", count: "48 pieces", image: pret },
  { title: "Luxury Formals", count: "21 pieces", image: formal },
  { title: "Home Accessories", count: "67 pieces", image: home },
  { title: "Kidswear", count: "29 pieces", image: kids },
  { title: "M.Luxe Fabrics", count: "54 pieces", image: fabric },
  { title: "Unstitched", count: "38 pieces", image: unstitched },
];

export default function CategorySlider() {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section className="border-y border-foreground py-16 md:py-24 bg-background">
      <div className="px-4 md:px-8 flex items-end justify-between mb-10 md:mb-14">
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-3">Curated By Our Editors</p>
          <h2 className="font-serif text-4xl md:text-6xl italic">Editor’s Picks.</h2>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => scrollBy(-1)}
            aria-label="Previous"
            className="w-12 h-12 rounded-full border border-foreground flex items-center justify-center transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.25} />
          </button>
          <button
            onClick={() => scrollBy(1)}
            aria-label="Next"
            className="w-12 h-12 rounded-full border border-foreground flex items-center justify-center transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        className="flex gap-5 md:gap-6 overflow-x-auto no-scrollbar px-4 md:px-8 scroll-smooth snap-x"
      >
        {CARDS.map((c, i) => (
          <a
            key={c.title}
            href="#"
            className="group relative flex-shrink-0 w-[78%] sm:w-[46%] md:w-[32%] lg:w-[26%] snap-start"
          >
            <div className="relative border border-foreground overflow-hidden aspect-[3/4] bg-bone">
              <img
                src={c.image}
                alt={c.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.3em] bg-background border border-foreground px-2 py-1">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <h3 className="font-serif text-xl md:text-2xl">{c.title}</h3>
              <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{c.count}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
