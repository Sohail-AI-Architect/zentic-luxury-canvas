import { createFileRoute } from "@tanstack/react-router";

import CategorySlider from "@/components/CategorySlider";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import PageShell from "@/components/PageShell";
import TrendingGrid from "@/components/TrendingGrid";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Zyentic — Considered Luxury, Quietly Made" },
      {
        name: "description",
        content:
          "Zyentic is a maison of considered objects: luxury pret, formals, fabrics and home — crafted in small editions for a slower wardrobe.",
      },
      { property: "og:title", content: "Zyentic — Considered Luxury, Quietly Made" },
      {
        property: "og:description",
        content: "A maison of considered objects. Crafted in small editions.",
      },
    ],
  }),
});

function Index() {
  return (
    <PageShell>
      <Hero />
      <CategorySlider />
      <Gallery />
      <TrendingGrid />
    </PageShell>
  );
}
