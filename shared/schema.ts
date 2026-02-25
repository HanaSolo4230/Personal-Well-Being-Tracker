import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const records = pgTable("records", {
  id: serial("id").primaryKey(),
  date: text("date").notNull().unique(), // YYYY-MM-DD
  mood: integer("mood").notNull(), // e.g., 1-10
  coping: integer("coping").notNull(), // e.g., 1-10
  sleepQuality: integer("sleep_quality").notNull(), // e.g., 1-10
  sleepHours: integer("sleep_hours").notNull(), // e.g., 0-24
  exerciseMins: integer("exercise_mins").notNull(), // e.g., 0-1440
  medicationsTaken: boolean("medications_taken").notNull().default(false),
  notes: text("notes"),
  strategies: jsonb("strategies").$type<string[]>().notNull().default([]), // array of strings
  triggers: jsonb("triggers").$type<string[]>().notNull().default([]), // array of strings
  symptoms: jsonb("symptoms").$type<string[]>().notNull().default([]), // array of strings
});

export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default('default'),
  strategies: text("strategies"),
  triggers: text("triggers"),
  symptoms: text("symptoms"),
  signsHelp: text("signs_help"),
  gettingHelp: text("getting_help"),
});

export const insertRecordSchema = createInsertSchema(records).omit({ id: true });
export const insertPlanSchema = createInsertSchema(plans).omit({ id: true });

export type Record = typeof records.$inferSelect;
export type InsertRecord = z.infer<typeof insertRecordSchema>;
export type Plan = typeof plans.$inferSelect;
export type InsertPlan = z.infer<typeof insertPlanSchema>;

export type UpdateRecordRequest = Partial<InsertRecord>;
export type UpdatePlanRequest = Partial<InsertPlan>;
