import { db } from "./db";
import { profiles, requests, messages, users, type InsertProfile, type InsertRequest, type InsertMessage } from "@shared/schema";
import { eq, and, sql, desc } from "drizzle-orm";

export interface IStorage {
    // Profiles
    getProfile(userId: string): Promise<typeof profiles.$inferSelect | undefined>;
    createProfile(userId: string, profile: InsertProfile): Promise<typeof profiles.$inferSelect>;
    updateProfile(userId: string, profile: Partial<InsertProfile>): Promise<typeof profiles.$inferSelect>;
    getNearbyPhotographers(lat: number, lng: number, radiusInMiles: number): Promise<(typeof profiles.$inferSelect & { user: typeof users.$inferSelect })[]>;

    // Requests
    createRequest(request: InsertRequest): Promise<typeof requests.$inferSelect>;
    getRequest(id: number): Promise<typeof requests.$inferSelect | undefined>;
    getRequestsByClient(clientId: string): Promise<typeof requests.$inferSelect[]>;
    getRequestsByPhotographer(photographerId: string): Promise<typeof requests.$inferSelect[]>;
    getNearbyPendingRequests(lat: number, lng: number, radiusInMiles: number): Promise<typeof requests.$inferSelect[]>;
    updateRequestStatus(id: number, status: string, photographerId?: string): Promise<typeof requests.$inferSelect>;
    
    // Messages
    getMessages(requestId: number): Promise<typeof messages.$inferSelect[]>;
    createMessage(message: InsertMessage): Promise<typeof messages.$inferSelect>;
}

export class DatabaseStorage implements IStorage {
    async getProfile(userId: string) {
        const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
        return profile;
    }

    async createProfile(userId: string, profile: InsertProfile) {
        const [newProfile] = await db.insert(profiles).values({ ...profile, userId }).returning();
        return newProfile;
    }

    async updateProfile(userId: string, updates: Partial<InsertProfile>) {
        const [updated] = await db.update(profiles)
            .set(updates)
            .where(eq(profiles.userId, userId))
            .returning();
        return updated;
    }

    async getNearbyPhotographers(lat: number, lng: number, radiusInMiles: number) {
        // Simple Haversine approximation or just box search for MVP since real postgis isn't guaranteed
        // radiusInMiles * 1609.34 meters. 
        // 1 degree lat ~= 69 miles. 1 degree lng ~= 69 miles * cos(lat)
        
        const r = radiusInMiles / 69.0; // rough degree conversion
        
        const results = await db.select()
            .from(profiles)
            .innerJoin(users, eq(profiles.userId, users.id))
            .where(and(
                eq(profiles.role, 'photographer'),
                eq(profiles.isAvailable, true),
                sql`${profiles.lat} BETWEEN ${lat - r} AND ${lat + r}`,
                sql`${profiles.lng} BETWEEN ${lng - r} AND ${lng + r}`
            ));
            
        return results.map(r => ({ ...r.profiles, user: r.users }));
    }

    async createRequest(request: InsertRequest) {
        const [req] = await db.insert(requests).values(request).returning();
        return req;
    }

    async getRequest(id: number) {
        const [req] = await db.select().from(requests).where(eq(requests.id, id));
        return req;
    }

    async getRequestsByClient(clientId: string) {
        return db.select().from(requests).where(eq(requests.clientId, clientId)).orderBy(desc(requests.createdAt));
    }

    async getRequestsByPhotographer(photographerId: string) {
         return db.select().from(requests).where(eq(requests.photographerId, photographerId)).orderBy(desc(requests.createdAt));
    }

    async getNearbyPendingRequests(lat: number, lng: number, radiusInMiles: number) {
        const r = radiusInMiles / 69.0;
        return db.select()
            .from(requests)
            .where(and(
                eq(requests.status, 'pending'),
                sql`${requests.lat} BETWEEN ${lat - r} AND ${lat + r}`,
                sql`${requests.lng} BETWEEN ${lng - r} AND ${lng + r}`
            ));
    }

    async updateRequestStatus(id: number, status: string, photographerId?: string) {
        const updates: any = { status };
        if (status === 'accepted' && photographerId) {
            updates.photographerId = photographerId;
            updates.acceptedAt = new Date();
        } else if (status === 'completed') {
            updates.completedAt = new Date();
        }

        const [req] = await db.update(requests)
            .set(updates)
            .where(eq(requests.id, id))
            .returning();
        return req;
    }

    async getMessages(requestId: number) {
        return db.select().from(messages).where(eq(messages.requestId, requestId)).orderBy(messages.createdAt);
    }

    async createMessage(message: InsertMessage) {
        const [msg] = await db.insert(messages).values(message).returning();
        return msg;
    }
}

export const storage = new DatabaseStorage();
