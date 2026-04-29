import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createDevice,
  getDeviceByToken,
  getUserDevices,
  createLocation,
  getDeviceLocations,
  getLatestLocation,
  createAlert,
  getDeviceAlerts,
  generateDeviceToken,
} from "./db";
import { TRPCError } from "@trpc/server";
import {
  exportLocationsToCsv,
  exportLocationsToJson,
  exportLocationsToGeoJson,
} from "./export";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Device management
  device: router({
    create: protectedProcedure
      .input(z.object({ deviceName: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        const deviceToken = generateDeviceToken();
        await createDevice(ctx.user.id, input.deviceName, deviceToken);
        return { deviceToken, deviceName: input.deviceName };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserDevices(ctx.user.id);
    }),
  }),

  // Location tracking
  location: router({
    report: publicProcedure
      .input(
        z.object({
          deviceToken: z.string(),
          latitude: z.string(),
          longitude: z.string(),
          accuracy: z.string().optional(),
          altitude: z.string().optional(),
          speed: z.string().optional(),
          bearing: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const device = await getDeviceByToken(input.deviceToken);
        if (!device) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid device token",
          });
        }

        await createLocation(
          device.id,
          input.latitude,
          input.longitude,
          input.accuracy,
          input.altitude,
          input.speed,
          input.bearing
        );

        // Create device_online alert if first location
        const latestLocation = await getLatestLocation(device.id);
        if (!latestLocation) {
          await createAlert(device.id, "device_online", "Device started tracking");
        }

        return { success: true };
      }),

    history: protectedProcedure
      .input(
        z.object({
          deviceId: z.number(),
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        const devices = await getUserDevices(ctx.user.id);
        const deviceExists = devices.some((d) => d.id === input.deviceId);
        if (!deviceExists) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Device not found",
          });
        }

        return await getDeviceLocations(input.deviceId, input.limit, input.offset);
      }),

    latest: protectedProcedure
      .input(z.object({ deviceId: z.number() }))
      .query(async ({ ctx, input }) => {
        const devices = await getUserDevices(ctx.user.id);
        const deviceExists = devices.some((d) => d.id === input.deviceId);
        if (!deviceExists) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Device not found",
          });
        }

        return await getLatestLocation(input.deviceId);
      }),

    alerts: protectedProcedure
      .input(z.object({ deviceId: z.number(), limit: z.number().default(50) }))
      .query(async ({ ctx, input }) => {
        const devices = await getUserDevices(ctx.user.id);
        const deviceExists = devices.some((d) => d.id === input.deviceId);
        if (!deviceExists) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Device not found",
          });
        }

        return await getDeviceAlerts(input.deviceId, input.limit);
      }),

    export: protectedProcedure
      .input(
        z.object({
          deviceId: z.number(),
          format: z.enum(["csv", "json", "geojson"]).default("csv"),
          limit: z.number().default(10000),
        })
      )
      .query(async ({ ctx, input }) => {
        const devices = await getUserDevices(ctx.user.id);
        const deviceExists = devices.some((d) => d.id === input.deviceId);
        if (!deviceExists) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Device not found",
          });
        }

        let content: string;
        let mimeType: string;
        let filename: string;

        switch (input.format) {
          case "csv":
            content = await exportLocationsToCsv(input.deviceId, input.limit);
            mimeType = "text/csv";
            filename = `trajectory-${input.deviceId}-${Date.now()}.csv`;
            break;
          case "json":
            content = await exportLocationsToJson(input.deviceId, input.limit);
            mimeType = "application/json";
            filename = `trajectory-${input.deviceId}-${Date.now()}.json`;
            break;
          case "geojson":
            content = await exportLocationsToGeoJson(input.deviceId, input.limit);
            mimeType = "application/geo+json";
            filename = `trajectory-${input.deviceId}-${Date.now()}.geojson`;
            break;
        }

        return {
          content,
          mimeType,
          filename,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
