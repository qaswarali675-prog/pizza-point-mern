import mongoose from 'mongoose';
import { env } from './env.js';

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);

    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error('Ensure MongoDB is running locally or set a valid MONGODB_URI (e.g. MongoDB Atlas).');
    process.exit(1);
  }
};

// Cached connection for serverless environments (Vercel functions).
// Reuses a single mongoose connection across warm invocations.
const globalForMongoose = globalThis;

export const ensureDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!globalForMongoose.__mongoPromise) {
    globalForMongoose.__mongoPromise = mongoose
      .connect(env.mongoUri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 1, // serverless: one connection per instance
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        globalForMongoose.__mongoPromise = null;
        throw error;
      });
  }
  return globalForMongoose.__mongoPromise;
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error disconnecting MongoDB:', error.message);
  }
};

export { connectDB, disconnectDB };
