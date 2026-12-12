
import { useEffect, useState } from "react";
import {
  cancelBooking,
  getMyBookings,
} from "../api/bookingsApi";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(price));
};

const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let isActive = true;

    const fetchBookings = async () => {
      try {
        const data = await getMyBookings();

        if (isActive) {
          setBookings(data);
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

  const handleCancellation = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) {
      return;
    }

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

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-indigo-400">
            Your activity
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            My Bookings
          </h1>

          <p className="mt-4 text-slate-400">
            View your reservations and manage your tickets.
          </p>
        </section>

        {isLoading && (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center text-slate-400"
          >
            Loading bookings...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300"
          >
            {error}
          </div>
        )}

        {!isLoading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold">
              You have no bookings yet
            </h2>
            <p className="mt-2 text-slate-400">
              Explore available events to reserve your tickets.
            </p>
          </div>
        )}

        {!isLoading && bookings.length > 0 && (
          <section className="grid gap-5">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Booking ID
                    </p>

                    <h2 className="mt-1 break-all font-semibold text-white">
                      {booking.id}
                    </h2>

                    <p className="mt-4 text-sm text-slate-400">
                      Event ID: {booking.event_id}
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Booked on: {formatDate(booking.booked_at)}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.status === "confirmed"
                        ? "bg-emerald-500/10 text-emerald-300"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-slate-800 pt-5 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-8">
                    <div>
                      <p className="text-xs text-slate-500">Tickets</p>
                      <p className="mt-1 font-semibold">
                        {booking.tickets}{" "}
                        {booking.tickets === 1 ? "ticket" : "tickets"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Total paid</p>
                      <p className="mt-1 font-semibold">
                        {formatPrice(booking.total_price)}
                      </p>
                    </div>
                  </div>

                  {booking.status === "confirmed" && (
                    <button
                      type="button"
                      aria-label={`Cancel booking ${booking.id}`}
                      onClick={() => handleCancellation(booking.id)}
                      disabled={cancellingId !== null}
                      className="min-h-11 rounded-xl border border-red-500/40 px-5 font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {cancellingId === booking.id
                        ? "Cancelling..."
                        : "Cancel booking"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
};

export default MyBookingsPage;
