
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const { mockRegister, mockLogin, mockGetCurrentUser } = vi.hoisted(() => ({
  mockRegister: vi.fn(),
  mockLogin: vi.fn(),
  mockGetCurrentUser: vi.fn(),
}));

vi.mock("./api/authApi", () => ({
  register: mockRegister,
  login: mockLogin,
  getCurrentUser: mockGetCurrentUser,
}));

import { AuthProvider } from "./AuthContext";
import { useAuth } from "./useAuth";

const testUser = {
  id: "user-123",
  name: "Aditya Yadav",
  email: "aditya@example.com",
  role: "user",
};

const AuthProbe = () => {
  const { user, isLoading, isAuthenticated, login, register, logout } = useAuth();

  return (
    <div>
      <span data-testid="user">{user?.email ?? "guest"}</span>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <button onClick={() => login("aditya@example.com", "password123")}>
        Login
      </button>
      <button
        onClick={() =>
          register({
            name: "Aditya Yadav",
            email: "aditya@example.com",
            password: "password123",
          })
        }
      >
        Register
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const renderAuth = () =>
  render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  );

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("starts unauthenticated when no token exists", async () => {
    renderAuth();

    expect(screen.getByTestId("user")).toHaveTextContent("guest");
    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("loading")).toHaveTextContent("false");
    expect(mockGetCurrentUser).not.toHaveBeenCalled();
  });

  it("restores the session when a valid token exists", async () => {
    localStorage.setItem("access_token", "valid-token");
    mockGetCurrentUser.mockResolvedValue(testUser);

    renderAuth();

    expect(await screen.findByText(testUser.email)).toBeInTheDocument();
    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
    expect(screen.getByTestId("loading")).toHaveTextContent("false");
    expect(mockGetCurrentUser).toHaveBeenCalledOnce();
  });

  it("clears an invalid token when session restoration fails", async () => {
    localStorage.setItem("access_token", "invalid-token");
    mockGetCurrentUser.mockRejectedValue(new Error("Unauthorized"));

    renderAuth();

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("guest");
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    expect(localStorage.getItem("access_token")).toBeNull();
    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
  });

  it("logs in and stores the token", async () => {
    mockLogin.mockResolvedValue({
      access_token: "new-token",
      token_type: "bearer",
    });
    mockGetCurrentUser.mockResolvedValue(testUser);

    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText(testUser.email)).toBeInTheDocument();
    expect(localStorage.getItem("access_token")).toBe("new-token");
    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
  });

  it("registers a user without automatically creating a session", async () => {
    mockRegister.mockResolvedValue(testUser);

    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: "Aditya Yadav",
        email: "aditya@example.com",
        password: "password123",
      });
    });

    expect(screen.getByTestId("user")).toHaveTextContent("guest");
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("logs out and removes the stored token", async () => {
    localStorage.setItem("access_token", "valid-token");
    mockGetCurrentUser.mockResolvedValue(testUser);

    renderAuth();

    await screen.findByText(testUser.email);
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("guest");
    });

    expect(localStorage.getItem("access_token")).toBeNull();
    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
  });
});
