
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGet, mockPost } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
}));

vi.mock("../../../lib/api/client", () => ({
  default: {
    get: mockGet,
    post: mockPost,
  },
}));

import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "./bookingsApi";

describe("Bookings API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a booking", async () => {
    const bookingData = {
      event_id: "event-123",
      tickets: 2,
    };

    const booking = {
      id: "booking-123",
      ...bookingData,
      user_id: "user-123",
      total_price: "998.00",
      status: "confirmed",
      booked_at: "2026-12-11T16:00:00Z",
    };

    mockPost.mockResolvedValue({ data: booking });

    const result = await createBooking(bookingData);

    expect(mockPost).toHaveBeenCalledWith(
      "/api/events/event-123/book",
      { tickets: 2 },
    );
    expect(result).toEqual(booking);
  });

  it("fetches the current user's bookings", async () => {
    const bookings = [
      {
        id: "booking-123",
        user_id: "user-123",
        event_id: "event-123",
        tickets: 2,
        total_price: "998.00",
        status: "confirmed",
        booked_at: "2026-12-11T16:00:00Z",
      },
    ];

    mockGet.mockResolvedValue({ data: bookings });

    const result = await getMyBookings();

    expect(mockGet).toHaveBeenCalledWith("/api/bookings/me");
    expect(result).toEqual(bookings);
  });

  it("cancels a booking", async () => {
    const booking = {
      id: "booking-123",
      user_id: "user-123",
      event_id: "event-123",
      tickets: 2,
      total_price: "998.00",
      status: "cancelled",
      booked_at: "2026-12-11T16:00:00Z",
    };

    mockPost.mockResolvedValue({ data: booking });

    const result = await cancelBooking("booking-123");

    expect(mockPost).toHaveBeenCalledWith(
      "/api/bookings/booking-123/cancel",
    );
    expect(result).toEqual(booking);
  });
});
