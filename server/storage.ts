import { 
  type User, 
  type InsertUser, 
  type ParkingSpot, 
  type InsertParkingSpot,
  type Reservation,
  type InsertReservation,
  type PricingHistory,
  type InsertPricingHistory
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Parking spot operations
  getParkingSpot(id: string): Promise<ParkingSpot | undefined>;
  getParkingSpots(): Promise<ParkingSpot[]>;
  searchParkingSpots(params: {
    latitude?: number;
    longitude?: number;
    radius?: number;
    startTime?: Date;
    endTime?: Date;
    vehicleSize?: string;
    spotType?: string;
  }): Promise<ParkingSpot[]>;
  createParkingSpot(spot: InsertParkingSpot): Promise<ParkingSpot>;
  updateParkingSpot(id: string, updates: Partial<ParkingSpot>): Promise<ParkingSpot | undefined>;

  // Reservation operations
  getReservation(id: string): Promise<Reservation | undefined>;
  getUserReservations(userId: string): Promise<Reservation[]>;
  getSpotReservations(spotId: string, startTime?: Date, endTime?: Date): Promise<Reservation[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation | undefined>;

  // Pricing operations
  getCurrentPrice(spotId: string): Promise<number>;
  updateSpotPrice(spotId: string, price: number, demandFactor: number): Promise<void>;
  getPricingHistory(spotId: string, hours?: number): Promise<PricingHistory[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private parkingSpots: Map<string, ParkingSpot>;
  private reservations: Map<string, Reservation>;
  private pricingHistory: Map<string, PricingHistory>;

  constructor() {
    this.users = new Map();
    this.parkingSpots = new Map();
    this.reservations = new Map();
    this.pricingHistory = new Map();
    
    // Initialize with sample NYC parking data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample parking spots around NYC
    const sampleSpots: ParkingSpot[] = [
      {
        id: "spot-1",
        ownerId: null,
        name: "MPG Parking - 16 LLC Garage",
        address: "100 W. 26th St, New York, NY 10001",
        latitude: "40.7465623",
        longitude: "-73.9898453",
        description: "Covered garage parking with valet service",
        spotType: "garage",
        vehicleSize: "standard",
        basePrice: "40.00",
        amenities: ["covered", "valet", "security"],
        photos: ["https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800"],
        isActive: true,
        restrictions: "No oversize vehicles",
        createdAt: new Date(),
      },
      {
        id: "spot-2",
        ownerId: null,
        name: "Street Parking - W 27th St",
        address: "W 27th St between 6th & 7th Ave, New York, NY",
        latitude: "40.7470123",
        longitude: "-73.9901234",
        description: "Street parking with meter",
        spotType: "street",
        vehicleSize: "standard",
        basePrice: "15.00",
        amenities: ["metered"],
        photos: ["https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=800"],
        isActive: true,
        restrictions: "2 hour limit",
        createdAt: new Date(),
      },
      {
        id: "spot-3",
        ownerId: null,
        name: "Chelsea Market Garage",
        address: "75 9th Ave, New York, NY 10011",
        latitude: "40.7420456",
        longitude: "-74.0051234",
        description: "Underground garage near Chelsea Market",
        spotType: "garage",
        vehicleSize: "standard",
        basePrice: "48.00",
        amenities: ["covered", "security", "elevator"],
        photos: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800"],
        isActive: true,
        restrictions: "Height limit 6'8\"",
        createdAt: new Date(),
      },
      {
        id: "spot-4",
        ownerId: null,
        name: "Private Driveway - W 25th St",
        address: "W 25th St, New York, NY 10001",
        latitude: "40.7455789",
        longitude: "-73.9889012",
        description: "Private residential driveway",
        spotType: "private",
        vehicleSize: "standard",
        basePrice: "25.00",
        amenities: ["private", "secure"],
        photos: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800"],
        isActive: true,
        restrictions: "No commercial vehicles",
        createdAt: new Date(),
      },
      {
        id: "spot-5",
        ownerId: null,
        name: "Madison Square Garden Lot",
        address: "4 Pennsylvania Plaza, New York, NY 10001",
        latitude: "40.7505432",
        longitude: "-73.9930876",
        description: "Large parking lot near MSG",
        spotType: "garage",
        vehicleSize: "oversize",
        basePrice: "30.00",
        amenities: ["covered", "security", "oversize"],
        photos: ["https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800"],
        isActive: true,
        restrictions: "Events may affect availability",
        createdAt: new Date(),
      },
      {
        id: "spot-6",
        ownerId: null,
        name: "Street Parking - W 28th St",
        address: "W 28th St between Broadway & 6th Ave, New York, NY",
        latitude: "40.7475234",
        longitude: "-73.9885432",
        description: "Metered street parking",
        spotType: "street",
        vehicleSize: "standard",
        basePrice: "41.00",
        amenities: ["metered"],
        photos: ["https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=800"],
        isActive: true,
        restrictions: "Street cleaning Tue/Fri 8-11AM",
        createdAt: new Date(),
      }
    ];

    sampleSpots.forEach(spot => {
      this.parkingSpots.set(spot.id, spot);
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      phone: insertUser.phone || null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Parking spot operations
  async getParkingSpot(id: string): Promise<ParkingSpot | undefined> {
    return this.parkingSpots.get(id);
  }

  async getParkingSpots(): Promise<ParkingSpot[]> {
    return Array.from(this.parkingSpots.values()).filter(spot => spot.isActive);
  }

  async searchParkingSpots(params: {
    latitude?: number;
    longitude?: number;
    radius?: number;
    startTime?: Date;
    endTime?: Date;
    vehicleSize?: string;
    spotType?: string;
  }): Promise<ParkingSpot[]> {
    let spots = Array.from(this.parkingSpots.values()).filter(spot => spot.isActive);

    // Filter by vehicle size
    if (params.vehicleSize) {
      spots = spots.filter(spot => 
        spot.vehicleSize === params.vehicleSize || 
        (params.vehicleSize === 'standard' && spot.vehicleSize === 'oversize')
      );
    }

    // Filter by spot type
    if (params.spotType) {
      spots = spots.filter(spot => spot.spotType === params.spotType);
    }

    // Check availability if time range provided
    if (params.startTime && params.endTime) {
      const availableSpots = [];
      for (const spot of spots) {
        const conflictingReservations = await this.getSpotReservations(
          spot.id, 
          params.startTime, 
          params.endTime
        );
        if (conflictingReservations.length === 0) {
          availableSpots.push(spot);
        }
      }
      spots = availableSpots;
    }

    // Simple distance filter (in real implementation would use proper geospatial calculations)
    if (params.latitude && params.longitude && params.radius) {
      spots = spots.filter(spot => {
        const spotLat = parseFloat(spot.latitude);
        const spotLng = parseFloat(spot.longitude);
        const distance = Math.sqrt(
          Math.pow(spotLat - params.latitude!, 2) + 
          Math.pow(spotLng - params.longitude!, 2)
        );
        return distance <= (params.radius! / 111000); // Rough conversion to degrees
      });
    }

    return spots;
  }

  async createParkingSpot(insertSpot: InsertParkingSpot): Promise<ParkingSpot> {
    const id = randomUUID();
    const spot: ParkingSpot = {
      ...insertSpot,
      id,
      description: insertSpot.description || null,
      ownerId: insertSpot.ownerId || null,
      amenities: insertSpot.amenities || null,
      photos: insertSpot.photos || null,
      isActive: insertSpot.isActive ?? true,
      restrictions: insertSpot.restrictions || null,
      createdAt: new Date(),
    };
    this.parkingSpots.set(id, spot);
    return spot;
  }

  async updateParkingSpot(id: string, updates: Partial<ParkingSpot>): Promise<ParkingSpot | undefined> {
    const spot = this.parkingSpots.get(id);
    if (!spot) return undefined;
    
    const updatedSpot = { ...spot, ...updates };
    this.parkingSpots.set(id, updatedSpot);
    return updatedSpot;
  }

  // Reservation operations
  async getReservation(id: string): Promise<Reservation | undefined> {
    return this.reservations.get(id);
  }

  async getUserReservations(userId: string): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).filter(res => res.userId === userId);
  }

  async getSpotReservations(spotId: string, startTime?: Date, endTime?: Date): Promise<Reservation[]> {
    let reservations = Array.from(this.reservations.values()).filter(res => 
      res.spotId === spotId && res.status === 'active'
    );

    if (startTime && endTime) {
      reservations = reservations.filter(res => {
        // Check for time overlap
        const resStart = new Date(res.startTime);
        const resEnd = new Date(res.endTime);
        return !(endTime <= resStart || startTime >= resEnd);
      });
    }

    return reservations;
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const id = randomUUID();
    const reservation: Reservation = {
      ...insertReservation,
      id,
      status: insertReservation.status || 'active',
      paymentStatus: insertReservation.paymentStatus || 'pending',
      createdAt: new Date(),
    };
    this.reservations.set(id, reservation);
    return reservation;
  }

  async updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation | undefined> {
    const reservation = this.reservations.get(id);
    if (!reservation) return undefined;
    
    const updatedReservation = { ...reservation, ...updates };
    this.reservations.set(id, updatedReservation);
    return updatedReservation;
  }

  // Pricing operations
  async getCurrentPrice(spotId: string): Promise<number> {
    const spot = this.parkingSpots.get(spotId);
    if (!spot) return 0;

    // Simple AI pricing logic - in production would be more sophisticated
    const basePrice = parseFloat(spot.basePrice);
    const demandFactor = this.calculateDemandFactor(spotId);
    const dynamicPrice = basePrice * demandFactor;
    
    return Math.round(dynamicPrice * 100) / 100;
  }

  private calculateDemandFactor(spotId: string): number {
    // Simple demand calculation based on current reservations
    const now = new Date();
    const futureReservations = Array.from(this.reservations.values()).filter(res => 
      res.spotId === spotId && 
      new Date(res.startTime) > now &&
      res.status === 'active'
    );

    // Base demand factor between 0.8 and 1.5
    const basedemand = 0.8 + (Math.random() * 0.7);
    const reservationBoost = futureReservations.length * 0.1;
    
    return Math.min(1.8, basedemand + reservationBoost);
  }

  async updateSpotPrice(spotId: string, price: number, demandFactor: number): Promise<void> {
    const historyEntry: PricingHistory = {
      id: randomUUID(),
      spotId,
      price: price.toString(),
      demandFactor: demandFactor.toString(),
      timestamp: new Date(),
    };
    this.pricingHistory.set(historyEntry.id, historyEntry);
  }

  async getPricingHistory(spotId: string, hours: number = 24): Promise<PricingHistory[]> {
    const cutoff = new Date(Date.now() - (hours * 60 * 60 * 1000));
    return Array.from(this.pricingHistory.values())
      .filter(entry => 
        entry.spotId === spotId && 
        new Date(entry.timestamp!) > cutoff
      )
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime());
  }
}

export const storage = new MemStorage();
