/*
Ishraq Chowdhury
File: prisma.js
December 14, 2026
Creates the single Prisma client the server uses to talk to the PostgreSQL database
*/

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Prisma 7 connects to PostgreSQL through an adapter built on the pg driver
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });