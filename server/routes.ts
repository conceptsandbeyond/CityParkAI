import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReservationSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all parking spots
  app.get("/api/spots", async (req, res) => {
    try {
      const spots = await storage.getParkingSpots();
      
      // Add current pricing to each spot
      const spotsWithPricing = await Promise.all(
        spots.map(async (spot) => ({
          ...spot,
          currentPrice: await storage.getCurrentPrice(spot.id),
        }))
      );
      
      res.json(spotsWithPricing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parking spots" });
    }
  });

  // Search parking spots
  app.get("/api/spots/search", async (req, res) => {
    try {
      const {
        lat,
        lng,
        radius,
        startTime,
        endTime,
        vehicleSize,
        spotType
      } = req.query;

      const searchParams = {
        latitude: lat ? parseFloat(lat as string) : undefined,
        longitude: lng ? parseFloat(lng as string) : undefined,
        radius: radius ? parseFloat(radius as string) : undefined,
        startTime: startTime ? new Date(startTime as string) : undefined,
        endTime: endTime ? new Date(endTime as string) : undefined,
        vehicleSize: vehicleSize as string | undefined,
        spotType: spotType as string | undefined,
      };

      const spots = await storage.searchParkingSpots(searchParams);
      
      // Add current pricing to each spot
      const spotsWithPricing = await Promise.all(
        spots.map(async (spot) => ({
          ...spot,
          currentPrice: await storage.getCurrentPrice(spot.id),
        }))
      );

      res.json(spotsWithPricing);
    } catch (error) {
      res.status(500).json({ error: "Failed to search parking spots" });
    }
  });

  // Get specific parking spot
  app.get("/api/spots/:id", async (req, res) => {
    try {
      const spot = await storage.getParkingSpot(req.params.id);
      if (!spot) {
        return res.status(404).json({ error: "Parking spot not found" });
      }
      
      const currentPrice = await storage.getCurrentPrice(spot.id);
      res.json({ ...spot, currentPrice });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parking spot" });
    }
  });

  // Get pricing for specific spot and duration
  app.post("/api/spots/:id/pricing", async (req, res) => {
    try {
      const { startTime, endTime, vehicleSize } = req.body;
      const spot = await storage.getParkingSpot(req.params.id);
      
      if (!spot) {
        return res.status(404).json({ error: "Parking spot not found" });
      }

      const start = new Date(startTime);
      const end = new Date(endTime);
      const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      
      const currentPrice = await storage.getCurrentPrice(spot.id);
      const baseTotal = currentPrice * durationHours;
      const serviceFee = Math.max(3, baseTotal * 0.075); // 7.5% service fee, minimum $3
      const total = baseTotal + serviceFee;

      const pricingOptions = [
        {
          duration: `${Math.floor(durationHours)} Hours`,
          timeRange: `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} → ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
          price: total.toFixed(2),
          parkingFee: baseTotal.toFixed(2),
          serviceFee: serviceFee.toFixed(2),
        },
        {
          duration: `${Math.floor(durationHours + 3)} Hours`,
          timeRange: `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} → ${new Date(end.getTime() + 3 * 60 * 60 * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
          price: (baseTotal + currentPrice * 3 + serviceFee).toFixed(2),
          parkingFee: (baseTotal + currentPrice * 3).toFixed(2),
          serviceFee: serviceFee.toFixed(2),
        },
        {
          duration: `${Math.floor(durationHours + 8)} Hours`,
          timeRange: `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} → ${new Date(end.getTime() + 8 * 60 * 60 * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
          price: (baseTotal + currentPrice * 8 + serviceFee).toFixed(2),
          parkingFee: (baseTotal + currentPrice * 8).toFixed(2),
          serviceFee: serviceFee.toFixed(2),
        }
      ];

      res.json({ options: pricingOptions });
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate pricing" });
    }
  });

  // Create reservation
  app.post("/api/reservations", async (req, res) => {
    try {
      const validatedData = insertReservationSchema.parse(req.body);
      
      // Check spot availability
      const conflictingReservations = await storage.getSpotReservations(
        validatedData.spotId,
        new Date(validatedData.startTime),
        new Date(validatedData.endTime)
      );

      if (conflictingReservations.length > 0) {
        return res.status(409).json({ error: "Spot is not available for the requested time" });
      }

      const reservation = await storage.createReservation(validatedData);
      res.status(201).json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reservation data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  // Get user reservations
  app.get("/api/users/:userId/reservations", async (req, res) => {
    try {
      const reservations = await storage.getUserReservations(req.params.userId);
      res.json(reservations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reservations" });
    }
  });

  // Get specific reservation
  app.get("/api/reservations/:id", async (req, res) => {
    try {
      const reservation = await storage.getReservation(req.params.id);
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reservation" });
    }
  });

  // Update reservation status
  app.patch("/api/reservations/:id", async (req, res) => {
    try {
      const updates = req.body;
      const reservation = await storage.updateReservation(req.params.id, updates);
      
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reservation" });
    }
  });

  // AI pricing endpoint - updates spot prices dynamically
  app.post("/api/pricing/update", async (req, res) => {
    try {
      const spots = await storage.getParkingSpots();
      
      for (const spot of spots) {
        const currentPrice = await storage.getCurrentPrice(spot.id);
        const demandFactor = Math.random() * 0.4 + 0.8; // Random factor between 0.8-1.2
        await storage.updateSpotPrice(spot.id, currentPrice, demandFactor);
      }
      
      res.json({ message: "Pricing updated successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to update pricing" });
    }
  });

  // Create user account
  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(409).json({ error: "User with this email already exists" });
      }

      const user = await storage.createUser(validatedData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid user data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
