import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  getAllProviders,
  getClickStats,
  getClickStatsByProvider,
  getProviderById,
  getProviderBySlug,
  recordClick,
  updateProvider,
  updateProviderShowButton,
  upsertProvider,
} from "./db";
import { searchProviders, countProviders, getAvailableFilters } from "./db-filters";

// ─── Admin guard ─────────────────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  return next({ ctx });
});

// ─── Routers ─────────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Providers ───────────────────────────────────────────────────────────
  providers: router({
    list: publicProcedure
      .input(
        z.object({
          category: z.enum(["sakibarai", "credit_card"]).optional(),
          search: z.string().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        return getAllProviders({
          category: input?.category,
          search: input?.search,
          activeOnly: true,
        });
      }),

    // Admin: all providers including inactive
    listAll: publicProcedure.query(async () => {
      return getAllProviders({ activeOnly: false });
    }),

    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const provider = await getProviderBySlug(input.slug);
        if (!provider) throw new TRPCError({ code: "NOT_FOUND", message: "Provider not found" });
        return provider;
      }),

    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const provider = await getProviderById(input.id);
        if (!provider) throw new TRPCError({ code: "NOT_FOUND", message: "Provider not found" });
        return provider;
      }),

    // Record a click on official site button
    recordClick: publicProcedure
      .input(z.object({ providerId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await recordClick({
          providerId: input.providerId,
          userAgent: ctx.req.headers["user-agent"] ?? null,
          referer: ctx.req.headers["referer"] ?? null,
        });
        return { success: true };
      }),

    // Admin: toggle official site button visibility
    toggleButton: publicProcedure
      .input(z.object({ id: z.number(), show: z.boolean() }))
      .mutation(async ({ input }) => {
        await updateProviderShowButton(input.id, input.show);
        return { success: true };
      }),

    // Admin: update provider details
    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          slug: z.string().optional(), // ← この行を追加
          description: z.string().optional(),
          officialUrl: z.string().optional(),
          isActive: z.boolean().optional(),
          isFeatured: z.boolean().optional(),
          displayOrder: z.number().optional(),
          showOfficialButton: z.boolean().optional(),
          affiliateUrl: z.string().optional(),
          siteSlug: z.string().optional(),
          recommendedProviderId: z.number().optional(),
          category: z.enum(["sakibarai", "credit_card"]).optional(),
          rankingOrder: z.number().optional().nullable(),
          supportedApps: z.string().optional(),
          tel: z.string().optional(),
          email: z.string().optional(),
          address: z.string().optional(),
          businessHours: z.string().optional(),
          foundedYear: z.string().optional(),
          minExchangeRate: z.string().optional(),
          maxExchangeRate: z.string().optional(),
          transferSpeed: z.string().optional(),
          limitMin: z.string().optional(),
          limitMax: z.string().optional(),
          tableData: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;

        // ランキング順位が設定される場合、同カテゴリの同順位を先にリセット
        if (data.rankingOrder != null) {
          const db = await getDb();
          if (db) {
            const { providers } = await import("../drizzle/schema");
            const { eq, and, ne } = await import("drizzle-orm");

            // 対象業者のカテゴリを取得
            const target = await getProviderById(id);
            if (target) {
              await db.update(providers)
                .set({ rankingOrder: null })
                .where(
                  and(
                    eq(providers.category, target.category),
                    eq(providers.rankingOrder, data.rankingOrder),
                    ne(providers.id, id)
                  )
                );
            }
          }
        }

        await updateProvider(id, data);
        return { success: true };
      }),

    // Admin: bulk import
    bulkImport: publicProcedure
      .input(
        z.array(
          z.object({
            name: z.string(),
            slug: z.string(),
            category: z.enum(["sakibarai", "credit_card"]),
            source: z.string().optional(),
            sourceUrl: z.string().optional(),
            officialUrl: z.string().optional(),
            tel: z.string().optional(),
            email: z.string().optional(),
            address: z.string().optional(),
            businessHours: z.string().optional(),
            foundedYear: z.string().optional(),
            minExchangeRate: z.string().optional(),
            maxExchangeRate: z.string().optional(),
            transferSpeed: z.string().optional(),
            limitMin: z.string().optional(),
            limitMax: z.string().optional(),
            score: z.string().optional(),
            reviewCount: z.number().optional(),
            features: z.string().optional(),
            description: z.string().optional(),
            showOfficialButton: z.boolean().optional(),
            isActive: z.boolean().optional(),
            displayOrder: z.number().optional(),
            affiliateUrl: z.string().optional(),
            siteSlug: z.string().optional(),
            eyeCatchImage: z.string().optional(),
            tableData: z.string().optional(), // ← 追加
            supportedApps: z.string().optional(), // ← 追加
          })
        )
      )
      .mutation(async ({ input }) => {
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
            displayOrder: item.displayOrder ?? 0,
          });
          imported++;
        }
        return { imported };
      }),
  }),


  // ─── Comments 5ch ────────────────────────────────────────────────────────
  comments: router({
    byProvider: publicProcedure
      .input(z.object({ providerId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const { comments5ch } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const rows = await db
          .select()
          .from(comments5ch)
          .where(eq(comments5ch.providerId, input.providerId));
        return rows;
      }),
  }),


// ─── Ranking Pages ───────────────────────────────────────────────────────
rankingPages: router({
  list: publicProcedure
    .input(z.object({ category: z.enum(["sakibarai", "credit_card"]).optional() }).optional())
    .query(async ({ input }) => {
      const { getAllRankingPages } = await import("./db");
      return getAllRankingPages({ category: input?.category, activeOnly: true });
    }),

  listAll: publicProcedure
    .query(async () => {
      const { getAllRankingPages } = await import("./db");
      return getAllRankingPages({ activeOnly: false });
    }),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const { getRankingPageBySlug } = await import("./db");
      const page = await getRankingPageBySlug(input.slug);
      if (!page) throw new TRPCError({ code: "NOT_FOUND", message: "Ranking page not found" });
      return page;
    }),

  create: publicProcedure
    .input(z.object({
      slug: z.string(),
      category: z.enum(["sakibarai", "credit_card"]),
      title: z.string(),
      description: z.string().optional(),
      filterType: z.string(),
      eyeCatchImage: z.string().optional(),
      displayOrder: z.number().optional(),
      isActive: z.boolean().optional(),
      manualRanking1: z.number().optional(), // ← 追加
      manualRanking2: z.number().optional(), // ← 追加
      manualRanking3: z.number().optional(), // ← 追加
      manualRanking4: z.number().optional(), // ← 追加
      manualRanking5: z.number().optional(), // ← 追加
  }))
    .mutation(async ({ input }) => {
      const { upsertRankingPage } = await import("./db");
      await upsertRankingPage(input);
      return { success: true };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      slug: z.string().optional(),
      category: z.enum(["sakibarai", "credit_card"]).optional(),
      title: z.string().optional(),
      description: z.string().optional(),
      filterType: z.string().optional(),
      eyeCatchImage: z.string().optional(),
      displayOrder: z.number().optional(),
      isActive: z.boolean().optional(),
      manualRanking1: z.number().optional().nullable(), // ← 追加
      manualRanking2: z.number().optional().nullable(), // ← 追加
      manualRanking3: z.number().optional().nullable(), // ← 追加
      manualRanking4: z.number().optional().nullable(), // ← 追加
      manualRanking5: z.number().optional().nullable(), // ← 追加
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const { updateRankingPage } = await import("./db");
      console.log('Router update called:', { id, data }); // ← デバッグ追加    
      await updateRankingPage(id, data);
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const { deleteRankingPage } = await import("./db");
      await deleteRankingPage(input.id);
      return { success: true };
    }),
}),


  // ─── Click Stats ─────────────────────────────────────────────────────────
  clickStats: router({
    all: publicProcedure.query(async () => {
      return getClickStats();
    }),

    byProvider: publicProcedure
      .input(z.object({ providerId: z.number() }))
      .query(async ({ input }) => {
        return getClickStatsByProvider(input.providerId);
      }),
  }),

  // ─── Advanced Search with Filters ───────────────────────────────────────
  search: router({
    providers: publicProcedure
      .input(
        z.object({
          category: z.enum(["sakibarai", "credit_card"]).optional(),
          noVerification: z.boolean().optional(),
          sameDayTransfer: z.boolean().optional(),
          lineComplete: z.boolean().optional(),
          noExamination: z.boolean().optional(),
          affiliations: z.array(z.string()).optional(),
          supportedApps: z.array(z.string()).optional(),
          creditCardSupport: z.boolean().optional(),
          carrierPaymentSupport: z.boolean().optional(),
          minScore: z.number().optional(),
          maxExchangeRate: z.number().optional(),
          minExchangeRate: z.number().optional(),
          searchText: z.string().optional(),
          limit: z.number().default(20),
          offset: z.number().default(0),
          sortBy: z.enum(["score", "exchangeRate", "reviewCount", "name"]).optional(),
          sortOrder: z.enum(["asc", "desc"]).optional(),
        })
      )
      .query(async ({ input }) => {
        const results = await searchProviders(input);
        const total = await countProviders(input);
        return { results, total };
      }),

    availableFilters: publicProcedure.query(async () => {
      return await getAvailableFilters();
    }),
  }),
});

export type AppRouter = typeof appRouter;
