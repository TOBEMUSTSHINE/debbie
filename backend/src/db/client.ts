import mongoose from "mongoose";
import { config } from "../config.js";

let connecting: Promise<typeof mongoose> | null = null;

export async function connectDb() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!connecting) {
    connecting = mongoose.connect(config.mongoUri, {
      dbName: config.mongoDbName,
    });
  }
  await connecting;
  console.log(`MongoDB connected (${config.mongoDbName})`);
  return mongoose;
}
