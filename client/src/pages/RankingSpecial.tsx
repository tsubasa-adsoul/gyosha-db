import { useParams, Link } from "wouter";
import { useEffect, useMemo } from "react";
import { ArrowLeft, TrendingUp, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import ProviderCard from "@/components/ProviderCard";

export default function RankingSpecial() {
  const { slug } = useParams<{ slug: string }>();

  // ページトップへスクロール
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);
  
  const { data: rankingPage, isLoading: pageLoading } = trpc.rankingPages.bySlug.useQuery({ slug: slug ?? "" });
  const { data: providers = [], isLoading: providersLoading } = trpc.providers.list.useQuery({
    category: rankingPage?.category,
  });

  // フィルタリングロジック
  const filteredProviders = useMemo(() => {
    if (!rankingPage) return [];
    
    return providers.filter((p) => {
      try {
        const tableData = p.tableData ? JSON.parse(p.tableData) : {};
        
        switch (rankingPage.filterType) {
          case 'line_complete':
            return (tableData['申込み方法'] || '').toLowerCase().includes('line');
          
          case 'no_examination':
            return (tableData['審査'] || '').toLowerCase().includes('なし') || 
                   (tableData['審査'] || '').toLowerCase().includes('不要');
          
          case 'instant_deposit':
            return (tableData['入金スピード'] || '').toLowerCase().includes('即日') ||
                   (tableData['入金スピード'] || '').toLowerCase().includes('最短');
          
          case 'gosanke':
            return (tableData['業者系列'] || '').includes('御三家');
          
          case 'tool':
            return (tableData['業者系列'] || '').includes('ツール');
          
          case 'high_rate':
            return (p.maxExchangeRate ?? 0) >= 90;
          
          case 'instant_transfer':
            return (p.transferSpeed || '').toLowerCase().includes('即日') ||
                   (p.transferSpeed || '').toLowerCase().includes('最短');
          
          default:
            return false;
        }
      } catch {
        return false;
      }
    });
  }, [providers, rankingPage]);

  // 手動ランキング（1〜5位）を取得
  const manualRanked = useMemo(() => {
    if (!rankingPage) return [];
    
    const manual = [];
    const page = rankingPage as any; // ← この行を追加
    const manualIds = [
      page.manualRanking1,
      page.manualRanking2,
      page.manualRanking3,
      page.manualRanking4,
      page.manualRanking5,
    ].filter(Boolean); // null/undefined を除外
    
    for (const id of manualIds) {
      const provider = providers.find(p => p.id === id);
      if (provider) manual.push(provider);
    }
    
    return manual;
  }, [providers, rankingPage]);

  // 6位以降（手動ランキング以外をスコア順）
  const autoRanked = useMemo(() => {
    const manualIds = manualRanked.map(p => p.id);
    return filteredProviders
      .filter(p => !manualIds.includes(p.id)) // 手動ランキングを除外
      .sort((a, b) => {
        const scoreA = typeof a.score === 'string' ? parseFloat(a.score) : (a.score || 0);
        const scoreB = typeof b.score === 'string' ? parseFloat(b.score) : (b.score || 0);
        return scoreB - scoreA;
      });
  }, [filteredProviders, manualRanked]);

  // 最終的な表示順
  const sorted = [...manualRanked, ...autoRanked];

  if (pageLoading || providersLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    );
  }

  if (!rankingPage) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-2">ページが見つかりません</h2>
          <Link href="/ranking"><Button>ランキング一覧に戻る</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient text-white py-12">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm mb-4">
            <TrendingUp className="w-3.5 h-3.5 text-gold" />
            特集ランキング
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">{rankingPage.title}</h1>
          {rankingPage.description && (
            <p className="text-white/70 text-sm max-w-2xl mx-auto">{rankingPage.description}</p>
          )}
        </div>
      </div>

      <div className="container py-8">
        <Link href="/ranking">
          <Button variant="ghost" size="sm" className="gap-2 mb-6 -ml-2">
            <ArrowLeft className="w-4 h-4" />
            ランキング一覧に戻る
          </Button>
        </Link>

        {sorted.length === 0 ? (
          <div className="text-center py-20">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">該当する業者が見つかりませんでした</p>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{sorted.length}</span>件の業者
                {manualRanked.length > 0 && (
                  <span className="ml-2 text-xs">
                    （手動設定: {manualRanked.length}件、自動: {autoRanked.length}件）
                  </span>
                )}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sorted.map((p, i) => (
                <ProviderCard key={p.id} provider={p} rank={i + 1} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}