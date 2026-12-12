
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
  venue: "",
  category: "",
  start_time: "",
  price: "",
  total_seats: "",
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(price));

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

const toLocalDateTime = (date) => {
  const localDate = new Date(date);
  const offset = localDate.getTimezoneOffset() * 60000;

  return new Date(localDate.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const inputClass =
  "w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 py-3 text-sm text-[#201f20] outline-none transition placeholder:text-[#606060] focus:border-[#2e5bff]";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-[#606060]";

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
      venue: event.venue || "",
      category: event.category || "",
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
      event_code: formData.event_code.trim().toUpperCase(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      start_time: new Date(formData.start_time).toISOString(),
      price: formData.price,
      total_seats: Number(formData.total_seats),
      ...(formData.venue.trim() ? { venue: formData.venue.trim() } : {}),
      ...(formData.category.trim() ? { category: formData.category.trim() } : {}),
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
        const createdEvent = await createEvent({
          ...eventData,
          venue: formData.venue.trim(),
          category: formData.category.trim(),
        });

        setEvents((currentEvents) => [
          createdEvent,
          ...currentEvents,
        ]);
      }

      closeForm();
    } catch (submissionError) {
      setError(
        submissionError.response?.data?.detail ||
          submissionError.message ||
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
      const updatedEvent = await addSeats(addingSeatsEvent, seats);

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
          submissionError.message ||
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

    if (!confirmed) return;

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
          deletionError.message ||
          "Unable to delete event. Please try again.",
      );
    }
  };

  const totalSeats = events.reduce(
    (total, event) => total + event.total_seats,
    0,
  );

  const availableSeats = events.reduce(
    (total, event) => total + event.available_seats,
    0,
  );

  const inputFields = [
    {
      name: "event_code",
      label: "Event code",
      placeholder: "E.g. MUSIC2026",
      required: true,
      minLength: 2,
      maxLength: 50,
    },
    {
      name: "name",
      label: "Event name",
      placeholder: "E.g. The Indie Music Festival",
      required: true,
      minLength: 2,
      maxLength: 150,
    },
    {
      name: "venue",
      label: "Venue",
      placeholder: "E.g. Jawaharlal Nehru Stadium",
      required: !editingEvent,
      maxLength: 200,
    },
    {
      name: "category",
      label: "Category",
      placeholder: "E.g. Music, Technology, Sports",
      required: !editingEvent,
      maxLength: 100,
    },
    {
      name: "start_time",
      label: "Start time",
      type: "datetime-local",
      required: true,
    },
    {
      name: "price",
      label: "Ticket price (INR)",
      type: "number",
      placeholder: "499",
      required: true,
      min: 0,
      step: "0.01",
    },
    {
      name: "total_seats",
      label: "Total seats",
      type: "number",
      placeholder: "250",
      required: true,
      min: 1,
      step: 1,
    },
  ];

  return (
    <main className="min-h-screen bg-[#ffffff] px-4 py-10 text-[#201f20] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#2e5bff]">
              TDD KATA / CONTROL ROOM
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Your events.
              <br />
              <span className="text-[#2e5bff]">Your stage.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#606060]">
              Create experiences, manage ticket inventory, and keep
              every event running smoothly.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-12 rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff] transition hover:bg-[#214be4]"
          >
            + Create event
          </button>
        </header>

        <section className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total events", value: events.length },
            { label: "Total capacity", value: totalSeats.toLocaleString("en-IN") },
            { label: "Available seats", value: availableSeats.toLocaleString("en-IN") },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#606060]">
                {item.label}
              </p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-[#2e5bff]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {(isFormOpen || addingSeatsEvent) && (
          <section className="mb-10 rounded-2xl border border-[#2e5bff]/30 bg-[#f7f6f6] p-6 sm:p-8">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2e5bff]">
                  {addingSeatsEvent ? "Inventory management" : "Event management"}
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  {addingSeatsEvent
                    ? "Expand capacity"
                    : editingEvent
                      ? "Edit event"
                      : "Create something memorable"}
                </h2>
              </div>

              <button
                type="button"
                onClick={addingSeatsEvent ? closeAddSeatsForm : closeForm}
                disabled={isSaving}
                aria-label="Close form"
                className="rounded-lg border border-[#e0e0df] px-3 py-2 text-sm text-[#606060] hover:bg-[#f7f6f6]"
              >
                Close
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {addingSeatsEvent ? (
              <form onSubmit={handleAddSeats} className="max-w-xl space-y-5">
                <p className="text-sm text-[#606060]">
                  Adding seats to <strong className="text-[#201f20]">{addingSeatsEvent.name}</strong>.
                  Current capacity: {addingSeatsEvent.total_seats}.
                </p>

                <div>
                  <label htmlFor="additional_seats" className={labelClass}>
                    Additional seats
                  </label>
                  <input
                    id="additional_seats"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={additionalSeats}
                    onChange={(event) => setAdditionalSeats(event.target.value)}
                    className={inputClass}
                    placeholder="Enter number of seats"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff] disabled:opacity-50"
                  >
                    {isSaving ? "Adding..." : "Confirm add seats"}
                  </button>
                  <button
                    type="button"
                    onClick={closeAddSeatsForm}
                    disabled={isSaving}
                    className="rounded-xl border border-[#e0e0df] px-6 py-3 text-sm font-semibold text-[#494949]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                {inputFields.map((field) => (
                  <div
                    key={field.name}
                    className={field.name === "name" || field.name === "start_time" ? "sm:col-span-2" : ""}
                  >
                    <label htmlFor={field.name} className={labelClass}>
                      {field.label}
                    </label>
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      required={field.required}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      min={field.min}
                      step={field.step}
                      value={formData[field.name]}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label htmlFor="description" className={labelClass}>
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Tell people what makes this event worth attending..."
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap gap-3 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff] disabled:opacity-50"
                  >
                    {isSaving
                      ? "Saving..."
                      : editingEvent
                        ? "Update event"
                        : "Publish event"}
                  </button>

                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={isSaving}
                    className="rounded-xl border border-[#e0e0df] px-6 py-3 text-sm font-semibold text-[#494949]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {error && !isFormOpen && !addingSeatsEvent && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {isLoading && (
          <div role="status" className="py-20 text-center text-[#606060]">
            Loading events...
          </div>
        )}

        {!isLoading && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e0e0df] bg-[#f7f6f6] px-6 py-16 text-center">
            <p className="text-4xl">✳</p>
            <h2 className="mt-5 text-2xl font-bold">No events found</h2>
            <p className="mt-2 text-sm text-[#606060]">
              Create your first event to get things moving.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-6 rounded-xl bg-[#2e5bff] px-6 py-3 text-sm font-bold text-[#ffffff]"
            >
              Create your first event
            </button>
          </div>
        )}

        {!isLoading && events.length > 0 && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Event inventory</h2>
              <span className="text-xs text-[#606060]">
                {events.length} {events.length === 1 ? "event" : "events"}
              </span>
            </div>

            <div className="space-y-4">
              {events.map((event) => (
                <article
                  key={event.id}
                  className="rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-5 transition hover:border-[#2e5bff]/30 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#2e5bff]/10 px-3 py-1 text-xs font-bold text-[#2e5bff]">
                          {event.event_code}
                        </span>
                        {event.category && (
                          <span className="rounded-full border border-[#e0e0df] px-3 py-1 text-xs text-[#b2b4a9]">
                            {event.category}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 text-xl font-bold">{event.name}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#606060]">
                        {event.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#b2b4a9]">
                        {event.venue && <span>⌖ {event.venue}</span>}
                        <span>◷ {formatDate(event.start_time)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 border-t border-[#e0e0df] pt-5 lg:min-w-80 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <div>
                        <p className="text-xs text-[#606060]">Ticket price</p>
                        <p className="mt-2 font-bold">{formatPrice(event.price)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#606060]">Available / Capacity</p>
                        <p className="mt-2 font-bold text-[#2e5bff]">
                          {event.available_seats} / {event.total_seats}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-[#e0e0df] pt-5">
                    <button
                      type="button"
                      onClick={() => openEditForm(event)}
                      aria-label={`Edit ${event.name}`}
                      className="rounded-lg border border-[#e0e0df] px-4 py-2 text-xs font-semibold text-[#494949] transition hover:border-[#2e5bff]/50 hover:text-[#2e5bff]"
                    >
                      Edit event
                    </button>

                    <button
                      type="button"
                      onClick={() => openAddSeatsForm(event)}
                      aria-label={`Add seats to ${event.name}`}
                      className="rounded-lg border border-[#2e5bff]/30 px-4 py-2 text-xs font-semibold text-[#2e5bff] transition hover:bg-[#2e5bff]/10"
                    >
                      + Add seats
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(event)}
                      aria-label={`Delete ${event.name}`}
                      className="rounded-lg border border-red-500/30 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default AdminPage;
