import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import InquiryModal from "@/components/InquiryModal";
import Modal from "@/components/Modal";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { ApiError, api } from "@/lib/api";
import { validateEmail } from "@/lib/validation";

type LegalDoc = "privacy" | "terms" | "cookies";

const LEGAL_CONTENT: Record<LegalDoc, { title: string; paragraphs: string[] }> = {
  privacy: {
    title: "Privacy",
    paragraphs: [
      "Zyentic collects only the information you choose to share — your name, email address, shipping details, and order history — to fulfil orders, restore your account session, and answer client care requests.",
      "Passwords are stored only as secure one-way hashes. Authentication uses signed, expiring tokens. We do not sell personal information.",
      "To request a copy or deletion of your data, write to the atelier through the contact form.",
    ],
  },
  terms: {
    title: "Terms",
    paragraphs: [
      "This storefront presents a curated collection of luxury pieces and accepts order requests that are confirmed by the atelier before dispatch.",
      "Prices are shown in US dollars. Complimentary global shipping applies to orders over $250; duties and local taxes may be collected on delivery.",
      "Made-to-order and altered pieces are final sale unless they arrive damaged or differ from the confirmed order.",
    ],
  },
  cookies: {
    title: "Cookies",
    paragraphs: [
      "Zyentic uses browser storage only for essential storefront state: your sign-in token, shopping bag, and wishlist. No advertising cookies or third-party tracking pixels are set by this application.",
      "Clearing your browser storage will sign you out and empty your local bag and wishlist.",
    ],
  },
};

export default function Footer() {
  const { user, token } = useAuth();
  const {
    setActiveCategory,
    setSearchQuery,
    setCartOpen,
    setWishlistOpen,
    cartCount,
    wishlistIds,
  } = useStore();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);

  const handleNewsletter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailError = validateEmail(newsletterEmail);
    if (emailError) {
      setNewsletterState("error");
      setNewsletterMessage(emailError);
      return;
    }

    setNewsletterState("submitting");
    setNewsletterMessage("");
    try {
      const result = await api.subscribeNewsletter(newsletterEmail.trim(), token);
      setNewsletterState("success");
      setNewsletterMessage(
        result.status === "already_subscribed"
          ? "You are already on The Letter."
          : "Welcome to The Letter. Your first note is on its way.",
      );
      setNewsletterEmail("");
    } catch (error) {
      setNewsletterState("error");
      setNewsletterMessage(
        error instanceof ApiError
          ? error.message
          : "We could not add you to The Letter. Please try again.",
      );
    }
  };

  const resetCollection = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  const activeLegal = legalDoc ? LEGAL_CONTENT[legalDoc] : null;

  return (
    <footer className="border-t border-foreground bg-background">
      <div className="px-4 py-16 md:px-8 md:py-24">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="min-w-0">
            <h3 className="mb-4 font-serif text-3xl tracking-[0.2em]">ZYENTIC</h3>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              A maison of considered objects. Crafted in small editions for a slower wardrobe.
            </p>
            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="underline-link mt-6 text-[10px] uppercase tracking-[0.25em]"
            >
              Write to the atelier
            </button>
          </div>

          <div className="min-w-0">
            <h4 className="mb-5 text-[10px] uppercase tracking-[0.3em]">Explore</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" hash="trending" className="underline-link" onClick={resetCollection}>
                  The Collection
                </Link>
              </li>
              <li>
                <Link to="/" hash="editors-picks" className="underline-link">
                  Editor&apos;s Picks
                </Link>
              </li>
              <li>
                <Link to="/" hash="lookbook" className="underline-link">
                  The Lookbook
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setWishlistOpen(true)}
                  className="underline-link"
                >
                  Wishlist{wishlistIds.length > 0 ? ` (${wishlistIds.length})` : ""}
                </button>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h4 className="mb-5 text-[10px] uppercase tracking-[0.3em]">Client Care</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="underline-link"
                >
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCartOpen(true)} className="underline-link">
                  Your Bag{cartCount > 0 ? ` (${cartCount})` : ""}
                </button>
              </li>
              {user ? (
                <li className="text-muted-foreground">
                  Signed in as {user.full_name.split(/\s+/)[0]}
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/signin" className="underline-link">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="underline-link">
                      Create an Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="min-w-0">
            <h4 className="mb-5 text-[10px] uppercase tracking-[0.3em]">The Letter</h4>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
              Field notes, new arrivals and private previews — sent fortnightly.
            </p>
            <form onSubmit={handleNewsletter} className="flex border border-foreground" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                value={newsletterEmail}
                onChange={(event) => {
                  setNewsletterEmail(event.target.value);
                  if (newsletterState !== "idle") {
                    setNewsletterState("idle");
                    setNewsletterMessage("");
                  }
                }}
                placeholder="Your email"
                aria-invalid={newsletterState === "error"}
                aria-describedby={newsletterMessage ? "newsletter-feedback" : undefined}
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={newsletterState === "submitting"}
                className="flex w-12 items-center justify-center border-l border-foreground bg-foreground text-background transition-colors duration-300 hover:bg-background hover:text-foreground disabled:opacity-60"
                aria-label={newsletterState === "submitting" ? "Subscribing" : "Subscribe"}
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
              </button>
            </form>
            {newsletterMessage && (
              <p
                id="newsletter-feedback"
                role={newsletterState === "error" ? "alert" : "status"}
                className={`mt-3 text-xs leading-relaxed ${
                  newsletterState === "error" ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {newsletterMessage}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-foreground px-4 py-5 text-[10px] uppercase tracking-[0.25em] md:flex-row md:px-8">
        <p>© {new Date().getFullYear()} Zyentic Maison. All rights reserved.</p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <button type="button" onClick={() => setLegalDoc("privacy")} className="underline-link">
            Privacy
          </button>
          <button type="button" onClick={() => setLegalDoc("terms")} className="underline-link">
            Terms
          </button>
          <button type="button" onClick={() => setLegalDoc("cookies")} className="underline-link">
            Cookies
          </button>
        </div>
      </div>

      <InquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
      <Modal
        open={legalDoc !== null}
        onClose={() => setLegalDoc(null)}
        title={activeLegal?.title ?? ""}
      >
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          {activeLegal?.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Modal>
    </footer>
  );
}
