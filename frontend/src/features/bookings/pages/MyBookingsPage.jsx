
import { useEffect, useState } from "react";
import {
  cancelBooking,
  getMyBookings,
} from "../api/bookingsApi";
import { getEvents } from "../../events/api/eventsApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price));

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

const hasEventStarted = (startTime) =>
  new Date(startTime).getTime() <= Date.now();

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    let isActive = true;

    const fetchBookings = async () => {
      try {
        const [data, eventData] = await Promise.all([
          getMyBookings(),
          getEvents(),
        ]);

        if (isActive) {
          setBookings(data);
          setEvents(eventData);
        }
      } catch {
        if (isActive) {
          setError("Unable to load your bookings. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      isActive = false;
    };
  }, []);

  const handleCancellation = async (booking) => {
    const event = events.find(
      (item) => item.id === booking.event_id,
    );

    if (event && hasEventStarted(event.start_time)) {
      setError("Cannot cancel a booking after the event has started.");
      return;
    }

    const bookingId = booking.id;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    setCancellingId(bookingId);
    setError("");

    try {
      const updatedBooking = await cancelBooking(bookingId);

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === bookingId
            ? { ...booking, ...updatedBooking }
            : booking,
        ),
      );
    } catch (cancellationError) {
      setError(
        cancellationError.response?.data?.detail ||
          "Unable to cancel this booking. Please try again.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed",
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.status !== "confirmed",
  );

  const totalTickets = confirmedBookings.reduce(
    (total, booking) => total + booking.tickets,
    0,
  );

  const totalSpent = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.total_price),
    0,
  );

  return (
    <main className="min-h-screen bg-[#ffffff] px-4 py-10 text-[#201f20] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#2e5bff]">
            TDD KATA / YOUR PASSES
          </p>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Your nights.
            <br />
            <span className="text-[#2e5bff]">Your memories.</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-6 text-[#606060]">
            All your reservations in one place. Keep track of your
            tickets and manage your bookings.
          </p>
        </header>

        {!isLoading && !error && (
          <section className="mb-10 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total bookings", value: bookings.length },
              { label: "Active tickets", value: totalTickets },
              { label: "Confirmed spend", value: totalSpent.toFixed(2) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#606060]">
                  {item.label}
                </p>

                <p className="mt-3 text-2xl font-bold text-[#2e5bff]">
                  {item.value}
                </p>
              </div>
            ))}
          </section>
        )}

        {isLoading && (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center text-sm text-[#606060]"
          >
            Loading bookings...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {!isLoading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e0e0df] bg-[#f7f6f6] px-6 py-16 text-center">
            <p className="text-4xl text-[#2e5bff]">✳</p>

            <h2 className="mt-5 text-2xl font-bold">
              You have no bookings yet
            </h2>

            <p className="mt-2 text-sm text-[#606060]">
              Your next great experience is waiting to be booked.
            </p>

            <a
              href="/events"
              className="mt-6 inline-flex rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff] transition hover:bg-[#214be4]"
            >
              Explore events
            </a>
          </div>
        )}

        {!isLoading && bookings.length > 0 && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Your reservations</h2>

              <span className="text-xs text-[#606060]">
                {bookings.length}{" "}
                {bookings.length === 1 ? "booking" : "bookings"}
              </span>
            </div>

            <div className="grid gap-4">
              {bookings.map((booking) => {
                const isConfirmed = booking.status === "confirmed";
                const event = events.find(
                  (item) => item.id === booking.event_id,
                );
                const eventStarted =
                  event && hasEventStarted(event.start_time);
                const canCancel = isConfirmed && !eventStarted;

                return (
                  <article
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] transition hover:border-[#2e5bff]/25"
                  >
                    <div className="grid md:grid-cols-[1fr_auto]">
                      <div className="p-5 sm:p-7">
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                              isConfirmed
                                ? "bg-[#2e5bff]/10 text-[#2e5bff]"
                                : "bg-[#f7f6f6] text-[#606060]"
                            }`}
                          >
                            {booking.status}
                          </span>

                          <span className="text-xs text-[#606060]">
                            {formatDate(booking.booked_at)}
                          </span>
                        </div>

                        <h3 className="mt-5 text-lg font-bold">
                          Booking confirmation
                        </h3>

                        <p className="mt-2 break-all font-mono text-xs text-[#606060]">
                          {booking.id}
                        </p>

                        <p className="mt-2 break-all text-xs text-[#606060]">
                          Event reference: {booking.event_id}
                        </p>

                        <div className="mt-7 flex flex-wrap gap-8">
                          <div>
                            <p className="text-xs text-[#606060]">Tickets</p>

                            <p className="mt-1 text-lg font-bold">
                              {booking.tickets}{" "}
                              {booking.tickets === 1 ? "ticket" : "tickets"}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#606060]">
                              Total amount
                            </p>

                            <p className="mt-1 text-lg font-bold text-[#2e5bff]">
                              {formatPrice(booking.total_price)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center gap-4 border-t border-dashed border-[#e0e0df] bg-[#f7f6f6] p-5 md:w-56 md:border-l md:border-t-0 sm:p-7">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-[#606060]">
                            Reservation
                          </p>

                          <p className="mt-1 text-lg font-bold">
                            {isConfirmed ? "Confirmed" : "Closed"}
                          </p>
                        </div>

                        {isConfirmed && (
                          <button
                            type="button"
                            aria-label={`Cancel booking ${booking.id}`}
                            onClick={() => handleCancellation(booking)}
                            disabled={cancellingId !== null || !canCancel}
                            className="min-h-11 rounded-xl border border-red-500/30 px-4 py-3 text-xs font-bold text-red-600 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === booking.id
                              ? "Cancelling..."
                              : eventStarted
                                ? "Event started"
                                : "Cancel booking"}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {cancelledBookings.length > 0 && (
              <p className="mt-6 text-xs text-[#606060]">
                {cancelledBookings.length} cancelled or inactive{" "}
                {cancelledBookings.length === 1 ? "booking" : "bookings"}.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
};

export default MyBookingsPage;
