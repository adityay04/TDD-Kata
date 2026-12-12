import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}));

vi.mock("./features/auth/useAuth", () => ({
  useAuth: mockUseAuth,
}));

vi.mock("./features/auth/pages/LoginPage", () => ({
  default: () => <p>Login page</p>,
}));

vi.mock("./features/auth/pages/RegisterPage", () => ({
  default: () => <p>Register page</p>,
}));

vi.mock("./features/events/pages/EventsPage", () => ({
  default: () => <p>Events dashboard</p>,
}));

vi.mock("./features/bookings/pages/BookingPage", () => ({
  default: () => <p>Dedicated booking page</p>,
}));

vi.mock("./features/bookings/pages/MyBookingsPage", () => ({
  default: () => <p>My bookings page</p>,
}));

vi.mock("./features/admin/pages/AdminPage", () => ({
  default: () => <h1>Admin Dashboard</h1>,
}));

vi.mock("./features/landing/pages/LandingPage", () => ({
  default: () => <h1>TDD KATA home</h1>,
}));

vi.mock("./components/layout/Navbar", () => ({
  default: () => <nav>Navigation</nav>,
}));

import App from "./App";

const setPath = (path) => {
  window.history.pushState({}, "", path);
};

describe("Application routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: { id: "user-123", role: "user" },
      isLoading: false,
      isAuthenticated: true,
    });
  });

  it("renders the public landing page at the root route", () => {
    setPath("/");
    render(<App />);

    expect(screen.getByRole("heading", { name: "TDD KATA home" })).toBeInTheDocument();
  });

  it("renders the login page", () => {
    setPath("/login");
    render(<App />);

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("renders the registration page", () => {
    setPath("/register");
    render(<App />);

    expect(screen.getByText("Register page")).toBeInTheDocument();
  });

  it("allows authenticated users to access events", () => {
    setPath("/events");
    render(<App />);

    expect(screen.getByText("Events dashboard")).toBeInTheDocument();
  });

  it("allows authenticated users to open a separate event booking page", () => {
    setPath("/events/event-123/book");
    render(<App />);

    expect(screen.getByText("Dedicated booking page")).toBeInTheDocument();
  });

  it("allows authenticated users to access their bookings", () => {
    setPath("/my-bookings");
    render(<App />);

    expect(screen.getByText("My bookings page")).toBeInTheDocument();
  });

  it("prevents regular users from accessing admin routes", () => {
    setPath("/admin");
    render(<App />);

    expect(screen.getByText("Events dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  });

  it("allows admins to access admin routes", () => {
    mockUseAuth.mockReturnValue({
      user: { id: "admin-123", role: "admin" },
      isLoading: false,
      isAuthenticated: true,
    });

    setPath("/admin");
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Admin Dashboard" }),
    ).toBeInTheDocument();
  });
});
