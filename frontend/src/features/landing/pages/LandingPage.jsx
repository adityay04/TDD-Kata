import { useState } from "react";
import { Link } from "react-router-dom";
import EventCarousel from "../../../components/events/EventCarousel";

const categories = [
  "Live music",
  "Technology",
  "Theatre",
  "Sports",
  "Food",
  "Arts & culture",
];

const features = [
  {
    number: "01",
    eyebrow: "DISCOVER",
    title: "Find the event that feels like you.",
    description:
      "Search upcoming experiences by name, venue, category, date, and ticket price. The useful details are right where you need them.",
    visual: "discover",
  },
  {
    number: "02",
    eyebrow: "BOOK",
    title: "Your seats, confirmed in a few steps.",
    description:
      "Choose a ticket quantity, see the total before you confirm, and get a clear booking record without the guesswork.",
    visual: "booking",
  },
  {
    number: "03",
    eyebrow: "KEEP IT TOGETHER",
    title: "Every plan, in one simple place.",
    description:
      "See your reservations, ticket counts, and booking status at a glance. Manage eligible cancellations from your account.",
    visual: "account",
  },
];

const steps = [
  {
    number: "01",
    title: "Explore",
    description: "Search the event list and narrow it down to the plan you want.",
  },
  {
    number: "02",
    title: "Choose tickets",
    description: "Select a quantity and review availability and total price.",
  },
  {
    number: "03",
    title: "Make it a date",
    description: "Confirm your booking, then find it whenever you need it.",
  },
];

const testimonials = [
  {
    quote:
      "I found a local show in a couple of minutes and had the booking details ready when my friends asked.",
    name: "Sample attendee",
    detail: "Illustrative product feedback",
    initials: "SA",
  },
  {
    quote:
      "The event information and ticket count were easy to scan. I knew what I was booking before I confirmed.",
    name: "Sample guest",
    detail: "Illustrative product feedback",
    initials: "SG",
  },
  {
    quote:
      "Having upcoming plans and past reservations together makes the small details much easier to keep track of.",
    name: "Sample member",
    detail: "Illustrative product feedback",
    initials: "SM",
  },
];

const plans = [
  {
    name: "Attendee",
    price: "₹0",
    cadence: "illustrative / always",
    description: "For people discovering and booking experiences.",
    features: [
      "Browse upcoming events",
      "Search and filter listings",
      "Manage your bookings",
    ],
    action: "Create an account",
    highlighted: false,
  },
  {
    name: "Enthusiast",
    price: "₹199",
    cadence: "illustrative / month",
    description: "A sample tier for people who go out often.",
    features: [
      "Everything in Attendee",
      "Saved event shortlist",
      "Early event reminders",
    ],
    action: "Explore the demo",
    highlighted: true,
  },
  {
    name: "Organizer",
    price: "₹999",
    cadence: "illustrative / month",
    description: "A sample tier for teams managing event inventory.",
    features: [
      "Everything in Enthusiast",
      "Event and seat management",
      "Booking overview",
    ],
    action: "Talk to the team",
    highlighted: false,
  },
];

const faqs = [
  {
    question: "How do I find the right event?",
    answer:
      "Use the event search and filters to narrow listings by name, venue, category, date, or price.",
  },
  {
    question: "How many tickets can I book?",
    answer:
      "Choose a whole number of tickets. A booking is accepted only when that many seats are still available.",
  },
  {
    question: "When is my booking confirmed?",
    answer:
      "After a successful booking, it appears in My Bookings with its ticket count, total, and current status.",
  },
  {
    question: "Can I cancel a booking?",
    answer:
      "You can cancel your own confirmed booking before the event starts. The ticket inventory is then restored.",
  },
  {
    question: "Can I book an event that has already started?",
    answer:
      "No. Events that have started are not bookable, and sold-out events cannot accept additional tickets.",
  },
  {
    question: "Are the plan prices on this page real?",
    answer:
      "No. The plan names, prices, features, and attendee quotes on this assessment landing-page concept are illustrative only; they are not current offers or customer endorsements.",
  },
];

const categoriesByFeature = {
  discover: [
    { type: "CONCERT", name: "City Lights Live", detail: "Fri · Downtown", price: "From ₹799" },
    { type: "CONFERENCE", name: "The Makers Meet", detail: "Sat · Arts District", price: "From ₹499" },
  ],
};

const Brand = ({ inverse = false }) => (
  <Link
    to="/"
    aria-label="TDD KATA home"
    className={`inline-flex items-center font-bold tracking-[-0.06em] ${
      inverse ? "text-white" : "text-[#201f20]"
    }`}
  >
    <span className="text-[17px]">TDD KATA</span>
  </Link>
);

const ProductVisual = ({ type }) => {
  if (type === "discover") {
    return (
      <div className="overflow-hidden rounded-lg border border-[#e0e0df] bg-white shadow-[0_24px_60px_rgba(32,31,32,.08)]">
        <div className="flex items-center gap-1.5 border-b border-[#e0e0df] px-4 py-3">
          <span className="h-2 w-2 rounded-full bg-[#dededd]" />
          <span className="h-2 w-2 rounded-full bg-[#dededd]" />
          <span className="h-2 w-2 rounded-full bg-[#dededd]" />
          <span className="ml-3 flex-1 rounded-full bg-[#f7f6f6] px-3 py-1 text-center text-[10px] text-[#606060]">
            tddkata.app / discover
          </span>
        </div>
        <div className="bg-[#f7f6f6] p-5 sm:p-7">
          <div className="flex items-center justify-between text-[11px] text-[#606060]">
            <span className="font-bold tracking-tight text-[#201f20]">TDD KATA</span>
            <span>Discover&nbsp;&nbsp; Bookings</span>
          </div>
          <h3 className="mt-7 max-w-xs text-2xl font-semibold leading-tight tracking-[-0.05em] text-[#201f20]">
            Find your next experience.
          </h3>
          <div className="mt-4 rounded-full border border-[#e0e0df] bg-white px-4 py-2.5 text-xs text-[#606060]">
            ⌕&nbsp; Search by event, venue or category
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {categoriesByFeature.discover.map((event, index) => (
              <article key={event.name} className="overflow-hidden rounded-lg border border-[#e0e0df] bg-white">
                <div className={`relative h-20 ${index ? "bg-[#e4f2e9]" : "bg-[#e3eaff]"}`}>
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2 py-1 text-[8px] font-bold text-[#2e5bff]">
                    {event.type}
                  </span>
                  <span className="absolute -right-4 -top-8 h-28 w-28 rounded-full border border-[#2e5bff]/20" />
                </div>
                <div className="p-3">
                  <p className="text-[9px] text-[#606060]">{event.detail}</p>
                  <p className="mt-1 text-xs font-bold text-[#201f20]">{event.name}</p>
                  <p className="mt-2 text-[10px] text-[#494949]">{event.price}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-[#606060]">Sample interface preview</p>
        </div>
      </div>
    );
  }

  if (type === "booking") {
    return (
      <div className="rounded-lg border border-[#e0e0df] bg-white p-5 shadow-[0_24px_60px_rgba(32,31,32,.08)] sm:p-7">
        <div className="flex items-center justify-between border-b border-[#e0e0df] pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#2e5bff]">Your reservation</p>
            <p className="mt-1 text-lg font-semibold tracking-tight text-[#201f20]">City Lights Live</p>
          </div>
          <span className="rounded-full bg-[#e8edff] px-3 py-1.5 text-[10px] font-semibold text-[#214be4]">Confirmed</span>
        </div>
        <div className="grid grid-cols-2 gap-4 py-5">
          <div><p className="text-[10px] text-[#606060]">Tickets</p><p className="mt-1 text-sm font-semibold text-[#201f20]">2 seats</p></div>
          <div><p className="text-[10px] text-[#606060]">Event date</p><p className="mt-1 text-sm font-semibold text-[#201f20]">Friday · 8:00 PM</p></div>
          <div><p className="text-[10px] text-[#606060]">Venue</p><p className="mt-1 text-sm font-semibold text-[#201f20]">Downtown Hall</p></div>
          <div><p className="text-[10px] text-[#606060]">Total</p><p className="mt-1 text-sm font-semibold text-[#201f20]">₹1,598.00</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-lg bg-[#f7f6f6] p-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#2e5bff] text-sm text-white">✓</span>
          <p className="text-xs leading-5 text-[#494949]">Your booking details are together, ready when you need them.</p>
        </div>
        <p className="mt-3 text-[9px] text-[#606060]">Sample interface preview</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#e0e0df] bg-white p-5 shadow-[0_24px_60px_rgba(32,31,32,.08)] sm:p-7">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#2e5bff]">My bookings</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[#201f20]">Your plans, in one place.</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#e8edff] text-sm font-bold text-[#2e5bff]">2</span>
      </div>
      <div className="mt-5 space-y-3">
        {["City Lights Live", "The Makers Meet"].map((item, index) => (
          <div key={item} className="flex items-center justify-between rounded-lg border border-[#e0e0df] p-4">
            <div className="flex items-center gap-3">
              <span className={`grid h-10 w-10 place-items-center rounded-lg ${index ? "bg-[#e4f2e9] text-[#286344]" : "bg-[#e3eaff] text-[#2e5bff]"}`}>
                {index ? "✳" : "♫"}
              </span>
              <div><p className="text-xs font-semibold text-[#201f20]">{item}</p><p className="mt-1 text-[10px] text-[#606060]">{index ? "Saturday · 11:00 AM" : "Friday · 8:00 PM"}</p></div>
            </div>
            <span className="text-[10px] font-medium text-[#2e5bff]">Confirmed</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[9px] text-[#606060]">Sample interface preview</p>
    </div>
  );
};

const LandingPage = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#201f20]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#2e5bff] focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <header className="landing-enter border-b border-[#e0e0df]">
        <div className="mx-auto flex min-h-[76px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a className="text-sm text-[#494949] hover:text-[#2e5bff]" href="#discover">Discover</a>
            <a className="text-sm text-[#494949] hover:text-[#2e5bff]" href="#how-it-works">How it works</a>
            <a className="text-sm text-[#494949] hover:text-[#2e5bff]" href="#pricing">Pricing</a>
            <a className="text-sm text-[#494949] hover:text-[#2e5bff]" href="#faq">FAQ</a>
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <Link to="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#201f20] hover:bg-[#f7f6f6]">Log in</Link>
            <Link to="/register" className="inline-flex min-h-11 items-center rounded-full bg-[#2e5bff] px-5 text-sm font-semibold text-white transition hover:bg-[#214be4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5bff]">
              Get started <span aria-hidden="true" className="ml-2">↗</span>
            </Link>
          </div>
          <button type="button" className={`grid h-10 w-10 place-items-center rounded-full border border-[#e0e0df] text-lg transition-transform duration-200 md:hidden ${menuOpen ? "rotate-90" : "rotate-0"}`} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="landing-mobile-menu grid gap-1 border-t border-[#e0e0df] bg-white px-5 py-4 md:hidden">
            {[
              ["Discover", "#discover"],
              ["How it works", "#how-it-works"],
              ["Pricing", "#pricing"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-[#201f20] hover:bg-[#f7f6f6]">{label}</a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#e0e0df] pt-3">
              <Link to="/login" className="flex-1 rounded-full border border-[#e0e0df] py-3 text-center text-sm font-semibold">Log in</Link>
              <Link to="/register" className="flex-1 rounded-full bg-[#2e5bff] py-3 text-center text-sm font-semibold text-white">Get started</Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:min-h-[690px] lg:grid-cols-[.92fr_1.08fr] lg:gap-16 lg:pb-20 lg:pt-16">
          <div className="landing-enter landing-enter-delay-1">
            <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]"><span className="h-px w-7 bg-[#2e5bff]" />Event plans, minus the chaos</p>
            <h1 className="mt-6 max-w-[580px] text-[42px] font-medium leading-[1.02] tracking-[-.065em] sm:text-[56px] lg:text-[64px]">
              Make the plan.
              <br />
              Book the <span className="text-[#2e5bff]">moment.</span>
            </h1>
            <p className="mt-6 max-w-[470px] text-base leading-7 text-[#494949] sm:text-[17px]">
              Find events worth showing up for, reserve your tickets in a few steps, and keep every booking in one clear place.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/events" className="inline-flex min-h-12 items-center rounded-full bg-[#2e5bff] px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#214be4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5bff]">
                Explore events <span aria-hidden="true" className="ml-2">↗</span>
              </Link>
              <a href="#how-it-works" className="inline-flex min-h-12 items-center rounded-full border border-[#d5d5d4] px-5 text-sm font-semibold text-[#201f20] transition hover:border-[#2e5bff] hover:text-[#2e5bff]">
                See how it works
              </a>
            </div>
            <p className="mt-5 text-xs text-[#606060]">One calm place for your next great night out.</p>
            <div className="mt-10 grid max-w-[490px] grid-cols-3 gap-3 border-t border-[#e0e0df] pt-5">
              {[
                ["Discover", "Find your next event"],
                ["Reserve", "Choose your tickets"],
                ["Remember", "Bookings in one place"],
              ].map(([label, detail]) => (
                <div key={label}>
                  <p className="text-sm font-semibold text-[#201f20]">{label}</p>
                  <p className="mt-1.5 text-[11px] leading-4 text-[#606060]">{detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="landing-enter landing-enter-delay-2">
            <EventCarousel />
          </div>
        </section>

        <section id="discover" className="border-y border-[#e0e0df] bg-[#f7f6f6]">
          <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <p className="max-w-[200px] text-xs font-semibold leading-5 text-[#606060]">A few of the ways you might spend your next evening</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => (
                  <Link key={category} to="/events" className="rounded-lg border border-[#e0e0df] bg-white px-4 py-3 text-center text-xs font-semibold text-[#494949] transition hover:border-[#2e5bff]/50 hover:text-[#2e5bff]">
                    {category}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <div className="mb-12 max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]">Less searching. More going.</p>
            <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-4xl">Everything you need to get from “we should” to “we’re there.”</h2>
          </div>
          <div className="space-y-12 lg:space-y-16">
            {features.map((feature, index) => (
              <article key={feature.number} className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${index % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
                <div className="rounded-lg bg-[#f7f6f6] p-4 sm:p-8">
                  <ProductVisual type={feature.visual} />
                </div>
                <div className="max-w-lg py-3">
                  <p className="text-xs font-bold tracking-[.14em] text-[#2e5bff]">{feature.number} / {feature.eyebrow}</p>
                  <h3 className="mt-4 text-3xl font-medium leading-[1.08] tracking-[-.05em] sm:text-[38px]">{feature.title}</h3>
                  <p className="mt-5 text-base leading-7 text-[#494949]">{feature.description}</p>
                  <Link to="/register" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2e5bff] hover:underline">
                    Get started <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="bg-[#f7f6f6]">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]">Three simple steps</p>
              <h2 className="mt-4 text-3xl font-medium tracking-[-.05em] sm:text-4xl">From browse to booked.</h2>
            </div>
            <div className="mt-10 grid gap-0 border-y border-[#d9d9d8] md:grid-cols-3">
              {steps.map((step, index) => (
                <article key={step.number} className={`relative py-7 md:py-8 ${index ? "md:border-l md:border-[#d9d9d8] md:pl-8" : ""} ${index < 2 ? "border-b border-[#d9d9d8] md:border-b-0 md:pr-8" : ""}`}>
                  <p className="text-xs font-bold text-[#2e5bff]">{step.number}</p>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#494949]">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]">A little reassurance</p>
              <h2 className="mt-4 text-3xl font-medium tracking-[-.05em] sm:text-4xl">Made for plans that turn into memories.</h2>
            </div>
            <p className="max-w-xs text-xs leading-5 text-[#606060]">The attendee quotes below are illustrative examples, not real customer testimonials.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure key={item.name} className="flex min-h-[230px] flex-col rounded-lg border border-[#e0e0df] bg-white p-6">
                <span className="text-3xl leading-none text-[#2e5bff]" aria-hidden="true">“</span>
                <blockquote className="mt-3 flex-1 text-[15px] leading-6 text-[#201f20]">{item.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#e0e0df] pt-4">
                  <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[#e8edff] text-[10px] font-bold text-[#2e5bff]">{item.initials}</span>
                  <span><span className="block text-xs font-semibold">{item.name}</span><span className="mt-1 block text-[10px] text-[#606060]">{item.detail}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="pricing" className="bg-[#f7f6f6]">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]">Plan examples</p>
              <h2 className="mt-4 text-3xl font-medium tracking-[-.05em] sm:text-4xl">A plan for every kind of planner.</h2>
              <p className="mt-4 text-sm leading-6 text-[#606060]">Illustrative concept pricing only. These are not current TDD KATA plans or offers.</p>
            </div>
            <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-3">
              {plans.map((plan) => (
                <article key={plan.name} className={`relative flex flex-col rounded-lg border p-6 sm:p-7 ${plan.highlighted ? "border-[#2e5bff] bg-white shadow-[0_16px_40px_rgba(46,91,255,.1)]" : "border-[#e0e0df] bg-white"}`}>
                  {plan.highlighted && <span className="absolute -top-3 left-6 rounded-full bg-[#2e5bff] px-3 py-1 text-[10px] font-semibold text-white">Illustrative popular tier</span>}
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-[#606060]">{plan.description}</p>
                  <p className="mt-6 text-4xl font-medium tracking-[-.06em]">{plan.price}<span className="ml-2 text-xs font-normal tracking-normal text-[#606060]">{plan.cadence}</span></p>
                  <ul className="mt-6 flex-1 space-y-3 border-t border-[#e0e0df] pt-5">
                    {plan.features.map((item) => <li key={item} className="flex gap-2 text-sm text-[#494949]"><span className="font-bold text-[#2e5bff]">✓</span>{item}</li>)}
                  </ul>
                  <Link to="/register" className={`mt-7 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition ${plan.highlighted ? "bg-[#2e5bff] text-white hover:bg-[#214be4]" : "border border-[#d5d5d4] text-[#201f20] hover:border-[#2e5bff] hover:text-[#2e5bff]"}`}>
                    {plan.action}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto grid max-w-[1200px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#2e5bff]">Good to know</p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-.05em] sm:text-4xl">Questions, answered.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#606060]">The practical details to help your plans go smoothly.</p>
          </div>
          <div className="divide-y divide-[#e0e0df] border-y border-[#e0e0df]">
            {faqs.map((item) => (
              <details key={item.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold text-[#201f20] marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e5bff]">
                  {item.question}
                  <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e0e0df] text-[#2e5bff] transition group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pr-10 pt-3 text-sm leading-6 text-[#494949]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-[#141314] text-white">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between md:py-16">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#aebdff]">Your next plan starts here</p>
              <h2 className="mt-3 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-4xl">Find something worth showing up for.</h2>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/events" className="inline-flex min-h-12 items-center rounded-full bg-[#2e5bff] px-6 text-sm font-semibold text-white hover:bg-[#214be4]">Explore events ↗</Link>
              <Link to="/register" className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white hover:bg-white/10">Create account</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#141314] text-white">
        <div className="mx-auto max-w-[1200px] px-5 pb-6 sm:px-8">
          <div className="grid gap-10 border-t border-white/15 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <Brand inverse />
              <p className="mt-4 max-w-xs text-xs leading-5 text-white/70">Discover events, book tickets, and keep the details together. Built as an event ticket-booking assessment project.</p>
            </div>
            {[
              ["Explore", [["Events", "/events"], ["How it works", "#how-it-works"], ["Pricing concept", "#pricing"]]],
              ["Your account", [["Log in", "/login"], ["Create account", "/register"], ["My bookings", "/my-bookings"]]],
              ["Project", [["About TDD KATA", "#main"], ["FAQ", "#faq"], ["GitHub", "https://github.com/adityay04/TDD-Kata"]]],
            ].map(([heading, links]) => (
              <div key={heading}>
                <h3 className="text-[10px] font-bold uppercase tracking-[.14em] text-white/60">{heading}</h3>
                <ul className="mt-4 space-y-3">
                  {links.map(([label, href]) => <li key={label}><a href={href} className="text-xs text-white/80 transition hover:text-white hover:underline">{label}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 border-t border-white/15 py-5 text-[10px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} TDD KATA. Built for the event booking assessment.</span>
            <span>Sample testimonials and plan prices are illustrative only.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
