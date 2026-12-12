import { beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../../lib/api/client";
import { createEvent, updateEvent, deleteEvent, addSeats } from "./adminApi";

vi.mock("../../../lib/api/client", () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const eventData = {
  event_code: "TECH2026",
  name: "Tech Conference",
  description: "A technology conference",
  start_time: "2027-03-15T10:00:00Z",
  price: "499.00",
  total_seats: 100,
};

describe("Admin API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an event", async () => {
    const responseData = { id: "event-123", ...eventData };

    api.post.mockResolvedValue({ data: responseData });

    const result = await createEvent(eventData);

    expect(api.post).toHaveBeenCalledWith("/api/events", eventData);
    expect(result).toEqual(responseData);
  });

  it("updates an existing event", async () => {
    const responseData = { id: "event-123", ...eventData };

    api.put.mockResolvedValue({ data: responseData });

    const result = await updateEvent("event-123", eventData);

    expect(api.put).toHaveBeenCalledWith("/api/events/event-123", eventData);
    expect(result).toEqual(responseData);
  });

  it("deletes an event", async () => {
    api.delete.mockResolvedValue({});

    await deleteEvent("event-123");

    expect(api.delete).toHaveBeenCalledWith("/api/events/event-123");
  });

  it("adds seats to an existing event", async () => {
    const responseData = {
      id: "event-123",
      ...eventData,
      total_seats: 120,
      available_seats: 110,
    };

    api.put.mockResolvedValue({ data: responseData });

    const result = await addSeats(
      { ...eventData, id: "event-123", available_seats: 90 },
      20,
    );

    expect(api.put).toHaveBeenCalledWith("/api/events/event-123", {
      event_code: eventData.event_code,
      name: eventData.name,
      description: eventData.description,
      start_time: eventData.start_time,
      price: eventData.price,
      total_seats: 120,
    });

    expect(result).toEqual(responseData);
  });
});
