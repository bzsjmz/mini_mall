import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookieGet: vi.fn(),
  cookieSet: vi.fn(),
  cookieDelete: vi.fn(),
  sessionCreate: vi.fn(),
  sessionFindFirst: vi.fn(),
  sessionDeleteMany: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: mocks.cookieGet,
    set: mocks.cookieSet,
    delete: mocks.cookieDelete,
  })),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    session: {
      create: mocks.sessionCreate,
      findFirst: mocks.sessionFindFirst,
      deleteMany: mocks.sessionDeleteMany,
    },
  },
}));

import {
  createSession,
  deleteCurrentSession,
  getCurrentUser,
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "./session";

describe("database sessions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stores only the token hash and writes a protected cookie", async () => {
    await createSession("user-1");

    const savedHash = mocks.sessionCreate.mock.calls[0][0].data.tokenHash;
    const cookieToken = mocks.cookieSet.mock.calls[0][1];

    expect(savedHash).toBe(hashSessionToken(cookieToken));
    expect(savedHash).not.toBe(cookieToken);
    expect(mocks.cookieSet).toHaveBeenCalledWith(
      SESSION_COOKIE_NAME,
      cookieToken,
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
    );
  });

  it("returns the user for a valid session and null for an expired session", async () => {
    mocks.cookieGet.mockReturnValue({ value: "session-token" });
    mocks.sessionFindFirst.mockResolvedValueOnce({
      user: { id: "user-1", name: "测试用户", email: "user@example.com", role: "CUSTOMER" },
    });
    await expect(getCurrentUser()).resolves.toEqual(
      expect.objectContaining({ id: "user-1", role: "CUSTOMER" }),
    );

    mocks.sessionFindFirst.mockResolvedValueOnce(null);
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("deletes only the current session and cookie", async () => {
    mocks.cookieGet.mockReturnValue({ value: "session-token" });

    await deleteCurrentSession();

    expect(mocks.sessionDeleteMany).toHaveBeenCalledWith({
      where: { tokenHash: hashSessionToken("session-token") },
    });
    expect(mocks.cookieDelete).toHaveBeenCalledWith(SESSION_COOKIE_NAME);
  });
});
