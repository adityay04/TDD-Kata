
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGet } = vi.hoisted(() => ({
  mockGet: vi.fn(),
}));

vi.mock("../../../lib/api/client", () => ({
  default: {
    get: mockGet,
  },
}));

import { getEvents } from "./eventsApi";

describe("Events API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches all events", async () => {
    const events = [
      {
        id: "event-123",
        event_code: "TECH2026",
        name: "Tech Conference",
        description: "A technology conference.",
        start_time: "2027-01-15T10:00:00Z",
        price: "499.00",
        total_seats: 100,
        available_seats: 75,
        created_at: "2026-12-01T10:00:00Z",
      },
    ];

    mockGet.mockResolvedValue({ data: events });

    const result = await getEvents();

    expect(mockGet).toHaveBeenCalledWith("/api/events", {
      params: {},
    });
    expect(result).toEqual(events);
  });

  it("fetches events using a search query", async () => {
    const events = [
      {
        id: "event-123",
        event_code: "TECH2026",
        name: "Tech Conference",
        description: "A technology conference.",
        start_time: "2027-01-15T10:00:00Z",
        price: "499.00",
        total_seats: 100,
        available_seats: 75,
        created_at: "2026-12-01T10:00:00Z",
      },
    ];

    mockGet.mockResolvedValue({ data: events });

    const result = await getEvents("  concert  ");

    expect(mockGet).toHaveBeenCalledWith("/api/events", {
      params: { search: "concert" },
    });
    expect(result).toEqual(events);
  });

  it("searches events using advanced filters", async () => {
    mockGet.mockResolvedValue({ data: [] });

    await getEvents({
      name: "conference",
      venue: "Delhi",
      category: "Technology",
      startDate: "2027-01-01",
      endDate: "2027-12-31",
      minPrice: "500",
      maxPrice: "1000",
    });

    expect(mockGet).toHaveBeenCalledWith("/api/events/search", {
      params: {
        name: "conference",
        venue: "Delhi",
        category: "Technology",
        start_date: "2027-01-01",
        end_date: "2027-12-31",
        min_price: "500",
        max_price: "1000",
      },
    });
  });
});
