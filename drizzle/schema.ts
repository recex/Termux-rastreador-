import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Devices table: Stores Android devices being tracked.
 * Each device has a unique token for authentication.
 */
export const devices = mysqlTable(
  "devices",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    deviceToken: varchar("deviceToken", { length: 128 }).notNull().unique(),
    deviceName: varchar("deviceName", { length: 255 }).notNull(),
    isActive: mysqlEnum("isActive", ["true", "false"]).default("true").notNull(),
    lastLocationUpdate: timestamp("lastLocationUpdate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("devices_userId_idx").on(table.userId),
    deviceTokenIdx: index("devices_deviceToken_idx").on(table.deviceToken),
  })
);

export type Device = typeof devices.$inferSelect;
export type InsertDevice = typeof devices.$inferInsert;

/**
 * Locations table: Stores GPS coordinates history for each device.
 * Includes accuracy information and timestamp for each location update.
 */
export const locations = mysqlTable(
  "locations",
  {
    id: int("id").autoincrement().primaryKey(),
    deviceId: int("deviceId").notNull(),
    latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
    longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
    accuracy: decimal("accuracy", { precision: 8, scale: 2 }),
    altitude: decimal("altitude", { precision: 10, scale: 2 }),
    speed: decimal("speed", { precision: 8, scale: 2 }),
    bearing: decimal("bearing", { precision: 6, scale: 2 }),
    timestamp: timestamp("timestamp").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    deviceIdIdx: index("locations_deviceId_idx").on(table.deviceId),
    timestampIdx: index("locations_timestamp_idx").on(table.timestamp),
    deviceTimestampIdx: index("locations_deviceId_timestamp_idx").on(
      table.deviceId,
      table.timestamp
    ),
  })
);

export type Location = typeof locations.$inferSelect;
export type InsertLocation = typeof locations.$inferInsert;

/**
 * Location alerts table: Stores alerts triggered by location changes.
 * Tracks unusual movements, connection status changes, etc.
 */
export const locationAlerts = mysqlTable(
  "location_alerts",
  {
    id: int("id").autoincrement().primaryKey(),
    deviceId: int("deviceId").notNull(),
    alertType: mysqlEnum("alertType", [
      "device_online",
      "device_offline",
      "unusual_movement",
      "manual_alert",
    ]).notNull(),
    message: text("message"),
    previousLatitude: decimal("previousLatitude", { precision: 10, scale: 8 }),
    previousLongitude: decimal("previousLongitude", { precision: 11, scale: 8 }),
    currentLatitude: decimal("currentLatitude", { precision: 10, scale: 8 }),
    currentLongitude: decimal("currentLongitude", { precision: 11, scale: 8 }),
    distanceKm: decimal("distanceKm", { precision: 10, scale: 3 }),
    isNotified: mysqlEnum("isNotified", ["true", "false"]).default("false").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    deviceIdIdx: index("alerts_deviceId_idx").on(table.deviceId),
    createdAtIdx: index("alerts_createdAt_idx").on(table.createdAt),
  })
);

export type LocationAlert = typeof locationAlerts.$inferSelect;
export type InsertLocationAlert = typeof locationAlerts.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  devices: many(devices),
}));

export const devicesRelations = relations(devices, ({ one, many }) => ({
  user: one(users, {
    fields: [devices.userId],
    references: [users.id],
  }),
  locations: many(locations),
  alerts: many(locationAlerts),
}));

export const locationsRelations = relations(locations, ({ one }) => ({
  device: one(devices, {
    fields: [locations.deviceId],
    references: [devices.id],
  }),
}));

export const alertsRelations = relations(locationAlerts, ({ one }) => ({
  device: one(devices, {
    fields: [locationAlerts.deviceId],
    references: [devices.id],
  }),
}));