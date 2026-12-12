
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

import AdminPage from "./AdminPage";
import { getEvents } from "../../events/api/eventsApi";
import {
  createEvent,
  updateEvent,
  addSeats,
  deleteEvent,
} from "../api/adminApi";

vi.mock("../../events/api/eventsApi", () => ({
  getEvents: vi.fn(),
}));

vi.mock("../api/adminApi", () => ({
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  addSeats: vi.fn(),
  deleteEvent: vi.fn(),
}));

const mockEvents = [
  {
    id: "event-123",
    event_code: "TECH2026",
    name: "Tech Conference",
    description: "A technology conference",
    start_time: "2027-03-15T10:00:00Z",
    price: "499.00",
    total_seats: 100,
    available_seats: 80,
  },
  {
    id: "event-456",
    event_code: "MUSIC2026",
    name: "Music Festival",
    description: "A live music festival",
    start_time: "2027-04-20T18:00:00Z",
    price: "999.00",
    total_seats: 200,
    available_seats: 150,
  },
];

describe("AdminPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a loading state while events are fetched", () => {
    getEvents.mockReturnValue(new Promise(() => {}));

    render(<AdminPage />);

    expect(screen.getByRole("status")).toHaveTextContent(
      /loading events/i,
    );
  });

  it("displays the events returned by the API", async () => {
    getEvents.mockResolvedValue(mockEvents);

    render(<AdminPage />);

    expect(
      await screen.findByText("Tech Conference"),
    ).toBeInTheDocument();

    expect(screen.getByText("Music Festival")).toBeInTheDocument();
    expect(screen.getByText("TECH2026")).toBeInTheDocument();
    expect(screen.getByText("MUSIC2026")).toBeInTheDocument();
  });

  it("shows an empty state when no events exist", async () => {
    getEvents.mockResolvedValue([]);

    render(<AdminPage />);

    expect(
      await screen.findByText(/no events found/i),
    ).toBeInTheDocument();
  });

  it("shows an error when events cannot be loaded", async () => {
    getEvents.mockRejectedValue(new Error("Network error"));

    render(<AdminPage />);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(/unable to load events/i);
  });

  it("opens the create event form", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue([]);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /create event/i,
      }),
    );

    expect(
      screen.getByLabelText(/event code/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/event name/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/description/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/start time/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/ticket price/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/total seats/i),
    ).toBeInTheDocument();
  });

  it("creates an event and displays it in the dashboard", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue([]);

    const createdEvent = {
      id: "event-789",
      event_code: "TECH2027",
      name: "AI Conference",
      description: "An artificial intelligence conference",
      start_time: "2027-03-15T10:00:00Z",
      price: "499.00",
      total_seats: 100,
      available_seats: 100,
    };

    createEvent.mockResolvedValue(createdEvent);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /create event/i,
      }),
    );

    await user.type(
      screen.getByLabelText(/event code/i),
      "TECH2027",
    );

    await user.type(
      screen.getByLabelText(/event name/i),
      "AI Conference",
    );

    await user.type(
      screen.getByLabelText(/venue/i),
      "Convention Center",
    );

    await user.type(
      screen.getByLabelText(/category/i),
      "Technology",
    );

    await user.type(
      screen.getByLabelText(/description/i),
      "An artificial intelligence conference",
    );

    await user.type(
      screen.getByLabelText(/start time/i),
      "2027-03-15T10:00",
    );

    await user.type(
      screen.getByLabelText(/ticket price/i),
      "499.00",
    );

    await user.type(
      screen.getByLabelText(/total seats/i),
      "100",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^publish event$/i,
      }),
    );

    await waitFor(() => {
      expect(createEvent).toHaveBeenCalledWith({
        event_code: "TECH2027",
        name: "AI Conference",
        description: "An artificial intelligence conference",
        start_time: new Date("2027-03-15T10:00").toISOString(),
        price: "499.00",
        total_seats: 100,
        venue: "Convention Center",
        category: "Technology",
      });
    });

    expect(
      await screen.findByText("AI Conference"),
    ).toBeInTheDocument();
  });

  it("displays an edit button for each event", async () => {
    getEvents.mockResolvedValue(mockEvents);

    render(<AdminPage />);

    expect(
      await screen.findByRole("button", {
        name: /edit tech conference/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /edit music festival/i,
      }),
    ).toBeInTheDocument();
  });

  it("opens the edit form with the selected event data", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /edit tech conference/i,
      }),
    );

    expect(screen.getByLabelText(/event code/i)).toHaveValue(
      "TECH2026",
    );

    expect(screen.getByLabelText(/event name/i)).toHaveValue(
      "Tech Conference",
    );

    expect(screen.getByLabelText(/description/i)).toHaveValue(
      "A technology conference",
    );

    expect(screen.getByLabelText(/ticket price/i)).toHaveValue(
      499,
    );

    expect(screen.getByLabelText(/total seats/i)).toHaveValue(
      100,
    );

    expect(
      screen.getByRole("button", {
        name: /update event/i,
      }),
    ).toBeInTheDocument();
  });

  it("updates an event and displays the updated information", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    const updatedEvent = {
      ...mockEvents[0],
      name: "Updated Tech Conference",
      price: "599.00",
    };

    updateEvent.mockResolvedValue(updatedEvent);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /edit tech conference/i,
      }),
    );

    const startTime = screen.getByLabelText(/start time/i).value;

    const nameInput = screen.getByLabelText(/event name/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Tech Conference");

    const priceInput = screen.getByLabelText(/ticket price/i);

    await user.clear(priceInput);
    await user.type(priceInput, "599.00");

    await user.click(
      screen.getByRole("button", {
        name: /update event/i,
      }),
    );

    await waitFor(() => {
      expect(updateEvent).toHaveBeenCalledWith("event-123", {
        event_code: "TECH2026",
        name: "Updated Tech Conference",
        description: "A technology conference",
        start_time: new Date(startTime).toISOString(),
        price: "599.00",
        total_seats: 100,
      });
    });

    expect(
      await screen.findByText("Updated Tech Conference"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Tech Conference"),
    ).not.toBeInTheDocument();
  });

  it("displays an error when updating an event fails", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    updateEvent.mockRejectedValue({
      response: {
        data: {
          detail: "Event code already exists",
        },
      },
    });

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /edit tech conference/i,
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: /update event/i,
      }),
    );

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Event code already exists");
  });

  it("displays an add seats button for each event", async () => {
    getEvents.mockResolvedValue(mockEvents);

    render(<AdminPage />);

    expect(
      await screen.findByRole("button", {
        name: /add seats to tech conference/i,
      }),
    ).toBeInTheDocument();
  });

  it("adds seats and updates the event availability", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    const updatedEvent = {
      ...mockEvents[0],
      total_seats: 120,
      available_seats: 100,
    };

    addSeats.mockResolvedValue(updatedEvent);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /add seats to tech conference/i,
      }),
    );

    await user.type(
      screen.getByLabelText(/additional seats/i),
      "20",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^confirm add seats$/i,
      }),
    );

    await waitFor(() => {
      expect(addSeats).toHaveBeenCalledWith(mockEvents[0], 20);
    });

    expect(
      await screen.findByText("100 / 120"),
    ).toBeInTheDocument();
  });

  it("displays an error when adding seats fails", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    addSeats.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to add seats",
        },
      },
    });

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /add seats to tech conference/i,
      }),
    );

    await user.type(
      screen.getByLabelText(/additional seats/i),
      "20",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^confirm add seats$/i,
      }),
    );

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Unable to add seats");
  });

  it("displays a delete button for each event", async () => {
    getEvents.mockResolvedValue(mockEvents);

    render(<AdminPage />);

    expect(
      await screen.findByRole("button", {
        name: /delete tech conference/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /delete music festival/i,
      }),
    ).toBeInTheDocument();
  });

  it("deletes an event after confirmation", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);
    deleteEvent.mockResolvedValue(undefined);

    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /delete tech conference/i,
      }),
    );

    expect(window.confirm).toHaveBeenCalledWith(
      "Are you sure you want to delete Tech Conference?",
    );

    await waitFor(() => {
      expect(deleteEvent).toHaveBeenCalledWith("event-123");
    });

    expect(
      screen.queryByText("Tech Conference"),
    ).not.toBeInTheDocument();

    expect(screen.getByText("Music Festival")).toBeInTheDocument();
  });

  it("does not delete an event when confirmation is cancelled", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /delete tech conference/i,
      }),
    );

    expect(deleteEvent).not.toHaveBeenCalled();

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
  });

  it("displays the backend error when an event with booking history cannot be deleted", async () => {
    const user = userEvent.setup();

    getEvents.mockResolvedValue(mockEvents);

    deleteEvent.mockRejectedValue({
      response: {
        status: 409,
        data: {
          detail: "Cannot delete event with existing bookings",
        },
      },
    });

    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<AdminPage />);

    await user.click(
      await screen.findByRole("button", {
        name: /delete tech conference/i,
      }),
    );

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(
      "Cannot delete event with existing bookings",
    );

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
  });
});
