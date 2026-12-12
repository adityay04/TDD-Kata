
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGet, mockPost } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
}));

vi.mock("../../../lib/api/client", () => ({
  default: {
    get: mockGet,
    post: mockPost,
  },
}));

import {
  register,
  login,
  getCurrentUser,
} from "./authApi";

describe("Authentication API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user with JSON data", async () => {
    const userData = {
      name: "Aditya Yadav",
      email: "aditya@example.com",
      password: "password123",
    };

    const response = {
      data: {
        id: "user-123",
        name: "Aditya Yadav",
        email: "aditya@example.com",
        role: "user",
      },
    };

    mockPost.mockResolvedValue(response);

    const result = await register(userData);

    expect(mockPost).toHaveBeenCalledWith(
      "/api/auth/register",
      userData,
    );
    expect(result).toEqual(response.data);
  });

  it("logs in using URL-encoded form data", async () => {
    const response = {
      data: {
        access_token: "test-jwt-token",
        token_type: "bearer",
      },
    };

    mockPost.mockResolvedValue(response);

    const result = await login("aditya@example.com", "password123");

    const [url, body, config] = mockPost.mock.calls[0];

    expect(url).toBe("/api/auth/login");
    expect(body).toBeInstanceOf(URLSearchParams);
    expect(body.get("username")).toBe("aditya@example.com");
    expect(body.get("password")).toBe("password123");
    expect(config.headers["Content-Type"]).toBe(
      "application/x-www-form-urlencoded",
    );
    expect(result).toEqual(response.data);
  });

  it("fetches the currently authenticated user", async () => {
    const response = {
      data: {
        id: "user-123",
        name: "Aditya Yadav",
        email: "aditya@example.com",
        role: "user",
      },
    };

    mockGet.mockResolvedValue(response);

    const result = await getCurrentUser();

    expect(mockGet).toHaveBeenCalledWith("/api/auth/me");
    expect(result).toEqual(response.data);
  });
});
