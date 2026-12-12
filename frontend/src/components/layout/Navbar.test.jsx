import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import Navbar from "./Navbar";
import { AuthContext } from "../../features/auth/auth-context";

describe("Navbar", () => {
  it("provides homepage and Events links with a text-only TDD KATA wordmark", () => {
    render(
      <MemoryRouter initialEntries={["/events"]}>
        <AuthContext.Provider
          value={{
            user: { id: "user-123", name: "Demo User", email: "demo@example.com" },
            logout: vi.fn(),
          }}
        >
          <Navbar />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Events" })).toHaveAttribute(
      "href",
      "/events",
    );
    expect(
      screen.getByRole("link", { name: "TDD KATA homepage" }),
    ).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "TDD KATA homepage" })).toHaveTextContent(
      "TDD KATA",
    );
    expect(screen.queryByText("✳")).not.toBeInTheDocument();
  });
});
