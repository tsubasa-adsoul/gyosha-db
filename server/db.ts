import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import { clickLogs, InsertClickLog, comments5ch, InsertComment5ch, InsertProvider, InsertRankingPage, providers, users, rankingPages } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet
    });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllProviders(opts?: {
  category?: "sakibarai" | "credit_card";
  search?: string;
  activeOnly?: boolean;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (opts?.activeOnly !== false) conditions.push(eq(providers.isActive, true));
  if (opts?.category) conditions.push(eq(providers.category, opts.category));
  if (opts?.search) {
    const q = `%${opts.search}%`;
    conditions.push(or(like(providers.name, q), like(providers.description, q), like(providers.address, q)));
  }

  const rows = await db
    .select({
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
      updatedAt: providers.updatedAt,
    })
    .from(providers)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(providers.displayOrder), desc(providers.score));

  return rows;
}

export async function getProviderBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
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
      updatedAt: providers.updatedAt,
    })
    .from(providers)
    .where(eq(providers.slug, slug))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProviderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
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
      updatedAt: providers.updatedAt,
    })
    .from(providers)
    .where(eq(providers.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertProvider(data: InsertProvider) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(providers).values(data).onConflictDoUpdate({
    target: providers.slug,
    set: { ...data, updatedAt: new Date() }
  });
}

export async function updateProviderShowButton(id: number, showOfficialButton: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(providers).set({ showOfficialButton, updatedAt: new Date() }).where(eq(providers.id, id));
}

export async function updateProvider(id: number, data: Partial<InsertProvider>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(providers).set({ ...data, updatedAt: new Date() }).where(eq(providers.id, id));
}

export async function recordClick(data: InsertClickLog) {
  const db = await getDb();
  if (!db) return;
  await db.insert(clickLogs).values(data);
}

export async function getClickStats() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      providerId: clickLogs.providerId,
      totalClicks: sql<number>`COUNT(*)`.as("totalClicks"),
      todayClicks: sql<number>`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', 'start of day') THEN 1 ELSE 0 END)`.as("todayClicks"),
      weekClicks: sql<number>`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', '-7 days') THEN 1 ELSE 0 END)`.as("weekClicks"),
    })
    .from(clickLogs)
    .groupBy(clickLogs.providerId);
  return rows;
}

export async function getClickStatsByProvider(providerId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select({
      totalClicks: sql<number>`COUNT(*)`.as("totalClicks"),
      todayClicks: sql<number>`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', 'start of day') THEN 1 ELSE 0 END)`.as("todayClicks"),
      weekClicks: sql<number>`SUM(CASE WHEN ${clickLogs.clickedAt} >= unixepoch('now', '-7 days') THEN 1 ELSE 0 END)`.as("weekClicks"),
    })
    .from(clickLogs)
    .where(eq(clickLogs.providerId, providerId));
  return rows[0] ?? null;
}

export async function getComments5chByProviderId(providerId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(comments5ch)
    .where(eq(comments5ch.providerId, providerId))
    .orderBy(desc(comments5ch.createdAt));

  return result;
}

export async function insertComment5ch(data: InsertComment5ch) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(comments5ch).values(data);
}

export async function getAllRankingPages(opts?: { category?: "sakibarai" | "credit_card"; activeOnly?: boolean }) {
  console.log('=============== getAllRankingPages CALLED ===============');
  try {
    const db = await getDb();
    if (!db) {
      console.log('DB is null');
      return [];
    }

    const { rankingPages } = await import("../drizzle/schema");
    const conditions = [];

    if (opts?.activeOnly !== false) conditions.push(eq(rankingPages.isActive, true));
    if (opts?.category) conditions.push(eq(rankingPages.category, opts.category));

    console.log('About to execute SELECT...');

    const rows = await db
      .select({
        id: rankingPages.id,
        slug: rankingPages.slug,
        category: rankingPages.category,
        title: rankingPages.title,
        description: rankingPages.description,
        filterType: rankingPages.filterType,
        eyeCatchImage: rankingPages.eyeCatchImage,
        isActive: rankingPages.isActive,
        displayOrder: rankingPages.displayOrder,
        manualRanking1: rankingPages.manualRanking1,
        manualRanking2: rankingPages.manualRanking2,
        manualRanking3: rankingPages.manualRanking3,
        manualRanking4: rankingPages.manualRanking4,
        manualRanking5: rankingPages.manualRanking5,
        createdAt: rankingPages.createdAt,
        updatedAt: rankingPages.updatedAt,
      })
      .from(rankingPages)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(rankingPages.displayOrder);

    console.log('SELECT completed, rows:', rows.length);
    console.log('getAllRankingPages result:', JSON.stringify(rows, null, 2));

    return rows;
  } catch (error) {
    console.error('=============== ERROR in getAllRankingPages ===============');
    console.error(error);
    throw error;
  }
}

export async function getRankingPageBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const { rankingPages } = await import("../drizzle/schema");
  const result = await db
    .select()
    .from(rankingPages)
    .where(eq(rankingPages.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function upsertRankingPage(data: InsertRankingPage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { rankingPages } = await import("../drizzle/schema");
  await db.insert(rankingPages).values(data).onConflictDoUpdate({
    target: rankingPages.slug,
    set: { ...data, updatedAt: new Date() }
  });
}

export async function updateRankingPage(id: number, data: Partial<InsertRankingPage>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  console.log('updateRankingPage called with:', { id, data });

  const { rankingPages } = await import("../drizzle/schema");
  await db.update(rankingPages).set({ ...data, updatedAt: new Date() }).where(eq(rankingPages.id, id));

  console.log('Database update completed');
}

export async function deleteRankingPage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { rankingPages } = await import("../drizzle/schema");
  await db.delete(rankingPages).where(eq(rankingPages.id, id));
}