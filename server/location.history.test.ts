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

describe("location.history", () => {
  it("should return empty history for new device", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // Create device
    await caller.device.create({ deviceName: "Test Device" });

    // Get devices to find the ID
    const devices = await caller.device.list();
    const createdDevice = devices[devices.length - 1];

    // Get history (should be empty)
    const history = await caller.location.history({
      deviceId: createdDevice.id,
      limit: 100,
    });

    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBe(0);
  });

  it("should reject access to other user's device", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const { ctx: ctx2 } = createAuthContext(2);

    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // Create device for user 1
    await caller1.device.create({ deviceName: "Test Device" });

    // Get device ID
    const devices1 = await caller1.device.list();
    const device1 = devices1[devices1.length - 1];

    // Try to access from user 2
    try {
      await caller2.location.history({
        deviceId: device1.id,
        limit: 100,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should respect limit parameter", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);
    const publicCaller = appRouter.createCaller({} as TrpcContext);

    // Create device
    const createResult = await caller.device.create({ deviceName: "Test Device" });

    // Get device ID
    const devices = await caller.device.list();
    const createdDevice = devices[devices.length - 1];

    // Add multiple locations
    for (let i = 0; i < 5; i++) {
      await publicCaller.location.report({
        deviceToken: createResult.deviceToken,
        latitude: `-23.${550520 + i}`,
        longitude: `-46.${633309 + i}`,
        accuracy: `${15.5 + i}`,
      });
    }

    // Get history with limit
    const history = await caller.location.history({
      deviceId: createdDevice.id,
      limit: 2,
    });

    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBeLessThanOrEqual(2);
  });
});
