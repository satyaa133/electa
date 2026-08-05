import express from "express";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import bcrypt from "bcryptjs";
import axios from "axios";
import { neon } from "@neondatabase/serverless";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { OriginValidator } from "./middleware/originValidator.js";
import fs from "fs";

const originConfig = {
  allowedOrigins: [
    "http://localhost:5173",
  ],
  defaultOrigin: "http://localhost:5173",
};
const originValidator = new OriginValidator(originConfig);

import { createApiKeyManager } from "./config/apiKeyManager.js";

const sql = (strings: TemplateStringsArray, ...values: any[]) => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    console.error("❌ Neon Database URL missing.");
    throw new Error("Neon Database URL missing.");
  }
  return neon(url)(strings, ...values);
};

// --- API Key Management (Stateful Rotation) ---
let keyManager: any;
try {
  keyManager = createApiKeyManager();
} catch (error) {
  console.error("Failed to initialize API Key Manager:", error);
}

async function generateContentWithRetry(
  genFunc: (apiKey: string) => Promise<any>,
  maxRetries = 3,
) {
  let lastError: any = null;
  if (!keyManager) {
    const err: any = new Error(
      "API Keys are not configured in Vercel Environment Variables.",
    );
    err.status = 503;
    throw err;
  }

  const totalPossible = Math.max(maxRetries, keyManager.getTotalKeys() || 1);

  for (let i = 0; i < totalPossible; i++) {
    const apiKey = keyManager.getNextKey();
    if (!apiKey) throw new Error("No API keys available");

    // Log rotation for visibility
    const keyHash = crypto.createHash("sha256").update(apiKey).digest("hex").substring(0, 6);
    console.log(`[Key Rotation] Using API Key (Hash: ${keyHash}) for attempt ${i + 1}`);

    try {
      const result = await genFunc(apiKey);
      return result;
    } catch (err: any) {
      lastError = err;
      const status = err.status || err.response?.status;
      const errMsg = err.message?.toLowerCase() || "";

      const isRetriable =
        status === 429 ||
        status === 503 ||
        errMsg.includes("429") ||
        errMsg.includes("503") ||
        errMsg.includes("quota") ||
        errMsg.includes("overloaded") ||
        errMsg.includes("demand");

      if (isRetriable) {
        if (status === 429 || errMsg.includes("quota")) {
          keyManager.markAsExhausted(apiKey);
        }
        console.warn(
          `[Retry] Attempt ${i + 1} failed (${status || "error"}). Switching keys...`,
        );
        continue;
      }
      throw err;
    }
  }

  if (lastError) {
    const errMsg = lastError.message?.toLowerCase() || "";
    if (
      lastError.status === 429 ||
      errMsg.includes("429") ||
      errMsg.includes("quota") ||
      errMsg.includes("exhausted")
    ) {
      lastError.status = 429;
    }
  }
  throw lastError;
}

import cookieParser from "cookie-parser";
import { SessionManager } from "./auth/sessionManager.js";
import {
  createAuthMiddleware,
  AuthenticatedRequest,
} from "./middleware/authMiddleware.js";
import { setupSecurityHeaders } from "./middleware/securityHeaders.js";
import { setupCORS } from "./middleware/cors.js";
import {
  apiLimiter,
  authLimiter,
  geminiLimiter,
} from "./middleware/rateLimiter.js";
import {
  signupValidators,
  loginValidators,
  userUpdateValidators,
  handleValidationErrors,
} from "./middleware/validators.js";
import { logger } from "./config/logger.js";
import {
  csrfProtection,
  csrfTokenHandler,
  csrfErrorHandler,
} from "./middleware/csrf.js";

const sessionManager = new SessionManager(
  process.env.JWT_ACCESS_SECRET || "dev-access-secret",
  process.env.JWT_REFRESH_SECRET || "dev-refresh-secret",
);
const requireAuth = createAuthMiddleware(sessionManager);

const app = express();
app.set("trust proxy", 1); // Trust proxy for rate limiting behind load balancers
setupSecurityHeaders(app);
setupCORS(app);
app.use(cookieParser());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { ip: req.ip });
  next();
});

app.use("/api/", apiLimiter);

app.use(express.json({ limit: "50mb" }));

async function initDB() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        bio TEXT DEFAULT '',
        preferences TEXT DEFAULT '{"genres":[],"dietary":[],"interests":[]}',
        profile_photo TEXT DEFAULT '',
        bookmarks TEXT DEFAULT '[]',
        location TEXT DEFAULT '',
        activities TEXT DEFAULT '[]'
      )
    `;
    try {
      await sql`ALTER TABLE users ADD COLUMN activities TEXT DEFAULT '[]'`;
    } catch (e: any) {
      if (!e.message.includes('already exists')) {
        logger.warn("Could not add activities column: " + e.message);
      }
    }
    await sql`
      CREATE TABLE IF NOT EXISTS recommendations_cache (
        id SERIAL PRIMARY KEY,
        cache_key TEXT UNIQUE NOT NULL,
        data TEXT NOT NULL,
        context TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    logger.info("Database initialized successfully.");
  } catch (error: any) {
    logger.error("Failed to initialize database", { error: error.message });
  }
}

if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
  initDB();
} else {
  logger.warn("⚠️ skipping initDB: Database URL missing.");
}

// --- CSRF Token Endpoint ---
app.get("/api/csrf-token", csrfProtection, csrfTokenHandler);

// --- API Handlers ---

app.get("/api/location", async (req, res) => {
  const forwarded = req.headers["x-forwarded-for"];
  const clientIp =
    typeof forwarded === "string"
      ? forwarded.split(",")[0]
      : req.socket?.remoteAddress || req.ip || "";

  try {
    // Try ipapi.co
    try {
      const url =
        clientIp && clientIp !== "::1" && clientIp !== "127.0.0.1"
          ? `https://ipapi.co/${clientIp}/json/`
          : "https://ipapi.co/json/";

      const resp = await axios.get(url, {
        timeout: 5000,
        headers: { "User-Agent": "node.js" },
      });
      if (resp.data && resp.data.city) {
        const loc = resp.data.region
          ? `${resp.data.city}, ${resp.data.region}`
          : resp.data.city;
        return res.json({ location: loc, source: "ipapi.co", ip: clientIp });
      }
    } catch (e: any) {}

    // Fallback to ip-api.com
    const url2 =
      clientIp && clientIp !== "::1" && clientIp !== "127.0.0.1"
        ? `http://ip-api.com/json/${clientIp}`
        : "http://ip-api.com/json/";

    const resp2 = await axios.get(url2, { timeout: 5000 });
    if (resp2.data && resp2.data.city) {
      const loc = resp2.data.regionName
        ? `${resp2.data.city}, ${resp2.data.regionName}`
        : resp2.data.city;
      return res.json({ location: loc, source: "ip-api.com", ip: clientIp });
    }

    res.status(404).json({
      error: "Location could not be determined from IP.",
      ip: clientIp,
    });
  } catch (err: any) {
    logger.error("Location fetch failed", { error: err.message });
    res.status(500).json({ error: "Failed to fetch location" });
  }
});

app.post("/api/recommendations", geminiLimiter, async (req, res) => {
  try {
    const {
      mood,
      category,
      preferences,
      history,
      location,
      userHour,
      subCategory,
      refresh,
    } = req.body || {};
    
    if (history && history.length > 0) {
      logger.info(`Excluding ${history.length} items: ${history.slice(0, 5).join(", ")}...`);
    }

    // Filter preferences for current category context
    const genreWords = [
      "action",
      "comedy",
      "drama",
      "sci-fi",
      "horror",
      "romance",
      "thriller",
      "mystery",
    ];
    const foodWords = [
      "pasta",
      "pizza",
      "sushi",
      "burger",
      "vegan",
      "steak",
      "coffee",
      "breakfast",
      "lunch",
      "dinner",
    ];
    const bookWords = [
      "fiction",
      "novel",
      "biography",
      "history",
      "fantasy",
      "poem",
    ];

    let filteredPrefs = preferences || [];
    if (category === "movies")
      filteredPrefs = filteredPrefs.filter((p: string) =>
        genreWords.some((w) => p.toLowerCase().includes(w)),
      );
    if (category === "restaurants" || category === "food")
      filteredPrefs = filteredPrefs.filter((p: string) =>
        foodWords.some((w) => p.toLowerCase().includes(w)),
      );
    if (category === "books")
      filteredPrefs = filteredPrefs.filter((p: string) =>
        bookWords.some((w) => p.toLowerCase().includes(w)),
      );

    // Compute time of day
    let timeOfDay = "Day";
    const hour = userHour !== undefined && userHour !== null ? userHour : new Date().getHours();
    if (hour >= 5 && hour < 12) timeOfDay = "Morning";
    else if (hour >= 12 && hour < 17) timeOfDay = "Afternoon";
    else if (hour >= 17 && hour < 21) timeOfDay = "Evening";
    else timeOfDay = "Late Night";

    // Check DB cache first
    const cacheKey = `rec:${category}:${subCategory || "all"}:${mood}:${location || "global"}`.toLowerCase();

    if (!refresh) {
      try {
        const cached = await sql`
          SELECT data, context, created_at
          FROM recommendations_cache
          WHERE cache_key = ${cacheKey}
          AND created_at > NOW() - INTERVAL '24 hours'
          LIMIT 1
        `;
        if (cached.length > 0) {
          const ageMs = Date.now() - new Date(cached[0].created_at).getTime();
          const ageHours = ageMs / (1000 * 60 * 60);
          const rand = Math.random();
          const shouldBypass =
            (ageHours > 1 && ageHours < 6 && rand < 0.2) ||
            (ageHours >= 6 && rand < 0.5);

          if (!shouldBypass) {
            console.log(`[Cache Hit] ${cacheKey} (${Math.round(ageHours * 10) / 10}h old)`);
            return res.json({
              recommendations: JSON.parse(cached[0].data),
              context: JSON.parse(cached[0].context || '{"weather":"Clear","timeOfDay":"Day"}'),
              cached: true,
            });
          }
          console.log(`[Cache Bypass] Probabilistic refresh (${Math.round(ageHours * 10) / 10}h old)`);
        }
      } catch (err) {
        console.error("[Cache Error]", err);
      }
    } else {
      console.log(`[Cache Manual Bypass] ${cacheKey}`);
    }

    // Fetch weather parallel to prompt building
    const weatherPromise = axios
      .get(`https://wttr.in/${encodeURIComponent(location || "London")}?format=%C`, { timeout: 2500 })
      .then((r) => (r.data as string)?.trim() || "Clear")
      .catch(() => "Clear");

    // Build AI prompt
    let targetType = "items";
    let subCategoryInstruction = "";
    let detailsFormat = "rating, year, tags[]";

    if (category === "movies" || category === "movie") {
      if (subCategory === "hollywood") {
        targetType = "Hollywood Movies";
        subCategoryInstruction = [
          "SUBCATEGORY LOCK: hollywood",
          "• Suggest ONLY English-language films from the US, UK, Australia, or Canada.",
          "• Absolutely NO Bollywood, NO Indian films, NO anime, NO foreign-language films.",
          "• Focus on mainstream cinema, blockbusters, and critically acclaimed Western films.",
        ].join("\n");
      } else if (subCategory === "bollywood") {
        targetType = "Bollywood Movies";
        subCategoryInstruction = [
          "SUBCATEGORY LOCK: bollywood",
          "• Suggest ONLY Hindi/Indian films (Bollywood).",
          "• Absolutely NO Hollywood films, NO anime, NO English-language films.",
          "• Include both classic (1970s–2000s) and modern Bollywood films.",
        ].join("\n");
      } else if (subCategory === "anime") {
        targetType = "Anime Movies";
        subCategoryInstruction = [
          "SUBCATEGORY LOCK: anime",
          "• Suggest ONLY Japanese anime theatrical films (e.g., Studio Ghibli, Makoto Shinkai, etc.).",
          "• Absolutely NO live-action, NO Bollywood, NO Hollywood films.",
          "• Include both iconic classics and recent releases.",
        ].join("\n");
      } else if (subCategory === "documentary") {
        targetType = "Documentary Films";
        subCategoryInstruction = [
          "SUBCATEGORY LOCK: documentary",
          "• Suggest ONLY documentary films — no fiction, no drama, no anime.",
          "• Cover a mix of topics (nature, crime, music, history, social issues) tuned to the mood.",
          "• Include both streaming originals (Netflix, HBO) and theatrical documentaries.",
        ].join("\n");
      } else if (subCategory === "classics") {
        targetType = "Classic Movies";
        subCategoryInstruction = [
          "SUBCATEGORY LOCK: classics",
          "• Suggest ONLY classic/old films released before 1990.",
          "• Include Hollywood golden age, world cinema classics, and iconic cult films.",
          "• No films from 1990 onwards.",
        ].join("\n");
      } else {
        targetType = "Movies";
        subCategoryInstruction = [
          "SUBCATEGORY: general movies",
          "• Suggest a diverse mix — Bollywood, Hollywood, anime, world cinema, documentaries all welcome.",
          "• Prioritise films that match the mood.",
        ].join("\n");
      }
      detailsFormat = "rating, year, genre, tags[]";
      subCategoryInstruction += `\n• Include 'year', 'genre', and 'rating' in the details object.`;

    } else if (category === "music") {
      targetType = "Albums/Artists";
      subCategoryInstruction = "• Suggest specific albums or artists.\n• Include 'year' and 'genres' in details.";
    } else if (category === "books" || category === "book") {
      targetType = "Books";
      subCategoryInstruction = "• Suggest specific book titles and authors.\n• Include 'year' and 'rating' in details.";
    } else if (category === "restaurants" || category === "food" || category === "restaurant") {
      targetType = subCategory ? `${subCategory} Restaurants` : "Restaurants (Physical Venues)";
      subCategoryInstruction = [
        `• The 'title' MUST be the name of a PHYSICAL ESTABLISHMENT near ${location || "the user's location"}.`,
        subCategory === "breakfast" ? "• Focus on cafes and breakfast spots." : "",
        subCategory === "lunch" ? "• Focus on casual lunch-friendly restaurants." : "",
        subCategory === "dinner" ? "• Focus on dinner restaurants, avoid fast food." : "",
        subCategory === "dessert" ? "• Focus on dessert parlours, bakeries, ice cream shops." : "",
        subCategory === "snacks" ? "• Focus on snack bars, food stalls, quick bites." : "",
      ].filter(Boolean).join("\n");
    } else if (category === "games" || category === "game") {
      targetType = "Video Games";
      subCategoryInstruction = "• Suggest modern or classic video games.\n• Include 'platform' and 'rating' in details.";
    }

    const systemInstruction = [
      `You are Electa, a precise recommendation engine. Your sole task is to recommend ${targetType}.`,
      "",
      subCategoryInstruction,
      "",
      "GLOBAL RULES:",
      `• Mood: ${mood}. Every recommendation MUST suit this mood.`,
      `• NEVER suggest any of these already-seen items: ${(history || []).join(", ") || "none"}.`,
      "• Return ONLY a raw JSON array — no markdown, no explanation, no extra text.",
    ].join("\n");

    // Resolve weather — it has been fetching in the background since cache miss
    const weather = await weatherPromise;

    const prompt = `
Recommend exactly 9 ${targetType} that match mood: "${mood}".

Context:
- Subcategory: ${subCategory || "general"}
- Time of Day: ${timeOfDay}
- Weather: ${weather}
- User preferences: ${filteredPrefs.join(", ") || "none"}

STRICT REQUIREMENT: Every single item MUST be a ${targetType}. No exceptions.

Return a JSON array of exactly 9 objects. Each object must have:
{
  "id": "unique-slug",
  "title": "Item title",
  "description": "2-3 sentence description",
  "category": "${category}",
  "reason": "1 sentence explaining why this suits mood: ${mood}",
  "details": { ${detailsFormat} }
}
`;

    const result = await generateContentWithRetry(async (key) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${key}`;
      const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.9,
        },
      };

      const res = await axios.post(url, payload, { timeout: 30000 }).catch((err) => {
        const msg = err.response?.data?.error?.message || err.message;
        console.error("!!! AXIOS GEMINI ERROR !!!", msg);
        throw new Error(msg);
      });

      const text = res.data.candidates[0].content.parts[0].text;
      let recs;
      try {
        const cleanedText = text.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");
        recs = JSON.parse(cleanedText.match(/\[\s*\{[\s\S]*\}\s*\]/)?.[0] || cleanedText);
      } catch (e) {
        throw new Error("Invalid JSON from AI");
      }

      const normalize = (t: string) => (t || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
      const forbidden = new Set((history || []).map((t: string) => normalize(t)));

      // Filter locally instead of retrying
      if (Array.isArray(recs)) {
        recs = recs.filter((r: any) => !forbidden.has(normalize(r.title)));
      }

      return { data: recs };
    });

    let recommendations = result.data;

    if (Array.isArray(recommendations)) {
      recommendations = recommendations.map((r: any, idx: number) => {
        const slug = r.title
          ? r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")
          : "rec";
        return { ...r, id: `${category}-${slug}-${idx}` };
      });
    }

    // Fire-and-forget cache write — don't block the HTTP response
    sql`
      INSERT INTO recommendations_cache (cache_key, data, context)
      VALUES (${cacheKey}, ${JSON.stringify(recommendations)}, ${JSON.stringify({ weather, timeOfDay })})
      ON CONFLICT (cache_key)
      DO UPDATE SET
        data = EXCLUDED.data,
        context = EXCLUDED.context,
        created_at = CURRENT_TIMESTAMP
    `
      .then(() => console.log(`[Cache Store] ${cacheKey}`))
      .catch((err: Error) => console.error("[Cache Error] Store failed:", err));

    res.json({
      recommendations: Array.isArray(recommendations) ? recommendations : [],
      context: { weather, timeOfDay },
    });
  } catch (err: any) {
    console.error("!!! CRITICAL API ERROR !!!", err.message || err);
    logger.error("Rec API error", { error: err.message, stack: err.stack, status: err.status });
    res.status(500).json({ error: err.message || "Gemini API failure" });
  }
});

app.post("/api/ask", geminiLimiter, async (req, res) => {
  try {
    const { recommendation, question, chatHistory } = req.body || {};
    if (!recommendation || !question)
      return res.status(400).json({ error: "Missing data" });

    const result = await generateContentWithRetry(async (key) => {
      const genAI = new GoogleGenerativeAI(key);
      const modelInstance = genAI.getGenerativeModel({
        model: "gemini-flash-latest",
      });
      const historyContext = (chatHistory || [])
        .map(
          (msg: any) =>
            `${msg.role === "user" ? "User" : "Electa"}: ${msg.content}`,
        )
        .join("\n");

      const context = `
                Context: Recommendation for ${recommendation.title}. 
                Details: ${JSON.stringify(recommendation.details)}
                User Question: ${question}
                Prev History: ${historyContext}
                Answer as Electa, concise and helpful. Add external links ONLY if truly needed.
            `;
      return await modelInstance.generateContent(context);
    });
    const response = await result.response;
    const text = response.text();

    res.json({
      answer: text || "No response",
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    logger.error("Ask API error", { error: err.message });
    res.status(err.status || 500).json({ error: "AI Handler failed" });
  }
});

app.post(
  "/api/auth/signup",
  authLimiter,
  signupValidators,
  handleValidationErrors,
  async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "All fields are required" });
    }

    try {
      const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
      if (existing.length > 0) {
        return res.status(400).json({ error: "User already exists" });
      }

      const hash = await bcrypt.hash(password, 10);
      const newUsers =
        await sql`INSERT INTO users (email, password, name) VALUES (${email}, ${hash}, ${name}) RETURNING id`;
      const newUserId = newUsers[0].id;

      const tokens = sessionManager.createSessionTokens(newUserId, email);
      res.cookie("accessToken", tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
        path: "/",
      });

      const user = {
        email,
        name,
        bio: "",
        profile_photo: "",
        preferences: { genres: [], dietary: [], interests: [] },
        bookmarks: [],
        location: "",
        activities: [],
      };

      res.json({ user });
    } catch (err: any) {
      logger.error("Signup error", { error: err.message });
      res
        .status(500)
        .json({ error: "An internal error occurred during signup" });
    }
  },
);

app.post(
  "/api/auth/login",
  authLimiter,
  loginValidators,
  handleValidationErrors,
  async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    try {
      const rows = await sql`SELECT * FROM users WHERE email = ${email}`;
      if (rows.length === 0) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const userRecord = rows[0];
      const match = await bcrypt.compare(password, userRecord.password);
      if (!match) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const tokens = sessionManager.createSessionTokens(
        userRecord.id,
        userRecord.email,
      );
      res.cookie("accessToken", tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
        path: "/",
      });

      const user = {
        email: userRecord.email,
        name: userRecord.name,
        bio: userRecord.bio,
        profile_photo: userRecord.profile_photo || "",
        preferences: JSON.parse(userRecord.preferences),
        bookmarks: JSON.parse(userRecord.bookmarks || "[]"),
        location: userRecord.location || "",
        activities: JSON.parse(userRecord.activities || "[]"),
      };

      res.json({ user });
    } catch (err: any) {
      logger.error("Login error", { error: err.message });
      res
        .status(500)
        .json({ error: "An internal error occurred during login" });
    }
  },
);

app.post(
  "/api/user/update",
  requireAuth,
  csrfProtection,
  userUpdateValidators,
  handleValidationErrors,
  async (req: any, res: any) => {
    const { email, bio, profile_photo, preferences, bookmarks, location, activities } =
      req.body;
    if (req.user?.email !== email) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    try {
      await sql`
      UPDATE users 
      SET bio = ${bio || ""}, 
          profile_photo = ${profile_photo || ""}, 
          preferences = ${JSON.stringify(preferences || { genres: [], dietary: [], interests: [] })}, 
          bookmarks = ${JSON.stringify(bookmarks || [])},
          location = ${location || ""},
          activities = ${JSON.stringify(activities || [])}
      WHERE email = ${email}
    `;

      const rows = await sql`SELECT * FROM users WHERE email = ${email}`;
      if (rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      const userRecord = rows[0];
      const user = {
        email: userRecord.email,
        name: userRecord.name,
        bio: userRecord.bio,
        profile_photo: userRecord.profile_photo || "",
        preferences: JSON.parse(userRecord.preferences),
        bookmarks: JSON.parse(userRecord.bookmarks || "[]"),
        location: userRecord.location || "",
        activities: JSON.parse(userRecord.activities || "[]"),
      };

      res.json({ user });
    } catch (err: any) {
      logger.error("Update error", { error: err.message });
      res
        .status(500)
        .json({ error: "An internal error occurred during update" });
    }
  },
);

// OAuth credentials 

app.get("/api/auth/google/url", (req, res) => {
  const origin = (req.query.origin as string) || "*";
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();

  if (!clientId) {
    logger.error("[Auth] GOOGLE_CLIENT_ID is missing in environment");
    return res
      .status(500)
      .json({ error: "Google Client ID not configured on server" });
  }

  // Strictly hardcode the callback URLs to prevent any Vercel proxy/origin mismatches
  const redirectUri = process.env.NODE_ENV === "production" || origin.includes("electa-pi.vercel.app")
    ? "https://electa-pi.vercel.app/api/auth/google/callback"
    : "http://localhost:3000/api/auth/google/callback";
  const state = Buffer.from(JSON.stringify({ origin })).toString("base64");
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=email profile&state=${state}`;

  res.json({ url });
});

async function handleOAuthSuccess(res: any, email: string, name: string, picture: string, origin: string, providerName: string) {
  // Upsert in a single round-trip: insert if new, do nothing if existing, return row either way
  const upserted = await sql`
    INSERT INTO users (email, password, name, bio, profile_photo)
    VALUES (${email}, 'oauth-user', ${name}, ${`Logged in with ${providerName}.`}, ${picture})
    ON CONFLICT (email) DO UPDATE SET
      name = EXCLUDED.name,
      profile_photo = CASE WHEN users.profile_photo = '' THEN EXCLUDED.profile_photo ELSE users.profile_photo END
    RETURNING *
  `;
  const userRecord = upserted[0];
  const tokens = sessionManager.createSessionTokens(userRecord.id, userRecord.email);
  res.cookie("accessToken", tokens.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 15 * 60 * 1000, path: "/" });
  const user = { email: userRecord.email, name: userRecord.name, bio: userRecord.bio, profile_photo: userRecord.profile_photo || "", preferences: JSON.parse(userRecord.preferences), bookmarks: JSON.parse(userRecord.bookmarks || "[]"), location: userRecord.location || "", activities: JSON.parse(userRecord.activities || "[]") };
  res.send(`<script>window.opener.postMessage({ type: 'OAUTH_SUCCESS', user: ${JSON.stringify(user).replace(/</g, "\\u003c")} }, "${origin}");window.close();</script>`);
}

app.get("/api/auth/google/callback", async (req, res) => {
  const { code, error, state } = req.query as { code: string, error: string, state: string };
  let origin = originConfig.defaultOrigin;
  try { if (state) origin = originValidator.sanitize(JSON.parse(Buffer.from(state, "base64").toString("utf8")).origin); } catch (e) {}
  if (error) return res.send(`<script>window.opener.postMessage({ type: 'OAUTH_CANCELLED' }, "${origin}");window.close();</script>`);

  // NOTE: Google requires the redirect_uri used in the token request to MATCH EXACTLY the one used in the auth request!
  const redirectUri = process.env.NODE_ENV === "production" || origin.includes("electa-pi.vercel.app")
    ? "https://electa-pi.vercel.app/api/auth/google/callback"
    : "http://localhost:3000/api/auth/google/callback";
  try {
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      { client_id: process.env.GOOGLE_CLIENT_ID?.trim(), client_secret: process.env.GOOGLE_CLIENT_SECRET?.trim(), code, grant_type: "authorization_code", redirect_uri: redirectUri },
      { headers: { "User-Agent": "node.js" }, timeout: 8000 },
    );
    if (!tokenRes.data.access_token) throw new Error("No access token received from Google");
    const userRes = await axios.get("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}`, "User-Agent": "node.js" },
      timeout: 8000,
    });
    if (!userRes.data.email) throw new Error("No email received from Google");
    await handleOAuthSuccess(res, userRes.data.email, userRes.data.name || "Google User", userRes.data.picture || "", origin, "Google");
  } catch (err: any) {
    logger.error("Google OAuth Error", { error: err.response?.data || err.message });
    res.send(`<script>window.opener.postMessage({ type: 'OAUTH_ERROR', error: "Google Authentication Failed" }, "${origin}");window.close();</script>`);
  }
});

app.get("/api/auth/github/url", (req, res) => {
  const origin = (req.query.origin as string) || "*";
  if (!process.env.GITHUB_CLIENT_ID?.trim()) return res.status(500).json({ error: "GitHub Client ID not configured" });
  const redirectUri = origin === "*" ? `${req.protocol}://${req.get("host")}/api/auth/github/callback` : `${origin.replace(/\/$/, "")}/api/auth/github/callback`;
  res.json({ url: `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID?.trim()}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email&state=${Buffer.from(JSON.stringify({ origin })).toString("base64")}` });
});

app.get("/api/auth/github/callback", async (req, res) => {
  const { code, error, state } = req.query as { code: string, error: string, state: string };
  let origin = originConfig.defaultOrigin;
  try { if (state) origin = originValidator.sanitize(JSON.parse(Buffer.from(state, "base64").toString("utf8")).origin); } catch (e) {}
  if (error) return res.send(`<script>window.opener.postMessage({ type: 'OAUTH_CANCELLED' }, "${origin}");window.close();</script>`);

  try {
    const tokenRes = await axios.post(
      "https://github.com/login/oauth/access_token",
      { client_id: process.env.GITHUB_CLIENT_ID?.trim(), client_secret: process.env.GITHUB_CLIENT_SECRET?.trim(), code },
      { headers: { Accept: "application/json", "User-Agent": "node.js" }, timeout: 8000 },
    );
    if (!tokenRes.data.access_token) throw new Error(tokenRes.data.error_description || "No access token");
    // Fetch user profile and emails in parallel — both only need the access token
    const authHeaders = { Authorization: `Bearer ${tokenRes.data.access_token}`, "User-Agent": "node.js" };
    const [userRes, emailRes] = await Promise.all([
      axios.get("https://api.github.com/user", { headers: authHeaders, timeout: 8000 }),
      axios.get("https://api.github.com/user/emails", { headers: authHeaders, timeout: 8000 }),
    ]);
    const primaryEmail = emailRes.data.find((e: any) => e.primary)?.email || emailRes.data[0]?.email;
    if (!primaryEmail) throw new Error("No GitHub email found");
    await handleOAuthSuccess(res, primaryEmail, userRes.data.name || userRes.data.login || "GitHub User", userRes.data.avatar_url || "", origin, "GitHub");
  } catch (err: any) {
    logger.error("GitHub OAuth Error", { error: err.response?.data || err.message });
    res.send(`<script>window.opener.postMessage({ type: 'OAUTH_ERROR', error: "GitHub Authentication Failed" }, "${origin}");window.close();</script>`);
  }
});

// Error handling middleware including CSRF
app.use(csrfErrorHandler);
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    logger.error("Unhandled server error", {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ error: "Internal server error" });
  },
);

export default app;
