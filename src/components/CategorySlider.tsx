import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";

import formal from "@/assets/cat-formal.jpg";
import fabric from "@/assets/cat-fabric.jpg";
import home from "@/assets/cat-home.jpg";
import kids from "@/assets/cat-kids.jpg";
import pret from "@/assets/cat-pret.jpg";
import unstitched from "@/assets/cat-unstitched.jpg";
import g1 from "@/assets/gallery-1.jpg";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, type Category } from "@/lib/products";

const CARDS: { title: string; count: string; image: string; category: Category }[] = [
  { title: "New Arrivals", count: "New this week", image: g1, category: "New Arrivals" },
  { title: "Luxury Pret", count: "Everyday ease", image: pret, category: "Luxury Pret" },
  { title: "Luxury Formals", count: "After dark", image: formal, category: "Luxury Formals" },
  {
    title: "Home Accessories",
    count: "Quiet objects",
    image: home,
    category: "Home Accessories",
  },
  { title: "Kidswear", count: "Little editions", image: kids, category: "Kidswear" },
  { title: "M.Luxe Fabrics", count: "By the metre", image: fabric, category: "M.Luxe Fabrics" },
  { title: "Unstitched", count: "Made to measure", image: unstitched, category: "Unstitched" },
];

export default function CategorySlider() {
  const scroller = useRef<HTMLDivElement>(null);
  const { setActiveCategory, setSearchQuery } = useStore();

  const scrollBy = (direction: number) => {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section id="editors-picks" className="border-y border-foreground bg-background py-16 md:py-24">
      <div className="mb-10 flex items-end justify-between px-4 md:mb-14 md:px-8">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
            Curated By Our Editors
          </p>
          <h2 className="font-serif text-4xl italic md:text-6xl">Editor&apos;s Picks.</h2>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll categories left"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll categories right"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        className="no-scrollbar flex snap-x gap-5 overflow-x-auto scroll-smooth px-4 md:gap-6 md:px-8"
      >
        {CARDS.map((card, index) => (
          <a
            key={card.title}
            href="#trending"
            onClick={() => {
              setActiveCategory(card.category);
              setSearchQuery("");
            }}
            aria-label={`Shop ${card.title} in ${card.category}`}
            className="group relative w-[78%] flex-shrink-0 snap-start sm:w-[46%] md:w-[32%] lg:w-[26%]"
          >
            <div className="relative aspect-[3/4] overflow-hidden border border-foreground bg-bone">
              <img
                src={card.image}
                alt={card.title}
                width={800}
                height={1024}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 border border-foreground bg-background px-2 py-1 text-[10px] uppercase tracking-[0.3em]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <h3 className="font-serif text-xl md:text-2xl">{card.title}</h3>
              <span className="text-right text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {card.count}
              </span>
            </div>
          </a>
        ))}
      </div>
      <p className="sr-only">
        Explore {CATEGORIES.length} curated categories, from new arrivals to unstitched fabrics.
      </p>
    </section>
  );
}
