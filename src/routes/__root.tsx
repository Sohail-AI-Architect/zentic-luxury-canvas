import { HeadContent, Link, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";

import AppProviders from "@/components/AppProviders";
import appCss from "../styles.css?url";

const SITE_URL = (import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, "");
const SOCIAL_IMAGE = SITE_URL ? `${SITE_URL}/og-image.jpg` : "/og-image.jpg";
const FONT_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Inter:wght@300;400;500;600;700&display=swap";

function NotFoundComponent() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground"
    >
      <div className="max-w-md text-center">
        <p className="text-7xl font-bold">404</p>
        <h1 className="mt-4 font-serif text-3xl italic">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-7">
          <Link
            to="/"
            className="inline-flex items-center justify-center border border-foreground bg-foreground px-5 py-3 text-xs uppercase tracking-[0.2em] text-background transition-colors hover:bg-transparent hover:text-foreground"
          >
            Return to the maison
          </Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Zyentic — Considered Luxury, Quietly Made" },
      {
        name: "description",
        content:
          "Zyentic is a maison of considered objects: luxury pret, formals, fabrics and home — crafted in small editions for a slower wardrobe.",
      },
      { name: "author", content: "Zyentic" },
      { name: "theme-color", content: "#faf8f4" },
      { property: "og:site_name", content: "Zyentic" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { property: "og:title", content: "Zyentic — Considered Luxury, Quietly Made" },
      {
        property: "og:description",
        content: "A maison of considered objects. Crafted in small editions.",
      },
      { property: "og:image", content: SOCIAL_IMAGE },
      { property: "og:image:alt", content: "Zyentic Spring / Summer editorial campaign" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Zyentic — Considered Luxury, Quietly Made" },
      {
        name: "twitter:description",
        content: "A maison of considered objects. Crafted in small editions.",
      },
      { name: "twitter:image", content: SOCIAL_IMAGE },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONT_STYLESHEET },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-foreground focus:bg-background focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.2em] focus:text-foreground"
        >
          Skip to content
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  );
}
