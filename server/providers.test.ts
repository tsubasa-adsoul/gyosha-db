import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getAllProviders: vi.fn().mockResolvedValue([
    {
      id: 1,
      name: "テスト業者",
      slug: "test-gyosha",
      category: "sakibarai",
      source: "test",
      sourceUrl: null,
      officialUrl: "https://example.com",
      tel: null,
      email: null,
      address: null,
      businessHours: null,
      foundedYear: null,
      minExchangeRate: "85.00",
      maxExchangeRate: "95.00",
      transferSpeed: "即日",
      limitMin: null,
      limitMax: null,
      score: "80.00",
      reviewCount: 10,
      features: '["即日振込","24時間対応"]',
      description: "テスト説明",
      showOfficialButton: true,
      isActive: true,
      isFeatured: false,
      displayOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getProviderBySlug: vi.fn().mockImplementation(async (slug: string) => {
    if (slug === "test-gyosha") {
      return {
        id: 1,
        name: "テスト業者",
        slug: "test-gyosha",
        category: "sakibarai",
        officialUrl: "https://example.com",
        showOfficialButton: true,
        isActive: true,
        score: "80.00",
        reviewCount: 10,
        features: '["即日振込"]',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
    return undefined;
  }),
  getProviderById: vi.fn().mockResolvedValue(null),
  recordClick: vi.fn().mockResolvedValue(undefined),
  updateProviderShowButton: vi.fn().mockResolvedValue(undefined),
  updateProvider: vi.fn().mockResolvedValue(undefined),
  upsertProvider: vi.fn().mockResolvedValue(undefined),
  getClickStats: vi.fn().mockResolvedValue([]),
  getClickStatsByProvider: vi.fn().mockResolvedValue({ totalClicks: 5, todayClicks: 1, weekClicks: 3 }),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

function createPublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("providers.list", () => {
  it("returns list of providers for public users", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.providers.list({});
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].name).toBe("テスト業者");
  });

  it("filters by category", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.providers.list({ category: "sakibarai" });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("providers.bySlug", () => {
  it("returns provider by slug", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.providers.bySlug({ slug: "test-gyosha" });
    expect(result.name).toBe("テスト業者");
    expect(result.slug).toBe("test-gyosha");
  });

  it("throws NOT_FOUND for unknown slug", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.providers.bySlug({ slug: "nonexistent" })).rejects.toThrow();
  });
});

describe("providers.recordClick", () => {
  it("records a click successfully", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.providers.recordClick({ providerId: 1 });
    expect(result.success).toBe(true);
  });
});

describe("providers.toggleButton (admin only)", () => {
  it("allows admin to toggle button", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.providers.toggleButton({ id: 1, show: false });
    expect(result.success).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createPublicCtx();
    ctx.user = {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.providers.toggleButton({ id: 1, show: false })).rejects.toThrow();
  });
});

describe("clickStats.byProvider", () => {
  it("returns click stats for a provider", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.clickStats.byProvider({ providerId: 1 });
    expect(result).toBeTruthy();
    expect(result?.totalClicks).toBe(5);
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = createPublicCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
