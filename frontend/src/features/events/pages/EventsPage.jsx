
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEvents } from "../api/eventsApi";
import EventCarousel from "../../../components/events/EventCarousel";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));

const hasEventStarted = (startTime) =>
  new Date(startTime).getTime() <= Date.now();

const EventsPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async (query = "") => {
    setIsLoading(true);
    setError("");

    try {
      const data = await getEvents(query);
      setEvents(data);
    } catch {
      setEvents([]);
      setError("Unable to load events. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const fetchInitialEvents = async () => {
      try {
        const data = await getEvents();

        if (isActive) {
          setEvents(data);
        }
      } catch {
        if (isActive) {
          setEvents([]);
          setError("Unable to load events. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchInitialEvents();

    return () => {
      isActive = false;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadEvents({
      name: search,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice,
    });
  };

  const clearSearch = () => {
    setSearch("");
    setVenue("");
    setCategory("");
    setStartDate("");
    setEndDate("");
    setMinPrice("");
    setMaxPrice("");
    loadEvents("");
  };

  const openBookingPage = (event) => {
    if (hasEventStarted(event.start_time) || event.available_seats < 1) return;

    navigate(`/events/${event.id}/book`);
  };

  const availableEvents = events.filter(
    (event) => !hasEventStarted(event.start_time),
  );

  const categories = [
    ...new Set(events.map((event) => event.category).filter(Boolean)),
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#ffffff] text-[#201f20]">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-8 lg:pt-12">
        <section className="relative overflow-hidden rounded-[2rem] border border-[#e0e0df] bg-[#f7f6f6] px-6 py-12 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#2e5bff]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 right-1/4 h-80 w-80 rounded-full bg-[#2e5bff]/5 blur-3xl" />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
            <div className="max-w-3xl">
              <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em] text-[#2e5bff]">
                <span className="h-px w-8 bg-[#2e5bff]" />
                Find your next experience
              </p>

              <h1 className="text-5xl font-bold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl xl:text-8xl">
                Make plans.
                <br />
                <span className="text-[#2e5bff]">Make memories.</span>
              </h1>

              <p className="mt-7 max-w-xl text-sm leading-7 text-[#606060] sm:text-base">
                From live music to new ideas, discover experiences worth
                showing up for. Your next story starts here.
              </p>

              <div className="mt-10 flex flex-wrap gap-3 text-xs font-semibold">
                <span className="rounded-full border border-[#e0e0df] px-4 py-2 text-[#494949]">
                  Discover
                </span>
                <span className="rounded-full border border-[#e0e0df] px-4 py-2 text-[#494949]">
                  Book
                </span>
                <span className="rounded-full bg-[#2e5bff] px-4 py-2 text-[#ffffff]">
                  Experience
                </span>
              </div>

              <div className="mt-12 grid grid-cols-2 gap-4 border-t border-[#e0e0df] pt-6 sm:max-w-md">
                <div>
                  <p className="text-3xl font-bold text-[#2e5bff]">
                    {events.length.toString().padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-xs text-[#606060]">Events listed</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-[#2e5bff]">
                    {availableEvents.length.toString().padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-xs text-[#606060]">Upcoming experiences</p>
                </div>
              </div>
            </div>

            <EventCarousel events={events} />
          </div>
        </section>

        <section className="mb-12 mt-12">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#2e5bff]">
                The good stuff
              </p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Find your thing.
              </h2>
            </div>
            <p className="text-xs text-[#606060]">
              Search by event name or event code
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid gap-3 rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="sm:col-span-2 lg:col-span-2">
              <span className="mb-2 block text-xs text-[#606060]">Event name</span>
              <input
                id="event-search"
                type="search"
                aria-label="Search events"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name or keyword"
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none placeholder:text-[#606060] focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">Venue</span>
              <input
                type="search"
                value={venue}
                onChange={(event) => setVenue(event.target.value)}
                placeholder="Venue"
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none placeholder:text-[#606060] focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">Category</span>
              <input
                type="search"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Category"
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none placeholder:text-[#606060] focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">From date</span>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">To date</span>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">Min price</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="0"
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none placeholder:text-[#606060] focus:border-[#2e5bff]"
              />
            </label>

            <label>
              <span className="mb-2 block text-xs text-[#606060]">Max price</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Any"
                className="min-h-12 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none placeholder:text-[#606060] focus:border-[#2e5bff]"
              />
            </label>

            <div className="flex gap-3 sm:col-span-2 lg:col-span-4">
              <button
                type="button"
                onClick={clearSearch}
                className="min-h-12 rounded-xl px-5 text-xs font-semibold text-[#606060] transition hover:bg-[#f7f6f6]"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="min-h-12 flex-1 rounded-xl bg-[#2e5bff] px-8 text-sm font-bold text-[#ffffff] transition hover:bg-[#214be4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Search events
              </button>
            </div>
          </form>

          {categories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  onClick={() => {
                    setCategory(category);
                    loadEvents({
                      name: search,
                      venue,
                      category,
                      startDate,
                      endDate,
                      minPrice,
                      maxPrice,
                    });
                  }}
                  className="rounded-full border border-[#e0e0df] px-3 py-2 text-xs text-[#606060] transition hover:border-[#2e5bff]/40 hover:text-[#2e5bff]"
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </section>

        {isLoading && (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center text-sm text-[#606060]"
          >
            Loading events...
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {!isLoading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e0e0df] bg-[#f7f6f6] px-6 py-16 text-center">
            <p className="text-4xl text-[#2e5bff]">✳</p>
            <h2 className="mt-5 text-2xl font-bold">No events found</h2>
            <p className="mt-2 text-sm text-[#606060]">
              Try another search or check back later.
            </p>
            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="mt-6 rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff]"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {!isLoading && !error && events.length > 0 && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#2e5bff]">
                  Curated for you
                </p>
                <h2 className="text-2xl font-bold sm:text-3xl">
                  Available events
                </h2>
              </div>
              <span className="text-xs text-[#606060]">
                {events.length} {events.length === 1 ? "event" : "events"}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event, index) => {
                const eventStarted = hasEventStarted(event.start_time);
                const soldOut = event.available_seats < 1;

                return (
                  <article
                    key={event.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] transition duration-300 hover:-translate-y-1 hover:border-[#2e5bff]/40"
                  >
                    <div className="relative flex min-h-44 flex-col justify-between overflow-hidden bg-[#e8edff] p-5">
                      <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full border border-[#2e5bff]/10 transition duration-500 group-hover:scale-110" />
                      <div className="pointer-events-none absolute -right-1 -top-5 h-36 w-36 rounded-full border border-[#2e5bff]/10" />
                      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-[#2e5bff]/10 blur-2xl" />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <span className="rounded-full bg-[#2e5bff] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#ffffff]">
                          {event.category || "Event"}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#2e5bff]/70">
                          {event.event_code}
                        </span>
                      </div>

                      <div className="relative z-10 flex items-end justify-between">
                        <p className="max-w-[75%] text-3xl font-black leading-none tracking-tight text-[#201f20]/90">
                          {String(index + 1).padStart(2, "0")}
                          <span className="ml-2 text-sm font-medium text-[#2e5bff]">
                            / EXPERIENCE
                          </span>
                        </p>
                        <span className="text-4xl text-[#2e5bff]/70">✳</span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="mb-3 flex items-center gap-2 text-xs text-[#606060]">
                        <span aria-hidden="true">◷</span>
                        {formatDate(event.start_time)}
                      </div>

                      <h3 className="text-xl font-bold leading-snug tracking-tight transition group-hover:text-[#2e5bff]">
                        {event.name}
                      </h3>

                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-[#606060]">
                        {event.description}
                      </p>

                      <div className="mt-5 flex items-center gap-2 text-xs text-[#606060]">
                        <span className="text-[#2e5bff]" aria-hidden="true">
                          ⌖
                        </span>
                        <span className="truncate">
                          {event.venue || "Venue to be announced"}
                        </span>
                      </div>

                      <div className="mt-6 border-t border-[#e0e0df] pt-5">
                        <div className="flex items-end justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#606060]">
                              Starting at
                            </p>
                            <p className="mt-1 text-xl font-bold text-[#2e5bff]">
                              {formatPrice(event.price)}
                            </p>
                          </div>

                          <p className="text-right text-xs text-[#606060]">
                            <span className="block font-semibold text-[#201f20]">
                              {event.available_seats}
                            </span>
                            seats left
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={soldOut || eventStarted}
                          onClick={() => openBookingPage(event)}
                          aria-label={`Book tickets for ${event.name}`}
                          className="mt-5 min-h-12 w-full rounded-xl bg-[#2e5bff] px-5 text-sm font-bold text-[#ffffff] transition hover:bg-[#214be4] disabled:cursor-not-allowed disabled:bg-[#f7f6f6] disabled:text-[#606060]"
                        >
                          {eventStarted
                            ? "Event started"
                            : soldOut
                              ? "Sold out"
                              : "Book tickets ↗"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

      </div>
    </main>
  );
};

export default EventsPage;
