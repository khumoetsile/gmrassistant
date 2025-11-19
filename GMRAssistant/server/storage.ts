import "dotenv/config";
import { type User, type InsertUser, type ContactInquiry, type InsertContactInquiry, users, contactInquiries } from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import crypto from "node:crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createContactInquiry(inquiry: InsertContactInquiry): Promise<ContactInquiry>;
  getAllContactInquiries(): Promise<ContactInquiry[]>;
}

export class PostgresStorage implements IStorage {
  private db;

  constructor() {
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createContactInquiry(inquiry: InsertContactInquiry): Promise<ContactInquiry> {
    const result = await this.db.insert(contactInquiries).values(inquiry).returning();
    return result[0];
  }

  async getAllContactInquiries(): Promise<ContactInquiry[]> {
    return await this.db.select().from(contactInquiries).orderBy(contactInquiries.createdAt);
  }
}

class MemoryStorage implements IStorage {
  private users: User[] = [];
  private contactInquiries: ContactInquiry[] = [];

  async getUser(id: string): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.users.find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const newUser: User = {
      id: crypto.randomUUID(),
      username: insertUser.username,
      password: insertUser.password,
    };
    this.users.push(newUser);
    return newUser;
  }

  async createContactInquiry(inquiry: InsertContactInquiry): Promise<ContactInquiry> {
    const newInquiry: ContactInquiry = {
      id: crypto.randomUUID(),
      firstName: inquiry.firstName,
      lastName: inquiry.lastName,
      email: inquiry.email,
      phone: inquiry.phone ?? null as any, // match possible nullable type
      subject: inquiry.subject ?? null as any,
      message: inquiry.message,
      createdAt: new Date(),
    } as ContactInquiry;
    this.contactInquiries.push(newInquiry);
    return newInquiry;
  }

  async getAllContactInquiries(): Promise<ContactInquiry[]> {
    return [...this.contactInquiries].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
}

export const storage: IStorage = process.env.DATABASE_URL
  ? new PostgresStorage()
  : new MemoryStorage();
