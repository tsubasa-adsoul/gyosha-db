import { useMemo } from "react";
import { Link } from "wouter";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, ScatterChart, Scatter, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, LineChart, Line
} from "recharts";
import { trpc } from "@/lib/trpc";
import { TrendingUp, BarChart3, PieChart as PieIcon, Activity, Download, Share2, ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

const COLORS = [
  "var(--gold)", "#4ade80", "#60a5fa", "#f87171", "#a78bfa",
  "#fb923c", "#34d399", "#f472b6", "#38bdf8", "#facc15"
];

const CATEGORY_COLORS: Record<string, string> = {
  sakibarai: "#4ade80",
  credit_card: "#60a5fa",
};

export default function Report() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-bold text-foreground mb-2">アクセス制限</h2>
          <p className="text-muted-foreground mb-4">管理者のみアクセスできます。</p>
          <Link href="/"><Button>ホームに戻る</Button></Link>
        </div>
      </div>
    );
  }

  const { data: providers = [], isLoading } = trpc.providers.list.useQuery({});

  const categoryData = useMemo(() => {
    const sakibarai = providers.filter((p) => p.category === "sakibarai").length;
    const credit = providers.filter((p) => p.category === "credit_card").length;
    return [
      { name: "先払い買取", value: sakibarai, color: CATEGORY_COLORS.sakibarai },
      { name: "クレジットカード現金化", value: credit, color: CATEGORY_COLORS.credit_card },
    ];
  }, [providers]);

  const exchangeRateData = useMemo(() => {
    return providers
      .filter((p) => p.maxExchangeRate)
      .map((p) => ({
        name: p.name.length > 8 ? p.name.slice(0, 8) + "…" : p.name,
        maxRate: parseFloat(p.maxExchangeRate ?? "0"),
        minRate: parseFloat(p.minExchangeRate ?? "0"),
        category: p.category,
      }))
      .sort((a, b) => b.maxRate - a.maxRate)
      .slice(0, 12);
  }, [providers]);

  const scoreData = useMemo(() => {
    return providers
      .filter((p) => p.score)
      .map((p) => ({
        name: p.name.length > 8 ? p.name.slice(0, 8) + "…" : p.name,
        score: parseFloat(p.score ?? "0"),
        reviews: p.reviewCount ?? 0,
        category: p.category,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [providers]);

  const transferSpeedData = useMemo(() => {
    const counts: Record<string, number> = {};
    providers.forEach((p) => {
      if (p.transferSpeed) {
        counts[p.transferSpeed] = (counts[p.transferSpeed] ?? 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [providers]);

  const rateDistribution = useMemo(() => {
    const ranges = [
      { label: "〜80%", min: 0, max: 80 },
      { label: "80〜85%", min: 80, max: 85 },
      { label: "85〜90%", min: 85, max: 90 },
      { label: "90〜95%", min: 90, max: 95 },
      { label: "95%〜", min: 95, max: 100 },
    ];
    return ranges.map((r) => ({
      label: r.label,
      count: providers.filter((p) => {
        const rate = parseFloat(p.maxExchangeRate ?? "0");
        return rate >= r.min && rate < r.max;
      }).length,
    }));
  }, [providers]);

  const radarData = useMemo(() => {
    const top5 = providers
      .filter((p) => p.score)
      .sort((a, b) => parseFloat(b.score ?? "0") - parseFloat(a.score ?? "0"))
      .slice(0, 5);

    return [
      {
        subject: "換金率",
        A: top5[0] ? parseFloat(top5[0].maxExchangeRate ?? "0") : 0,
        B: top5[1] ? parseFloat(top5[1].maxExchangeRate ?? "0") : 0,
        fullMark: 100,
      },
      {
        subject: "スコア",
        A: top5[0] ? parseFloat(top5[0].score ?? "0") * 20 : 0,
        B: top5[1] ? parseFloat(top5[1].score ?? "0") * 20 : 0,
        fullMark: 100,
      },
      {
        subject: "口コミ数",
        A: top5[0] ? Math.min((top5[0].reviewCount ?? 0) * 5, 100) : 0,
        B: top5[1] ? Math.min((top5[1].reviewCount ?? 0) * 5, 100) : 0,
        fullMark: 100,
      },
    ];
  }, [providers]);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-sidebar text-sidebar-foreground border-b border-sidebar-border py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-sidebar-foreground hover:bg-sidebar-accent">
                <ArrowLeft className="w-4 h-4" />
                サイトへ
              </Button>
            </Link>
            <div className="w-px h-6 bg-sidebar-border" />
            <h1 className="font-serif text-xl font-bold">分析レポート</h1>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-gold" />
              カテゴリ別分布
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gold" />
              換金率分布
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rateDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="count" fill="var(--gold)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-gold" />
              業者別換金率 TOP12
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={exchangeRateData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    angle={-35}
                    textAnchor="end"
                    height={70}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="maxRate" fill="var(--gold)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-gold" />
              業者別スコア TOP10
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    type="number"
                    dataKey="score"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="reviews"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Scatter name="先払い買取" data={scoreData.filter((d) => d.category === "sakibarai")} fill="#4ade80" />
                  <Scatter name="現金化" data={scoreData.filter((d) => d.category === "credit_card")} fill="#60a5fa" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
