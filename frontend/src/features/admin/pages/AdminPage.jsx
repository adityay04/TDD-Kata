
import { useEffect, useState } from "react";
import { getEvents } from "../../events/api/eventsApi";
import {
  createEvent,
  updateEvent,
  addSeats,
  deleteEvent,
} from "../api/adminApi";

const initialForm = {
  event_code: "",
  name: "",
  description: "",
  start_time: "",
  price: "",
  total_seats: "",
};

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

const toLocalDateTime = (date) => {
  const localDate = new Date(date);
  const offset = localDate.getTimezoneOffset() * 60000;

  return new Date(localDate.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const AdminPage = () => {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [isSaving, setIsSaving] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [addingSeatsEvent, setAddingSeatsEvent] = useState(null);
  const [additionalSeats, setAdditionalSeats] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchEvents = async () => {
      try {
        const data = await getEvents();

        if (isActive) {
          setEvents(data);
        }
      } catch {
        if (isActive) {
          setError("Unable to load events. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      isActive = false;
    };
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingEvent(null);
    setAddingSeatsEvent(null);
    setFormData(initialForm);
    setError("");
    setIsFormOpen(true);
  };

  const openEditForm = (event) => {
    setAddingSeatsEvent(null);
    setEditingEvent(event);
    setFormData({
      event_code: event.event_code,
      name: event.name,
      description: event.description,
      start_time: toLocalDateTime(event.start_time),
      price: String(event.price),
      total_seats: String(event.total_seats),
    });
    setError("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingEvent(null);
    setFormData(initialForm);
    setError("");
  };

  const openAddSeatsForm = (event) => {
    setIsFormOpen(false);
    setEditingEvent(null);
    setAddingSeatsEvent(event);
    setAdditionalSeats("");
    setError("");
  };

  const closeAddSeatsForm = () => {
    setAddingSeatsEvent(null);
    setAdditionalSeats("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const eventData = {
      ...formData,
      event_code: formData.event_code.trim().toUpperCase(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      start_time: new Date(formData.start_time).toISOString(),
      price: formData.price,
      total_seats: Number(formData.total_seats),
    };

    setIsSaving(true);

    try {
      if (editingEvent) {
        const updatedEvent = await updateEvent(
          editingEvent.id,
          eventData,
        );

        setEvents((currentEvents) =>
          currentEvents.map((currentEvent) =>
            currentEvent.id === updatedEvent.id
              ? updatedEvent
              : currentEvent,
          ),
        );
      } else {
        const createdEvent = await createEvent(eventData);

        setEvents((currentEvents) => [
          createdEvent,
          ...currentEvents,
        ]);
      }

      closeForm();
    } catch (submissionError) {
      setError(
        submissionError.response?.data?.detail ||
          `Unable to ${editingEvent ? "update" : "create"} event. Please try again.`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSeats = async (event) => {
    event.preventDefault();
    setError("");

    const seats = Number(additionalSeats);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a valid number of additional seats.");
      return;
    }

    setIsSaving(true);

    try {
      const updatedEvent = await addSeats(
        addingSeatsEvent,
        seats,
      );

      setEvents((currentEvents) =>
        currentEvents.map((currentEvent) =>
          currentEvent.id === updatedEvent.id
            ? updatedEvent
            : currentEvent,
        ),
      );

      closeAddSeatsForm();
    } catch (submissionError) {
      setError(
        submissionError.response?.data?.detail ||
          "Unable to add seats. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${event.name}?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await deleteEvent(event.id);

      setEvents((currentEvents) =>
        currentEvents.filter(
          (currentEvent) => currentEvent.id !== event.id,
        ),
      );
    } catch (deletionError) {
      setError(
        deletionError.response?.data?.detail ||
          "Unable to delete event. Please try again.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-indigo-400">
            Administration
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            Admin Dashboard
          </h1>

          <p className="mt-4 text-slate-400">
            Manage events, ticket availability, and reservations.
          </p>
        </section>

        <div className="mb-8 flex justify-end">
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-11 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
          >
            Create Event
          </button>
        </div>

        {isFormOpen && (
          <section className="mb-10 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
            <h2 className="mb-6 text-2xl font-semibold">
              {editingEvent ? "Edit event" : "Create a new event"}
            </h2>

            <form onSubmit={handleSubmit} className="grid gap-5">
              <div>
                <label
                  htmlFor="event_code"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Event Code
                </label>
                <input
                  id="event_code"
                  name="event_code"
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={formData.event_code}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Event Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="start_time"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Start Time
                </label>
                <input
                  id="start_time"
                  name="start_time"
                  type="datetime-local"
                  required
                  value={formData.start_time}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Ticket Price
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="total_seats"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Total Seats
                </label>
                <input
                  id="total_seats"
                  name="total_seats"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={formData.total_seats}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-11 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : editingEvent
                      ? "Update Event"
                      : "Save Event"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className="min-h-11 rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {addingSeatsEvent && (
          <section className="mb-10 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
            <h2 className="mb-2 text-2xl font-semibold">
              Add seats
            </h2>

            <p className="mb-6 text-sm text-slate-400">
              Add more seats to {addingSeatsEvent.name}.
            </p>

            <form onSubmit={handleAddSeats} className="grid gap-5">
              <div>
                <label
                  htmlFor="additional_seats"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Additional Seats
                </label>

                <input
                  id="additional_seats"
                  name="additional_seats"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={additionalSeats}
                  onChange={(event) =>
                    setAdditionalSeats(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-11 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? "Adding..." : "Confirm Add Seats"}
                </button>

                <button
                  type="button"
                  onClick={closeAddSeatsForm}
                  disabled={isSaving}
                  className="min-h-11 rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300"
          >
            {error}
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

        {!isLoading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold">No events found</h2>
            <p className="mt-2 text-slate-400">
              Create an event to start managing your reservations.
            </p>
          </div>
        )}

        {!isLoading && events.length > 0 && (
          <section className="grid gap-5">
            {events.map((event) => (
              <article
                key={event.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                      {event.event_code}
                    </p>

                    <h2 className="mt-2 text-xl font-semibold">
                      {event.name}
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      {event.description}
                    </p>

                    <p className="mt-4 text-sm text-slate-400">
                      {formatDate(event.start_time)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-6 sm:text-right">
                    <div>
                      <p className="text-xs text-slate-500">
                        Ticket price
                      </p>
                      <p className="mt-1 font-semibold">
                        {formatPrice(event.price)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Available seats
                      </p>
                      <p className="mt-1 font-semibold">
                        {event.available_seats} / {event.total_seats}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                  <button
                    type="button"
                    onClick={() => openEditForm(event)}
                    aria-label={`Edit ${event.name}`}
                    className="rounded-lg border border-indigo-500/40 px-4 py-2 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/10"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => openAddSeatsForm(event)}
                    aria-label={`Add seats to ${event.name}`}
                    className="rounded-lg border border-emerald-500/40 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
                  >
                    Add Seats
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(event)}
                    aria-label={`Delete ${event.name}`}
                    className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
};

export default AdminPage;
