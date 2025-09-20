import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, decimal, boolean, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum('role', ['admin', 'manager', 'operator', 'inventory_manager']);
export const moStatusEnum = pgEnum('mo_status', ['planned', 'in_progress', 'completed', 'cancelled']);
export const woStatusEnum = pgEnum('wo_status', ['not_started', 'in_progress', 'paused', 'completed']);
export const stockMovementTypeEnum = pgEnum('stock_movement_type', ['in', 'out']);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: roleEnum("role").notNull().default('operator'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Products table
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }),
  stockQuantity: integer("stock_quantity").default(0),
  minStockLevel: integer("min_stock_level").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Work Centers table
export const workCenters = pgTable("work_centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location"),
  capacity: integer("capacity").notNull(),
  costPerHour: decimal("cost_per_hour", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Manufacturing Orders table
export const manufacturingOrders = pgTable("manufacturing_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  productId: varchar("product_id").references(() => products.id),
  quantity: integer("quantity").notNull(),
  status: moStatusEnum("status").default('planned'),
  assigneeId: varchar("assignee_id").references(() => users.id),
  deadline: timestamp("deadline"),
  startDate: timestamp("start_date"),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Work Orders table
export const workOrders = pgTable("work_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  manufacturingOrderId: varchar("manufacturing_order_id").references(() => manufacturingOrders.id),
  workCenterId: varchar("work_center_id").references(() => workCenters.id),
  operatorId: varchar("operator_id").references(() => users.id),
  operation: text("operation").notNull(),
  estimatedHours: decimal("estimated_hours", { precision: 5, scale: 2 }),
  actualHours: decimal("actual_hours", { precision: 5, scale: 2 }),
  status: woStatusEnum("status").default('not_started'),
  startDate: timestamp("start_date"),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Bill of Materials table
export const billOfMaterials = pgTable("bill_of_materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentProductId: varchar("parent_product_id").references(() => products.id),
  childProductId: varchar("child_product_id").references(() => products.id),
  quantity: decimal("quantity", { precision: 10, scale: 4 }).notNull(),
  unit: text("unit").notNull(),
  operation: text("operation"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Stock Ledger table
export const stockLedger = pgTable("stock_ledger", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").references(() => products.id),
  movementType: stockMovementTypeEnum("movement_type").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 4 }).notNull(),
  referenceType: text("reference_type"), // 'manufacturing_order', 'adjustment', etc.
  referenceId: varchar("reference_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  assignedMOs: many(manufacturingOrders),
  workOrders: many(workOrders),
  stockMovements: many(stockLedger),
}));

export const productsRelations = relations(products, ({ many }) => ({
  manufacturingOrders: many(manufacturingOrders),
  bomParents: many(billOfMaterials, { relationName: "parentProduct" }),
  bomChildren: many(billOfMaterials, { relationName: "childProduct" }),
  stockMovements: many(stockLedger),
}));

export const workCentersRelations = relations(workCenters, ({ many }) => ({
  workOrders: many(workOrders),
}));

export const manufacturingOrdersRelations = relations(manufacturingOrders, ({ one, many }) => ({
  product: one(products, {
    fields: [manufacturingOrders.productId],
    references: [products.id],
  }),
  assignee: one(users, {
    fields: [manufacturingOrders.assigneeId],
    references: [users.id],
  }),
  workOrders: many(workOrders),
}));

export const workOrdersRelations = relations(workOrders, ({ one }) => ({
  manufacturingOrder: one(manufacturingOrders, {
    fields: [workOrders.manufacturingOrderId],
    references: [manufacturingOrders.id],
  }),
  workCenter: one(workCenters, {
    fields: [workOrders.workCenterId],
    references: [workCenters.id],
  }),
  operator: one(users, {
    fields: [workOrders.operatorId],
    references: [users.id],
  }),
}));

export const billOfMaterialsRelations = relations(billOfMaterials, ({ one }) => ({
  parentProduct: one(products, {
    fields: [billOfMaterials.parentProductId],
    references: [products.id],
    relationName: "parentProduct",
  }),
  childProduct: one(products, {
    fields: [billOfMaterials.childProductId],
    references: [products.id],
    relationName: "childProduct",
  }),
}));

export const stockLedgerRelations = relations(stockLedger, ({ one }) => ({
  product: one(products, {
    fields: [stockLedger.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [stockLedger.createdBy],
    references: [users.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertWorkCenterSchema = createInsertSchema(workCenters).omit({
  id: true,
  createdAt: true,
});

export const insertManufacturingOrderSchema = createInsertSchema(manufacturingOrders).omit({
  id: true,
  createdAt: true,
});

export const insertWorkOrderSchema = createInsertSchema(workOrders).omit({
  id: true,
  createdAt: true,
});

export const insertBillOfMaterialsSchema = createInsertSchema(billOfMaterials).omit({
  id: true,
  createdAt: true,
});

export const insertStockLedgerSchema = createInsertSchema(stockLedger).omit({
  id: true,
  createdAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type WorkCenter = typeof workCenters.$inferSelect;
export type InsertWorkCenter = z.infer<typeof insertWorkCenterSchema>;

export type ManufacturingOrder = typeof manufacturingOrders.$inferSelect;
export type InsertManufacturingOrder = z.infer<typeof insertManufacturingOrderSchema>;

export type WorkOrder = typeof workOrders.$inferSelect;
export type InsertWorkOrder = z.infer<typeof insertWorkOrderSchema>;

export type BillOfMaterials = typeof billOfMaterials.$inferSelect;
export type InsertBillOfMaterials = z.infer<typeof insertBillOfMaterialsSchema>;

export type StockLedger = typeof stockLedger.$inferSelect;
export type InsertStockLedger = z.infer<typeof insertStockLedgerSchema>;

export type LoginRequest = z.infer<typeof loginSchema>;
