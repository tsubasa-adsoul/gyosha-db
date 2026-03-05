import { Link } from "wouter";
import { ExternalLink, Clock, Zap, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import type { Provider } from "../../../drizzle/schema";

interface ProviderCardProps {
  provider: Provider;
  rank?: number;
}

function CategoryBadge({ category }: { category: string }) {
  if (category === "sakibarai") {
    return <span className="badge-sakibarai">先払い買取</span>;
  }
  return <span className="badge-credit">クレジットカード現金化</span>;
}

function ScoreDisplay({ score }: { score: string | null }) {
  if (!score) return null;
  const num = parseFloat(score);
  const pct = Math.min(100, (num / 100) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, var(--gold-dark), var(--gold))",
          }}
        />
      </div>
      <span className="text-sm font-semibold text-gold">{num}</span>
    </div>
  );
}

export default function ProviderCard({ provider, rank }: ProviderCardProps) {
  const recordClick = trpc.providers.recordClick.useMutation();
  const features: string[] = provider.features
    ? (() => {
      try {
        return JSON.parse(provider.features);
      } catch {
        return provider.features.split(',').map(f => f.trim());
      }
    })()
    : [];

  const handleOfficialClick = (e: React.MouseEvent) => {
    e.preventDefault();
    recordClick.mutate({ providerId: provider.id });
    if (provider.officialUrl) {
      window.open(provider.officialUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="group bg-card border border-border rounded-xl overflow-hidden card-hover shadow-sm">
      {/* Eye Catch Image */}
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
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3">
            {rank && (
              <div
                className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white"
                style={{
                  background:
                    rank === 1
                      ? "linear-gradient(135deg, #b8860b, #daa520)"
                      : rank === 2
                        ? "linear-gradient(135deg, #888, #aaa)"
                        : rank === 3
                          ? "linear-gradient(135deg, #a0522d, #cd853f)"
                          : "linear-gradient(135deg, var(--gold-dark), var(--gold))",
                }}
              >
                {rank}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-foreground text-base leading-tight group-hover:text-primary transition-colors">
                {provider.name}
              </h3>
              <div className="mt-1">
                <CategoryBadge category={provider.category} />
              </div>
            </div>
          </div>
          {provider.score && (
            <div className="shrink-0 text-right">
              <div className="text-xs text-muted-foreground">スコア</div>
              <div className="text-lg font-bold text-gold">{parseFloat(provider.score).toFixed(1)}</div>
            </div>
          )}
        </div>




        {/* Score bar */}
        {provider.score && (
          <div className="mb-3">
            <ScoreDisplay score={provider.score} />
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {(provider.minExchangeRate || provider.maxExchangeRate) && (
            <div className="flex items-center gap-1.5 text-sm">
              <TrendingUp className="w-3.5 h-3.5 text-gold shrink-0" />
              <span className="text-muted-foreground text-xs">換金率</span>
              <span className="font-medium text-foreground text-xs">
                {provider.minExchangeRate && provider.maxExchangeRate
                  ? `${provider.minExchangeRate}〜${provider.maxExchangeRate}%`
                  : provider.maxExchangeRate
                    ? `最大${provider.maxExchangeRate}%`
                    : `${provider.minExchangeRate}%〜`}
              </span>
            </div>
          )}
          {provider.transferSpeed && (
            <div className="flex items-center gap-1.5 text-sm">
              <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="text-muted-foreground text-xs">振込</span>
              <span className="font-medium text-foreground text-xs">{provider.transferSpeed}</span>
            </div>
          )}
          {provider.businessHours && (
            <div className="flex items-center gap-1.5 text-sm col-span-2">
              <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="text-muted-foreground text-xs">営業</span>
              <span className="font-medium text-foreground text-xs">{provider.businessHours}</span>
            </div>
          )}
        </div>

        {/* Features */}
        {features.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {features.slice(0, 4).map((f) => (
              <Badge key={f} variant="secondary" className="text-xs px-2 py-0.5">
                {f}
              </Badge>
            ))}
            {features.length > 4 && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                +{features.length - 4}
              </Badge>
            )}
          </div>
        )}


        {/* Supported Apps Icons */}
        {provider.supportedApps && (() => {
          try {
            const apps: string[] = JSON.parse(provider.supportedApps);
            if (apps.length === 0) return null;

            // 日本語名 → アイコンファイル名のマッピング
            const ICON_MAP: Record<string, string> = {
              // カード
              'visa': 'visa',
              'mastercard': 'mastercard',
              'jcb': 'jcb',
              'amex': 'amex',
              'diners': 'diners',
              // 後払いアプリ（アイコンあり）
              'merpay': 'merpay',
              'メルペイスマートマネー': 'merpay',
              'paidy': 'paidy',
              'Paidy': 'paidy',
              'paypay': 'paypay',
              'PayPay': 'paypay',
              'vandle': 'vandle',
              'バンドルカード': 'vandle',
              'kyash': 'kyash',
              'Kyash': 'kyash',
              'bankit': 'bankit',
              'BANKIT': 'bankit',
              'ultra': 'ultra',
              'b43': 'b43',
              'B/43': 'b43',
              'atone': 'atone',
              'wide': 'wide',
              // キャリア
              'au': 'au',
              'au PAY': 'au',
              'docomo': 'docomo',
              'd払い': 'docomo',
              'softbank': 'softbank',
            };

            // アイコンがあるもののみフィルター
            const iconApps = apps.filter(app => ICON_MAP[app]);
            // アイコンがないもの（テキスト表示用）
            const textApps = apps.filter(app => !ICON_MAP[app]);

            return (
              <div className="mb-3">
                {/* アイコン表示 */}
                {iconApps.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {iconApps.map((app) => (
                      <img
                        key={app}
                        src={`/icons/${ICON_MAP[app]}.png`}
                        alt={app}
                        title={app}
                        className="w-6 h-6 object-contain rounded"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ))}
                  </div>
                )}

                {/* テキスト表示（ZOZOつけ払いなど） */}
                {textApps.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {textApps.map((app) => (
                      <Badge key={app} variant="secondary" className="text-xs px-2 py-0.5">
                        {app}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            );
          } catch {
            return null;
          }
        })()}


        {/* Description */}
        {provider.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{provider.description}</p>
        )}

        {/* Review count */}
        {(provider.reviewCount ?? 0) > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <Star className="w-3.5 h-3.5 text-gold fill-gold" />
            <span className="text-xs text-muted-foreground">口コミ {provider.reviewCount}件</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-border">
          <Link href={`/providers/${provider.slug}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full text-xs">
              詳細を見る
            </Button>
          </Link>
          {provider.showOfficialButton && provider.officialUrl && (
            <Button
              size="sm"
              className="flex-1 gap-1 text-xs bg-red-600 text-white hover:bg-red-700"
              onClick={handleOfficialClick}
            >
              <ExternalLink className="w-3 h-3" />
              申し込む
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
