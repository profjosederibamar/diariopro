import { app } from "../server.ts";
import { initializeDatabase } from "../src/db/index.ts";

// Flag to ensure database is only initialized on cold-start setup
let isDbInitialized = false;

async function prepareDatabase() {
  if (!isDbInitialized) {
    try {
      await initializeDatabase();
      isDbInitialized = true;
    } catch (err) {
      console.error("Database initialization deferred/failed in Serverless handler:", err);
    }
  }
}

// Netlify/Vercel standard serverless routing handler
export default async (req: any, res: any) => {
  await prepareDatabase();
  return app(req, res);
};
