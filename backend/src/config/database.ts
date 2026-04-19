import mongoose from "mongoose";
import { env } from "./env";

// Singleton class for the Mongo connection.
// We want only one connection for the whole app, so using singleton pattern here.
export class Database {
  private static instance: Database | null = null;
  private isConnected = false;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) return;
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongoUri);
    this.isConnected = true;
    console.log("DB connected:", env.mongoUri);
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) return;
    await mongoose.disconnect();
    this.isConnected = false;
  }
}
