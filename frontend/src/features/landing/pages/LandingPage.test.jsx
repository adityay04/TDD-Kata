import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import LandingPage from "./LandingPage";

const renderLandingPage = () =>
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );

describe("LandingPage", () => {
  it("shows product sections and identifies sample content as illustrative", () => {
    renderLandingPage();

    expect(
      screen.getByRole("heading", { name: /Make the plan\./i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Questions, answered." })).toBeInTheDocument();
    expect(screen.getByText(/Illustrative concept pricing only/i)).toBeInTheDocument();
    expect(
      screen.getByText(/illustrative examples, not real customer testimonials/i),
    ).toBeInTheDocument();
  });

  it("opens the mobile navigation and links to the product sections", () => {
    renderLandingPage();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    const mobileNavigation = screen.getByRole("navigation", {
      name: "Mobile navigation",
    });
    expect(mobileNavigation).toHaveAttribute("aria-label", "Mobile navigation");
    expect(
      within(mobileNavigation).getByRole("link", { name: "How it works" }),
    ).toHaveAttribute("href", "#how-it-works");
  });

  it("provides expandable answers in the FAQ", () => {
    renderLandingPage();

    const question = screen.getByText("Can I cancel a booking?");
    const details = question.closest("details");

    expect(details).not.toHaveAttribute("open");
    fireEvent.click(question);
    expect(details).toHaveAttribute("open");
    expect(
      screen.getByText(/before the event starts/i),
    ).toBeInTheDocument();
  });

  it("moves through the sample event carousel with its controls", () => {
    renderLandingPage();

    const carousel = screen.getByRole("region", {
      name: "Sample events carousel",
    });
    const currentEvent = within(carousel).getByRole("article");
    const currentTitle = within(currentEvent).getByRole("heading", {
      level: 3,
    }).textContent;

    fireEvent.click(
      within(carousel).getByRole("button", { name: "Next sample event" }),
    );

    expect(
      within(carousel).getByRole("heading", { level: 3 }).textContent,
    ).not.toBe(currentTitle);
  });
});
