import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Star, TrendingUp, Globe, MessageCircle, Zap, Calendar, CheckCircle, TrendingUpIcon, CreditCard, ArrowUpDown, Tag } from 'lucide-react';
import ProviderCard from '@/components/ProviderCard';

type Category = 'sakibarai' | 'credit_card';

export default function Home() {
  const [category, setCategory] = useState<Category>('sakibarai');
  const [filters, setFilters] = useState({
    paymentMethods: [] as string[],
    priorities: [] as string[],
    searchQuery: '',
  });

  const { data: providers = [] } = trpc.providers.list.useQuery({
    category: category,
  });

  // グリッドボタン用フィルター定義
  const gridFiltersOptions = {
    sakibarai: {
      paymentMethods: [
        { id: 'web_complete', label: 'WEB完結', icon: Globe },
        { id: 'line_complete', label: 'LINE完結', icon: MessageCircle },
        { id: 'prepaid_buying', label: '先払い買取', icon: TrendingUp },
        { id: 'mail_appraisal', label: '郵送査定', icon: Search },
      ],
      priorities: [
        { id: 'same_day', label: '即日対応', icon: Zap },
        { id: 'weekend', label: '土日祝営業', icon: Calendar },
        { id: 'no_verification', label: '在籍確認なし', icon: CheckCircle },
      ],
    },
    credit_card: {
      paymentMethods: [
        { id: 'visa', label: 'VISA', icon: CreditCard },
        { id: 'mastercard', label: 'Mastercard', icon: CreditCard },
        { id: 'jcb', label: 'JCB', icon: CreditCard },
        { id: 'amex', label: 'AMEX', icon: CreditCard },
        { id: 'diners', label: 'Diners', icon: CreditCard },
      ],
      priorities: [
        { id: 'same_day', label: '即日対応', icon: Zap },
        { id: 'weekend', label: '土日祝営業', icon: Calendar },
        { id: 'high_rate', label: '高換金率', icon: TrendingUpIcon },
      ],
    },
  };

  // フィルター適用
  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      if (
        filters.searchQuery &&
        !p.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [providers, filters]);

  // トップ3業者（スコア順）
  const topProviders = useMemo(() => {
    return [...filteredProviders].sort((a, b) => {
      const scoreA = typeof a.score === 'string' ? parseFloat(a.score) : (a.score || 0);
      const scoreB = typeof b.score === 'string' ? parseFloat(b.score) : (b.score || 0);
      return scoreB - scoreA;
    }).slice(0, 3);
  }, [filteredProviders]);

  const handleCategoryChange = (newCategory: Category) => {
    setCategory(newCategory);
    setFilters({
      paymentMethods: [],
      priorities: [],
      affiliations: [],
      searchQuery: '',
    });
  };

  const togglePaymentMethod = (id: string) => {
    setFilters({
      ...filters,
      paymentMethods: filters.paymentMethods.includes(id)
        ? filters.paymentMethods.filter((m) => m !== id)
        : [...filters.paymentMethods, id],
    });
  };

  const togglePriority = (id: string) => {
    setFilters({
      ...filters,
      priorities: filters.priorities.includes(id)
        ? filters.priorities.filter((p) => p !== id)
        : [...filters.priorities, id],
    });
  };

  const handleReset = () => {
    setFilters({
      paymentMethods: [],
      priorities: [],
      searchQuery: '',
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      searchQuery: e.target.value,
    });
  };

  const gridOptions = gridFiltersOptions[category];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient text-white py-12">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            業者検索
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">業者を探す</h1>
          <p className="text-white/70 text-sm max-w-lg mx-auto">
            先払い買取・クレジットカード現金化業者を換金率・スピード・安全性で比較
          </p>
        </div>
      </div>

      <div className="container py-8">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-8">
          {(['sakibarai', 'credit_card'] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat === 'sakibarai' ? '先払い買取' : 'クレジットカード現金化'}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-6">
          {/* Service filters */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">サービスから探す</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {gridOptions.paymentMethods.map((option) => (
                <button
                  key={option.id}
                  onClick={() => togglePaymentMethod(option.id)}
                  className={`p-3 rounded-lg border-2 transition-all font-medium flex flex-col items-center gap-2 text-sm ${
                    filters.paymentMethods.includes(option.id)
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                  }`}
                >
                  {option.icon && <option.icon size={20} />}
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority filters */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">重視すること</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {gridOptions.priorities.map((option) => (
                <button
                  key={option.id}
                  onClick={() => togglePriority(option.id)}
                  className={`p-3 rounded-lg border-2 transition-all font-medium flex flex-col items-center gap-2 text-sm ${
                    filters.priorities.includes(option.id)
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                  }`}
                >
                  {option.icon && <option.icon size={20} />}
                  {option.label}
                </button>
              ))}
            </div>
          </div>



          {/* Search */}
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="業者名で検索..."
                value={filters.searchQuery}
                onChange={handleSearch}
                className="pl-10 h-10"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={handleReset}
              variant="outline"
              className="flex-1"
            >
              リセット
            </Button>
            <Link href="/providers">
              <Button className="flex-1 bg-primary hover:bg-primary/90">
                詳細検索
              </Button>
            </Link>
          </div>
        </div>

        {/* Top 3 */}
        {topProviders.length > 0 && (
          <div className="mb-12">
            <h2 className="font-serif text-xl font-bold text-foreground mb-5 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              TOP 3
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topProviders.map((p, i) => (
                <div key={p.id} className={`relative ${i === 0 ? "md:order-2" : i === 1 ? "md:order-1" : "md:order-3"}`}>
                  {i === 0 && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <div className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        1位
                      </div>
                    </div>
                  )}
                  <div className={`${i === 0 ? "ring-2 ring-amber-400 shadow-lg" : ""} rounded-xl overflow-hidden`}>
                    <ProviderCard provider={p} rank={i + 1} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All providers */}
        {filteredProviders.length > 0 && (
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground mb-5">すべての業者</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProviders.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          </div>
        )}

        {filteredProviders.length === 0 && (
          <div className="text-center py-20">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">業者が見つかりませんでした</p>
          </div>
        )}
      </div>
    </div>
  );
}
