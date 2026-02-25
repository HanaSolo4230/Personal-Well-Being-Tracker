import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.records.list.path, async (req, res) => {
    try {
      const query = req.query as { startDate?: string; endDate?: string };
      const records = await storage.getRecords(query.startDate, query.endDate);
      res.json(records);
    } catch (e) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.records.get.path, async (req, res) => {
    try {
      const record = await storage.getRecordByDate(req.params.date);
      if (!record) {
        return res.status(404).json({ message: 'Record not found' });
      }
      res.json(record);
    } catch (e) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.records.create.path, async (req, res) => {
    try {
      const input = api.records.create.input.parse(req.body);
      const record = await storage.createRecord(input);
      res.status(201).json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.records.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.records.update.input.parse(req.body);
      const record = await storage.updateRecord(id, input);
      res.json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.records.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteRecord(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.plans.get.path, async (req, res) => {
    try {
      let plan = await storage.getPlan();
      if (!plan) {
        plan = await storage.updatePlan({}); // Create empty plan
      }
      res.json(plan);
    } catch (e) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.plans.update.path, async (req, res) => {
    try {
      const input = api.plans.update.input.parse(req.body);
      const plan = await storage.updatePlan(input);
      res.json(plan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  try {
    const records = await storage.getRecords();
    if (records.length === 0) {
      const today = new Date();
      for (let i = 0; i < 14; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        await storage.createRecord({
          date: dateStr,
          mood: 4 + Math.floor(Math.random() * 6),
          coping: 3 + Math.floor(Math.random() * 7),
          sleepQuality: 5 + Math.floor(Math.random() * 5),
          sleepHours: 5 + Math.floor(Math.random() * 4),
          exerciseMins: Math.random() > 0.5 ? 30 : 0,
          medicationsTaken: true,
          notes: i === 0 ? "Felt pretty good today, managed to get some things done." : "Example seed data entry",
          strategies: ["Adequate Sleep", "Plenty of Water", "Healthy Meals"].slice(0, Math.floor(Math.random() * 3) + 1),
          triggers: ["Lack of Sleep", "Conflict"].slice(0, Math.floor(Math.random() * 2)),
          symptoms: ["Anxiety", "Fatigue"].slice(0, Math.floor(Math.random() * 2)),
        });
      }
    }

    const plan = await storage.getPlan();
    if (!plan) {
      await storage.updatePlan({
        strategies: "1. Adequate Sleep (8 hours)\n2. Drink water\n3. Exercise daily\n4. Take medications",
        triggers: "1. Conflict at work\n2. Lack of sleep\n3. Skipping meals",
        symptoms: "1. Anxiety\n2. Irritability\n3. Fatigue",
        signsHelp: "When I can't sleep for 3 days in a row, or feel overwhelmed by daily tasks.",
        gettingHelp: "Call my therapist, talk to a friend.",
      });
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
