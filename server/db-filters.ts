/**
 * フィルター検索用のDB ヘルパー関数
 * マイナビ・食べログレベルの多段階フィルター対応
 */

import { and, eq, inArray, like, or } from "drizzle-orm";
import { providers } from "../drizzle/schema";
import { getDb } from "./db";

export interface FilterOptions {
  category?: "sakibarai" | "credit_card";
  // 先払い買取用
  completionMethod?: string[];
  buyingMethod?: string[];
  noVerification?: boolean;
  sameDayTransfer?: boolean;
  businessDays?: string[];
  affiliationTag?: string[];
  // 後払いアプリ用
  supportedApps?: string[];
  paymentMethods?: string[];
  creditCardSupport?: boolean;
  carrierPaymentSupport?: boolean;
  // 共通
  minScore?: number;
  maxExchangeRate?: number;
  minExchangeRate?: number;
  searchText?: string;
  limit?: number;
  offset?: number;
  sortBy?: "score" | "exchangeRate" | "reviewCount" | "name";
  sortOrder?: "asc" | "desc";
}

/**
 * フィルター条件を構築
 */
function buildFilterConditions(filters: FilterOptions) {
  const conditions: any[] = [];

  // カテゴリフィルター
  if (filters.category) {
    conditions.push(eq(providers.category, filters.category));
  }

  // 先払い買取用フィルター
  if (filters.noVerification) {
    conditions.push(eq(providers.noVerification, true));
  }

  if (filters.sameDayTransfer) {
    conditions.push(eq(providers.sameDayTransfer, true));
  }

  // 系列フィルター
  if (filters.affiliationTag && filters.affiliationTag.length > 0) {
    conditions.push(inArray(providers.affiliationTag, filters.affiliationTag));
  }

  // 後払いアプリ用フィルター
  if (filters.creditCardSupport) {
    conditions.push(eq(providers.creditCardSupport, true));
  }

  if (filters.carrierPaymentSupport) {
    conditions.push(eq(providers.carrierPaymentSupport, true));
  }

  // キーワード検索
  if (filters.searchText) {
    const searchPattern = `%${filters.searchText}%`;
    conditions.push(
      or(
        like(providers.name, searchPattern),
        like(providers.description, searchPattern)
      )
    );
  }

  // アクティブなプロバイダーのみ
  conditions.push(eq(providers.isActive, true));

  return conditions.length > 0 ? and(...conditions) : undefined;
}

/**
 * フィルター付きで業者を検索
 */
export async function searchProviders(filters: FilterOptions) {
  const db = await getDb();
  if (!db) return [];

  const whereCondition = buildFilterConditions(filters);
  let query = db.select().from(providers);

  if (whereCondition) {
    query = query.where(whereCondition) as any;
  }

  // ソート
  if (filters.sortBy) {
    const sortColumn = {
      score: providers.score,
      exchangeRate: providers.maxExchangeRate,
      reviewCount: providers.reviewCount,
      name: providers.name,
    }[filters.sortBy];

    if (sortColumn) {
      query = (query as any).orderBy(sortColumn);
    }
  }

  // ページネーション
  if (filters.limit) {
    query = (query as any).limit(filters.limit);
  }
  if (filters.offset) {
    query = (query as any).offset(filters.offset);
  }

  return query;
}

/**
 * フィルター条件に合致する業者数をカウント
 */
export async function countProviders(filters: FilterOptions) {
  const db = await getDb();
  if (!db) return 0;

  const whereCondition = buildFilterConditions(filters);
  let query = db.select({ count: providers.id }).from(providers);

  if (whereCondition) {
    query = (query as any).where(whereCondition);
  }

  const result = await query;
  return result.length;
}

/**
 * 利用可能なフィルターオプションを取得
 */
export async function getAvailableFilters(category?: "sakibarai" | "credit_card") {
  const db = await getDb();
  if (!db) return null;

  let query = db.select().from(providers).where(eq(providers.isActive, true));

  if (category) {
    query = (query as any).where(eq(providers.category, category));
  }

  const allProviders = await query;

  // フィルターオプションを集計
  const completionMethods = new Set<string>();
  const buyingMethods = new Set<string>();
  const businessDaysSet = new Set<string>();
  const affiliationTags = new Set<string>();
  const supportedAppsList = new Set<string>();
  const paymentMethodsList = new Set<string>();

  for (const provider of allProviders) {
    if (provider.completionMethod) {
      try {
        const methods = JSON.parse(provider.completionMethod);
        if (Array.isArray(methods)) {
          methods.forEach((m: string) => completionMethods.add(m));
        }
      } catch (e) {}
    }

    if (provider.buyingMethod) {
      try {
        const methods = JSON.parse(provider.buyingMethod);
        if (Array.isArray(methods)) {
          methods.forEach((m: string) => buyingMethods.add(m));
        }
      } catch (e) {}
    }

    if (provider.businessDays) {
      try {
        const days = JSON.parse(provider.businessDays);
        if (Array.isArray(days)) {
          days.forEach((d: string) => businessDaysSet.add(d));
        }
      } catch (e) {}
    }

    if (provider.affiliationTag) {
      affiliationTags.add(provider.affiliationTag);
    }

    if (provider.supportedApps) {
      try {
        const apps = JSON.parse(provider.supportedApps);
        if (Array.isArray(apps)) {
          apps.forEach((a: string) => supportedAppsList.add(a));
        }
      } catch (e) {}
    }

    if (provider.paymentMethods) {
      try {
        const methods = JSON.parse(provider.paymentMethods);
        if (Array.isArray(methods)) {
          methods.forEach((m: string) => paymentMethodsList.add(m));
        }
      } catch (e) {}
    }
  }

  return {
    completionMethods: Array.from(completionMethods),
    buyingMethods: Array.from(buyingMethods),
    businessDays: Array.from(businessDaysSet),
    affiliationTags: Array.from(affiliationTags),
    supportedApps: Array.from(supportedAppsList),
    paymentMethods: Array.from(paymentMethodsList),
  };
}
