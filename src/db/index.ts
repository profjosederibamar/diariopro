import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
import * as schema from './schema.ts';

const { Pool } = pkg;

// Function to sanitize connection string (removes brackets, newlines, spaces around password)
export const sanitizeConnectionString = (url: string): string => {
  if (!url) return url;
  let cleaned = url.replace(/[\r\n\t]/g, '').trim();
  // Remove brackets in password portion like :[VbS7sAcHrDjEOYMo]@ or :[ VbS7sAcHrDjEOYMo ]@
  cleaned = cleaned.replace(/:\[\s*([^\]\s]+)\s*\]@/, ':$1@');
  // Remove spaces around password portion like : VbS7sAcHrDjEOYMo @
  cleaned = cleaned.replace(/:\s*([^\s@]+)\s*@/, ':$1@');
  return cleaned;
};

// Default Supabase Connection String (fallback if DATABASE_URL secret is not set yet)
const DEFAULT_DATABASE_URL = 'postgresql://postgres:VbS7sAcHrDjEOYMo@db.mwtsqunesqtdhygcdnan.supabase.co:5432/postgres';

// Helper function to resolve the current active connection string
export const getActiveConnectionString = (): string => {
  const envUrl = process.env.DATABASE_URL;
  // If the secret points to the stale old Supabase host, fall back to the new working DEFAULT_DATABASE_URL
  if (!envUrl || envUrl.includes('db.kzuznftwbpayhvemuncw.supabase.co')) {
    return DEFAULT_DATABASE_URL;
  }
  return envUrl;
};

let currentPool: any = null;
let currentConnectionString: string | null = null;
let currentDrizzle: any = null;

// Function to create/retrieve a dynamic connection pool.
export const getPool = () => {
  const connectionString = getActiveConnectionString();
  const sanitizedUrl = sanitizeConnectionString(connectionString);

  if (!currentPool || currentConnectionString !== sanitizedUrl) {
    if (currentPool) {
      console.log('Database connection pool URL changed or uninitialized, closing old pool...');
      currentPool.end().catch((e: any) => console.error('Error closing old pool:', e));
    }
    const maskedUrl = sanitizedUrl.replace(/:([^:]+)@/, ':****@');
    console.log(`Initializing dynamic PostgreSQL pool on: ${maskedUrl}`);
    currentConnectionString = sanitizedUrl;
    currentPool = new Pool({
      connectionString: sanitizedUrl,
      connectionTimeoutMillis: 15000,
      ssl: {
        rejectUnauthorized: false,
      },
    });

    currentPool.on('error', (err: any) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });

    currentDrizzle = drizzle(currentPool, { schema });
  }
  return currentPool;
};

export const getDrizzle = () => {
  getPool(); // Ensure currentDrizzle exists
  return currentDrizzle;
};

// Create a Proxy for db so it always redirects queries to the active drizzle instance
export const db = new Proxy({} as any, {
  get(target, prop, receiver) {
    const activeDrizzle = getDrizzle();
    const value = Reflect.get(activeDrizzle, prop, receiver);
    if (typeof value === 'function') {
      return value.bind(activeDrizzle);
    }
    return value;
  }
});

// Automatically check and initialize database schema tables
export async function testDatabaseConnection() {
  const startTime = Date.now();
  const activeUrl = getActiveConnectionString();
  const isFallback = activeUrl === DEFAULT_DATABASE_URL;

  try {
    const activePool = getPool();
    const client = await activePool.connect();
    try {
      await client.query('SELECT 1;');
      const latency = Date.now() - startTime;
      return { 
        success: true, 
        latency,
        source: isFallback ? 'Default Fallback URL' : 'AI Studio Secrets (DATABASE_URL)'
      };
    } finally {
      client.release();
    }
  } catch (error: any) {
    return {
      success: false,
      error: `Erro ao conectar ao Supabase: ${error.message || String(error)}. Verifique se a DATABASE_URL configurada nas configurações/secrets do AI Studio está correta, incluindo usuário e senha válidos do seu novo banco de dados no Supabase.`
    };
  }
}

export async function initializeDatabase() {
  const connectionString = getActiveConnectionString();
  const maskedUrl = sanitizeConnectionString(connectionString).replace(/:([^:]+)@/, ':****@');
  console.log(`Checking and automatically creating core PostgreSQL tables on startup on: ${maskedUrl}...`);
  try {
    const activePool = getPool();
    const client = await activePool.connect();
    try {
      // 1. Create users table
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          uid TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);
      
      // 2. Create teacher_data table
      await client.query(`
        CREATE TABLE IF NOT EXISTS teacher_data (
          id SERIAL PRIMARY KEY,
          user_uid TEXT NOT NULL UNIQUE REFERENCES users(uid) ON DELETE CASCADE,
          data JSONB NOT NULL,
          updated_at TIMESTAMP DEFAULT NOW()
        );
      `);
      console.log('PostgreSQL database tables synchronized and ready.');
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to automatically verify or create database tables on startup:', error);
  }
}

export type DbType = typeof currentDrizzle;
