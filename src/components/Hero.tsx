import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import h1 from "@/assets/hero-1.jpg";
import h2 from "@/assets/hero-2.jpg";
import h3 from "@/assets/gallery-1.jpg";

const SLIDES = [
  { img: h1, eyebrow: "Spring / Summer 26", title: "The Quiet Hour", caption: "A study in silk, weightless silhouettes." },
  { img: h2, eyebrow: "Atelier Series", title: "Tailored In Light", caption: "Sharp lines, softened by hand." },
  { img: h3, eyebrow: "Outerwear", title: "Made To Last", caption: "Architectural coats for the new season." },
];

export default function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  const slide = SLIDES[i];

  return (
    <section className="px-4 md:px-8 pt-6 pb-16">
      <div className="relative border border-foreground overflow-hidden aspect-[4/5] md:aspect-[16/9] bg-bone">
        <AnimatePresence mode="sync">
          <motion.img
            key={i}
            src={slide.img}
            alt={slide.title}
            width={1600}
            height={1024}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ opacity: { duration: 1.2, ease: "easeInOut" }, scale: { duration: 7, ease: "linear" } }}
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        <div className="relative z-10 h-full flex flex-col items-center justify-end text-center px-6 pb-10 md:pb-16 text-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[10px] uppercase tracking-[0.4em] mb-4 opacity-90">{slide.eyebrow}</p>
              <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-normal italic leading-[1.05] max-w-4xl">
                {slide.title}
              </h1>
              <p className="mt-5 text-sm md:text-base opacity-90 max-w-md mx-auto">{slide.caption}</p>
              <a
                href="#trending"
                className="mt-8 inline-flex items-center gap-3 border border-white text-white px-7 py-3.5 text-[11px] uppercase tracking-[0.25em] transition-colors duration-300 ease-in-out hover:bg-white hover:text-foreground"
              >
                Discover the collection <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-5 right-5 z-10 flex items-center gap-3">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-px w-10 transition-all ${idx === i ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
