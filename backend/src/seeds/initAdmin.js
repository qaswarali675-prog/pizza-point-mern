import { connectDB, disconnectDB } from '../config/database.js';
import { Admin } from '../models/Admin.js';

/**
 * Initialize the first admin account.
 * Usage: node src/seeds/initAdmin.js
 * Prompts for name, email, password via environment variables or interactive input.
 *
 * To run non-interactively:
 *   ADMIN_NAME="Shop Admin" ADMIN_EMAIL="admin@pizzapoint.com" ADMIN_PASSWORD="securepass123" node src/seeds/initAdmin.js
 */
const initAdmin = async () => {
  try {
    await connectDB();

    // Check if any admin exists
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      console.log('Admin account(s) already exist. Skipping initialization.');
      console.log('To create another admin, use the admin panel or delete existing admins first.');
      await disconnectDB();
      process.exit(0);
    }

    const name = process.env.ADMIN_NAME || 'Shop Administrator';
    const email = process.env.ADMIN_EMAIL || 'admin@pizzapoint.com';
    // Never fall back to a known password in production.
    const password = process.env.ADMIN_PASSWORD ||
      (process.env.NODE_ENV === 'production' ? null : 'ChangeMe123!');

    if (!password) {
      console.error('ADMIN_PASSWORD env var is required in production. Set a strong password and re-run.');
      await disconnectDB();
      process.exit(1);
    }
    if (password.length < 8) {
      console.error('Password must be at least 8 characters.');
      await disconnectDB();
      process.exit(1);
    }

    const admin = await Admin.create({
      name,
      email,
      passwordHash: password, // will be hashed by pre-save hook
      role: 'superadmin',
      status: 'active',
    });

    console.log(`Admin created successfully:`);
    console.log(`  Name: ${admin.name}`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role: ${admin.role}`);
    console.log('\nIMPORTANT: Change the default password after first login!');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Admin initialization failed:', error.message);
    await disconnectDB();
    process.exit(1);
  }
};

initAdmin();
