import { db } from "./db";
import {
  records,
  plans,
  type InsertRecord,
  type Record,
  type InsertPlan,
  type Plan,
  type UpdateRecordRequest,
  type UpdatePlanRequest
} from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  getRecords(startDate?: string, endDate?: string): Promise<Record[]>;
  getRecordByDate(date: string): Promise<Record | undefined>;
  getRecordById(id: number): Promise<Record | undefined>;
  createRecord(record: InsertRecord): Promise<Record>;
  updateRecord(id: number, updates: UpdateRecordRequest): Promise<Record>;
  deleteRecord(id: number): Promise<void>;
  
  getPlan(): Promise<Plan | undefined>;
  updatePlan(updates: UpdatePlanRequest): Promise<Plan>;
}

export class DatabaseStorage implements IStorage {
  async getRecords(startDate?: string, endDate?: string): Promise<Record[]> {
    let query = db.select().from(records);
    // basic filtering
    if (startDate && endDate) {
      query = query.where(and(gte(records.date, startDate), lte(records.date, endDate))) as any;
    }
    const results = await query;
    return results.sort((a, b) => a.date.localeCompare(b.date));
  }

  async getRecordByDate(date: string): Promise<Record | undefined> {
    const [record] = await db.select().from(records).where(eq(records.date, date));
    return record;
  }

  async getRecordById(id: number): Promise<Record | undefined> {
    const [record] = await db.select().from(records).where(eq(records.id, id));
    return record;
  }

  async createRecord(insertRecord: InsertRecord): Promise<Record> {
    const [record] = await db.insert(records).values(insertRecord).returning();
    return record;
  }

  async updateRecord(id: number, updates: UpdateRecordRequest): Promise<Record> {
    const [record] = await db.update(records).set(updates).where(eq(records.id, id)).returning();
    return record;
  }

  async deleteRecord(id: number): Promise<void> {
    await db.delete(records).where(eq(records.id, id));
  }

  async getPlan(): Promise<Plan | undefined> {
    const [plan] = await db.select().from(plans).where(eq(plans.userId, 'default'));
    return plan;
  }

  async updatePlan(updates: UpdatePlanRequest): Promise<Plan> {
    const existing = await this.getPlan();
    if (!existing) {
      const [plan] = await db.insert(plans).values({ ...updates, userId: 'default' }).returning();
      return plan;
    }
    const [plan] = await db.update(plans).set(updates).where(eq(plans.userId, 'default')).returning();
    return plan;
  }
}

export const storage = new DatabaseStorage();
