
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const { mockRegister } = vi.hoisted(() => ({
  mockRegister: vi.fn(),
}));

vi.mock("../useAuth", () => ({
  useAuth: () => ({
    register: mockRegister,
  }),
}));

import RegisterPage from "./RegisterPage";

const renderRegisterPage = () => {
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );
};

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders name, email, and password fields", () => {
    renderRegisterPage();

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /create account/i }),
    ).toBeInTheDocument();
  });

  it("registers a user and displays a success message", async () => {
    mockRegister.mockResolvedValue({
      id: "user-123",
      name: "Aditya Yadav",
      email: "aditya@example.com",
      role: "user",
    });

    renderRegisterPage();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Aditya Yadav" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "aditya@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: "Aditya Yadav",
        email: "aditya@example.com",
        password: "password123",
      });
    });

    expect(
      await screen.findByText(/account created successfully/i),
    ).toBeInTheDocument();
  });

  it("displays an error when registration fails", async () => {
    mockRegister.mockRejectedValue({
      response: {
        data: {
          detail: "Email is already registered",
        },
      },
    });

    renderRegisterPage();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Aditya Yadav" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "aditya@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText("Email is already registered"),
    ).toBeInTheDocument();
  });
});
