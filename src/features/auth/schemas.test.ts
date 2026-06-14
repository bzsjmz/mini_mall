import { describe, expect, it } from "vitest";

import { getSafeCallbackUrl, loginSchema, normalizeEmail, registerSchema } from "./schemas";

describe("auth schemas", () => {
  it("normalizes email addresses", () => {
    expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
    expect(loginSchema.parse({ email: " User@Example.COM ", password: "password" }).email).toBe(
      "user@example.com",
    );
  });

  it("requires a password with letters and numbers", () => {
    expect(
      registerSchema.safeParse({
        name: "测试用户",
        email: "user@example.com",
        password: "onlyletters",
        confirmPassword: "onlyletters",
      }).success,
    ).toBe(false);
  });

  it("requires matching passwords", () => {
    expect(
      registerSchema.safeParse({
        name: "测试用户",
        email: "user@example.com",
        password: "password1",
        confirmPassword: "password2",
      }).success,
    ).toBe(false);
  });

  it("allows only internal callback URLs", () => {
    expect(getSafeCallbackUrl("/products/123")).toBe("/products/123");
    expect(getSafeCallbackUrl("https://example.com")).toBe("/");
    expect(getSafeCallbackUrl("//example.com")).toBe("/");
    expect(getSafeCallbackUrl("/\\example.com")).toBe("/");
  });
});
