import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { createBooking } from "../api/bookingsApi";
import { getEvents } from "../../events/api/eventsApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));

const hasEventStarted = (startTime) =>
  new Date(startTime).getTime() <= Date.now();

const BookingPage = () => {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadEvent = async () => {
      try {
        const events = await getEvents();
        const selectedEvent = events.find(
          (listedEvent) => listedEvent.id === eventId,
        );

        if (isActive) {
          setEvent(selectedEvent || null);
          setError(
            selectedEvent ? "" : "This event is no longer available.",
          );
        }
      } catch {
        if (isActive) {
          setError("Unable to load this event. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      isActive = false;
    };
  }, [eventId]);

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();

    if (!event) return;

    if (hasEventStarted(event.start_time)) {
      setError("This event has already started and cannot be booked.");
      return;
    }

    const ticketCount = Number(tickets);

    if (
      !Number.isInteger(ticketCount) ||
      ticketCount < 1 ||
      ticketCount > event.available_seats
    ) {
      setError("Please enter a valid number of available tickets.");
      return;
    }

    setIsBooking(true);
    setError("");

    try {
      await createBooking({
        event_id: event.id,
        tickets: ticketCount,
      });
      setBookingSuccess(true);
    } catch (bookingError) {
      setError(
        bookingError.response?.data?.detail ||
          "Unable to complete your booking. Please try again.",
      );
    } finally {
      setIsBooking(false);
    }
  };

  const eventStarted = event && hasEventStarted(event.start_time);
  const soldOut = event && event.available_seats < 1;
  const total = event ? Number(event.price) * (Number(tickets) || 0) : 0;

  return (
    <main className="page-enter min-h-screen bg-white px-4 py-8 text-[#201f20] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#606060] transition hover:text-[#2e5bff]"
        >
          <span aria-hidden="true">←</span> Back to events
        </Link>

        {isLoading && (
          <div
            role="status"
            className="flex min-h-72 items-center justify-center text-sm text-[#606060]"
          >
            Loading event details...
          </div>
        )}

        {!isLoading && error && !event && (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-500/20 bg-red-50 p-5 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {!isLoading && event && (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.1fr_.9fr]">
            <section className="rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-6 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#2e5bff]">
                {event.category || "Event"}
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-5xl">
                {event.name}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-6 text-[#494949]">
                {event.description}
              </p>

              <dl className="mt-8 grid gap-5 border-t border-[#e0e0df] pt-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#606060]">Date and time</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {formatDate(event.start_time)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#606060]">Venue</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {event.venue || "Venue to be announced"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#606060]">Price per ticket</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#2e5bff]">
                    {formatPrice(event.price)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#606060]">Tickets remaining</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {event.available_seats}
                  </dd>
                </div>
              </dl>

            </section>

            <section className="rounded-2xl border border-[#e0e0df] bg-white p-6 shadow-[0_20px_55px_rgba(32,31,32,.08)] sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#2e5bff]">
                Reserve your tickets
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                Booking details
              </h2>

              {bookingSuccess ? (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[#2e5bff]/20 bg-[#e8edff] p-5"
                >
                  <p className="font-semibold">Booking confirmed.</p>
                  <p className="mt-2 text-sm text-[#494949]">
                    Your tickets for {event.name} are reserved.
                  </p>
                  <Link
                    to="/my-bookings"
                    className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#2e5bff] px-5 text-sm font-semibold text-white transition hover:bg-[#214be4]"
                  >
                    View my bookings
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6" noValidate>
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="ticket-count"
                      className="text-sm font-semibold"
                    >
                      Number of tickets
                    </label>
                    <span className="text-xs text-[#606060]">
                      {event.available_seats} available
                    </span>
                  </div>
                  <input
                    id="ticket-count"
                    type="number"
                    min="1"
                    max={event.available_seats}
                    step="1"
                    required
                    disabled={eventStarted || soldOut}
                    value={tickets}
                    onChange={(changeEvent) => setTickets(changeEvent.target.value)}
                    className="mt-3 min-h-14 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-lg font-semibold outline-none transition focus:border-[#2e5bff] disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <div className="mt-6 flex items-center justify-between border-t border-[#e0e0df] pt-5">
                    <span className="text-sm text-[#606060]">Total amount</span>
                    <span className="text-2xl font-bold text-[#2e5bff]">
                      {formatPrice(total)}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="mt-4 text-sm text-red-600">
                      {error}
                    </p>
                  )}

                  {(eventStarted || soldOut) && (
                    <p className="mt-4 text-sm text-[#606060]">
                      {eventStarted
                        ? "This event has already started."
                        : "This event is sold out."}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isBooking || eventStarted || soldOut}
                    className="mt-7 min-h-12 w-full rounded-xl bg-[#2e5bff] px-5 text-sm font-bold text-white transition hover:bg-[#214be4] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isBooking ? "Booking..." : "Confirm booking"}
                  </button>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default BookingPage;
