
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import EventsPage from "./EventsPage";
import { getEvents } from "../api/eventsApi";

vi.mock("../api/eventsApi", () => ({
  getEvents: vi.fn(),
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

const renderEventsPage = () =>
  render(
    <MemoryRouter initialEntries={["/events"]}>
      <Routes>
        <Route path="/events" element={<EventsPage />} />
        <Route
          path="/events/:eventId/book"
          element={<p>Dedicated booking page</p>}
        />
      </Routes>
    </MemoryRouter>,
  );

describe("EventsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays a loading state while events are being fetched", () => {
    getEvents.mockReturnValue(new Promise(() => {}));

    renderEventsPage();

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("fetches and displays events", async () => {
    getEvents.mockResolvedValue(mockEvents);

    renderEventsPage();

    expect(await screen.findAllByText("Tech Conference")).not.toHaveLength(0);
    expect(screen.getAllByText("Music Festival")).not.toHaveLength(0);
    expect(screen.getAllByText("A conference about modern technology.")).not.toHaveLength(0);
  });

  it("features an upcoming event in the carousel", async () => {
    getEvents.mockResolvedValue(mockEvents);

    renderEventsPage();
    await screen.findAllByText("Tech Conference");

    const carousel = screen.getByRole("region", {
      name: "Upcoming events carousel",
    });

    expect(
      await within(carousel).findByRole("heading", {
        level: 3,
        name: /Tech Conference|Music Festival/,
      }),
    ).toBeInTheDocument();
  });

  it("searches events using the entered query", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    renderEventsPage();

    await screen.findAllByText("Tech Conference");

    const searchInput = screen.getByRole("searchbox", {
      name: /search events/i,
    });

    await user.type(searchInput, "concert");
    await user.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() => {
      expect(getEvents).toHaveBeenLastCalledWith({
        name: "concert",
        venue: "",
        category: "",
        startDate: "",
        endDate: "",
        minPrice: "",
        maxPrice: "",
      });
    });
  });

  it("displays an empty state when no events are available", async () => {
    getEvents.mockResolvedValue([]);

    renderEventsPage();

    expect(await screen.findByText(/no events found/i)).toBeInTheDocument();
  });

  it("displays an error message when fetching events fails", async () => {
    getEvents.mockRejectedValue(new Error("Network error"));

    renderEventsPage();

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

    renderEventsPage();

    await screen.findAllByText("Tech Conference");

    expect(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    ).toBeDisabled();
  });

  it("navigates to a dedicated booking page for the selected event", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    renderEventsPage();

    await screen.findAllByText("Tech Conference");

    await user.click(
      screen.getByRole("button", {
        name: /book tickets for tech conference/i,
      }),
    );

    expect(screen.getByText("Dedicated booking page")).toBeInTheDocument();
  });
});
