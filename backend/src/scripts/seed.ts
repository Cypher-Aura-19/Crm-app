import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDatabase } from '../config/database.js';
import { User } from '../modules/auth/schemas/User.js';
import { Customer } from '../modules/customers/schemas/Customer.js';
import { Product } from '../modules/inventory/schemas/Product.js';
import { Job } from '../modules/jobs/schemas/Job.js';
import { UserRole } from '../config/constants.js';
import { JobStatus, ProductStatus } from '../config/constants.js';

dotenv.config();

// Sample data
const customersData = [
  { fullName: 'John Smith', phoneNumber: '555-0101', email: 'john.smith@email.com', address: '123 Main St, City, State 12345' },
  { fullName: 'Emily Johnson', phoneNumber: '555-0102', email: 'emily.j@email.com', address: '456 Oak Ave, City, State 12346' },
  { fullName: 'Michael Brown', phoneNumber: '555-0103', email: 'm.brown@email.com', address: '789 Pine Rd, City, State 12347' },
  { fullName: 'Sarah Davis', phoneNumber: '555-0104', email: 'sarah.d@email.com', address: '321 Elm St, City, State 12348' },
  { fullName: 'David Wilson', phoneNumber: '555-0105', email: 'david.w@email.com', address: '654 Maple Dr, City, State 12349' },
  { fullName: 'Jessica Martinez', phoneNumber: '555-0106', email: 'j.martinez@email.com', address: '987 Cedar Ln, City, State 12350' },
  { fullName: 'Christopher Anderson', phoneNumber: '555-0107', email: 'c.anderson@email.com', address: '147 Birch Way, City, State 12351' },
  { fullName: 'Amanda Taylor', phoneNumber: '555-0108', email: 'amanda.t@email.com', address: '258 Spruce Ct, City, State 12352' },
  { fullName: 'James Thomas', phoneNumber: '555-0109', email: 'james.t@email.com', address: '369 Willow Blvd, City, State 12353' },
  { fullName: 'Lisa Jackson', phoneNumber: '555-0110', email: 'lisa.j@email.com', address: '741 Ash St, City, State 12354' },
  { fullName: 'Robert White', phoneNumber: '555-0111', address: '852 Poplar Ave, City, State 12355' },
  { fullName: 'Patricia Harris', phoneNumber: '555-0112', email: 'p.harris@email.com', address: '963 Hickory Rd, City, State 12356' },
  { fullName: 'William Martin', phoneNumber: '555-0113', address: '159 Cherry Ln, City, State 12357' },
  { fullName: 'Jennifer Thompson', phoneNumber: '555-0114', email: 'jen.thompson@email.com', address: '357 Walnut Dr, City, State 12358' },
  { fullName: 'Daniel Garcia', phoneNumber: '555-0115', address: '468 Chestnut Way, City, State 12359' },
  { fullName: 'Nancy Martinez', phoneNumber: '555-0116', email: 'nancy.m@email.com', address: '579 Sycamore Ct, City, State 12360' },
  { fullName: 'Matthew Robinson', phoneNumber: '555-0117', address: '680 Beech Blvd, City, State 12361' },
  { fullName: 'Karen Clark', phoneNumber: '555-0118', email: 'karen.c@email.com', address: '791 Redwood St, City, State 12362' },
  { fullName: 'Anthony Rodriguez', phoneNumber: '555-0119', address: '802 Fir Ave, City, State 12363' },
  { fullName: 'Betty Lewis', phoneNumber: '555-0120', email: 'betty.l@email.com', address: '913 Cypress Rd, City, State 12364' },
];

const productsData = [
  { productName: 'AC Compressor Unit', category: 'HVAC', sku: 'AC-COMP-001', quantityInStock: 5, costPrice: 450.00, sellingPrice: 650.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 3 },
  { productName: 'Refrigerator Thermostat', category: 'Appliances', sku: 'FRIDGE-THERM-001', quantityInStock: 12, costPrice: 35.00, sellingPrice: 55.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 5 },
  { productName: 'Washer Motor', category: 'Appliances', sku: 'WASH-MOTOR-001', quantityInStock: 8, costPrice: 280.00, sellingPrice: 420.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 4 },
  { productName: 'Electric Panel Breaker 30A', category: 'Electrical', sku: 'ELEC-BREAK-30A', quantityInStock: 25, costPrice: 18.00, sellingPrice: 32.00, supplier: 'Electrical Wholesale', lowStockThreshold: 10 },
  { productName: 'Dryer Heating Element', category: 'Appliances', sku: 'DRY-HEAT-001', quantityInStock: 15, costPrice: 45.00, sellingPrice: 75.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 6 },
  { productName: 'Wiring Harness Kit', category: 'Electrical', sku: 'WIRE-HARN-001', quantityInStock: 30, costPrice: 12.00, sellingPrice: 22.00, supplier: 'Electrical Wholesale', lowStockThreshold: 15 },
  { productName: 'Dishwasher Water Inlet Valve', category: 'Appliances', sku: 'DISH-VALVE-001', quantityInStock: 10, costPrice: 28.00, sellingPrice: 48.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 5 },
  { productName: 'Circuit Breaker 20A', category: 'Electrical', sku: 'ELEC-BREAK-20A', quantityInStock: 40, costPrice: 15.00, sellingPrice: 28.00, supplier: 'Electrical Wholesale', lowStockThreshold: 20 },
  { productName: 'Oven Heating Element', category: 'Appliances', sku: 'OVEN-HEAT-001', quantityInStock: 7, costPrice: 55.00, sellingPrice: 90.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 3 },
  { productName: 'Electrical Outlet GFCI', category: 'Electrical', sku: 'ELEC-OUT-GFCI', quantityInStock: 20, costPrice: 22.00, sellingPrice: 38.00, supplier: 'Electrical Wholesale', lowStockThreshold: 10 },
  { productName: 'Refrigerator Condenser Fan', category: 'Appliances', sku: 'FRIDGE-FAN-001', quantityInStock: 9, costPrice: 38.00, sellingPrice: 62.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 4 },
  { productName: 'AC Evaporator Coil', category: 'HVAC', sku: 'AC-EVAP-001', quantityInStock: 4, costPrice: 320.00, sellingPrice: 480.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 2 },
  { productName: 'Electrical Switch Single Pole', category: 'Electrical', sku: 'ELEC-SW-SP', quantityInStock: 35, costPrice: 8.00, sellingPrice: 15.00, supplier: 'Electrical Wholesale', lowStockThreshold: 18 },
  { productName: 'Washer Pump Assembly', category: 'Appliances', sku: 'WASH-PUMP-001', quantityInStock: 6, costPrice: 95.00, sellingPrice: 150.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 3 },
  { productName: 'Dryer Belt', category: 'Appliances', sku: 'DRY-BELT-001', quantityInStock: 18, costPrice: 25.00, sellingPrice: 42.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 8 },
  { productName: 'Electrical Wire 12 AWG', category: 'Electrical', sku: 'WIRE-12AWG-100', quantityInStock: 50, costPrice: 85.00, sellingPrice: 145.00, supplier: 'Electrical Wholesale', lowStockThreshold: 25 },
  { productName: 'Dishwasher Circulation Pump', category: 'Appliances', sku: 'DISH-PUMP-001', quantityInStock: 5, costPrice: 120.00, sellingPrice: 195.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 2 },
  { productName: 'AC Capacitor 45/5 MFD', category: 'HVAC', sku: 'AC-CAP-45/5', quantityInStock: 14, costPrice: 28.00, sellingPrice: 48.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 7 },
  { productName: 'Refrigerator Door Gasket', category: 'Appliances', sku: 'FRIDGE-GASKET-001', quantityInStock: 11, costPrice: 42.00, sellingPrice: 68.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 5 },
  { productName: 'Electrical Junction Box', category: 'Electrical', sku: 'ELEC-JBOX-4IN', quantityInStock: 22, costPrice: 6.00, sellingPrice: 12.00, supplier: 'Electrical Wholesale', lowStockThreshold: 11 },
  { productName: 'Oven Control Board', category: 'Appliances', sku: 'OVEN-BOARD-001', quantityInStock: 3, costPrice: 180.00, sellingPrice: 280.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 2 },
  { productName: 'AC Filter Standard 20x25', category: 'HVAC', sku: 'AC-FILT-20x25', quantityInStock: 45, costPrice: 12.00, sellingPrice: 22.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 20 },
  { productName: 'Washer Door Seal', category: 'Appliances', sku: 'WASH-SEAL-001', quantityInStock: 13, costPrice: 32.00, sellingPrice: 52.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 6 },
  { productName: 'Electrical Conduit 1/2"', category: 'Electrical', sku: 'ELEC-CONDUIT-12', quantityInStock: 60, costPrice: 3.50, sellingPrice: 7.00, supplier: 'Electrical Wholesale', lowStockThreshold: 30 },
  { productName: 'Dryer Thermal Fuse', category: 'Appliances', sku: 'DRY-FUSE-001', quantityInStock: 16, costPrice: 15.00, sellingPrice: 28.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 8 },
  { productName: 'Refrigerator Water Filter', category: 'Appliances', sku: 'FRIDGE-FILTER-001', quantityInStock: 28, costPrice: 22.00, sellingPrice: 38.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 14 },
  { productName: 'AC Refrigerant R410A', category: 'HVAC', sku: 'AC-REF-410A', quantityInStock: 8, costPrice: 95.00, sellingPrice: 155.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 4 },
  { productName: 'Electrical Wire Nuts', category: 'Electrical', sku: 'WIRE-NUTS-PACK', quantityInStock: 100, costPrice: 4.00, sellingPrice: 8.00, supplier: 'Electrical Wholesale', lowStockThreshold: 50 },
  { productName: 'Dishwasher Rack Roller', category: 'Appliances', sku: 'DISH-ROLLER-001', quantityInStock: 24, costPrice: 8.00, sellingPrice: 15.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 12 },
  { productName: 'Oven Igniter', category: 'Appliances', sku: 'OVEN-IGN-001', quantityInStock: 10, costPrice: 35.00, sellingPrice: 58.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 5 },
  { productName: 'AC Fan Motor', category: 'HVAC', sku: 'AC-FAN-MOTOR-001', quantityInStock: 6, costPrice: 185.00, sellingPrice: 285.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 3 },
  { productName: 'Electrical Outlet Duplex', category: 'Electrical', sku: 'ELEC-OUT-DUPLEX', quantityInStock: 32, costPrice: 4.00, sellingPrice: 8.00, supplier: 'Electrical Wholesale', lowStockThreshold: 16 },
  { productName: 'Washer Suspension Rod', category: 'Appliances', sku: 'WASH-ROD-001', quantityInStock: 17, costPrice: 18.00, sellingPrice: 32.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 8 },
  { productName: 'Refrigerator Ice Maker', category: 'Appliances', sku: 'FRIDGE-ICEMAKER-001', quantityInStock: 4, costPrice: 125.00, sellingPrice: 195.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 2 },
  { productName: 'Electrical Light Switch Dimmer', category: 'Electrical', sku: 'ELEC-SW-DIM', quantityInStock: 19, costPrice: 14.00, sellingPrice: 25.00, supplier: 'Electrical Wholesale', lowStockThreshold: 9 },
  { productName: 'Dryer Drum Roller', category: 'Appliances', sku: 'DRY-ROLLER-001', quantityInStock: 14, costPrice: 22.00, sellingPrice: 38.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 7 },
  { productName: 'AC Condensate Pump', category: 'HVAC', sku: 'AC-PUMP-001', quantityInStock: 5, costPrice: 75.00, sellingPrice: 125.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 2 },
  { productName: 'Electrical Panel Cover', category: 'Electrical', sku: 'ELEC-PANEL-COV', quantityInStock: 12, costPrice: 35.00, sellingPrice: 58.00, supplier: 'Electrical Wholesale', lowStockThreshold: 6 },
  { productName: 'Dishwasher Door Hinge', category: 'Appliances', sku: 'DISH-HINGE-001', quantityInStock: 9, costPrice: 28.00, sellingPrice: 48.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 4 },
  { productName: 'Oven Door Seal', category: 'Appliances', sku: 'OVEN-SEAL-001', quantityInStock: 8, costPrice: 38.00, sellingPrice: 62.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 4 },
  { productName: 'AC Thermostat Digital', category: 'HVAC', sku: 'AC-THERM-DIG', quantityInStock: 11, costPrice: 85.00, sellingPrice: 135.00, supplier: 'HVAC Supplies Co', lowStockThreshold: 5 },
  { productName: 'Electrical Surge Protector', category: 'Electrical', sku: 'ELEC-SURGE-8OUT', quantityInStock: 26, costPrice: 18.00, sellingPrice: 32.00, supplier: 'Electrical Wholesale', lowStockThreshold: 13 },
  { productName: 'Washer Tub Bearing', category: 'Appliances', sku: 'WASH-BEARING-001', quantityInStock: 2, costPrice: 95.00, sellingPrice: 155.00, supplier: 'Appliance Parts Direct', lowStockThreshold: 1 },
];

const seed = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to database
    await connectDatabase();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Job.deleteMany({});

    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const adminUser = new User({
      username: 'admin',
      email: 'admin@repaircrm.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
    await adminUser.save();
    console.log('✅ Admin user created (username: admin, password: admin123)');

    // Create staff user
    console.log('👤 Creating staff user...');
    const staffPassword = await bcrypt.hash('staff123', 12);
    const staffUser = new User({
      username: 'staff',
      email: 'staff@repaircrm.com',
      password: staffPassword,
      role: UserRole.STAFF,
    });
    await staffUser.save();
    console.log('✅ Staff user created (username: staff, password: staff123)');

    // Create customers
    console.log('👥 Creating customers...');
    const customers = await Customer.insertMany(customersData);
    console.log(`✅ Created ${customers.length} customers`);

    // Create products
    console.log('📦 Creating products...');
    const products = await Product.insertMany(productsData);
    console.log(`✅ Created ${products.length} products`);

    // Create jobs
    console.log('🔧 Creating repair jobs...');
    const jobsData = [];

    // Generate jobs with varied statuses
    const statuses = [JobStatus.RECEIVED, JobStatus.DIAGNOSING, JobStatus.REPAIRING, JobStatus.COMPLETED, JobStatus.CANCELLED];
    const technicians = ['Mike Johnson', 'Sarah Williams', 'Tom Brown', 'Lisa Anderson', 'Chris Martinez'];

    for (let i = 0; i < 15; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const technician = technicians[Math.floor(Math.random() * technicians.length)];

      const deviceNames = [
        'Samsung Refrigerator RF28R7351SG',
        'Whirlpool Washer WTW5000DW',
        'LG Dryer DLE7300WE',
        'GE Dishwasher GDT655SSNSS',
        'Frigidaire Oven FEFS306LSA',
        'Maytag Refrigerator MRI26C6AWS',
        'Bosch Dishwasher SHXM78Z55N',
        'KitchenAid Washer KWFM505KPS',
        'Samsung Dryer DV42H5000EW',
        'Whirlpool AC WM-24',
      ];

      const problemDescriptions = [
        'Not cooling properly, compressor running continuously',
        'Won\'t drain, water pooling at bottom',
        'No heat, heating element appears faulty',
        'Water not heating, inlet valve issue',
        'Oven not reaching temperature, heating element replacement needed',
        'Ice maker not working, water filter clogged',
        'Dishwasher not cleaning properly, spray arm blocked',
        'Washer making loud noise, suspension rod damaged',
        'Dryer drum not spinning, belt broken',
        'AC not blowing cold air, refrigerant leak suspected',
      ];

      const jobData: any = {
        customerId: customer._id,
        deviceName: deviceNames[Math.floor(Math.random() * deviceNames.length)],
        problemDescription: problemDescriptions[Math.floor(Math.random() * problemDescriptions.length)],
        assignedTechnician: technician,
        status: status,
        notes: i % 3 === 0 ? 'Customer reported issue last week' : undefined,
      };

      // Add parts for some jobs
      if (status === JobStatus.REPAIRING || status === JobStatus.COMPLETED) {
        const numParts = Math.floor(Math.random() * 3) + 1;
        const selectedProducts = products.slice(0, Math.min(numParts, products.length));
        
        jobData.partsUsed = selectedProducts.map((product: any) => ({
          productId: product._id,
          productName: product.productName,
          quantity: Math.floor(Math.random() * 2) + 1,
          unitPrice: product.sellingPrice,
        }));
      }

      jobsData.push(jobData);
    }

    // Create jobs one by one and generate jobId manually
    const createdJobs = [];
    const year = new Date().getFullYear();
    let jobCount = 0;
    
    for (const jobData of jobsData) {
      jobCount++;
      const jobId = `JOB-${year}-${String(jobCount).padStart(5, '0')}`;
      const job = new Job({
        ...jobData,
        jobId,
      });
      await job.save();
      createdJobs.push(job);
    }
    console.log(`✅ Created ${createdJobs.length} repair jobs`);

    console.log('🎉 Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Admin: username=admin, password=admin123');
    console.log('   Staff: username=staff, password=staff123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
