import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  create: vi.fn(),
  hash: vi.fn(),
  compare: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.findUnique, create: mocks.create } },
}));

vi.mock("bcryptjs", () => ({
  hash: mocks.hash,
  compare: mocks.compare,
}));

import { authenticateUser, registerUser } from "./service";

describe("auth service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.hash.mockResolvedValue("hashed-password");
  });

  it("creates normal registrations as customers", async () => {
    mocks.findUnique.mockResolvedValue(null);
    mocks.create.mockResolvedValue({
      id: "user-1",
      name: "测试用户",
      email: "user@example.com",
      role: "CUSTOMER",
    });

    const result = await registerUser({
      name: " 测试用户 ",
      email: " User@Example.COM ",
      password: "password1",
    });

    expect(result.success).toBe(true);
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "测试用户",
          email: "user@example.com",
          role: "CUSTOMER",
          passwordHash: "hashed-password",
        }),
      }),
    );
  });

  it("rejects duplicate email registrations", async () => {
    mocks.findUnique.mockResolvedValue({ id: "existing-user" });

    await expect(
      registerUser({ name: "测试用户", email: "user@example.com", password: "password1" }),
    ).resolves.toEqual({ success: false, error: "该邮箱已被注册" });
  });

  it("returns the same failure result for missing users and wrong passwords", async () => {
    mocks.findUnique.mockResolvedValue(null);
    await expect(authenticateUser("missing@example.com", "password1")).resolves.toBeNull();

    mocks.findUnique.mockResolvedValue({
      id: "user-1",
      name: "测试用户",
      email: "user@example.com",
      role: "CUSTOMER",
      passwordHash: "hashed-password",
    });
    mocks.compare.mockResolvedValue(false);
    await expect(authenticateUser("user@example.com", "wrong-password")).resolves.toBeNull();
  });
});
