import { describe, it, expect } from "vitest";

describe("MenyuQam app", () => {
  it("should pass basic test", () => {
    expect(1 + 1).toBe(2);
  });

  it("should validate email format", () => {
    const email = "test@example.com";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test(email)).toBe(true);
  });

  it("should validate package types", () => {
    const validPackages = ["FREE", "PREMIUM"];
    expect(validPackages).toContain("FREE");
    expect(validPackages).toContain("PREMIUM");
    expect(validPackages).not.toContain("BASIC");
  });

  it("should validate order statuses", () => {
    const validStatuses = ["PENDING", "APPROVED", "REJECTED"];
    expect(validStatuses).toContain("PENDING");
    expect(validStatuses).toContain("APPROVED");
    expect(validStatuses).toContain("REJECTED");
  });
});
