const ITEMS = [
  "Free Global Shipping On Orders Over $250",
  "New Collection — Spring/Summer 26 Now Live",
  "Complimentary Atelier Gift Wrapping",
  "Members Receive Early Access — Sign In",
];

export default function PromoBar() {
  return (
    <div className="bg-foreground text-background h-8 flex items-center overflow-hidden text-[10px] uppercase tracking-[0.25em]">
      <div className="marquee w-full">
        {[0, 1].map((k) => (
          <div className="marquee-track" key={k} aria-hidden={k === 1}>
            {ITEMS.concat(ITEMS).map((t, i) => (
              <span key={i} className="flex items-center gap-12 whitespace-nowrap">
                {t}
                <span className="opacity-50">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
