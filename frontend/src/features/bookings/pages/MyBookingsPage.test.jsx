
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import MyBookingsPage from "./MyBookingsPage";
import {
  getMyBookings,
  cancelBooking,
} from "../api/bookingsApi";
import { getEvents } from "../../events/api/eventsApi";

vi.mock("../api/bookingsApi", () => ({
  getMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

vi.mock("../../events/api/eventsApi", () => ({
  getEvents: vi.fn(),
}));

const mockBookings = [
  {
    id: "booking-123",
    user_id: "user-123",
    event_id: "event-123",
    tickets: 2,
    total_price: "998.00",
    status: "confirmed",
    booked_at: "2026-12-10T10:00:00Z",
  },
  {
    id: "booking-456",
    user_id: "user-123",
    event_id: "event-456",
    tickets: 1,
    total_price: "999.00",
    status: "cancelled",
    booked_at: "2026-12-09T10:00:00Z",
  },
];

describe("MyBookingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("confirm", vi.fn(() => true));
    getEvents.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a loading state while bookings are being fetched", () => {
    getMyBookings.mockReturnValue(new Promise(() => {}));

    render(<MyBookingsPage />);

    expect(screen.getByText(/loading bookings/i)).toBeInTheDocument();
  });

  it("displays the user's bookings", async () => {
    getMyBookings.mockResolvedValue(mockBookings);

    render(<MyBookingsPage />);

    expect(await screen.findByText("booking-123")).toBeInTheDocument();
    expect(screen.getByText("booking-456")).toBeInTheDocument();
    expect(screen.getByText("2 tickets")).toBeInTheDocument();
    expect(screen.getByText("₹998.00")).toBeInTheDocument();
    expect(screen.getByText("confirmed")).toBeInTheDocument();
    expect(screen.getByText("cancelled")).toBeInTheDocument();
  });

  it("shows an empty state when the user has no bookings", async () => {
    getMyBookings.mockResolvedValue([]);

    render(<MyBookingsPage />);

    expect(
      await screen.findByText(/you have no bookings yet/i),
    ).toBeInTheDocument();
  });

  it("shows an error when bookings cannot be loaded", async () => {
    getMyBookings.mockRejectedValue(new Error("Network error"));

    render(<MyBookingsPage />);

    expect(
      await screen.findByText(/unable to load your bookings/i),
    ).toBeInTheDocument();
  });

  it("cancels a confirmed booking", async () => {
    const user = userEvent.setup();

    getMyBookings.mockResolvedValue(mockBookings);
    cancelBooking.mockResolvedValue({
      ...mockBookings[0],
      status: "cancelled",
    });

    render(<MyBookingsPage />);

    await screen.findByText("booking-123");

    await user.click(
      screen.getByRole("button", {
        name: /cancel booking booking-123/i,
      }),
    );

    await waitFor(() => {
      expect(cancelBooking).toHaveBeenCalledWith("booking-123");
    });

    await waitFor(() => {
      const bookingCard = screen
        .getByText("booking-123")
        .closest("article");

      expect(bookingCard).toHaveTextContent("cancelled");
    });
  });

  it("shows an error when cancellation fails", async () => {
    const user = userEvent.setup();

    getMyBookings.mockResolvedValue(mockBookings);
    cancelBooking.mockRejectedValue({
      response: {
        data: {
          detail: "Cannot cancel booking after event has started",
        },
      },
    });

    render(<MyBookingsPage />);

    await screen.findByText("booking-123");

    await user.click(
      screen.getByRole("button", {
        name: /cancel booking booking-123/i,
      }),
    );

    expect(
      await screen.findByText(
        /cannot cancel booking after event has started/i,
      ),
    ).toBeInTheDocument();
  });
});
