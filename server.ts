import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { getOrCreateUser, getTeacherData, saveTeacherData } from "./src/db/users.ts";
import { initializeDatabase, testDatabaseConnection } from "./src/db/index.ts";

const app = express();

app.use(express.json({ limit: "50mb" })); // Support large JSON payloads securely

// API routes FIRST
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Simple Ping Supabase Connection test endpoint
app.get("/api/db/ping", async (req, res) => {
  try {
    const pingResult = await testDatabaseConnection();
    res.json(pingResult);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// User authentication and registration sync
app.post("/api/auth/sync", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || "no-email@example.com";
    
    const user = await getOrCreateUser(uid, email);
    res.json({ success: true, user });
  } catch (error: any) {
    console.error("Auth sync route failed:", error);
    res.status(500).json({ error: error.message });
  }
});

// Fetch full class diary database from PostgreSQL
app.get("/api/db", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const data = await getTeacherData(uid);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Get database failed:", error);
    res.status(505).json({ error: error.message });
  }
});

// Save/Upload full class diary database to PostgreSQL
app.post("/api/db", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const data = req.body.data;
    if (!data) {
      return res.status(400).json({ error: "Missing data payload" });
    }
    
    await saveTeacherData(uid, data);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Save database failed:", error);
    res.status(500).json({ error: error.message });
  }
});

export { app };

async function startServer() {
  // Make sure the database schema is validated/created automatically on startup
  await initializeDatabase();

  const PORT = 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
