import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/database.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Deal } from '../models/Deal.js';
import { ShopSettings } from '../models/ShopSettings.js';
import { seedCategories, seedProducts, seedDeals, seedSettings } from './seedData.js';

const seed = async () => {
  try {
    await connectDB();
    console.log('Seeding database...\n');

    // --- Categories (idempotent by slug) ---
    const categoryMap = {};
    for (const catData of seedCategories) {
      const cat = await Category.findOneAndUpdate(
        { slug: catData.slug },
        { $set: catData },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      categoryMap[catData.slug] = cat._id;
      console.log(`  Category: ${cat.name} (${cat.slug})`);
    }

    // --- Products (idempotent by slug) ---
    for (const prodData of seedProducts) {
      const { categorySlug, ...rest } = prodData;
      const categoryId = categoryMap[categorySlug];
      if (!categoryId) {
        console.warn(`  Skipping product ${prodData.slug}: category ${categorySlug} not found`);
        continue;
      }
      await Product.findOneAndUpdate(
        { slug: prodData.slug },
        { $set: { ...rest, category: categoryId, categorySlug } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`  Products: ${seedProducts.length} seeded`);

    // --- Deals (idempotent by slug) ---
    for (const dealData of seedDeals) {
      await Deal.findOneAndUpdate(
        { slug: dealData.slug },
        { $set: dealData },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`  Deals: ${seedDeals.length} seeded`);

    // --- Shop Settings (singleton) ---
    await ShopSettings.findOneAndUpdate(
      {},
      { $setOnInsert: seedSettings },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('  Shop settings initialized');

    console.log('\nSeed complete!');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await disconnectDB();
    process.exit(1);
  }
};

seed();
