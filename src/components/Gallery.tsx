import { motion } from "framer-motion";

import g1 from "@/assets/gallery-1.jpg";
import g2 from "@/assets/gallery-2.jpg";
import g3 from "@/assets/gallery-3.jpg";
import g4 from "@/assets/gallery-4.jpg";
import g5 from "@/assets/gallery-5.jpg";

const items = [
  {
    src: g1,
    alt: "Architectural ivory coat",
    className: "md:col-span-2 md:row-span-2 aspect-[4/5] md:aspect-auto",
  },
  { src: g2, alt: "Gilded jewellery", className: "aspect-square" },
  { src: g3, alt: "Tan leather tote", className: "aspect-square" },
  { src: g4, alt: "Editorial portrait", className: "aspect-square" },
  { src: g5, alt: "Crimson pumps", className: "aspect-square" },
];

export default function Gallery() {
  return (
    <section id="lookbook" className="px-4 py-16 md:px-8 md:py-24">
      <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
            The Lookbook
          </p>
          <h2 className="font-serif text-4xl italic md:text-6xl">A Quiet Inventory.</h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Five frames from the season. Studied light, considered objects, the slow craft behind
          every piece.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:auto-rows-[16rem] md:grid-cols-4 md:gap-4">
        {items.map((item, index) => (
          <motion.div
            key={item.alt}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={`group relative overflow-hidden border border-foreground bg-bone ${item.className}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-105 group-hover:saturate-50"
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
