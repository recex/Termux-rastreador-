import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, devices, locations, locationAlerts } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Type exports for use in procedures
export type { Device, Location, LocationAlert } from "../drizzle/schema";

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// Helper function to generate device token
export function generateDeviceToken(): string {
  const crypto = require("crypto");
  return crypto.randomBytes(32).toString("hex");
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Device queries
export async function createDevice(
  userId: number,
  deviceName: string,
  deviceToken: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(devices).values({
    userId,
    deviceName,
    deviceToken,
    isActive: "true",
  });

  return result;
}

export async function getDeviceByToken(deviceToken: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(devices)
    .where(eq(devices.deviceToken, deviceToken))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserDevices(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(devices)
    .where(eq(devices.userId, userId));
}

// Location queries
export async function createLocation(
  deviceId: number,
  latitude: string,
  longitude: string,
  accuracy?: string,
  altitude?: string,
  speed?: string,
  bearing?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(locations).values({
    deviceId,
    latitude,
    longitude,
    accuracy,
    altitude,
    speed,
    bearing,
    timestamp: new Date(),
  });

  return result;
}

export async function getDeviceLocations(
  deviceId: number,
  limit: number = 100,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(locations)
    .where(eq(locations.deviceId, deviceId))
    .orderBy(desc(locations.timestamp))
    .limit(limit)
    .offset(offset);
}

export async function getLatestLocation(deviceId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(locations)
    .where(eq(locations.deviceId, deviceId))
    .orderBy(desc(locations.timestamp))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Alert queries
export async function createAlert(
  deviceId: number,
  alertType: "device_online" | "device_offline" | "unusual_movement" | "manual_alert",
  message?: string,
  previousLat?: string,
  previousLon?: string,
  currentLat?: string,
  currentLon?: string,
  distanceKm?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(locationAlerts).values({
    deviceId,
    alertType,
    message,
    previousLatitude: previousLat,
    previousLongitude: previousLon,
    currentLatitude: currentLat,
    currentLongitude: currentLon,
    distanceKm,
    isNotified: "false",
  });

  return result;
}

export async function getDeviceAlerts(deviceId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(locationAlerts)
    .where(eq(locationAlerts.deviceId, deviceId))
    .orderBy(desc(locationAlerts.createdAt))
    .limit(limit);
}

// TODO: add feature queries here as your schema grows.
