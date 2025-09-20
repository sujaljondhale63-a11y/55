import { 
  users, products, workCenters, manufacturingOrders, workOrders, 
  billOfMaterials, stockLedger,
  type User, type InsertUser, type Product, type InsertProduct,
  type WorkCenter, type InsertWorkCenter, type ManufacturingOrder, 
  type InsertManufacturingOrder, type WorkOrder, type InsertWorkOrder,
  type BillOfMaterials, type InsertBillOfMaterials, type StockLedger,
  type InsertStockLedger
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, like, or } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Products
  getProducts(search?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Work Centers
  getWorkCenters(): Promise<WorkCenter[]>;
  getWorkCenter(id: string): Promise<WorkCenter | undefined>;
  createWorkCenter(workCenter: InsertWorkCenter): Promise<WorkCenter>;
  updateWorkCenter(id: string, workCenter: Partial<InsertWorkCenter>): Promise<WorkCenter>;
  deleteWorkCenter(id: string): Promise<void>;
  
  // Manufacturing Orders
  getManufacturingOrders(status?: string, search?: string): Promise<ManufacturingOrder[]>;
  getManufacturingOrder(id: string): Promise<ManufacturingOrder | undefined>;
  createManufacturingOrder(mo: InsertManufacturingOrder): Promise<ManufacturingOrder>;
  updateManufacturingOrder(id: string, mo: Partial<InsertManufacturingOrder>): Promise<ManufacturingOrder>;
  deleteManufacturingOrder(id: string): Promise<void>;
  
  // Work Orders
  getWorkOrders(moId?: string, operatorId?: string): Promise<WorkOrder[]>;
  getWorkOrder(id: string): Promise<WorkOrder | undefined>;
  createWorkOrder(wo: InsertWorkOrder): Promise<WorkOrder>;
  updateWorkOrder(id: string, wo: Partial<InsertWorkOrder>): Promise<WorkOrder>;
  deleteWorkOrder(id: string): Promise<void>;
  
  // Bill of Materials
  getBillOfMaterials(productId?: string): Promise<BillOfMaterials[]>;
  createBillOfMaterial(bom: InsertBillOfMaterials): Promise<BillOfMaterials>;
  deleteBillOfMaterial(id: string): Promise<void>;
  
  // Stock Ledger
  getStockLedger(productId?: string): Promise<StockLedger[]>;
  createStockMovement(movement: InsertStockLedger): Promise<StockLedger>;
  
  // Dashboard stats
  getDashboardStats(): Promise<{
    activeOrders: number;
    completedToday: number;
    delayedOrders: number;
    utilizationRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Products
  async getProducts(search?: string): Promise<Product[]> {
    if (search) {
      return await db.select().from(products)
        .where(or(
          like(products.name, `%${search}%`),
          like(products.category, `%${search}%`)
        ))
        .orderBy(desc(products.createdAt));
    }
    return await db.select().from(products).orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updated] = await db.update(products)
      .set(product)
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Work Centers
  async getWorkCenters(): Promise<WorkCenter[]> {
    return await db.select().from(workCenters)
      .where(eq(workCenters.isActive, true))
      .orderBy(workCenters.name);
  }

  async getWorkCenter(id: string): Promise<WorkCenter | undefined> {
    const [workCenter] = await db.select().from(workCenters).where(eq(workCenters.id, id));
    return workCenter || undefined;
  }

  async createWorkCenter(workCenter: InsertWorkCenter): Promise<WorkCenter> {
    const [newWorkCenter] = await db.insert(workCenters).values(workCenter).returning();
    return newWorkCenter;
  }

  async updateWorkCenter(id: string, workCenter: Partial<InsertWorkCenter>): Promise<WorkCenter> {
    const [updated] = await db.update(workCenters)
      .set(workCenter)
      .where(eq(workCenters.id, id))
      .returning();
    return updated;
  }

  async deleteWorkCenter(id: string): Promise<void> {
    await db.update(workCenters)
      .set({ isActive: false })
      .where(eq(workCenters.id, id));
  }

  // Manufacturing Orders
  async getManufacturingOrders(status?: string, search?: string): Promise<ManufacturingOrder[]> {
    const conditions = [];
    if (status) {
      conditions.push(eq(manufacturingOrders.status, status as any));
    }
    if (search) {
      conditions.push(like(manufacturingOrders.orderNumber, `%${search}%`));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(manufacturingOrders)
        .where(and(...conditions))
        .orderBy(desc(manufacturingOrders.createdAt));
    }
    
    return await db.select().from(manufacturingOrders)
      .orderBy(desc(manufacturingOrders.createdAt));
  }

  async getManufacturingOrder(id: string): Promise<ManufacturingOrder | undefined> {
    const [mo] = await db.select().from(manufacturingOrders).where(eq(manufacturingOrders.id, id));
    return mo || undefined;
  }

  async createManufacturingOrder(mo: InsertManufacturingOrder): Promise<ManufacturingOrder> {
    const [newMO] = await db.insert(manufacturingOrders).values(mo).returning();
    return newMO;
  }

  async updateManufacturingOrder(id: string, mo: Partial<InsertManufacturingOrder>): Promise<ManufacturingOrder> {
    const [updated] = await db.update(manufacturingOrders)
      .set(mo)
      .where(eq(manufacturingOrders.id, id))
      .returning();
    return updated;
  }

  async deleteManufacturingOrder(id: string): Promise<void> {
    await db.delete(manufacturingOrders).where(eq(manufacturingOrders.id, id));
  }

  // Work Orders
  async getWorkOrders(moId?: string, operatorId?: string): Promise<WorkOrder[]> {
    const conditions = [];
    if (moId) {
      conditions.push(eq(workOrders.manufacturingOrderId, moId));
    }
    if (operatorId) {
      conditions.push(eq(workOrders.operatorId, operatorId));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(workOrders)
        .where(and(...conditions))
        .orderBy(desc(workOrders.createdAt));
    }
    
    return await db.select().from(workOrders)
      .orderBy(desc(workOrders.createdAt));
  }

  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    const [wo] = await db.select().from(workOrders).where(eq(workOrders.id, id));
    return wo || undefined;
  }

  async createWorkOrder(wo: InsertWorkOrder): Promise<WorkOrder> {
    const [newWO] = await db.insert(workOrders).values(wo).returning();
    return newWO;
  }

  async updateWorkOrder(id: string, wo: Partial<InsertWorkOrder>): Promise<WorkOrder> {
    const [updated] = await db.update(workOrders)
      .set(wo)
      .where(eq(workOrders.id, id))
      .returning();
    return updated;
  }

  async deleteWorkOrder(id: string): Promise<void> {
    await db.delete(workOrders).where(eq(workOrders.id, id));
  }

  // Bill of Materials
  async getBillOfMaterials(productId?: string): Promise<BillOfMaterials[]> {
    if (productId) {
      return await db.select().from(billOfMaterials)
        .where(eq(billOfMaterials.parentProductId, productId));
    }
    return await db.select().from(billOfMaterials).orderBy(desc(billOfMaterials.createdAt));
  }

  async createBillOfMaterial(bom: InsertBillOfMaterials): Promise<BillOfMaterials> {
    const [newBOM] = await db.insert(billOfMaterials).values(bom).returning();
    return newBOM;
  }

  async deleteBillOfMaterial(id: string): Promise<void> {
    await db.delete(billOfMaterials).where(eq(billOfMaterials.id, id));
  }

  // Stock Ledger
  async getStockLedger(productId?: string): Promise<StockLedger[]> {
    if (productId) {
      return await db.select().from(stockLedger)
        .where(eq(stockLedger.productId, productId))
        .orderBy(desc(stockLedger.createdAt));
    }
    return await db.select().from(stockLedger).orderBy(desc(stockLedger.createdAt));
  }

  async createStockMovement(movement: InsertStockLedger): Promise<StockLedger> {
    const [newMovement] = await db.insert(stockLedger).values(movement).returning();
    return newMovement;
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    activeOrders: number;
    completedToday: number;
    delayedOrders: number;
    utilizationRate: number;
  }> {
    // For now, return basic stats - in production these would be complex queries
    return {
      activeOrders: 24,
      completedToday: 8,
      delayedOrders: 3,
      utilizationRate: 87
    };
  }
}

export const storage = new DatabaseStorage();
