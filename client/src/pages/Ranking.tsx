import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Trophy, TrendingUp, Star, MessageSquare, ArrowUpDown } from "lucide-react";
import ProviderCard from "@/components/ProviderCard";
import { trpc } from "@/lib/trpc";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

// Swiper styles（先に読み込む）
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// カスタムスタイル（後に読み込んで上書き）
import "./Ranking.css";

// Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

type SortKey = "score" | "exchangeRate" | "reviewCount";
type Category = "sakibarai" | "credit_card";

const SORT_OPTIONS: { value: SortKey; label: string; icon: React.ReactNode }[] = [
  { value: "score", label: "総合スコア", icon: <Trophy className="w-4 h-4" /> },
  { value: "exchangeRate", label: "換金率", icon: <TrendingUp className="w-4 h-4" /> },
  { value: "reviewCount", label: "口コミ数", icon: <MessageSquare className="w-4 h-4" /> },
];

const RANK_COLORS = [
  "bg-amber-500 text-white",
  "bg-gray-400 text-white",
  "bg-amber-700 text-white",
  "bg-slate-500 text-white",
  "bg-slate-500 text-white",
];

export default function Ranking() {
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [category, setCategory] = useState<Category>("sakibarai");

  const { data: providers = [], isLoading } = trpc.providers.list.useQuery({ category });
  const { data: rankingPages = [] } = trpc.rankingPages.list.useQuery({ category });

  const sorted = useMemo(() => {
    const ranked = providers
      .filter((p) => (p as any).rankingOrder != null)
      .sort((a, b) => ((a as any).rankingOrder ?? 99) - ((b as any).rankingOrder ?? 99));

    const unranked = providers
      .filter((p) => (p as any).rankingOrder == null)
      .sort((a, b) => {
        if (sortKey === "score") return (b.score ?? 0) - (a.score ?? 0);
        if (sortKey === "exchangeRate") return (b.maxExchangeRate ?? 0) - (a.maxExchangeRate ?? 0);
        if (sortKey === "reviewCount") return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
        return 0;
      });

    return [...ranked, ...unranked];
  }, [providers, sortKey]);

  const top5 = sorted.slice(0, 5);
  const rest = sorted.slice(5);
  const hasManualRanking = providers.some((p) => (p as any).rankingOrder != null);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient text-white py-12">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm mb-4">
            <Trophy className="w-3.5 h-3.5 text-gold" />
            業者ランキング
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">業者ランキング</h1>
          <p className="text-white/70 text-sm max-w-lg mx-auto">
            換金率・スコア・口コミ数など様々な指標でランキングを確認できます
          </p>
        </div>
      </div>

      <div className="container py-8">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-border">
          {(["sakibarai", "credit_card"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${category === cat
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              {cat === "sakibarai" ? "先払い買取" : "クレジットカード現金化"}
            </button>
          ))}
        </div>

        {/* 特集ランキングカルーセル */}
        {rankingPages.length > 0 && (
          <div className="mb-10">
            <h2 className="font-serif text-xl font-bold text-foreground mb-5 flex items-center gap-2">
              <Star className="w-5 h-5 text-gold" />
              特集ランキング
            </h2>

            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={0}
              slidesPerView={1}
              navigation
              pagination={{ clickable: true }}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false,
              }}
              loop={true}
              className="ranking-carousel"
            >
              {rankingPages.map((page) => (
                <SwiperSlide key={page.id}>
                  <Link href={`/ranking/${page.slug}`}>
                    <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary transition-colors cursor-pointer h-full">
                      {page.eyeCatchImage && (
                        <div className="aspect-video w-full overflow-hidden bg-muted">
                          <img
                            src={page.eyeCatchImage}
                            alt={page.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <h3 className="font-semibold text-foreground mb-2">{page.title}</h3>
                        {page.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {page.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        {/* Sort（手動ランキングなしの場合のみ） */}
        {!hasManualRanking && (
          <div className="flex items-center gap-2 bg-card border border-border rounded-xl p-1 mb-8 w-fit">
            <ArrowUpDown className="w-4 h-4 text-muted-foreground ml-2" />
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSortKey(opt.value)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sortKey === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* TOP5 */}
            {top5.length > 0 && (
              <div className="mb-10">
                <h2 className="font-serif text-xl font-bold text-foreground mb-8 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-gold" />
                  TOP 5
                </h2>

                {/* 1位 */}
                {top5[0] && (
                  <div className="relative mb-6">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <div className="bg-amber-500 text-white text-base font-bold px-8 py-1.5 rounded-full shadow-lg tracking-wide">
                        1 位
                      </div>
                    </div>
                    <div className="ring-2 ring-amber-400 shadow-xl rounded-xl overflow-hidden max-w-lg mx-auto mt-4">
                      <ProviderCard provider={top5[0]} rank={1} />
                    </div>
                  </div>
                )}

                {/* 2〜3位 */}
                {top5.slice(1, 3).length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-2">
                    {top5.slice(1, 3).map((p, i) => (
                      <div key={p.id} className="relative mt-3">
                        <div className="absolute -top-3 left-4 z-10">
                          <div className={`${RANK_COLORS[i + 1]} text-sm font-bold px-4 py-1 rounded-full shadow`}>
                            {i + 2} 位
                          </div>
                        </div>
                        <div className="rounded-xl overflow-hidden">
                          <ProviderCard provider={p} rank={i + 2} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4〜5位 */}
                {top5.slice(3).length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    {top5.slice(3).map((p, i) => (
                      <div key={p.id} className="relative mt-3">
                        <div className="absolute -top-3 left-4 z-10">
                          <div className={`${RANK_COLORS[i + 3]} text-sm font-bold px-4 py-1 rounded-full shadow`}>
                            {i + 4} 位
                          </div>
                        </div>
                        <div className="rounded-xl overflow-hidden">
                          <ProviderCard provider={p} rank={i + 4} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 6位以下 */}
            {rest.length > 0 && (
              <div>
                <h2 className="font-serif text-xl font-bold text-foreground mb-5">6位以下</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {rest.map((p, i) => (
                    <ProviderCard key={p.id} provider={p} rank={i + 6} />
                  ))}
                </div>
              </div>
            )}

            {sorted.length === 0 && (
              <div className="text-center py-20">
                <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">業者が見つかりませんでした</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}