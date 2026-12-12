import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import BookingPage from "./BookingPage";
import { getEvents } from "../../events/api/eventsApi";
import { createBooking } from "../api/bookingsApi";

vi.mock("../../events/api/eventsApi", () => ({
  getEvents: vi.fn(),
}));

vi.mock("../api/bookingsApi", () => ({
  createBooking: vi.fn(),
}));

const event = {
  id: "event-123",
  name: "Tech Conference",
  description: "A conference about modern technology.",
  category: "Technology",
  venue: "Convention Centre",
  start_time: new Date(Date.now() + 86400000 * 10).toISOString(),
  price: "499.00",
  available_seats: 5,
};

const renderBookingPage = () =>
  render(
    <MemoryRouter initialEntries={["/events/event-123/book"]}>
      <Routes>
        <Route path="/events/:eventId/book" element={<BookingPage />} />
        <Route path="/my-bookings" element={<p>My bookings</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("BookingPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads the selected event and presents its booking details", async () => {
    getEvents.mockResolvedValue([event]);

    renderBookingPage();

    expect(await screen.findByRole("heading", { name: "Tech Conference" }))
      .toBeInTheDocument();
    expect(screen.getByText("Convention Centre")).toBeInTheDocument();
    expect(getEvents).toHaveBeenCalledOnce();
  });

  it("rejects a ticket quantity above current availability", async () => {
    const user = userEvent.setup();
    getEvents.mockResolvedValue([event]);

    renderBookingPage();
    await screen.findByRole("heading", { name: "Tech Conference" });

    const ticketInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(ticketInput);
    await user.type(ticketInput, "6");
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(
      await screen.findByText(/valid number of available tickets/i),
    ).toBeInTheDocument();
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("submits a booking and shows confirmation", async () => {
    const user = userEvent.setup();
    getEvents.mockResolvedValue([event]);
    createBooking.mockResolvedValue({ id: "booking-123" });

    renderBookingPage();
    await screen.findByRole("heading", { name: "Tech Conference" });

    await user.clear(screen.getByLabelText(/number of tickets/i));
    await user.type(screen.getByLabelText(/number of tickets/i), "2");
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(createBooking).toHaveBeenCalledWith({
      event_id: "event-123",
      tickets: 2,
    });
    expect(await screen.findByText("Booking confirmed.")).toBeInTheDocument();
  });

  it("shows the API error when booking fails", async () => {
    const user = userEvent.setup();
    getEvents.mockResolvedValue([event]);
    createBooking.mockRejectedValue({
      response: { data: { detail: "Not enough available seats" } },
    });

    renderBookingPage();
    await screen.findByRole("heading", { name: "Tech Conference" });
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(
      await screen.findByText("Not enough available seats"),
    ).toBeInTheDocument();
  });
});
