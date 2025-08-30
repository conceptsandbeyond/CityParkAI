import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const parkingSpots = pgTable("parking_spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").references(() => users.id),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  description: text("description"),
  spotType: text("spot_type").notNull(), // 'street', 'garage', 'private'
  vehicleSize: text("vehicle_size").notNull(), // 'standard', 'oversize', 'compact'
  basePrice: decimal("base_price", { precision: 8, scale: 2 }).notNull(),
  amenities: text("amenities").array(),
  photos: text("photos").array(),
  isActive: boolean("is_active").default(true),
  restrictions: text("restrictions"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reservations = pgTable("reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  spotId: varchar("spot_id").references(() => parkingSpots.id).notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  vehicleSize: text("vehicle_size").notNull(),
  totalPrice: decimal("total_price", { precision: 8, scale: 2 }).notNull(),
  serviceFee: decimal("service_fee", { precision: 8, scale: 2 }).notNull(),
  status: text("status").notNull().default('active'), // 'active', 'completed', 'cancelled'
  paymentStatus: text("payment_status").notNull().default('pending'), // 'pending', 'paid', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const pricingHistory = pgTable("pricing_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spotId: varchar("spot_id").references(() => parkingSpots.id).notNull(),
  price: decimal("price", { precision: 8, scale: 2 }).notNull(),
  demandFactor: decimal("demand_factor", { precision: 3, scale: 2 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertParkingSpotSchema = createInsertSchema(parkingSpots).omit({
  id: true,
  createdAt: true,
});

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  createdAt: true,
});

export const insertPricingHistorySchema = createInsertSchema(pricingHistory).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type ParkingSpot = typeof parkingSpots.$inferSelect;
export type InsertParkingSpot = z.infer<typeof insertParkingSpotSchema>;

export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = z.infer<typeof insertReservationSchema>;

export type PricingHistory = typeof pricingHistory.$inferSelect;
export type InsertPricingHistory = z.infer<typeof insertPricingHistorySchema>;
