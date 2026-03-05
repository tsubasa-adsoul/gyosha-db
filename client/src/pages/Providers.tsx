import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import ProviderCard from "@/components/ProviderCard";

type Category = "all" | "sakibarai" | "credit_card";
type SortKey = "score" | "exchangeRate" | "reviewCount" | "name";

export default function Providers() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialQ = params.get("q") ?? "";
  const initialCat = (params.get("category") as Category) ?? "all";

  const [search, setSearch] = useState(initialQ);
  const [category, setCategory] = useState<Category>(initialCat);
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [showFilters, setShowFilters] = useState(false);

  const { data: providers = [], isLoading } = trpc.providers.list.useQuery({
    category: category === "all" ? undefined : category,
    search: search || undefined,
  });

  const sorted = [...providers].sort((a, b) => {
    if (sortKey === "score") return parseFloat(b.score ?? "0") - parseFloat(a.score ?? "0");
    if (sortKey === "exchangeRate") return parseFloat(b.maxExchangeRate ?? "0") - parseFloat(a.maxExchangeRate ?? "0");
    if (sortKey === "reviewCount") return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    if (sortKey === "name") return a.name.localeCompare(b.name, "ja");
    return 0;
  });

  const categories: { value: Category; label: string; count: number }[] = [
    { value: "all", label: "すべて", count: providers.length },
    { value: "sakibarai", label: "先払い買取", count: providers.filter((p) => p.category === "sakibarai").length },
    { value: "credit_card", label: "クレジットカード現金化", count: providers.filter((p) => p.category === "credit_card").length },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="bg-card border-b border-border py-8">
        <div className="container">
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-1">業者一覧</h1>
          <p className="text-muted-foreground text-sm">先払い買取・クレジットカード現金化業者を検索・比較</p>
        </div>
      </div>

      <div className="container py-8">
        {/* Search & Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="業者名・エリアで検索..."
              className="pl-10"
            />
            {search && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setSearch("")}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            className="gap-2 shrink-0"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            絞り込み
          </Button>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="bg-card border border-border rounded-xl p-4 mb-6">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-2 block font-medium">並び替え</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "score" as SortKey, label: "スコア順" },
                    { value: "exchangeRate" as SortKey, label: "換金率順" },
                    { value: "reviewCount" as SortKey, label: "口コミ数順" },
                    { value: "name" as SortKey, label: "名前順" },
                  ].map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setSortKey(s.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        sortKey === s.value
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                category === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/50"
              }`}
            >
              {cat.label}
              <Badge
                variant={category === cat.value ? "secondary" : "outline"}
                className="text-xs px-1.5 py-0"
              >
                {cat.count}
              </Badge>
            </button>
          ))}
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20">
            <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">業者が見つかりませんでした</h3>
            <p className="text-muted-foreground text-sm mb-4">検索条件を変更してお試しください。</p>
            <Button variant="outline" onClick={() => { setSearch(""); setCategory("all"); }}>
              条件をリセット
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{sorted.length}</span>件の業者
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sorted.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
