const ITEMS = [
  "Free Global Shipping On Orders Over $250",
  "New Collection — Spring/Summer 26 Now Live",
  "Complimentary Atelier Gift Wrapping",
  "Members Receive Early Access",
];

export default function PromoBar() {
  return (
    <div className="flex h-8 items-center overflow-hidden bg-foreground text-[10px] uppercase tracking-[0.25em] text-background">
      <div className="marquee w-full">
        {[0, 1].map((track) => (
          <div className="marquee-track" key={track} aria-hidden={track === 1}>
            {ITEMS.concat(ITEMS).map((item, index) => (
              <span key={index} className="flex items-center gap-12 whitespace-nowrap">
                {item}
                <span className="opacity-50" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
