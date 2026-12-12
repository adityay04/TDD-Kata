
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const { mockLogin } = vi.hoisted(() => ({
  mockLogin: vi.fn(),
}));

vi.mock("../useAuth", () => ({
  useAuth: () => ({
    login: mockLogin,
  }),
}));

import LoginPage from "./LoginPage";

const renderLoginPage = () => {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/events" element={<p>Events page</p>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders email and password fields", () => {
    renderLoginPage();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /log in/i }),
    ).toBeInTheDocument();
  });

  it("logs in and redirects to the events page", async () => {
    mockLogin.mockResolvedValue({
      id: "user-123",
      email: "aditya@example.com",
    });

    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "aditya@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith(
        "aditya@example.com",
        "password123",
      );
    });

    expect(await screen.findByText("Events page")).toBeInTheDocument();
  });

  it("displays an error when login fails", async () => {
    mockLogin.mockRejectedValue({
      response: {
        data: {
          detail: "Incorrect email or password",
        },
      },
    });

    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "aditya@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(
      await screen.findByText("Incorrect email or password"),
    ).toBeInTheDocument();
  });
});
