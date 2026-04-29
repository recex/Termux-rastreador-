import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("device.create", () => {
  it("should create a device with a unique token", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.device.create({ deviceName: "Test Device" });

    expect(result).toHaveProperty("deviceToken");
    expect(result).toHaveProperty("deviceName", "Test Device");
    expect(result.deviceToken).toBeTruthy();
    expect(result.deviceToken.length).toBeGreaterThan(0);
  });

  it("should generate different tokens for different devices", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result1 = await caller.device.create({ deviceName: "Device 1" });
    const result2 = await caller.device.create({ deviceName: "Device 2" });

    expect(result1.deviceToken).not.toBe(result2.deviceToken);
  });

  it("should reject empty device names", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.device.create({ deviceName: "" });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });
});
