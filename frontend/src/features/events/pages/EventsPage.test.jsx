
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import EventsPage from "./EventsPage";
import { getEvents } from "../api/eventsApi";
import { createBooking } from "../../bookings/api/bookingsApi";

vi.mock("../api/eventsApi", () => ({
  getEvents: vi.fn(),
}));

vi.mock("../../bookings/api/bookingsApi", () => ({
  createBooking: vi.fn(),
}));

const mockEvents = [
  {
    id: "event-123",
    event_code: "TECH2027",
    name: "Tech Conference",
    description: "A conference about modern technology.",
    start_time: "2027-01-15T10:00:00Z",
    price: "499.00",
    total_seats: 100,
    available_seats: 75,
    created_at: "2026-12-01T10:00:00Z",
  },
  {
    id: "event-456",
    event_code: "MUSIC2027",
    name: "Music Festival",
    description: "A live music festival.",
    start_time: "2027-02-20T18:00:00Z",
    price: "999.00",
    total_seats: 200,
    available_seats: 150,
    created_at: "2026-12-02T10:00:00Z",
  },
];

describe("EventsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays a loading state while events are being fetched", () => {
    getEvents.mockReturnValue(new Promise(() => {}));

    render(<EventsPage />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("fetches and displays events", async () => {
    getEvents.mockResolvedValue(mockEvents);

    render(<EventsPage />);

    expect(await screen.findByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(
      screen.getByText("A conference about modern technology."),
    ).toBeInTheDocument();
  });

  it("searches events using the entered query", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    render(<EventsPage />);

    await screen.findByText("Tech Conference");

    const searchInput = screen.getByRole("searchbox", {
      name: /search events/i,
    });

    await user.type(searchInput, "concert");
    await user.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() => {
      expect(getEvents).toHaveBeenLastCalledWith("concert");
    });
  });

  it("displays an empty state when no events are available", async () => {
    getEvents.mockResolvedValue([]);

    render(<EventsPage />);

    expect(await screen.findByText(/no events found/i)).toBeInTheDocument();
  });

  it("displays an error message when fetching events fails", async () => {
    getEvents.mockRejectedValue(new Error("Network error"));

    render(<EventsPage />);

    expect(
      await screen.findByText(/unable to load events/i),
    ).toBeInTheDocument();
  });

  it("disables booking for events that have already started", async () => {
    getEvents.mockResolvedValue([
      {
        ...mockEvents[0],
        start_time: "2026-01-15T10:00:00Z",
      },
    ]);

    render(<EventsPage />);

    await screen.findByText("Tech Conference");

    expect(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    ).toBeDisabled();
  });

  it("opens the booking form for the selected event", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    render(<EventsPage />);

    await screen.findByText("Tech Conference");

    await user.click(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: /book tickets for tech conference/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/number of tickets/i),
    ).toBeInTheDocument();
  });

  it("creates a booking with the selected event and ticket quantity", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    createBooking.mockResolvedValue({
      id: "booking-123",
      user_id: "user-123",
      event_id: "event-123",
      tickets: 2,
      total_price: "998.00",
      status: "confirmed",
      booked_at: "2026-12-11T16:00:00Z",
    });

    render(<EventsPage />);

    await screen.findByText("Tech Conference");

    await user.click(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    );

    const ticketInput = screen.getByLabelText(/number of tickets/i);

    await user.clear(ticketInput);
    await user.type(ticketInput, "2");

    await user.click(
      screen.getByRole("button", {
        name: /confirm booking/i,
      }),
    );

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledWith({
        event_id: "event-123",
        tickets: 2,
      });
    });

    expect(
      await screen.findByText(/booking confirmed successfully/i),
    ).toBeInTheDocument();
  });

  it("displays an error when booking fails", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    createBooking.mockRejectedValue({
      response: {
        data: {
          detail: "Not enough available seats",
        },
      },
    });

    render(<EventsPage />);

    await screen.findByText("Tech Conference");

    await user.click(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    );

    const ticketInput = screen.getByLabelText(/number of tickets/i);

    await user.clear(ticketInput);
    await user.type(ticketInput, "2");

    await user.click(
      screen.getByRole("button", {
        name: /confirm booking/i,
      }),
    );

    expect(
      await screen.findByText(/not enough available seats/i),
    ).toBeInTheDocument();
  });
});
