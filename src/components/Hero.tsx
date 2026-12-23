import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import h1 from "@/assets/hero-1.jpg";
import h2 from "@/assets/hero-2.jpg";
import h3 from "@/assets/gallery-1.jpg";

const SLIDES = [
  {
    img: h1,
    eyebrow: "Spring / Summer 26",
    title: "The Quiet Hour",
    caption: "A study in silk, weightless silhouettes.",
  },
  {
    img: h2,
    eyebrow: "Atelier Series",
    title: "Tailored In Light",
    caption: "Sharp lines, softened by hand.",
  },
  {
    img: h3,
    eyebrow: "Outerwear",
    title: "Made To Last",
    caption: "Architectural coats for the new season.",
  },
];

export default function Hero() {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(
      () => setIndex((previous) => (previous + 1) % SLIDES.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  const slide = SLIDES[index];

  return (
    <section className="px-4 pb-16 pt-6 md:px-8">
      <div className="relative aspect-[4/5] overflow-hidden border border-foreground bg-bone md:aspect-[16/9]">
        <AnimatePresence mode="sync">
          <motion.img
            key={index}
            src={slide.img}
            alt={slide.title}
            width={1600}
            height={1024}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{
              opacity: { duration: 1.2, ease: "easeInOut" },
              scale: { duration: 7, ease: "linear" },
            }}
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-12 text-center text-white md:pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mb-4 text-[10px] uppercase tracking-[0.4em] opacity-90">
                {slide.eyebrow}
              </p>
              <h1 className="mx-auto max-w-4xl font-serif text-5xl font-normal italic leading-[1.05] md:text-7xl lg:text-8xl">
                {slide.title}
              </h1>
              <p className="mx-auto mt-5 max-w-md text-sm opacity-90 md:text-base">
                {slide.caption}
              </p>
              <a
                href="#trending"
                className="mt-8 inline-flex items-center gap-3 border border-white px-7 py-3.5 text-[11px] uppercase tracking-[0.25em] text-white transition-colors duration-300 ease-in-out hover:bg-white hover:text-foreground"
              >
                Discover the collection <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute bottom-5 right-5 z-10 flex items-center gap-3">
          {SLIDES.map((item, slideIndex) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setIndex(slideIndex)}
              aria-label={`Show slide ${slideIndex + 1}: ${item.title}`}
              aria-pressed={slideIndex === index}
              className={`h-1 w-10 transition-colors ${
                slideIndex === index ? "bg-white" : "bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
