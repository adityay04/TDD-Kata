
import { useCallback, useEffect, useState } from "react";
import { getEvents } from "../api/eventsApi";
import { createBooking } from "../../bookings/api/bookingsApi";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
};

const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

const hasEventStarted = (startTime) => {
  return new Date(startTime).getTime() <= Date.now();
};

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState("1");
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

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
    setBookingSuccess("");
    loadEvents(search);
  };

  const openBookingForm = (event) => {
    if (hasEventStarted(event.start_time)) {
      return;
    }

    setSelectedEvent(event);
    setTickets("1");
    setBookingError("");
    setBookingSuccess("");
  };

  const closeBookingForm = () => {
    if (isBooking) {
      return;
    }

    setSelectedEvent(null);
    setBookingError("");
  };

  const handleBooking = async (event) => {
    event.preventDefault();

    if (hasEventStarted(selectedEvent.start_time)) {
      setBookingError("Cannot book tickets for an event that has already started.");
      return;
    }

    const ticketCount = Number(tickets);

    if (
      !Number.isInteger(ticketCount) ||
      ticketCount < 1 ||
      ticketCount > selectedEvent.available_seats
    ) {
      setBookingError("Please enter a valid number of tickets.");
      return;
    }

    setIsBooking(true);
    setBookingError("");
    setBookingSuccess("");

    try {
      await createBooking({
        event_id: selectedEvent.id,
        tickets: ticketCount,
      });

      setEvents((currentEvents) =>
        currentEvents.map((eventItem) =>
          eventItem.id === selectedEvent.id
            ? {
                ...eventItem,
                available_seats: eventItem.available_seats - ticketCount,
              }
            : eventItem,
        ),
      );

      setBookingSuccess("Booking confirmed successfully.");
      setSelectedEvent(null);
      setTickets("1");
    } catch (bookingRequestError) {
      setBookingError(
        bookingRequestError.response?.data?.detail ||
          "Unable to complete your booking. Please try again.",
      );
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-indigo-400">
            Discover experiences
          </p>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Explore Events
          </h1>

          <p className="mt-4 max-w-2xl text-slate-400">
            Find events, discover new experiences, and reserve your seats.
          </p>
        </section>

        <form
          onSubmit={handleSearch}
          className="mb-10 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>

          <input
            id="event-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events by name or event code..."
            className="min-h-12 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />

          <button
            type="submit"
            disabled={isLoading}
            className="min-h-12 rounded-xl bg-indigo-600 px-8 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Search
          </button>
        </form>

        {bookingSuccess && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300"
          >
            {bookingSuccess}
          </div>
        )}

        {isLoading && (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center text-slate-400"
          >
            Loading events...
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-300"
          >
            {error}
          </div>
        )}

        {!isLoading && !error && events.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold">No events found</h2>
            <p className="mt-2 text-slate-400">
              Try another search or check back later.
            </p>
          </div>
        )}

        {!isLoading && !error && events.length > 0 && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Available events</h2>
              <span className="text-sm text-slate-400">
                {events.length} {events.length === 1 ? "event" : "events"}
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const eventStarted = hasEventStarted(event.start_time);
                const soldOut = event.available_seats < 1;

                return (
                  <article
                    key={event.id}
                    className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-indigo-500/60"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-300">
                        {event.event_code}
                      </span>

                      <span className="text-sm text-slate-400">
                        {event.available_seats} seats left
                      </span>
                    </div>

                    <h3 className="text-xl font-bold">{event.name}</h3>

                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-400">
                      {event.description}
                    </p>

                    <div className="mt-6 border-t border-slate-800 pt-5">
                      <p className="text-sm text-slate-400">
                        {formatDate(event.start_time)}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xl font-bold text-white">
                          {formatPrice(event.price)}
                        </span>

                        <span className="text-xs text-slate-500">
                          {event.total_seats} total seats
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={soldOut || eventStarted}
                        onClick={() => openBookingForm(event)}
                        aria-label={`Book tickets for ${event.name}`}
                        className="mt-5 min-h-11 w-full rounded-xl bg-indigo-600 px-5 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {eventStarted
                          ? "Event started"
                          : soldOut
                            ? "Sold out"
                            : "Book tickets"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <h2 id="booking-title" className="text-2xl font-bold">
                Book tickets for {selectedEvent.name}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Price per ticket: {formatPrice(selectedEvent.price)}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                {selectedEvent.available_seats} seats available
              </p>

              <form onSubmit={handleBooking} className="mt-6">
                <label
                  htmlFor="ticket-count"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Number of tickets
                </label>

                <input
                  id="ticket-count"
                  type="number"
                  min="1"
                  max={selectedEvent.available_seats}
                  step="1"
                  required
                  value={tickets}
                  onChange={(event) => setTickets(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />

                <p className="mt-3 text-sm text-slate-400">
                  Total:{" "}
                  {formatPrice(
                    Number(selectedEvent.price) * (Number(tickets) || 0),
                  )}
                </p>

                {bookingError && (
                  <p role="alert" className="mt-4 text-sm text-red-400">
                    {bookingError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={closeBookingForm}
                    disabled={isBooking}
                    className="min-h-11 flex-1 rounded-xl border border-slate-700 px-4 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    disabled={isBooking}
                    className="min-h-11 flex-1 rounded-xl bg-indigo-600 px-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isBooking ? "Booking..." : "Confirm booking"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default EventsPage;
