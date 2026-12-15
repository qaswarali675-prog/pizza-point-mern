import mongoose from 'mongoose';
import { beforeAll, afterAll, beforeEach } from 'vitest';

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/pizza_point_test';

export const setupTestDB = async () => {
  await mongoose.connect(TEST_DB_URI);
};

export const teardownTestDB = async () => {
  await mongoose.disconnect();
};

export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};
