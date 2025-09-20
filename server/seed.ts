import { db } from "./db";
import { users, products, workCenters, manufacturingOrders, workOrders, billOfMaterials, stockLedger } from "@shared/schema";
import bcrypt from "bcrypt";

async function seedDatabase() {
  try {
    console.log("🌱 Seeding database...");

    // Clear existing data
    await db.delete(stockLedger);
    await db.delete(billOfMaterials);
    await db.delete(workOrders);
    await db.delete(manufacturingOrders);
    await db.delete(workCenters);
    await db.delete(products);
    await db.delete(users);

    // Seed Users
    console.log("👥 Seeding users...");
    const hashedPassword = await bcrypt.hash("password123", 10);
    
    const seedUsers = await db.insert(users).values([
      {
        email: "admin@manufacturingos.com",
        password: hashedPassword,
        name: "Admin User",
        role: "admin",
      },
      {
        email: "manager@manufacturingos.com",
        password: hashedPassword,
        name: "Production Manager",
        role: "manager",
      },
      {
        email: "operator@manufacturingos.com",
        password: hashedPassword,
        name: "Machine Operator",
        role: "operator",
      },
      {
        email: "inventory@manufacturingos.com",
        password: hashedPassword,
        name: "Inventory Manager",
        role: "inventory_manager",
      },
    ]).returning();

    // Seed Products
    console.log("📦 Seeding products...");
    const seedProducts = await db.insert(products).values([
      {
        name: "Wooden Table",
        description: "Solid oak dining table with natural finish",
        category: "Furniture",
        unitPrice: "299.99",
        stockQuantity: 45,
        minStockLevel: 10,
      },
      {
        name: "Office Chair",
        description: "Ergonomic office chair with lumbar support",
        category: "Furniture",
        unitPrice: "159.99",
        stockQuantity: 32,
        minStockLevel: 15,
      },
      {
        name: "Storage Cabinet",
        description: "Multi-purpose storage cabinet with shelves",
        category: "Furniture",
        unitPrice: "199.99",
        stockQuantity: 18,
        minStockLevel: 8,
      },
      {
        name: "Wood Panels",
        description: "Premium oak wood panels",
        category: "Raw Materials",
        unitPrice: "15.99",
        stockQuantity: 250,
        minStockLevel: 50,
      },
      {
        name: "Metal Screws",
        description: "Stainless steel screws assorted sizes",
        category: "Hardware",
        unitPrice: "0.25",
        stockQuantity: 5000,
        minStockLevel: 1000,
      },
      {
        name: "Wood Stain",
        description: "Premium wood stain in various colors",
        category: "Finishing",
        unitPrice: "12.99",
        stockQuantity: 75,
        minStockLevel: 20,
      },
    ]).returning();

    // Seed Work Centers
    console.log("🏭 Seeding work centers...");
    const seedWorkCenters = await db.insert(workCenters).values([
      {
        name: "Assembly Line A",
        location: "Building A, Floor 1",
        capacity: 10,
        costPerHour: "35.00",
        isActive: true,
      },
      {
        name: "Painting Station",
        location: "Building A, Floor 1",
        capacity: 5,
        costPerHour: "25.00",
        isActive: true,
      },
      {
        name: "Quality Control",
        location: "Building B, Floor 2",
        capacity: 3,
        costPerHour: "40.00",
        isActive: true,
      },
      {
        name: "Packaging Center",
        location: "Building C, Floor 1",
        capacity: 8,
        costPerHour: "20.00",
        isActive: true,
      },
    ]).returning();

    // Seed Bill of Materials
    console.log("🔧 Seeding bill of materials...");
    await db.insert(billOfMaterials).values([
      // Wooden Table BOM
      {
        parentProductId: seedProducts[0].id, // Wooden Table
        childProductId: seedProducts[3].id,  // Wood Panels
        quantity: "4.0",
        unit: "panels",
        operation: "Assembly",
      },
      {
        parentProductId: seedProducts[0].id, // Wooden Table
        childProductId: seedProducts[4].id,  // Metal Screws
        quantity: "20.0",
        unit: "pcs",
        operation: "Assembly",
      },
      {
        parentProductId: seedProducts[0].id, // Wooden Table
        childProductId: seedProducts[5].id,  // Wood Stain
        quantity: "1.0",
        unit: "bottle",
        operation: "Finishing",
      },
      // Office Chair BOM
      {
        parentProductId: seedProducts[1].id, // Office Chair
        childProductId: seedProducts[3].id,  // Wood Panels
        quantity: "2.0",
        unit: "panels",
        operation: "Assembly",
      },
      {
        parentProductId: seedProducts[1].id, // Office Chair
        childProductId: seedProducts[4].id,  // Metal Screws
        quantity: "30.0",
        unit: "pcs",
        operation: "Assembly",
      },
    ]);

    // Seed Manufacturing Orders
    console.log("📋 Seeding manufacturing orders...");
    const seedMOs = await db.insert(manufacturingOrders).values([
      {
        orderNumber: "MO-2024-001",
        productId: seedProducts[0].id, // Wooden Table
        quantity: 50,
        status: "in_progress",
        assigneeId: seedUsers[1].id, // Production Manager
        deadline: new Date("2024-02-15"),
        notes: "Rush order for corporate client",
      },
      {
        orderNumber: "MO-2024-002",
        productId: seedProducts[1].id, // Office Chair
        quantity: 25,
        status: "planned",
        assigneeId: seedUsers[1].id, // Production Manager
        deadline: new Date("2024-02-20"),
        notes: "Standard production run",
      },
      {
        orderNumber: "MO-2024-003",
        productId: seedProducts[2].id, // Storage Cabinet
        quantity: 15,
        status: "completed",
        assigneeId: seedUsers[1].id, // Production Manager
        deadline: new Date("2024-01-25"),
        completedDate: new Date("2024-01-24"),
        notes: "Completed ahead of schedule",
      },
    ]).returning();

    // Seed Work Orders
    console.log("⚡ Seeding work orders...");
    await db.insert(workOrders).values([
      {
        orderNumber: "WO-2024-001-A",
        manufacturingOrderId: seedMOs[0].id,
        workCenterId: seedWorkCenters[0].id, // Assembly Line A
        operatorId: seedUsers[2].id, // Machine Operator
        operation: "Table Assembly",
        estimatedHours: "4.0",
        status: "in_progress",
        startDate: new Date("2024-01-15"),
      },
      {
        orderNumber: "WO-2024-001-P",
        manufacturingOrderId: seedMOs[0].id,
        workCenterId: seedWorkCenters[1].id, // Painting Station
        operatorId: seedUsers[2].id, // Machine Operator
        operation: "Table Finishing",
        estimatedHours: "2.0",
        status: "not_started",
      },
      {
        orderNumber: "WO-2024-002-A",
        manufacturingOrderId: seedMOs[1].id,
        workCenterId: seedWorkCenters[0].id, // Assembly Line A
        operatorId: seedUsers[2].id, // Machine Operator
        operation: "Chair Assembly",
        estimatedHours: "3.0",
        status: "not_started",
      },
    ]);

    // Seed Stock Movements
    console.log("📊 Seeding stock movements...");
    await db.insert(stockLedger).values([
      {
        productId: seedProducts[3].id, // Wood Panels
        movementType: "out",
        quantity: "200.0",
        referenceType: "manufacturing_order",
        referenceId: seedMOs[0].id,
        notes: "Used for table production",
        createdBy: seedUsers[3].id, // Inventory Manager
      },
      {
        productId: seedProducts[4].id, // Metal Screws
        movementType: "out",
        quantity: "1000.0",
        referenceType: "manufacturing_order",
        referenceId: seedMOs[0].id,
        notes: "Used for table assembly",
        createdBy: seedUsers[3].id, // Inventory Manager
      },
      {
        productId: seedProducts[0].id, // Wooden Table
        movementType: "in",
        quantity: "15.0",
        referenceType: "manufacturing_order",
        referenceId: seedMOs[2].id,
        notes: "Completed production batch",
        createdBy: seedUsers[3].id, // Inventory Manager
      },
    ]);

    console.log("✅ Database seeded successfully!");
    console.log("\n📋 Demo Login Credentials:");
    console.log("Admin: admin@manufacturingos.com / password123");
    console.log("Manager: manager@manufacturingos.com / password123");
    console.log("Operator: operator@manufacturingos.com / password123");
    console.log("Inventory Manager: inventory@manufacturingos.com / password123");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seed if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedDatabase };
