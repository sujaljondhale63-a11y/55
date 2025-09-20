import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { insertUserSchema, insertProductSchema, insertWorkCenterSchema, 
         insertManufacturingOrderSchema, insertWorkOrderSchema, 
         insertBillOfMaterialsSchema, insertStockLedgerSchema, 
         loginSchema } from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "fallback-secret-key";

// Middleware for authentication
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Role-based middleware
const requireRole = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      res.status(201).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    res.json({
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role
    });
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Products routes
  app.get("/api/products", authenticateToken, async (req, res) => {
    try {
      const { search } = req.query;
      const products = await storage.getProducts(search as string);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", authenticateToken, async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", authenticateToken, requireRole(['admin', 'manager', 'inventory_manager']), async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.patch("/api/products/:id", authenticateToken, requireRole(['admin', 'manager', 'inventory_manager']), async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.delete("/api/products/:id", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Work Centers routes
  app.get("/api/work-centers", authenticateToken, async (req, res) => {
    try {
      const workCenters = await storage.getWorkCenters();
      res.json(workCenters);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch work centers" });
    }
  });

  app.post("/api/work-centers", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const workCenterData = insertWorkCenterSchema.parse(req.body);
      const workCenter = await storage.createWorkCenter(workCenterData);
      res.status(201).json(workCenter);
    } catch (error) {
      res.status(400).json({ message: "Invalid work center data" });
    }
  });

  // Manufacturing Orders routes
  app.get("/api/manufacturing-orders", authenticateToken, async (req, res) => {
    try {
      const { status, search } = req.query;
      const orders = await storage.getManufacturingOrders(status as string, search as string);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch manufacturing orders" });
    }
  });

  app.get("/api/manufacturing-orders/:id", authenticateToken, async (req, res) => {
    try {
      const order = await storage.getManufacturingOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Manufacturing order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch manufacturing order" });
    }
  });

  app.post("/api/manufacturing-orders", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const orderData = insertManufacturingOrderSchema.parse(req.body);
      const order = await storage.createManufacturingOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid manufacturing order data" });
    }
  });

  app.patch("/api/manufacturing-orders/:id", authenticateToken, async (req, res) => {
    try {
      const orderData = insertManufacturingOrderSchema.partial().parse(req.body);
      const order = await storage.updateManufacturingOrder(req.params.id, orderData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid manufacturing order data" });
    }
  });

  app.delete("/api/manufacturing-orders/:id", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      await storage.deleteManufacturingOrder(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete manufacturing order" });
    }
  });

  // Work Orders routes
  app.get("/api/work-orders", authenticateToken, async (req, res) => {
    try {
      const { moId, operatorId } = req.query;
      const orders = await storage.getWorkOrders(moId as string, operatorId as string);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch work orders" });
    }
  });

  app.post("/api/work-orders", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const orderData = insertWorkOrderSchema.parse(req.body);
      const order = await storage.createWorkOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid work order data" });
    }
  });

  app.patch("/api/work-orders/:id", authenticateToken, async (req, res) => {
    try {
      const orderData = insertWorkOrderSchema.partial().parse(req.body);
      const order = await storage.updateWorkOrder(req.params.id, orderData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid work order data" });
    }
  });

  // Bill of Materials routes
  app.get("/api/bill-of-materials", authenticateToken, async (req, res) => {
    try {
      const { productId } = req.query;
      const bom = await storage.getBillOfMaterials(productId as string);
      res.json(bom);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bill of materials" });
    }
  });

  app.post("/api/bill-of-materials", authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
    try {
      const bomData = insertBillOfMaterialsSchema.parse(req.body);
      const bom = await storage.createBillOfMaterial(bomData);
      res.status(201).json(bom);
    } catch (error) {
      res.status(400).json({ message: "Invalid bill of materials data" });
    }
  });

  // Stock Ledger routes
  app.get("/api/stock-ledger", authenticateToken, async (req, res) => {
    try {
      const { productId } = req.query;
      const movements = await storage.getStockLedger(productId as string);
      res.json(movements);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stock movements" });
    }
  });

  app.post("/api/stock-ledger", authenticateToken, requireRole(['admin', 'manager', 'inventory_manager']), async (req: any, res) => {
    try {
      const movementData = insertStockLedgerSchema.parse({
        ...req.body,
        createdBy: req.user.id
      });
      const movement = await storage.createStockMovement(movementData);
      res.status(201).json(movement);
    } catch (error) {
      res.status(400).json({ message: "Invalid stock movement data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
