import type { ReactNode } from "react";

import hero from "@/assets/hero-2.jpg";
import PageShell from "@/components/PageShell";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export default function AuthShell({ eyebrow, title, intro, children }: AuthShellProps) {
  return (
    <PageShell>
      <section className="px-4 py-12 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl overflow-hidden border border-foreground lg:grid-cols-[1.05fr_0.95fr]">
          <div className="bg-background p-6 sm:p-10 md:p-14">
            <p className="mb-4 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
              {eyebrow}
            </p>
            <h1 className="font-serif text-4xl italic leading-tight md:text-6xl">{title}</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{intro}</p>
            <div className="mt-8 md:mt-10">{children}</div>
          </div>

          <div className="relative hidden min-h-[640px] border-l border-foreground lg:block">
            <img
              src={hero}
              alt=""
              width={1600}
              height={1024}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-10 text-white">
              <p className="mb-3 text-[10px] uppercase tracking-[0.4em] opacity-85">The Maison</p>
              <p className="max-w-xs font-serif text-3xl italic leading-snug">
                Considered luxury, quietly made.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
