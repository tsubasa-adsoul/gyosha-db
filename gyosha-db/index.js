var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// drizzle/schema.ts
var schema_exports = {};
__export(schema_exports, {
  clickLogs: () => clickLogs,
  comments5ch: () => comments5ch,
  providers: () => providers,
  rankingPages: () => rankingPages,
  users: () => users
});
import {
  integer,
  real,
  sqliteTable,
  text
} from "drizzle-orm/sqlite-core";
var users, providers, clickLogs, comments5ch, rankingPages;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    users = sqliteTable("users", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      openId: text("openId").notNull().unique(),
      name: text("name"),
      email: text("email"),
      loginMethod: text("loginMethod"),
      role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
      createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
    });
    providers = sqliteTable("providers", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      name: text("name").notNull(),
      slug: text("slug").notNull().unique(),
      category: text("category", { enum: ["sakibarai", "credit_card"] }).notNull(),
      source: text("source"),
      sourceUrl: text("sourceUrl"),
      officialUrl: text("officialUrl"),
      tel: text("tel"),
      email: text("email"),
      address: text("address"),
      businessHours: text("businessHours"),
      foundedYear: text("foundedYear"),
      minExchangeRate: real("minExchangeRate"),
      maxExchangeRate: real("maxExchangeRate"),
      transferSpeed: text("transferSpeed"),
      limitMin: text("limitMin"),
      limitMax: text("limitMax"),
      score: real("score"),
      reviewCount: integer("reviewCount").default(0),
      features: text("features"),
      description: text("description"),
      companyInfo: text("companyInfo"),
      tableData: text("tableData"),
      completionMethod: text("completionMethod"),
      buyingMethod: text("buyingMethod"),
      noVerification: integer("noVerification", { mode: "boolean" }).default(false),
      sameDayTransfer: integer("sameDayTransfer", { mode: "boolean" }).default(false),
      businessDays: text("businessDays"),
      affiliationTag: text("affiliationTag"),
      supportedApps: text("supportedApps"),
      paymentMethods: text("paymentMethods"),
      creditCardSupport: integer("creditCardSupport", { mode: "boolean" }).default(false),
      carrierPaymentSupport: integer("carrierPaymentSupport", { mode: "boolean" }).default(false),
      showOfficialButton: integer("showOfficialButton", { mode: "boolean" }).default(true).notNull(),
      isActive: integer("isActive", { mode: "boolean" }).default(true).notNull(),
      isFeatured: integer("isFeatured", { mode: "boolean" }).default(false).notNull(),
      displayOrder: integer("displayOrder").default(0),
      manualRanking1: integer("manualRanking1"),
      // ← 追加
      manualRanking2: integer("manualRanking2"),
      // ← 追加
      manualRanking3: integer("manualRanking3"),
      // ← 追加
      manualRanking4: integer("manualRanking4"),
      // ← 追加
      manualRanking5: integer("manualRanking5"),
      // ← 追加
      eyeCatchImage: text("eyeCatchImage"),
      affiliateUrl: text("affiliateUrl"),
      siteSlug: text("siteSlug"),
      recommendedProviderId: integer("recommendedProviderId"),
      rankingOrder: integer("rankingOrder"),
      createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
    });
    clickLogs = sqliteTable("click_logs", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      providerId: integer("providerId").notNull(),
      clickedAt: integer("clickedAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      userAgent: text("userAgent"),
      referer: text("referer")
    });
    comments5ch = sqliteTable("comments_5ch", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      providerId: integer("providerId").notNull(),
      title: text("title"),
      content: text("content").notNull(),
      rating: integer("rating"),
      sentiment: text("sentiment", { enum: ["positive", "neutral", "negative"] }),
      threadTitle: text("threadTitle"),
      threadUrl: text("threadUrl"),
      postNumber: text("postNumber"),
      posterName: text("posterName"),
      extractedAt: integer("extractedAt", { mode: "timestamp" }),
      isVerified: integer("isVerified", { mode: "boolean" }).default(false),
      createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
    });
    rankingPages = sqliteTable("ranking_pages", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      slug: text("slug").notNull().unique(),
      category: text("category", { enum: ["sakibarai", "credit_card"] }).notNull(),
      title: text("title").notNull(),
      description: text("description"),
      filterType: text("filterType").notNull(),
      eyeCatchImage: text("eyeCatchImage"),
      isActive: integer("isActive", { mode: "boolean" }).default(true).notNull(),
      displayOrder: integer("displayOrder").default(0),
      manualRanking1: integer("manualRanking1"),
      // ← 追加
      manualRanking2: integer("manualRanking2"),
      // ← 追加
      manualRanking3: integer("manualRanking3"),
      // ← 追加
      manualRanking4: integer("manualRanking4"),
      // ← 追加
      manualRanking5: integer("manualRanking5"),
      // ← 追加
      createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
      updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
    });
  }
});

// server/_core/env.ts
var ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    ENV = {
      appId: process.env.VITE_APP_ID ?? "",
      cookieSecret: process.env.JWT_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
    };
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  deleteRankingPage: () => deleteRankingPage,
  getAllProviders: () => getAllProviders,
  getAllRankingPages: () => getAllRankingPages,
  getClickStats: () => getClickStats,
  getClickStatsByProvider: () => getClickStatsByProvider,
  getComments5chByProviderId: () => getComments5chByProviderId,
  getDb: () => getDb,
  getProviderById: () => getProviderById,
  getProviderBySlug: () => getProviderBySlug,
  getRankingPageBySlug: () => getRankingPageBySlug,
  getUserByOpenId: () => getUserByOpenId,
  insertComment5ch: () => insertComment5ch,
  recordClick: () => recordClick,
  updateProvider: () => updateProvider,
  updateProviderShowButton: () => updateProviderShowButton,
  updateRankingPage: () => updateRankingPage,
  upsertProvider: () => upsertProvider,
  upsertRankingPage: () => upsertRankingPage,
  upsertUser: () => upsertUser
});
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const client = createClient({ url: process.env.DATABASE_URL });
      _db = drizzle(client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = { openId: user.openId };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = /* @__PURE__ */ new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getAllProviders(opts) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (opts?.activeOnly !== false) conditions.push(eq(providers.isActive, true));
  if (opts?.category) conditions.push(eq(providers.category, opts.category));
  if (opts?.search) {
    const q = `%${opts.search}%`;
    conditions.push(or(like(providers.name, q), like(providers.description, q), like(providers.address, q)));
  }
  const rows = await db.select({
    id: providers.id,
    name: providers.name,
    slug: providers.slug,
    category: providers.category,
    source: providers.source,
    sourceUrl: providers.sourceUrl,
    officialUrl: providers.officialUrl,
    tel: providers.tel,
    email: providers.email,
    address: providers.address,
    businessHours: providers.businessHours,
    foundedYear: providers.foundedYear,
    minExchangeRate: providers.minExchangeRate,
    maxExchangeRate: providers.maxExchangeRate,
    transferSpeed: providers.transferSpeed,
    limitMin: providers.limitMin,
    limitMax: providers.limitMax,
    score: providers.score,
    reviewCount: providers.reviewCount,
    features: providers.features,
    description: providers.description,
    companyInfo: providers.companyInfo,
    tableData: providers.tableData,
    completionMethod: providers.completionMethod,
    buyingMethod: providers.buyingMethod,
    noVerification: providers.noVerification,
    sameDayTransfer: providers.sameDayTransfer,
    businessDays: providers.businessDays,
    affiliationTag: providers.affiliationTag,
    supportedApps: providers.supportedApps,
    paymentMethods: providers.paymentMethods,
    creditCardSupport: providers.creditCardSupport,
    carrierPaymentSupport: providers.carrierPaymentSupport,
    isActive: providers.isActive,
    isFeatured: providers.isFeatured,
    displayOrder: providers.displayOrder,
    showOfficialButton: providers.showOfficialButton,
    eyeCatchImage: providers.eyeCatchImage,
    affiliateUrl: providers.affiliateUrl,
    siteSlug: providers.siteSlug,
    recommendedProviderId: providers.recommendedProviderId,
    rankingOrder: providers.rankingOrder,
    createdAt: providers.createdAt,
    updatedAt: providers.updatedAt
  }).from(providers).where(conditions.length > 0 ? and(...conditions) : void 0).orderBy(desc(providers.displayOrder), desc(providers.score));
  return rows;
}
async function getProviderBySlug(slug) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select({
    id: providers.id,
    name: providers.name,
    slug: providers.slug,
    category: providers.category,
    source: providers.source,
    sourceUrl: providers.sourceUrl,
    officialUrl: providers.officialUrl,
    tel: providers.tel,
    email: providers.email,
    address: providers.address,
    businessHours: providers.businessHours,
    foundedYear: providers.foundedYear,
    minExchangeRate: providers.minExchangeRate,
    maxExchangeRate: providers.maxExchangeRate,
    transferSpeed: providers.transferSpeed,
    limitMin: providers.limitMin,
    limitMax: providers.limitMax,
    score: providers.score,
    reviewCount: providers.reviewCount,
    features: providers.features,
    description: providers.description,
    completionMethod: providers.completionMethod,
    buyingMethod: providers.buyingMethod,
    noVerification: providers.noVerification,
    sameDayTransfer: providers.sameDayTransfer,
    businessDays: providers.businessDays,
    affiliationTag: providers.affiliationTag,
    companyInfo: providers.companyInfo,
    tableData: providers.tableData,
    supportedApps: providers.supportedApps,
    paymentMethods: providers.paymentMethods,
    creditCardSupport: providers.creditCardSupport,
    carrierPaymentSupport: providers.carrierPaymentSupport,
    isActive: providers.isActive,
    isFeatured: providers.isFeatured,
    displayOrder: providers.displayOrder,
    showOfficialButton: providers.showOfficialButton,
    eyeCatchImage: providers.eyeCatchImage,
    affiliateUrl: providers.affiliateUrl,
    siteSlug: providers.siteSlug,
    recommendedProviderId: providers.recommendedProviderId,
    rankingOrder: providers.rankingOrder,
    createdAt: providers.createdAt,
    updatedAt: providers.updatedAt
  }).from(providers).where(eq(providers.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getProviderById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select({
    id: providers.id,
    name: providers.name,
    slug: providers.slug,
    category: providers.category,
    source: providers.source,
    sourceUrl: providers.sourceUrl,
    officialUrl: providers.officialUrl,
    tel: providers.tel,
    email: providers.email,
    address: providers.address,
    businessHours: providers.businessHours,
    foundedYear: providers.foundedYear,
    minExchangeRate: providers.minExchangeRate,
    maxExchangeRate: providers.maxExchangeRate,
    transferSpeed: providers.transferSpeed,
    limitMin: providers.limitMin,
    limitMax: providers.limitMax,
    score: providers.score,
    reviewCount: providers.reviewCount,
    features: providers.features,
    description: providers.description,
    completionMethod: providers.completionMethod,
    buyingMethod: providers.buyingMethod,
    noVerification: providers.noVerification,
    sameDayTransfer: providers.sameDayTransfer,
    businessDays: providers.businessDays,
    affiliationTag: providers.affiliationTag,
    companyInfo: providers.companyInfo,
    tableData: providers.tableData,
    supportedApps: providers.supportedApps,
    paymentMethods: providers.paymentMethods,
    creditCardSupport: providers.creditCardSupport,
    carrierPaymentSupport: providers.carrierPaymentSupport,
    isActive: providers.isActive,
    isFeatured: providers.isFeatured,
    displayOrder: providers.displayOrder,
    showOfficialButton: providers.showOfficialButton,
    eyeCatchImage: providers.eyeCatchImage,
    affiliateUrl: providers.affiliateUrl,
    siteSlug: providers.siteSlug,
    recommendedProviderId: providers.recommendedProviderId,
    rankingOrder: providers.rankingOrder,
    createdAt: providers.createdAt,
    updatedAt: providers.updatedAt
  }).from(providers).where(eq(providers.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function upsertProvider(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(providers).values(data).onConflictDoUpdate({
    target: providers.slug,
    set: { ...data, updatedAt: /* @__PURE__ */ new Date() }
  });
}
async function updateProviderShowButton(id, showOfficialButton) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(providers).set({ showOfficialButton, updatedAt: /* @__PURE__ */ new Date() }).where(eq(providers.id, id));
}
async function updateProvider(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(providers).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(providers.id, id));
}
async function recordClick(data) {
  const db = await getDb();
  if (!db) return;
  await db.insert(clickLogs).values(data);
}
async function getClickStats() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    providerId: clickLogs.providerId,
    totalClicks: sql`COUNT(*)`.as("totalClicks"),
    todayClicks: sql`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', 'start of day') THEN 1 ELSE 0 END)`.as("todayClicks"),
    weekClicks: sql`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', '-7 days') THEN 1 ELSE 0 END)`.as("weekClicks")
  }).from(clickLogs).groupBy(clickLogs.providerId);
  return rows;
}
async function getClickStatsByProvider(providerId) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select({
    totalClicks: sql`COUNT(*)`.as("totalClicks"),
    todayClicks: sql`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', 'start of day') THEN 1 ELSE 0 END)`.as("todayClicks"),
    weekClicks: sql`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', '-7 days') THEN 1 ELSE 0 END)`.as("weekClicks")
  }).from(clickLogs).where(eq(clickLogs.providerId, providerId));
  return rows[0] ?? null;
}
async function getComments5chByProviderId(providerId) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(comments5ch).where(eq(comments5ch.providerId, providerId)).orderBy(desc(comments5ch.createdAt));
  return result;
}
async function insertComment5ch(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(comments5ch).values(data);
}
async function getAllRankingPages(opts) {
  console.log("=============== getAllRankingPages CALLED ===============");
  try {
    const db = await getDb();
    if (!db) {
      console.log("DB is null");
      return [];
    }
    const { rankingPages: rankingPages3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const conditions = [];
    if (opts?.activeOnly !== false) conditions.push(eq(rankingPages3.isActive, true));
    if (opts?.category) conditions.push(eq(rankingPages3.category, opts.category));
    console.log("About to execute SELECT...");
    const rows = await db.select({
      id: rankingPages3.id,
      slug: rankingPages3.slug,
      category: rankingPages3.category,
      title: rankingPages3.title,
      description: rankingPages3.description,
      filterType: rankingPages3.filterType,
      eyeCatchImage: rankingPages3.eyeCatchImage,
      isActive: rankingPages3.isActive,
      displayOrder: rankingPages3.displayOrder,
      manualRanking1: rankingPages3.manualRanking1,
      manualRanking2: rankingPages3.manualRanking2,
      manualRanking3: rankingPages3.manualRanking3,
      manualRanking4: rankingPages3.manualRanking4,
      manualRanking5: rankingPages3.manualRanking5,
      createdAt: rankingPages3.createdAt,
      updatedAt: rankingPages3.updatedAt
    }).from(rankingPages3).where(conditions.length > 0 ? and(...conditions) : void 0).orderBy(rankingPages3.displayOrder);
    console.log("SELECT completed, rows:", rows.length);
    console.log("getAllRankingPages result:", JSON.stringify(rows, null, 2));
    return rows;
  } catch (error) {
    console.error("=============== ERROR in getAllRankingPages ===============");
    console.error(error);
    throw error;
  }
}
async function getRankingPageBySlug(slug) {
  const db = await getDb();
  if (!db) return void 0;
  const { rankingPages: rankingPages3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
  const result = await db.select().from(rankingPages3).where(eq(rankingPages3.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function upsertRankingPage(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { rankingPages: rankingPages3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
  await db.insert(rankingPages3).values(data).onConflictDoUpdate({
    target: rankingPages3.slug,
    set: { ...data, updatedAt: /* @__PURE__ */ new Date() }
  });
}
async function updateRankingPage(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  console.log("updateRankingPage called with:", { id, data });
  const { rankingPages: rankingPages3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
  await db.update(rankingPages3).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(rankingPages3.id, id));
  console.log("Database update completed");
}
async function deleteRankingPage(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { rankingPages: rankingPages3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
  await db.delete(rankingPages3).where(eq(rankingPages3.id, id));
}
var _db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    init_env();
    _db = null;
  }
});

// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// server/_core/oauth.ts
init_db();

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
init_db();
init_env();
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    const redirectUri = atob(state);
    return redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/chat.ts
init_env();
import { streamText, stepCountIs } from "ai";
import { tool } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod/v4";

// server/_core/patchedFetch.ts
function createPatchedFetch(originalFetch) {
  return async (input, init) => {
    const response = await originalFetch(input, init);
    if (!response.body) return response;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { done, value } = await reader.read();
          if (done) {
            if (buffer.length > 0) {
              const fixed = buffer.replace(/"type":""/g, '"type":"function"');
              controller.enqueue(encoder.encode(fixed));
            }
            controller.close();
            return;
          }
          buffer += decoder.decode(value, { stream: true });
          const eventSeparator = "\n\n";
          let separatorIndex;
          while ((separatorIndex = buffer.indexOf(eventSeparator)) !== -1) {
            const completeEvent = buffer.slice(
              0,
              separatorIndex + eventSeparator.length
            );
            buffer = buffer.slice(separatorIndex + eventSeparator.length);
            const fixedEvent = completeEvent.replace(
              /"type":""/g,
              '"type":"function"'
            );
            controller.enqueue(encoder.encode(fixedEvent));
          }
        } catch (error) {
          controller.error(error);
        }
      }
    });
    return new Response(stream, {
      headers: response.headers,
      status: response.status,
      statusText: response.statusText
    });
  };
}

// server/_core/chat.ts
function createLLMProvider() {
  const baseURL = ENV.forgeApiUrl.endsWith("/v1") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/v1`;
  return createOpenAI({
    baseURL,
    apiKey: ENV.forgeApiKey,
    fetch: createPatchedFetch(fetch)
  });
}
var tools = {
  getWeather: tool({
    description: "Get the current weather for a location",
    inputSchema: z.object({
      location: z.string().describe("The city and country, e.g. 'Tokyo, Japan'"),
      unit: z.enum(["celsius", "fahrenheit"]).optional().default("celsius")
    }),
    execute: async ({ location, unit }) => {
      const temp = Math.floor(Math.random() * 30) + 5;
      const conditions = ["sunny", "cloudy", "rainy", "partly cloudy"][Math.floor(Math.random() * 4)];
      return {
        location,
        temperature: unit === "fahrenheit" ? Math.round(temp * 1.8 + 32) : temp,
        unit,
        conditions,
        humidity: Math.floor(Math.random() * 50) + 30
      };
    }
  }),
  calculate: tool({
    description: "Perform a mathematical calculation",
    inputSchema: z.object({
      expression: z.string().describe("The math expression to evaluate, e.g. '2 + 2'")
    }),
    execute: async ({ expression }) => {
      try {
        const sanitized = expression.replace(/[^0-9+\-*/().%\s]/g, "");
        const result = Function(
          `"use strict"; return (${sanitized})`
        )();
        return { expression, result };
      } catch {
        return { expression, error: "Invalid expression" };
      }
    }
  })
};
function registerChatRoutes(app) {
  const openai = createLLMProvider();
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "messages array is required" });
        return;
      }
      const result = streamText({
        model: openai.chat("gpt-4o"),
        system: "You are a helpful assistant. You have access to tools for getting weather and doing calculations. Use them when appropriate.",
        messages,
        tools,
        stopWhen: stepCountIs(5)
      });
      result.pipeUIMessageStreamToResponse(res);
    } catch (error) {
      console.error("[/api/chat] Error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });
}

// server/routers.ts
init_db();
import { TRPCError as TRPCError3 } from "@trpc/server";
import { z as z3 } from "zod";

// server/_core/systemRouter.ts
import { z as z2 } from "zod";

// server/_core/notification.ts
init_env();
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z2.object({
      timestamp: z2.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z2.object({
      title: z2.string().min(1, "title is required"),
      content: z2.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
init_db();

// server/db-filters.ts
init_schema();
init_db();
import { and as and2, eq as eq2, inArray, like as like2, or as or2 } from "drizzle-orm";
function buildFilterConditions(filters) {
  const conditions = [];
  if (filters.category) {
    conditions.push(eq2(providers.category, filters.category));
  }
  if (filters.noVerification) {
    conditions.push(eq2(providers.noVerification, true));
  }
  if (filters.sameDayTransfer) {
    conditions.push(eq2(providers.sameDayTransfer, true));
  }
  if (filters.affiliationTag && filters.affiliationTag.length > 0) {
    conditions.push(inArray(providers.affiliationTag, filters.affiliationTag));
  }
  if (filters.creditCardSupport) {
    conditions.push(eq2(providers.creditCardSupport, true));
  }
  if (filters.carrierPaymentSupport) {
    conditions.push(eq2(providers.carrierPaymentSupport, true));
  }
  if (filters.searchText) {
    const searchPattern = `%${filters.searchText}%`;
    conditions.push(
      or2(
        like2(providers.name, searchPattern),
        like2(providers.description, searchPattern)
      )
    );
  }
  conditions.push(eq2(providers.isActive, true));
  return conditions.length > 0 ? and2(...conditions) : void 0;
}
async function searchProviders(filters) {
  const db = await getDb();
  if (!db) return [];
  const whereCondition = buildFilterConditions(filters);
  let query = db.select().from(providers);
  if (whereCondition) {
    query = query.where(whereCondition);
  }
  if (filters.sortBy) {
    const sortColumn = {
      score: providers.score,
      exchangeRate: providers.maxExchangeRate,
      reviewCount: providers.reviewCount,
      name: providers.name
    }[filters.sortBy];
    if (sortColumn) {
      query = query.orderBy(sortColumn);
    }
  }
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  if (filters.offset) {
    query = query.offset(filters.offset);
  }
  return query;
}
async function countProviders(filters) {
  const db = await getDb();
  if (!db) return 0;
  const whereCondition = buildFilterConditions(filters);
  let query = db.select({ count: providers.id }).from(providers);
  if (whereCondition) {
    query = query.where(whereCondition);
  }
  const result = await query;
  return result.length;
}
async function getAvailableFilters(category) {
  const db = await getDb();
  if (!db) return null;
  let query = db.select().from(providers).where(eq2(providers.isActive, true));
  if (category) {
    query = query.where(eq2(providers.category, category));
  }
  const allProviders = await query;
  const completionMethods = /* @__PURE__ */ new Set();
  const buyingMethods = /* @__PURE__ */ new Set();
  const businessDaysSet = /* @__PURE__ */ new Set();
  const affiliationTags = /* @__PURE__ */ new Set();
  const supportedAppsList = /* @__PURE__ */ new Set();
  const paymentMethodsList = /* @__PURE__ */ new Set();
  for (const provider of allProviders) {
    if (provider.completionMethod) {
      try {
        const methods = JSON.parse(provider.completionMethod);
        if (Array.isArray(methods)) {
          methods.forEach((m) => completionMethods.add(m));
        }
      } catch (e) {
      }
    }
    if (provider.buyingMethod) {
      try {
        const methods = JSON.parse(provider.buyingMethod);
        if (Array.isArray(methods)) {
          methods.forEach((m) => buyingMethods.add(m));
        }
      } catch (e) {
      }
    }
    if (provider.businessDays) {
      try {
        const days = JSON.parse(provider.businessDays);
        if (Array.isArray(days)) {
          days.forEach((d) => businessDaysSet.add(d));
        }
      } catch (e) {
      }
    }
    if (provider.affiliationTag) {
      affiliationTags.add(provider.affiliationTag);
    }
    if (provider.supportedApps) {
      try {
        const apps = JSON.parse(provider.supportedApps);
        if (Array.isArray(apps)) {
          apps.forEach((a) => supportedAppsList.add(a));
        }
      } catch (e) {
      }
    }
    if (provider.paymentMethods) {
      try {
        const methods = JSON.parse(provider.paymentMethods);
        if (Array.isArray(methods)) {
          methods.forEach((m) => paymentMethodsList.add(m));
        }
      } catch (e) {
      }
    }
  }
  return {
    completionMethods: Array.from(completionMethods),
    buyingMethods: Array.from(buyingMethods),
    businessDays: Array.from(businessDaysSet),
    affiliationTags: Array.from(affiliationTags),
    supportedApps: Array.from(supportedAppsList),
    paymentMethods: Array.from(paymentMethodsList)
  };
}

// server/routers.ts
var adminProcedure2 = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError3({ code: "FORBIDDEN", message: "Admin only" });
  return next({ ctx });
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
  }),
  // ─── Providers ───────────────────────────────────────────────────────────
  providers: router({
    list: publicProcedure.input(
      z3.object({
        category: z3.enum(["sakibarai", "credit_card"]).optional(),
        search: z3.string().optional()
      }).optional()
    ).query(async ({ input }) => {
      return getAllProviders({
        category: input?.category,
        search: input?.search,
        activeOnly: true
      });
    }),
    // Admin: all providers including inactive
    listAll: publicProcedure.query(async () => {
      return getAllProviders({ activeOnly: false });
    }),
    bySlug: publicProcedure.input(z3.object({ slug: z3.string() })).query(async ({ input }) => {
      const provider = await getProviderBySlug(input.slug);
      if (!provider) throw new TRPCError3({ code: "NOT_FOUND", message: "Provider not found" });
      return provider;
    }),
    byId: publicProcedure.input(z3.object({ id: z3.number() })).query(async ({ input }) => {
      const provider = await getProviderById(input.id);
      if (!provider) throw new TRPCError3({ code: "NOT_FOUND", message: "Provider not found" });
      return provider;
    }),
    // Record a click on official site button
    recordClick: publicProcedure.input(z3.object({ providerId: z3.number() })).mutation(async ({ ctx, input }) => {
      await recordClick({
        providerId: input.providerId,
        userAgent: ctx.req.headers["user-agent"] ?? null,
        referer: ctx.req.headers["referer"] ?? null
      });
      return { success: true };
    }),
    // Admin: toggle official site button visibility
    toggleButton: publicProcedure.input(z3.object({ id: z3.number(), show: z3.boolean() })).mutation(async ({ input }) => {
      await updateProviderShowButton(input.id, input.show);
      return { success: true };
    }),
    // Admin: update provider details
    update: publicProcedure.input(
      z3.object({
        id: z3.number(),
        name: z3.string().optional(),
        slug: z3.string().optional(),
        // ← この行を追加
        description: z3.string().optional(),
        officialUrl: z3.string().optional(),
        isActive: z3.boolean().optional(),
        isFeatured: z3.boolean().optional(),
        displayOrder: z3.number().optional(),
        showOfficialButton: z3.boolean().optional(),
        affiliateUrl: z3.string().optional(),
        siteSlug: z3.string().optional(),
        recommendedProviderId: z3.number().optional(),
        category: z3.enum(["sakibarai", "credit_card"]).optional(),
        rankingOrder: z3.number().optional().nullable(),
        supportedApps: z3.string().optional(),
        tel: z3.string().optional(),
        email: z3.string().optional(),
        address: z3.string().optional(),
        businessHours: z3.string().optional(),
        foundedYear: z3.string().optional(),
        minExchangeRate: z3.string().optional(),
        maxExchangeRate: z3.string().optional(),
        transferSpeed: z3.string().optional(),
        limitMin: z3.string().optional(),
        limitMax: z3.string().optional(),
        tableData: z3.string().optional()
      })
    ).mutation(async ({ input }) => {
      const { id, ...data } = input;
      if (data.rankingOrder != null) {
        const db = await getDb();
        if (db) {
          const { providers: providers2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq3, and: and3, ne } = await import("drizzle-orm");
          const target = await getProviderById(id);
          if (target) {
            await db.update(providers2).set({ rankingOrder: null }).where(
              and3(
                eq3(providers2.category, target.category),
                eq3(providers2.rankingOrder, data.rankingOrder),
                ne(providers2.id, id)
              )
            );
          }
        }
      }
      await updateProvider(id, data);
      return { success: true };
    }),
    // Admin: bulk import
    bulkImport: publicProcedure.input(
      z3.array(
        z3.object({
          name: z3.string(),
          slug: z3.string(),
          category: z3.enum(["sakibarai", "credit_card"]),
          source: z3.string().optional(),
          sourceUrl: z3.string().optional(),
          officialUrl: z3.string().optional(),
          tel: z3.string().optional(),
          email: z3.string().optional(),
          address: z3.string().optional(),
          businessHours: z3.string().optional(),
          foundedYear: z3.string().optional(),
          minExchangeRate: z3.string().optional(),
          maxExchangeRate: z3.string().optional(),
          transferSpeed: z3.string().optional(),
          limitMin: z3.string().optional(),
          limitMax: z3.string().optional(),
          score: z3.string().optional(),
          reviewCount: z3.number().optional(),
          features: z3.string().optional(),
          description: z3.string().optional(),
          showOfficialButton: z3.boolean().optional(),
          isActive: z3.boolean().optional(),
          displayOrder: z3.number().optional(),
          affiliateUrl: z3.string().optional(),
          siteSlug: z3.string().optional(),
          eyeCatchImage: z3.string().optional(),
          tableData: z3.string().optional(),
          // ← 追加
          supportedApps: z3.string().optional()
          // ← 追加
        })
      )
    ).mutation(async ({ input }) => {
      let imported = 0;
      for (const item of input) {
        await upsertProvider({
          ...item,
          minExchangeRate: item.minExchangeRate ? parseFloat(item.minExchangeRate) : null,
          maxExchangeRate: item.maxExchangeRate ? parseFloat(item.maxExchangeRate) : null,
          score: item.score ? parseFloat(item.score) : null,
          reviewCount: item.reviewCount ?? 0,
          showOfficialButton: item.showOfficialButton ?? true,
          isActive: item.isActive ?? true,
          displayOrder: item.displayOrder ?? 0
        });
        imported++;
      }
      return { imported };
    })
  }),
  // ─── Comments 5ch ────────────────────────────────────────────────────────
  comments: router({
    byProvider: publicProcedure.input(z3.object({ providerId: z3.number() })).query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const { comments5ch: comments5ch2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const rows = await db.select().from(comments5ch2).where(eq3(comments5ch2.providerId, input.providerId));
      return rows;
    })
  }),
  // ─── Ranking Pages ───────────────────────────────────────────────────────
  rankingPages: router({
    list: publicProcedure.input(z3.object({ category: z3.enum(["sakibarai", "credit_card"]).optional() }).optional()).query(async ({ input }) => {
      const { getAllRankingPages: getAllRankingPages2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return getAllRankingPages2({ category: input?.category, activeOnly: true });
    }),
    listAll: publicProcedure.query(async () => {
      const { getAllRankingPages: getAllRankingPages2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return getAllRankingPages2({ activeOnly: false });
    }),
    bySlug: publicProcedure.input(z3.object({ slug: z3.string() })).query(async ({ input }) => {
      const { getRankingPageBySlug: getRankingPageBySlug2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const page = await getRankingPageBySlug2(input.slug);
      if (!page) throw new TRPCError3({ code: "NOT_FOUND", message: "Ranking page not found" });
      return page;
    }),
    create: publicProcedure.input(z3.object({
      slug: z3.string(),
      category: z3.enum(["sakibarai", "credit_card"]),
      title: z3.string(),
      description: z3.string().optional(),
      filterType: z3.string(),
      eyeCatchImage: z3.string().optional(),
      displayOrder: z3.number().optional(),
      isActive: z3.boolean().optional(),
      manualRanking1: z3.number().optional(),
      // ← 追加
      manualRanking2: z3.number().optional(),
      // ← 追加
      manualRanking3: z3.number().optional(),
      // ← 追加
      manualRanking4: z3.number().optional(),
      // ← 追加
      manualRanking5: z3.number().optional()
      // ← 追加
    })).mutation(async ({ input }) => {
      const { upsertRankingPage: upsertRankingPage2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await upsertRankingPage2(input);
      return { success: true };
    }),
    update: publicProcedure.input(z3.object({
      id: z3.number(),
      slug: z3.string().optional(),
      category: z3.enum(["sakibarai", "credit_card"]).optional(),
      title: z3.string().optional(),
      description: z3.string().optional(),
      filterType: z3.string().optional(),
      eyeCatchImage: z3.string().optional(),
      displayOrder: z3.number().optional(),
      isActive: z3.boolean().optional(),
      manualRanking1: z3.number().optional().nullable(),
      // ← 追加
      manualRanking2: z3.number().optional().nullable(),
      // ← 追加
      manualRanking3: z3.number().optional().nullable(),
      // ← 追加
      manualRanking4: z3.number().optional().nullable(),
      // ← 追加
      manualRanking5: z3.number().optional().nullable()
      // ← 追加
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      const { updateRankingPage: updateRankingPage2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      console.log("Router update called:", { id, data });
      await updateRankingPage2(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z3.object({ id: z3.number() })).mutation(async ({ input }) => {
      const { deleteRankingPage: deleteRankingPage2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await deleteRankingPage2(input.id);
      return { success: true };
    })
  }),
  // ─── Click Stats ─────────────────────────────────────────────────────────
  clickStats: router({
    all: publicProcedure.query(async () => {
      return getClickStats();
    }),
    byProvider: publicProcedure.input(z3.object({ providerId: z3.number() })).query(async ({ input }) => {
      return getClickStatsByProvider(input.providerId);
    })
  }),
  // ─── Advanced Search with Filters ───────────────────────────────────────
  search: router({
    providers: publicProcedure.input(
      z3.object({
        category: z3.enum(["sakibarai", "credit_card"]).optional(),
        noVerification: z3.boolean().optional(),
        sameDayTransfer: z3.boolean().optional(),
        lineComplete: z3.boolean().optional(),
        noExamination: z3.boolean().optional(),
        affiliations: z3.array(z3.string()).optional(),
        supportedApps: z3.array(z3.string()).optional(),
        creditCardSupport: z3.boolean().optional(),
        carrierPaymentSupport: z3.boolean().optional(),
        minScore: z3.number().optional(),
        maxExchangeRate: z3.number().optional(),
        minExchangeRate: z3.number().optional(),
        searchText: z3.string().optional(),
        limit: z3.number().default(20),
        offset: z3.number().default(0),
        sortBy: z3.enum(["score", "exchangeRate", "reviewCount", "name"]).optional(),
        sortOrder: z3.enum(["asc", "desc"]).optional()
      })
    ).query(async ({ input }) => {
      const results = await searchProviders(input);
      const total = await countProviders(input);
      return { results, total };
    }),
    availableFilters: publicProcedure.query(async () => {
      return await getAvailableFilters();
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs2 from "fs";
import { nanoid } from "nanoid";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";
var PROJECT_ROOT = import.meta.dirname;
var LOG_DIR = path.join(PROJECT_ROOT, ".manus-logs");
var MAX_LOG_SIZE_BYTES = 1 * 1024 * 1024;
var TRIM_TARGET_BYTES = Math.floor(MAX_LOG_SIZE_BYTES * 0.6);
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}
function trimLogFile(logPath, maxSize) {
  try {
    if (!fs.existsSync(logPath) || fs.statSync(logPath).size <= maxSize) {
      return;
    }
    const lines = fs.readFileSync(logPath, "utf-8").split("\n");
    const keptLines = [];
    let keptBytes = 0;
    const targetSize = TRIM_TARGET_BYTES;
    for (let i = lines.length - 1; i >= 0; i--) {
      const lineBytes = Buffer.byteLength(`${lines[i]}
`, "utf-8");
      if (keptBytes + lineBytes > targetSize) break;
      keptLines.unshift(lines[i]);
      keptBytes += lineBytes;
    }
    fs.writeFileSync(logPath, keptLines.join("\n"), "utf-8");
  } catch {
  }
}
function writeToLogFile(source, entries) {
  if (entries.length === 0) return;
  ensureLogDir();
  const logPath = path.join(LOG_DIR, `${source}.log`);
  const lines = entries.map((entry) => {
    const ts = (/* @__PURE__ */ new Date()).toISOString();
    return `[${ts}] ${JSON.stringify(entry)}`;
  });
  fs.appendFileSync(logPath, `${lines.join("\n")}
`, "utf-8");
  trimLogFile(logPath, MAX_LOG_SIZE_BYTES);
}
function vitePluginManusDebugCollector() {
  return {
    name: "manus-debug-collector",
    transformIndexHtml(html) {
      if (process.env.NODE_ENV === "production") {
        return html;
      }
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              src: "/__manus__/debug-collector.js",
              defer: true
            },
            injectTo: "head"
          }
        ]
      };
    },
    configureServer(server) {
      server.middlewares.use("/__manus__/logs", (req, res, next) => {
        if (req.method !== "POST") {
          return next();
        }
        const handlePayload = (payload) => {
          if (payload.consoleLogs?.length > 0) {
            writeToLogFile("browserConsole", payload.consoleLogs);
          }
          if (payload.networkRequests?.length > 0) {
            writeToLogFile("networkRequests", payload.networkRequests);
          }
          if (payload.sessionEvents?.length > 0) {
            writeToLogFile("sessionReplay", payload.sessionEvents);
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        };
        const reqBody = req.body;
        if (reqBody && typeof reqBody === "object") {
          try {
            handlePayload(reqBody);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk.toString();
        });
        req.on("end", () => {
          try {
            const payload = JSON.parse(body);
            handlePayload(payload);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
        });
      });
    }
  };
}
var plugins = [react(), tailwindcss(), jsxLocPlugin(), vitePluginManusRuntime(), vitePluginManusDebugCollector()];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path2.resolve(import.meta.dirname, "../..", "dist", "public") : path2.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/_core/index.ts
import multer from "multer";
import path3 from "path";
import fs3 from "fs";
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  registerOAuthRoutes(app);
  registerChatRoutes(app);
  app.get("/site/:slug", async (req, res) => {
    const { slug } = req.params;
    try {
      const sqlite3 = await import("sqlite3");
      const { open } = await import("sqlite");
      const db = await open({
        filename: "./local.db",
        driver: sqlite3.default.Database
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
  const uploadDir = path3.join(process.cwd(), "client", "public", "provider-images");
  if (!fs3.existsSync(uploadDir)) fs3.mkdirSync(uploadDir, { recursive: true });
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path3.extname(file.originalname);
      const name = `${Date.now()}${ext}`;
      cb(null, name);
    }
  });
  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    // 5MB
    fileFilter: (_req, file, cb) => {
      if (file.mimetype.startsWith("image/")) cb(null, true);
      else cb(new Error("\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u306E\u307F\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u53EF\u80FD\u3067\u3059"));
    }
  });
  app.post("/api/upload/provider-image", upload.single("image"), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: "\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308A\u307E\u305B\u3093" });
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
      const { text: text2 } = req.body;
      const roman = await kuroshiro.convert(text2, { to: "romaji", mode: "spaced" });
      const slug = roman.toLowerCase().replace(/[\s　]+/g, "-").replace(/[^\w\-]/g, "").replace(/\-+/g, "-").replace(/^\-|\-$/g, "");
      res.json({ slug });
    } catch (e) {
      res.status(500).json({ slug: "" });
    }
  });
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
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
