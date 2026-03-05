import { useEffect } from "react";
import { useParams, Link } from "wouter";
import {
  ExternalLink, MapPin, Phone, Clock, Zap, TrendingUp,
  Star, ArrowLeft, Globe, Calendar, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Comments5chSection } from "@/components/Comments5chSection";
import { trpc } from "@/lib/trpc";

function CategoryBadge({ category }: { category: string }) {
  if (category === "sakibarai") return <span className="badge-sakibarai">先払い買取</span>;
  return <span className="badge-credit">クレジットカード現金化</span>;
}

function ScoreCircle({ score }: { score: string | null }) {
  if (!score) return null;
  const num = parseFloat(score);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(100, num);
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius} fill="none"
          stroke="var(--gold)" strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="-mt-16 text-center">
        <div className="text-2xl font-bold text-gold">{num.toFixed(1)}</div>
        <div className="text-xs text-muted-foreground">スコア</div>
      </div>
    </div>
  );
}

export default function ProviderDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: provider, isLoading, error } = trpc.providers.bySlug.useQuery({ slug: slug ?? "" });
  const recordClick = trpc.providers.recordClick.useMutation();
  const recordClickRec = trpc.providers.recordClick.useMutation();

  const { data: clickStats } = trpc.clickStats.byProvider.useQuery(
    { providerId: provider?.id ?? 0 },
    { enabled: !!provider?.id }
  );

  const { data: comments = [] } = trpc.comments.byProvider.useQuery(
    { providerId: provider?.id ?? 0 },
    { enabled: !!provider?.id }
  );

  // 代替おすすめ業者
  const { data: recommendedProvider } = trpc.providers.byId.useQuery(
    { id: (provider as any)?.recommendedProviderId ?? 0 },
    { enabled: !!(provider as any)?.recommendedProviderId }
  );

  useEffect(() => {
    if (!provider) return;
    const title = `${provider.name} | 業者DB - 先払い買取・現金化業者比較`;
    const desc = provider.description
      ? provider.description.slice(0, 150)
      : `${provider.name}の換金率・営業時間・口コミ・スコアなど詳細情報。業者DBで比較。`;

    document.title = title;

    const setMeta = (name: string, content: string, prop = false) => {
      const attr = prop ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, name); document.head.appendChild(el); }
      el.setAttribute("content", content);
    };

    setMeta("description", desc);
    setMeta("og:title", title, true);
    setMeta("og:description", desc, true);
    setMeta("og:type", "website", true);
    setMeta("og:url", window.location.href, true);
    setMeta("twitter:card", "summary");
    setMeta("twitter:title", title);
    setMeta("twitter:description", desc);

    return () => {
      document.title = "業者DB - 先払い買取・現金化業者比較サイト";
    };
  }, [provider]);

  const handleOfficialClick = () => {
    if (!provider) return;
    recordClick.mutate({ providerId: provider.id });
    if (provider.officialUrl) window.open(provider.officialUrl, "_blank", "noopener,noreferrer");
  };

  const handleRecommendedClick = () => {
    if (!recommendedProvider) return;
    recordClickRec.mutate({ providerId: recommendedProvider.id });
    const url = (recommendedProvider as any).affiliateUrl || recommendedProvider.officialUrl;
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const features: string[] = provider?.features ? JSON.parse(provider.features) : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-48" />
            <div className="h-64 bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-2">業者が見つかりません</h2>
          <p className="text-muted-foreground mb-4">指定された業者は存在しないか、削除された可能性があります。</p>
          <Link href="/providers"><Button>業者一覧に戻る</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="bg-card border-b border-border py-3">
        <div className="container">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">ホーム</Link>
            <span>/</span>
            <Link href="/providers" className="hover:text-foreground transition-colors">業者一覧</Link>
            <span>/</span>
            <span className="text-foreground font-medium">{provider.name}</span>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <Link href="/providers">
          <Button variant="ghost" size="sm" className="gap-2 mb-6 -ml-2">
            <ArrowLeft className="w-4 h-4" />
            業者一覧に戻る
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {provider.eyeCatchImage && (
              <div className="w-full h-56 overflow-hidden rounded-xl bg-muted">
                <img
                  src={provider.eyeCatchImage}
                  alt={provider.name}
                  className="w-full h-full object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
            )}

            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="mb-2">
                    <CategoryBadge category={provider.category} />
                  </div>
                  <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground">{provider.name}</h1>
                  {provider.foundedYear && (
                    <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>創業 {provider.foundedYear}</span>
                    </div>
                  )}
                </div>
                {provider.score != null && <ScoreCircle score={String(provider.score)} />}
              </div>

              {(provider.reviewCount ?? 0) > 0 && (
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.round((provider.score ?? 0) / 20) ? "text-gold fill-gold" : "text-muted"}`} />
                  ))}
                  <span className="font-semibold text-gold">{(provider.score ?? 0).toFixed(1)}</span>
                </div>
              )}
            </div>

            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gold" />
                サービス詳細
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {(provider.minExchangeRate || provider.maxExchangeRate) && (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="text-xs text-muted-foreground mb-1">換金率</div>
                    <div className="font-bold text-foreground text-lg">
                      {provider.minExchangeRate && provider.maxExchangeRate
                        ? `${provider.minExchangeRate}〜${provider.maxExchangeRate}%`
                        : provider.maxExchangeRate
                          ? `最大 ${provider.maxExchangeRate}%`
                          : `${provider.minExchangeRate}%〜`}
                    </div>
                  </div>
                )}
                {provider.transferSpeed && (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="text-xs text-muted-foreground mb-1">振込スピード</div>
                    <div className="font-bold text-foreground text-lg flex items-center gap-1">
                      <Zap className="w-4 h-4 text-amber-500" />
                      {provider.transferSpeed}
                    </div>
                  </div>
                )}
                {provider.limitMin && (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="text-xs text-muted-foreground mb-1">最低利用額</div>
                    <div className="font-bold text-foreground">{provider.limitMin}</div>
                  </div>
                )}
                {provider.limitMax && (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="text-xs text-muted-foreground mb-1">最大利用額</div>
                    <div className="font-bold text-foreground">{provider.limitMax}</div>
                  </div>
                )}
              </div>
            </div>

            {features.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gold" />
                  特徴・サービス
                </h2>
                <div className="flex flex-wrap gap-2">
                  {features.map((f) => (
                    <Badge key={f} variant="secondary" className="px-3 py-1">{f}</Badge>
                  ))}
                </div>
              </div>
            )}

            {provider.supportedApps && (() => {
              try {
                const apps: string[] = JSON.parse(provider.supportedApps);
                if (apps.length === 0) return null;

                const ICON_APPS: Record<string, string[]> = {
                  card: ["visa", "mastercard", "jcb", "amex", "diners"],
                  app: ["merpay", "paidy", "paypay", "vandle", "kyash", "bankit", "ultra", "b43", "atone", "wide"],
                  carrier: ["au", "docomo", "softbank"],
                };

                // アイコンありのアプリ
                const iconApps = [...ICON_APPS.card, ...ICON_APPS.app, ...ICON_APPS.carrier];
                const matchedIconApps = apps.filter(app => iconApps.includes(app.toLowerCase()));

                // アイコンなし（テキスト表示）のアプリ
                const textApps = apps.filter(app => !iconApps.includes(app.toLowerCase()));

                return (
                  <div className="bg-card border border-border rounded-xl p-6">
                    <h2 className="font-semibold text-foreground mb-4">対応アプリ・カード・キャリア</h2>
                    <div className="space-y-4">
                      {/* アイコン表示 */}
                      {Object.entries(ICON_APPS).map(([groupKey, items]) => {
                        const matched = items.filter(item => matchedIconApps.includes(item));
                        if (matched.length === 0) return null;
                        const label = groupKey === 'card' ? '対応カード' : groupKey === 'carrier' ? '対応キャリア' : '対応アプリ';
                        return (
                          <div key={groupKey}>
                            <div className="text-xs text-muted-foreground font-medium mb-2">{label}</div>
                            <div className="flex flex-wrap gap-3">
                              {matched.map((app) => (
                                <div key={app} className="flex flex-col items-center gap-1">
                                  <img src={`/icons/${app}.png`} alt={app} title={app} className="w-10 h-10 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                  <span className="text-xs text-muted-foreground">{app}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      {/* テキスト表示（アイコンなし） */}
                      {textApps.length > 0 && (
                        <div>
                          <div className="text-xs text-muted-foreground font-medium mb-2">対応後払いアプリ</div>
                          <div className="flex flex-wrap gap-2">
                            {textApps.map((app) => (
                              <Badge key={app} variant="secondary" className="px-3 py-1 text-xs">
                                {app}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              } catch { return null; }
            })()}

            
            {provider.tableData && (() => {
              try {
                const tableData = JSON.parse(provider.tableData);
                const entries = Object.entries(tableData);
                if (entries.length === 0) return null;
                return (
                  <div className="bg-card border border-border rounded-xl p-6">
                    <h2 className="font-semibold text-foreground mb-4">サービス詳細情報</h2>
                    <div className="divide-y divide-border">
                      {entries.map(([key, value]) => (
                        <div key={key} className="flex gap-3 py-2.5 text-sm">
                          <div className="text-muted-foreground font-medium shrink-0 w-36">{key}</div>
                          <div className="text-foreground">{String(value)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              } catch { return null; }
            })()}

            {provider.companyInfo && (() => {
              try {
                const companyInfo = JSON.parse(provider.companyInfo);
                const entries = Object.entries(companyInfo);
                if (entries.length === 0) return null;
                return (
                  <div className="bg-card border border-border rounded-xl p-6">
                    <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-gold" />
                      運営会社情報
                    </h2>
                    <div className="space-y-3 text-sm">
                      {entries.map(([key, value]) => (
                        <div key={key} className="flex gap-3">
                          <div className="text-muted-foreground font-medium shrink-0 w-28">{key}</div>
                          <div className="text-foreground">{String(value)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              } catch { return null; }
            })()}

            {provider.id && (
              <Comments5chSection
                providerId={provider.id}
                comments={comments as any}
                category={provider.category}
              />
            )}

            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="font-semibold text-foreground mb-4">連絡先・所在地</h2>
              <div className="space-y-3">
                {provider.address && (
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <span className="text-foreground">{provider.address}</span>
                  </div>
                )}
                {provider.tel && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                    <a href={`tel:${provider.tel}`} className="text-primary hover:underline">{provider.tel}</a>
                  </div>
                )}
                {provider.businessHours && (
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-foreground">{provider.businessHours}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-6 sticky top-20">
              <h3 className="font-semibold text-foreground mb-1">{provider.name}</h3>
              <p className="text-xs text-muted-foreground mb-4">公式サイトで詳細を確認</p>

              {provider.showOfficialButton && provider.officialUrl ? (
                <Button
                  className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 mb-3"
                  onClick={handleOfficialClick}
                >
                  <ExternalLink className="w-4 h-4" />
                  公式サイトへ
                </Button>
              ) : recommendedProvider ? (
                <div className="space-y-3 mb-3">
                  <div className="w-full py-3 px-4 rounded-lg bg-muted text-muted-foreground text-xs text-center">
                    この業者の公式サイトは非公開です
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="text-xs text-amber-700 font-medium mb-2">代わりにこちらがおすすめ</div>
                    <div className="text-sm font-semibold text-foreground mb-2">{recommendedProvider.name}</div>
                    <Button
                      className="w-full gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm"
                      onClick={handleRecommendedClick}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {recommendedProvider.name}の公式サイトへ
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="w-full py-3 px-4 rounded-lg bg-muted text-muted-foreground text-sm text-center mb-3">
                  公式サイトリンク非公開
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-border space-y-2">
                {provider.score && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">総合スコア</span>
                    <span className="font-semibold text-gold">{(provider.score ?? 0).toFixed(1)}</span>
                  </div>
                )}
                {(provider.reviewCount ?? 0) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">口コミ数</span>
                    <span className="font-semibold text-foreground">{provider.reviewCount}件</span>
                  </div>
                )}
                {provider.category && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">カテゴリ</span>
                    <CategoryBadge category={provider.category} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}