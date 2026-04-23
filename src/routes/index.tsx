import { createFileRoute } from "@tanstack/react-router";
import PromoBar from "@/components/PromoBar";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CategorySlider from "@/components/CategorySlider";
import Gallery from "@/components/Gallery";
import TrendingGrid from "@/components/TrendingGrid";
import Footer from "@/components/Footer";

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
    <div className="min-h-screen bg-background text-foreground">
      <PromoBar />
      <Navbar />
      <main>
        <Hero />
        <CategorySlider />
        <Gallery />
        <TrendingGrid />
      </main>
      <Footer />
    </div>
  );
}
