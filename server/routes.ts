import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { authStorage } from "./replit_integrations/auth/storage";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
    
    // Setup Replit Auth
    await setupAuth(app);
    registerAuthRoutes(app);

    // Profile Routes
    app.get(api.profiles.get.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        let profile = await storage.getProfile(userId);
        
        if (!profile) {
            // Auto-create basic profile if none exists
            profile = await storage.createProfile(userId, { role: 'client' });
        }
        res.json(profile);
    });

    app.patch(api.profiles.update.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        try {
            const updates = api.profiles.update.input.partial().parse(req.body);
            const profile = await storage.updateProfile(userId, updates);
            res.json(profile);
        } catch (err) {
            if (err instanceof z.ZodError) {
                res.status(400).json({ message: err.errors[0].message });
            } else {
                res.status(500).json({ message: "Internal server error" });
            }
        }
    });

    app.put(api.profiles.update.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        try {
            const updates = api.profiles.update.input.parse(req.body);
            const profile = await storage.updateProfile(userId, updates);
            res.json(profile);
        } catch (err) {
            if (err instanceof z.ZodError) {
                res.status(400).json({ message: err.errors[0].message });
            } else {
                res.status(500).json({ message: "Internal server error" });
            }
        }
    });

    app.post(api.profiles.updateLocation.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        try {
            const { lat, lng } = api.profiles.updateLocation.input.parse(req.body);
            const profile = await storage.updateProfile(userId, { lat, lng, lastSeen: new Date() });
            res.json(profile);
        } catch (err) {
             res.status(400).json({ message: "Invalid location data" });
        }
    });

    app.get(api.profiles.getNearbyPhotographers.path, isAuthenticated, async (req, res) => {
        const lat = parseFloat(req.query.lat as string);
        const lng = parseFloat(req.query.lng as string);
        const radius = parseFloat(req.query.radius as string || "5");

        if (isNaN(lat) || isNaN(lng)) {
            return res.status(400).json({ message: "Invalid coordinates" });
        }

        const photographers = await storage.getNearbyPhotographers(lat, lng, radius);
        res.json(photographers);
    });

    // Request Routes
    app.get(api.requests.list.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        const profile = await storage.getProfile(userId);

        if (profile?.role === 'client') {
            const clientRequests = await storage.getRequestsByClient(userId);
            // Enrich with photographer user details if needed
             const enriched = await Promise.all(clientRequests.map(async (r) => {
                let photographer;
                if (r.photographerId) {
                    photographer = await authStorage.getUser(r.photographerId);
                }
                const client = await authStorage.getUser(r.clientId);
                return { ...r, client: client!, photographer };
            }));
            res.json(enriched);
        } else {
             // Photographer: show pending nearby + my accepted requests
             const myRequests = await storage.getRequestsByPhotographer(userId);
             // Assuming location is passed or we use last known
             const nearby = profile?.lat && profile?.lng ? await storage.getNearbyPendingRequests(profile.lat, profile.lng, 5) : [];
             
             // Combine and dedup
             const allIds = new Set(myRequests.map(r => r.id));
             const combined = [...myRequests];
             for (const r of nearby) {
                 if (!allIds.has(r.id)) combined.push(r);
             }
             
             const enriched = await Promise.all(combined.map(async (r) => {
                const client = await authStorage.getUser(r.clientId);
                 return { ...r, client: client! };
             }));

             res.json(enriched);
        }
    });

    app.post(api.requests.create.path, isAuthenticated, async (req: any, res) => {
        const userId = req.user.claims.sub;
        try {
            const data = api.requests.create.input.parse(req.body);
            const request = await storage.createRequest({ ...data, clientId: userId });
            res.status(201).json(request);
        } catch (err) {
            res.status(400).json({ message: "Validation error" });
        }
    });

    app.get(api.requests.get.path, isAuthenticated, async (req, res) => {
        const id = parseInt(req.params.id);
        const request = await storage.getRequest(id);
        if (!request) return res.status(404).json({ message: "Request not found" });
        
        const messages = await storage.getMessages(id);
        res.json({ ...request, messages });
    });

    app.patch(api.requests.updateStatus.path, isAuthenticated, async (req: any, res) => {
        const id = parseInt(req.params.id);
        const userId = req.user.claims.sub;
        const { status } = api.requests.updateStatus.input.parse(req.body);
        
        const request = await storage.getRequest(id);
        if (!request) return res.status(404).json({ message: "Not found" });

        // Simple authorization check
        // Clients can cancel
        // Photographers can accept/complete
        // (In a real app, strict state machine validation)
        
        let photographerId = undefined;
        if (status === 'accepted') {
             photographerId = userId; // The current user accepts it
        }

        const updated = await storage.updateRequestStatus(id, status, photographerId);
        res.json(updated);
    });

    // Messages
    app.get(api.messages.list.path, isAuthenticated, async (req, res) => {
        const requestId = parseInt(req.params.requestId);
        const msgs = await storage.getMessages(requestId);
        res.json(msgs);
    });

    app.post(api.messages.create.path, isAuthenticated, async (req: any, res) => {
        const requestId = parseInt(req.params.requestId);
        const userId = req.user.claims.sub;
        const { content } = api.messages.create.input.parse(req.body);

        const msg = await storage.createMessage({
            requestId,
            senderId: userId,
            content
        });
        res.status(201).json(msg);
    });

    return httpServer;
}
