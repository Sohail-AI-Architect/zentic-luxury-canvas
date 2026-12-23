import type { ReactNode } from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PromoBar from "@/components/PromoBar";

export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PromoBar />
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}
