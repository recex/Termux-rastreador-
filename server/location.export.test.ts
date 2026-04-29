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

describe("location.export", () => {
  it("should export location history as CSV", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);
    const publicCaller = appRouter.createCaller({} as TrpcContext);

    // Create device
    const createResult = await caller.device.create({ deviceName: "Test Device" });

    // Get device ID
    const devices = await caller.device.list();
    const createdDevice = devices[devices.length - 1];

    // Add a location
    await publicCaller.location.report({
      deviceToken: createResult.deviceToken,
      latitude: "-23.550520",
      longitude: "-46.633309",
      accuracy: "15.5",
    });

    // Export as CSV
    const result = await caller.location.export({
      deviceId: createdDevice.id,
      format: "csv",
    });

    expect(result).toHaveProperty("content");
    expect(result).toHaveProperty("mimeType", "text/csv");
    expect(result).toHaveProperty("filename");
    expect(result.content).toContain("latitude");
    expect(result.content).toContain("longitude");
  });

  it("should export location history as JSON", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);
    const publicCaller = appRouter.createCaller({} as TrpcContext);

    // Create device
    const createResult = await caller.device.create({ deviceName: "Test Device" });

    // Get device ID
    const devices = await caller.device.list();
    const createdDevice = devices[devices.length - 1];

    // Add a location
    await publicCaller.location.report({
      deviceToken: createResult.deviceToken,
      latitude: "-23.550520",
      longitude: "-46.633309",
      accuracy: "15.5",
    });

    // Export as JSON
    const result = await caller.location.export({
      deviceId: createdDevice.id,
      format: "json",
    });

    expect(result).toHaveProperty("content");
    expect(result).toHaveProperty("mimeType", "application/json");
    expect(result).toHaveProperty("filename");

    const json = JSON.parse(result.content);
    expect(json).toHaveProperty("deviceId");
    expect(json).toHaveProperty("locations");
    expect(Array.isArray(json.locations)).toBe(true);
  });

  it("should export location history as GeoJSON", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);
    const publicCaller = appRouter.createCaller({} as TrpcContext);

    // Create device
    const createResult = await caller.device.create({ deviceName: "Test Device" });

    // Get device ID
    const devices = await caller.device.list();
    const createdDevice = devices[devices.length - 1];

    // Add a location
    await publicCaller.location.report({
      deviceToken: createResult.deviceToken,
      latitude: "-23.550520",
      longitude: "-46.633309",
      accuracy: "15.5",
    });

    // Export as GeoJSON
    const result = await caller.location.export({
      deviceId: createdDevice.id,
      format: "geojson",
    });

    expect(result).toHaveProperty("content");
    expect(result).toHaveProperty("mimeType", "application/geo+json");
    expect(result).toHaveProperty("filename");

    const geojson = JSON.parse(result.content);
    expect(geojson).toHaveProperty("type", "FeatureCollection");
    expect(geojson).toHaveProperty("features");
    expect(Array.isArray(geojson.features)).toBe(true);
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

    // Try to export from user 2
    try {
      await caller2.location.export({
        deviceId: device1.id,
        format: "csv",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });
});
