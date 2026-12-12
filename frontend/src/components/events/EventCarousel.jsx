import { useEffect, useMemo, useState } from "react";

const sampleEvents = [
  {
    name: "Neon Nights Live",
    category: "Live music",
    date: "Friday, 18 December · 8:00 PM",
    venue: "The Glasshouse, Bengaluru",
    price: "From ₹899",
    description: "An electric night of live sets, bright lights, and local artists.",
    artwork: "from-[#dbe3ff] via-[#f2eaff] to-[#fbe6e8]",
    symbol: "♫",
  },
  {
    name: "Creative Futures Summit",
    category: "Technology",
    date: "Saturday, 16 January · 10:00 AM",
    venue: "The Foundry, Bengaluru",
    price: "From ₹499",
    description: "Big ideas and thoughtful conversations for people building what is next.",
    artwork: "from-[#dff2e7] via-[#e5f1fb] to-[#eff4df]",
    symbol: "✳",
  },
  {
    name: "Midnight Gallery Walk",
    category: "Arts & culture",
    date: "Saturday, 6 February · 6:30 PM",
    venue: "Old Town Arts Quarter",
    price: "From ₹349",
    description: "A relaxed after-hours wander through independent art and open studios.",
    artwork: "from-[#f6e2d9] via-[#f4e9f4] to-[#e6e9fa]",
    symbol: "◌",
  },
  {
    name: "Sunday Street Food Club",
    category: "Food",
    date: "Sunday, 24 January · 12:00 PM",
    venue: "Riverside Market",
    price: "From ₹299",
    description: "A laid-back afternoon of new flavours, good company, and local kitchens.",
    artwork: "from-[#faedcf] via-[#f7e6d9] to-[#e3f0e5]",
    symbol: "✺",
  },
];

const EventCarousel = ({ events = [] }) => {
  const carouselEvents = useMemo(() => {
    if (!events.length) return sampleEvents;

    const artwork = [
      "from-[#dbe3ff] via-[#f2eaff] to-[#fbe6e8]",
      "from-[#dff2e7] via-[#e5f1fb] to-[#eff4df]",
      "from-[#f6e2d9] via-[#f4e9f4] to-[#e6e9fa]",
      "from-[#faedcf] via-[#f7e6d9] to-[#e3f0e5]",
    ];
    const symbols = ["♫", "✳", "◌", "✺"];
    const dateFormatter = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    });

    return events.map((event, index) => {
      const eventDate = new Date(event.start_time);
      const price = Number(event.price).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      });

      return {
        id: event.id,
        name: event.name || "Untitled event",
        category: event.category || "Event",
        date: Number.isNaN(eventDate.getTime())
          ? "Date to be announced"
          : dateFormatter.format(eventDate),
        venue: event.venue || "Venue to be announced",
        price: `From ₹${price}`,
        description: event.description || "Event details coming soon.",
        artwork: artwork[index % artwork.length],
        symbol: symbols[index % symbols.length],
      };
    });
  }, [events]);
  const [activeIndex, setActiveIndex] = useState(
    () => Math.floor(Math.random() * (events.length || sampleEvents.length)),
  );
  const [isPaused, setIsPaused] = useState(false);
  const carouselIndex = activeIndex % carouselEvents.length;
  const activeEvent = carouselEvents[carouselIndex];

  const showNext = () => {
    setActiveIndex((index) => (index + 1) % carouselEvents.length);
  };

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + carouselEvents.length) % carouselEvents.length);
  };

  useEffect(() => {
    if (isPaused || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % carouselEvents.length);
    }, 6500);

    return () => window.clearInterval(intervalId);
  }, [carouselEvents.length, isPaused]);

  return (
    <section
      aria-label={events.length ? "Upcoming events carousel" : "Sample events carousel"}
      aria-roledescription="carousel"
      className="relative mx-auto w-full max-w-[560px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="absolute -left-7 top-16 h-40 w-40 rounded-full border border-[#2e5bff]/10 sm:-left-10" />
      <div className="absolute -right-4 bottom-12 h-52 w-52 rounded-full border border-[#2e5bff]/10" />
      <article
        key={activeEvent.name}
        aria-label={`${activeEvent.name}, ${events.length ? "event" : "sample event"}`}
        aria-roledescription="slide"
        className="event-carousel-card relative overflow-hidden rounded-xl border border-[#e0e0df] bg-white shadow-[0_28px_70px_rgba(32,31,32,.12)]"
      >
        <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${activeEvent.artwork} sm:h-56`}>
          <div className="absolute -right-8 -top-20 h-64 w-64 rounded-full border border-white/70" />
          <div className="absolute -right-1 -top-12 h-48 w-48 rounded-full border border-white/60" />
          <div className="absolute -bottom-28 left-10 h-64 w-64 rounded-full border border-white/70" />
          <span className="absolute left-5 top-5 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-[#2e5bff]">
            {activeEvent.category}
          </span>
          <span aria-hidden="true" className="absolute bottom-1 right-8 text-[112px] font-medium leading-none text-white/75 sm:text-[140px]">
            {activeEvent.symbol}
          </span>
          <span className="absolute bottom-4 left-5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#494949]">
            {events.length ? "Featured event" : "Sample event preview"}
          </span>
        </div>
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#2e5bff]">
                Worth showing up for
              </p>
              <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-[-.05em] text-[#201f20] sm:text-[28px]">
                {activeEvent.name}
              </h3>
            </div>
            <span className="shrink-0 rounded-full bg-[#f7f6f6] px-3 py-2 text-xs font-semibold text-[#201f20]">
              {activeEvent.price}
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#494949]">{activeEvent.description}</p>
          <div className="mt-5 flex flex-col gap-2 border-t border-[#e0e0df] pt-4 text-xs text-[#606060] sm:flex-row sm:items-center sm:justify-between">
            <span>{activeEvent.date}</span>
            <span>{activeEvent.venue}</span>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-[10px] text-[#606060]">
              {events.length ? "Upcoming event" : "Sample listing"} · {carouselIndex + 1} of {carouselEvents.length}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={events.length ? "Previous event" : "Previous sample event"}
                onClick={showPrevious}
                className="grid h-9 w-9 place-items-center rounded-full border border-[#d5d5d4] text-[#201f20] transition hover:border-[#2e5bff] hover:text-[#2e5bff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5bff]"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                aria-label={events.length ? "Next event" : "Next sample event"}
                onClick={showNext}
                className="grid h-9 w-9 place-items-center rounded-full bg-[#2e5bff] text-white transition hover:bg-[#214be4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5bff]"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

export default EventCarousel;
