import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerChatRoutes } from "./chat";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import multer from "multer";
import path from "path";
import fs from "fs";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Chat API with streaming and tool calling
  registerChatRoutes(app);
  // /site/:slug リダイレクト
  app.get("/site/:slug", async (req, res) => {
    const { slug } = req.params;
    try {
      const sqlite3 = await import("sqlite3");
      const { open } = await import("sqlite");
      const db = await open({
        filename: "./local.db",
        driver: sqlite3.default.Database,
      });
      const provider = await db.get(
        "SELECT affiliateUrl, officialUrl FROM providers WHERE siteSlug = ? OR slug = ?",
        [slug, slug]
      );
      await db.close();

      if (provider?.affiliateUrl) {
        res.redirect(301, provider.affiliateUrl);
      } else if (provider?.officialUrl) {
        res.redirect(301, provider.officialUrl);
      } else {
        res.status(404).send("Not found");
      }
    } catch (e) {
      res.status(500).send("Error");
    }
  });

// アップロード先ディレクトリ
const uploadDir = path.join(process.cwd(), "client", "public", "provider-images");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("画像ファイルのみアップロード可能です"));
  },
});

app.post("/api/upload/provider-image", upload.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "ファイルがありません" });
    return;
  }
  const url = `/provider-images/${req.file.filename}`;
  res.json({ url });
});

app.post("/api/utils/to-slug", async (req, res) => {
  try {
    const Kuroshiro = (await import("kuroshiro")).default;
    const KuromojiAnalyzer = (await import("kuroshiro-analyzer-kuromoji")).default;
    const kuroshiro = new Kuroshiro();
    await kuroshiro.init(new KuromojiAnalyzer());
    const { text } = req.body as { text: string };
    const roman = await kuroshiro.convert(text, { to: "romaji", mode: "spaced" });
    const slug = roman
      .toLowerCase()
      .replace(/[\s　]+/g, '-')
      .replace(/[^\w\-]/g, '')
      .replace(/\-+/g, '-')
      .replace(/^\-|\-$/g, '');
    res.json({ slug });
  } catch (e) {
    res.status(500).json({ slug: "" });
  }
});


  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
