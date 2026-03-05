import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Star, TrendingUp, Zap, Calendar, CheckCircle, Tag } from 'lucide-react';
import ProviderCard from '@/components/ProviderCard';

type Category = 'sakibarai' | 'credit_card';

export default function ProvidersAdvanced() {
  const [category, setCategory] = useState<Category>('credit_card');
  const [filters, setFilters] = useState({
    apps: [] as string[],
    priorities: [] as string[],
    affiliations: [] as string[],
    searchQuery: '',
  });

  const { data: providers = [], isLoading } = trpc.providers.list.useQuery({
    category: category,
  });

  const CARD_APPS = ['visa', 'mastercard', 'jcb', 'amex', 'diners'];
  const POSTPAY_APPS = ['merpay', 'paidy', 'paypay', 'vandle', 'kyash', 'bankit', 'ultra', 'b43', 'atone', 'wide'];
  const CARRIER_APPS = ['au', 'docomo', 'softbank'];
  // アイコンなしの後払いアプリ（ZOZOつけ払いなど）
  const TEXT_ONLY_APPS = ['ZOZOつけ払い', 'NP後払い', 'GMO後払い', 'ニッセン後払い', 'AFTEE', 'ミライバライ'];

  const creditCardGroups = [
    { label: 'クレジットカード', items: CARD_APPS, hasIcon: true },
    { label: '後払いアプリ', items: POSTPAY_APPS, hasIcon: true },
    { label: 'キャリア決済', items: CARRIER_APPS, hasIcon: true },
    { label: 'その他後払い', items: TEXT_ONLY_APPS, hasIcon: false },
  ];

  const sakibaraiAffiliations = [
    { id: 'スマート系列', label: 'スマート系列' },
    { id: 'アトペイ系列', label: 'アトペイ系列' },
    { id: '御三家系列', label: '御三家系列' },
    { id: 'ツール系列', label: 'ツール系列' },
    { id: '独立系', label: '独立系' },
  ];

  const sakibaraiPriorities = [
    { id: 'web_complete', label: 'WEB・LINE完結' },
    { id: 'no_screening', label: '審査なし' },
    { id: 'hours_24', label: '24時間営業' },
  ];

  const creditCardPriorities = [
    { id: 'same_day', label: '即日対応' },
    { id: 'weekend', label: '土日祝営業' },
    { id: 'no_card_accident', label: 'カード事故なし' },
  ];

  const filteredProviders = useMemo(() => {
    let result = providers.filter((p) => {
      // テキスト検索
      if (filters.searchQuery && !p.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false;
      }

      // 系列フィルター
      if (filters.affiliations.length > 0 && !filters.affiliations.includes(p.affiliationTag || '')) {
        return false;
      }

      // アプリ/カードフィルター（現金化）
      if (filters.apps.length > 0) {
        const providerApps: string[] = p.supportedApps ? JSON.parse(p.supportedApps) : [];
        if (!filters.apps.some((app) => providerApps.includes(app))) {
          return false;
        }
      }

      // 重視することフィルター
      if (filters.priorities.length > 0) {
        const hours = (p.businessHours || '').toLowerCase();
        const transferSpeed = (p.transferSpeed || '').toLowerCase();
        const tableData = p.tableData ? JSON.parse(p.tableData) : {};
        const applyMethod = (tableData['申込み方法'] || '').toLowerCase();
        const screening = (tableData['審査'] || '').toLowerCase();
        const receptionHours = (tableData['受付時間'] || '').toLowerCase();

        for (const priority of filters.priorities) {
          // 現金化タブ
          if (priority === 'same_day') {
            if (!transferSpeed.includes('即日') && !transferSpeed.includes('最短')) return false;
          }
          if (priority === 'weekend') {
            if (!hours.includes('土日') && !hours.includes('祝') && !hours.includes('年中無休') && !hours.includes('365')) return false;
          }
          if (priority === 'no_card_accident') {
            // 全業者デフォルトtrue
          }

          // 先払い買取タブ
          if (priority === 'web_complete') {
            if (!applyMethod.includes('web') && !applyMethod.includes('line')) return false;
          }
          if (priority === 'no_screening') {
            if (!screening.includes('なし') && !screening.includes('不要')) return false;
          }
          if (priority === 'hours_24') {
            if (!receptionHours.includes('24時間') && !hours.includes('24時間')) return false;
          }
        }
      }

      return true;
    });

    // CVボタンありを上に
    result = result.sort((a, b) => {
      const aHasCV = a.showOfficialButton && a.officialUrl ? 1 : 0;
      const bHasCV = b.showOfficialButton && b.officialUrl ? 1 : 0;
      return bHasCV - aHasCV;
    });

    return result;
  }, [providers, filters]);

  const handleCategoryChange = (newCategory: Category) => {
    setCategory(newCategory);
    setFilters({ apps: [], priorities: [], affiliations: [], searchQuery: '' });
  };

  const toggleApp = (id: string) => {
    setFilters((f) => ({
      ...f,
      apps: f.apps.includes(id) ? f.apps.filter((a) => a !== id) : [...f.apps, id],
    }));
  };

  const togglePriority = (id: string) => {
    setFilters((f) => ({
      ...f,
      priorities: f.priorities.includes(id) ? f.priorities.filter((p) => p !== id) : [...f.priorities, id],
    }));
  };

  const toggleAffiliation = (id: string) => {
    setFilters((f) => ({
      ...f,
      affiliations: f.affiliations.includes(id) ? f.affiliations.filter((a) => a !== id) : [...f.affiliations, id],
    }));
  };

  const handleReset = () => {
    setFilters({ apps: [], priorities: [], affiliations: [], searchQuery: '' });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient text-white py-12">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            業者検索
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">業者検索</h1>
          <p className="text-white/70 text-sm max-w-lg mx-auto">条件を指定して最適な業者を見つけましょう</p>
        </div>
      </div>

      <div className="container py-8">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-8 border-b border-border">
          {(['credit_card', 'sakibarai'] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${category === cat
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
            >
              {cat === 'sakibarai' ? '先払い買取を探す' : '現金化を探す'}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8 space-y-6">

          {/* 現金化: サービスから探す */}
          {category === 'credit_card' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">サービスから探す</h3>
              {creditCardGroups.map((group) => (
                <div key={group.label}>
                  <div className="text-xs text-muted-foreground mb-2">{group.label}</div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((app) => (
                      <button
                        key={app}
                        onClick={() => toggleApp(app)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${filters.apps.includes(app)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                          }`}
                      >
                        {group.hasIcon && (
                          <img
                            src={`/icons/${app}.png`}
                            alt={app}
                            className="w-5 h-5 object-contain"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        {group.hasIcon ? app.toUpperCase() : app}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 先払い: 系列から探す */}
          {category === 'sakibarai' && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">系列から探す</h3>
              <div className="flex flex-wrap gap-2">
                {sakibaraiAffiliations.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => toggleAffiliation(opt.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${filters.affiliations.includes(opt.id)
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                      }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 重視すること */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">重視することから探す</h3>
            <div className="flex flex-wrap gap-2">
              {(category === 'credit_card' ? creditCardPriorities : sakibaraiPriorities).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => togglePriority(opt.id)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${filters.priorities.includes(opt.id)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 検索 */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="業者名で検索..."
              value={filters.searchQuery}
              onChange={(e) => setFilters((f) => ({ ...f, searchQuery: e.target.value }))}
              className="pl-10 h-10"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={handleReset} variant="outline" className="flex-1">リセット</Button>
            <Button className="flex-1 bg-primary hover:bg-primary/90">この条件で検索する</Button>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredProviders.length > 0 ? (
          <div>
            <div className="mb-4 text-sm text-muted-foreground">{filteredProviders.length} 件の業者が見つかりました</div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProviders.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">業者が見つかりませんでした</p>
          </div>
        )}
      </div>
    </div>
  );
}