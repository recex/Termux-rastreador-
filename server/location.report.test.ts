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

describe("location.report", () => {
  it("should reject invalid device token", async () => {
    const caller = appRouter.createCaller({} as TrpcContext);

    try {
      await caller.location.report({
        deviceToken: "invalid-token",
        latitude: "-23.550520",
        longitude: "-46.633309",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should accept valid location data", async () => {
    const { ctx } = createAuthContext(1);
    const deviceCaller = appRouter.createCaller(ctx);

    // First, create a device
    const device = await deviceCaller.device.create({ deviceName: "Test Device" });

    // Then, report a location with the device token
    const locationCaller = appRouter.createCaller({} as TrpcContext);
    const result = await locationCaller.location.report({
      deviceToken: device.deviceToken,
      latitude: "-23.550520",
      longitude: "-46.633309",
      accuracy: "15.5",
    });

    expect(result).toEqual({ success: true });
  });

  it("should store location with all optional fields", async () => {
    const { ctx } = createAuthContext(1);
    const deviceCaller = appRouter.createCaller(ctx);

    // Create device
    const device = await deviceCaller.device.create({ deviceName: "Test Device" });

    // Report location with all fields
    const locationCaller = appRouter.createCaller({} as TrpcContext);
    const result = await locationCaller.location.report({
      deviceToken: device.deviceToken,
      latitude: "-23.550520",
      longitude: "-46.633309",
      accuracy: "15.5",
      altitude: "800.0",
      speed: "0.0",
      bearing: "90.0",
    });

    expect(result).toEqual({ success: true });
  });
});
