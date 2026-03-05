import { useState } from "react";
import { Link } from "wouter";
import {
  BarChart3, ExternalLink, Eye, EyeOff, TrendingUp,
  RefreshCw, Shield, Users, MousePointerClick, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<"providers" | "stats">("providers");

  const { data: providers = [], isLoading: providersLoading } = trpc.providers.listAll.useQuery();
  const { data: clickStats = [], isLoading: statsLoading } = trpc.clickStats.all.useQuery();

  const toggleButton = trpc.providers.toggleButton.useMutation({
    onSuccess: () => {
      utils.providers.listAll.invalidate();
      toast.success("更新しました");
    },
    onError: () => toast.error("更新に失敗しました"),
  });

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

  // Merge click stats with providers
  const statsMap = new Map(clickStats.map((s) => [s.providerId, s]));
  const providersWithStats = providers.map((p) => ({
    ...p,
    stats: statsMap.get(p.id) ?? { totalClicks: 0, todayClicks: 0, weekClicks: 0 },
  }));

  const totalClicks = clickStats.reduce((sum, s) => sum + (s.totalClicks ?? 0), 0);
  const todayClicks = clickStats.reduce((sum, s) => sum + (s.todayClicks ?? 0), 0);
  const weekClicks = clickStats.reduce((sum, s) => sum + (s.weekClicks ?? 0), 0);
  const activeProviders = providers.filter((p) => p.isActive).length;

  // Chart data (top 10 by clicks)
  const chartData = [...providersWithStats]
    .sort((a, b) => (b.stats.totalClicks ?? 0) - (a.stats.totalClicks ?? 0))
    .slice(0, 10)
    .map((p) => ({
      name: p.name.length > 10 ? p.name.slice(0, 10) + "…" : p.name,
      clicks: p.stats.totalClicks ?? 0,
      today: p.stats.todayClicks ?? 0,
    }));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
            <h1 className="font-serif text-xl font-bold">管理ダッシュボード</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">管理者</Badge>
            <span className="text-sm text-sidebar-foreground/70">{user?.name}</span>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Stats overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "掲載業者数", value: providers.length, icon: <Users className="w-5 h-5" />, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "有効業者数", value: activeProviders, icon: <Eye className="w-5 h-5" />, color: "text-green-600", bg: "bg-green-50" },
            { label: "総クリック数", value: totalClicks, icon: <MousePointerClick className="w-5 h-5" />, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "今日のクリック", value: todayClicks, icon: <TrendingUp className="w-5 h-5" />, color: "text-purple-600", bg: "bg-purple-50" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-xl p-5">
              <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                {stat.icon}
              </div>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab("providers")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === "providers"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" />
            業者管理
          </button>
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === "stats"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            クリック率分析
          </button>
        </div>

        {/* Providers tab */}
        {activeTab === "providers" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                公式サイトボタンの表示/非表示をワンクリックで切り替えられます
              </p>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => utils.providers.listAll.invalidate()}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                更新
              </Button>
            </div>

            {providersLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-secondary/50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">業者名</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">カテゴリ</th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">公式ボタン</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">総クリック</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">今日</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">今週</th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providersWithStats.map((p, i) => (
                        <tr
                          key={p.id}
                          className={`border-b border-border last:border-0 hover:bg-secondary/30 transition-colors ${
                            !p.isActive ? "opacity-50" : ""
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Link href={`/providers/${p.slug}`} className="font-medium text-foreground hover:text-primary transition-colors text-sm">
                                {p.name}
                              </Link>
                              {p.officialUrl && (
                                <a href={p.officialUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {p.category === "sakibarai" ? (
                              <span className="badge-sakibarai">先払い買取</span>
                            ) : (
                              <span className="badge-credit">現金化</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {p.showOfficialButton ? (
                                <Eye className="w-3.5 h-3.5 text-green-600" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
                              )}
                              <Switch
                                checked={p.showOfficialButton}
                                onCheckedChange={(checked) =>
                                  toggleButton.mutate({ id: p.id, show: checked })
                                }
                                disabled={toggleButton.isPending}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="font-semibold text-foreground text-sm">
                              {(p.stats.totalClicks ?? 0).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-sm text-muted-foreground">{p.stats.todayClicks ?? 0}</span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-sm text-muted-foreground">{p.stats.weekClicks ?? 0}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge variant={p.isActive ? "default" : "secondary"} className="text-xs">
                              {p.isActive ? "有効" : "無効"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stats tab */}
        {activeTab === "stats" && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "総クリック数（累計）", value: totalClicks.toLocaleString(), desc: "全業者の公式サイトクリック合計" },
                { label: "今日のクリック数", value: todayClicks.toLocaleString(), desc: "本日の公式サイトクリック合計" },
                { label: "今週のクリック数", value: weekClicks.toLocaleString(), desc: "過去7日間のクリック合計" },
              ].map((item) => (
                <div key={item.label} className="bg-card border border-border rounded-xl p-5">
                  <div className="text-3xl font-bold text-foreground mb-1">{item.value}</div>
                  <div className="text-sm font-medium text-foreground mb-0.5">{item.label}</div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>

            {/* Chart */}
            {chartData.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-gold" />
                  業者別クリック数 TOP10
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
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
                          fontSize: "12px",
                        }}
                        labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                      />
                      <Bar dataKey="clicks" name="総クリック" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={index === 0 ? "var(--gold)" : index === 1 ? "#aaa" : index === 2 ? "#cd853f" : "var(--primary)"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Detailed table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h3 className="font-semibold text-foreground">業者別クリック詳細</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-secondary/50">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">順位</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">業者名</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">総クリック</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">今日</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">今週</th>
                      <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">割合</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...providersWithStats]
                      .sort((a, b) => (b.stats.totalClicks ?? 0) - (a.stats.totalClicks ?? 0))
                      .map((p, i) => {
                        const pct = totalClicks > 0 ? ((p.stats.totalClicks ?? 0) / totalClicks) * 100 : 0;
                        return (
                          <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                            <td className="px-4 py-3 text-sm text-muted-foreground font-medium">{i + 1}</td>
                            <td className="px-4 py-3">
                              <Link href={`/providers/${p.slug}`} className="text-sm font-medium text-foreground hover:text-primary">
                                {p.name}
                              </Link>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-foreground text-sm">
                              {(p.stats.totalClicks ?? 0).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-muted-foreground">
                              {p.stats.todayClicks ?? 0}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-muted-foreground">
                              {p.stats.weekClicks ?? 0}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${pct}%`,
                                      background: "linear-gradient(90deg, var(--gold-dark), var(--gold))",
                                    }}
                                  />
                                </div>
                                <span className="text-xs text-muted-foreground w-10 text-right">
                                  {pct.toFixed(1)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
