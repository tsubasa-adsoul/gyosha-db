import {
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  loginMethod: text("loginMethod"),
  role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const providers = sqliteTable("providers", {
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
  manualRanking1: integer("manualRanking1"), // ← 追加
  manualRanking2: integer("manualRanking2"), // ← 追加
  manualRanking3: integer("manualRanking3"), // ← 追加
  manualRanking4: integer("manualRanking4"), // ← 追加
  manualRanking5: integer("manualRanking5"), // ← 追加
  eyeCatchImage: text("eyeCatchImage"),
  affiliateUrl: text("affiliateUrl"),
  siteSlug: text("siteSlug"),
  recommendedProviderId: integer("recommendedProviderId"),
  rankingOrder: integer("rankingOrder"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type Provider = typeof providers.$inferSelect;
export type InsertProvider = typeof providers.$inferInsert;

export interface ProviderFilters {
  category?: 'sakibarai' | 'credit_card';
  completionMethod?: string[];
  buyingMethod?: string[];
  noVerification?: boolean;
  sameDayTransfer?: boolean;
  businessDays?: string[];
  affiliationTag?: string[];
  supportedApps?: string[];
  paymentMethods?: string[];
  creditCardSupport?: boolean;
  carrierPaymentSupport?: boolean;
  minScore?: number;
  maxExchangeRate?: number;
  minExchangeRate?: number;
  searchText?: string;
}

export const clickLogs = sqliteTable("click_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  providerId: integer("providerId").notNull(),
  clickedAt: integer("clickedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  userAgent: text("userAgent"),
  referer: text("referer"),
});

export type ClickLog = typeof clickLogs.$inferSelect;
export type InsertClickLog = typeof clickLogs.$inferInsert;

export const comments5ch = sqliteTable("comments_5ch", {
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
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type Comment5ch = typeof comments5ch.$inferSelect;
export type InsertComment5ch = typeof comments5ch.$inferInsert;
export const rankingPages = sqliteTable("ranking_pages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  category: text("category", { enum: ["sakibarai", "credit_card"] }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  filterType: text("filterType").notNull(),
  eyeCatchImage: text("eyeCatchImage"),
  isActive: integer("isActive", { mode: "boolean" }).default(true).notNull(),
  displayOrder: integer("displayOrder").default(0),
  manualRanking1: integer("manualRanking1"), // ← 追加
  manualRanking2: integer("manualRanking2"), // ← 追加
  manualRanking3: integer("manualRanking3"), // ← 追加
  manualRanking4: integer("manualRanking4"), // ← 追加
  manualRanking5: integer("manualRanking5"), // ← 追加
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type RankingPage = typeof rankingPages.$inferSelect;
export type InsertRankingPage = typeof rankingPages.$inferInsert;