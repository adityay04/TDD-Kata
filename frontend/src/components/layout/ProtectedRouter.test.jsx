
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}));

vi.mock("../../features/auth/useAuth", () => ({
  useAuth: mockUseAuth,
}));

import ProtectedRoute from "./ProtectedRouter";

const renderProtectedRoute = (authState, requiredRole) => {
  mockUseAuth.mockReturnValue(authState);

  render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route
          path="/protected"
          element={
            <ProtectedRoute requiredRole={requiredRole}>
              <p>Protected content</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/events" element={<p>Events page</p>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a loading state while authentication is being checked", () => {
    renderProtectedRoute({
      user: null,
      isLoading: true,
      isAuthenticated: false,
    });

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    renderProtectedRoute({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("renders protected content for authenticated users", () => {
    renderProtectedRoute({
      user: { id: "user-123", role: "user" },
      isLoading: false,
      isAuthenticated: true,
    });

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });

  it("redirects non-admin users away from admin routes", () => {
    renderProtectedRoute(
      {
        user: { id: "user-123", role: "user" },
        isLoading: false,
        isAuthenticated: true,
      },
      "admin",
    );

    expect(screen.getByText("Events page")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("allows admins to access admin routes", () => {
    renderProtectedRoute(
      {
        user: { id: "admin-123", role: "admin" },
        isLoading: false,
        isAuthenticated: true,
      },
      "admin",
    );

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });
});
