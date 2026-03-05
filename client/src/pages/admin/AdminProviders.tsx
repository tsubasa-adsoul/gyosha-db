import { useState, useMemo } from "react";
import { Link } from "wouter";
import {
  ExternalLink, Eye, EyeOff, RefreshCw, Users, MousePointerClick, ArrowLeft, Pencil, X, Check, Search, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

// ─── Field コンポーネント（外に出す） ────────────────────────────────────────
const Field = ({ label, children, required = false }: { label: string; children: React.ReactNode; required?: boolean }) => (
  <div>
    <label className="text-sm font-medium text-foreground mb-1 block">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

// ─── AddModal ────────────────────────────────────────────────────────────────
function AddModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'credit_card' as 'sakibarai' | 'credit_card',
    officialUrl: '',
    affiliateUrl: '',
    siteSlug: '',
    showOfficialButton: false,
    isActive: true,
    tel: '',
    email: '',
    address: '',
    businessHours: '',
    foundedYear: '',
    description: '',
    eyeCatchImage: '',
    // 現金化用
    minExchangeRate: '',
    maxExchangeRate: '',
    transferSpeed: '',
    limitMin: '',
    limitMax: '',
    supportedApps: [] as string[],
    // 先払い買取用
    nyukinSpeed: '',
    uketsuke: '',
    moushikomi: '',
    shinsa: '',
    keiretsu: '',
    kaitoriHoshiki: '',
  });

  const bulkImport = trpc.providers.bulkImport.useMutation({
    onSuccess: () => { toast.success("追加しました"); onSaved(); onClose(); },
    onError: () => toast.error("追加に失敗しました"),
  });

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[\s　]+/g, '-')
      .replace(/[^\w\-]/g, '')
      .replace(/\-+/g, '-')
      .replace(/^\-|\-$/g, '');
    setForm((prev) => ({ ...prev, name, slug: slug || prev.slug }));
  };

  const handleSave = () => {
    if (!form.name || !form.slug) {
      toast.error("業者名とスラグは必須です");
      return;
    }

    const tableData = form.category === 'sakibarai' ? JSON.stringify({
      ...(form.nyukinSpeed && { "入金スピード": form.nyukinSpeed }),
      ...(form.uketsuke && { "受付時間": form.uketsuke }),
      ...(form.moushikomi && { "申込み方法": form.moushikomi }),
      ...(form.shinsa && { "審査": form.shinsa }),
      ...(form.kaitoriHoshiki && { "買取方式": form.kaitoriHoshiki }),
      ...(form.keiretsu && { "業者系列": form.keiretsu }),
    }) : undefined;

    bulkImport.mutate([{
      name: form.name,
      slug: form.slug,
      category: form.category,
      officialUrl: form.officialUrl || undefined,
      affiliateUrl: form.affiliateUrl || undefined,
      tel: form.tel || undefined,
      email: form.email || undefined,
      address: form.address || undefined,
      businessHours: form.businessHours || undefined,
      foundedYear: form.foundedYear || undefined,
      description: form.description || undefined,
      eyeCatchImage: form.eyeCatchImage || undefined,
      tableData: tableData, // ← 既にOK
      transferSpeed: form.category === 'credit_card' ? (form.transferSpeed || undefined) : undefined,
      minExchangeRate: form.minExchangeRate || undefined,
      maxExchangeRate: form.maxExchangeRate || undefined,
      limitMin: form.category === 'credit_card' ? (form.limitMin || undefined) : undefined,
      limitMax: form.category === 'credit_card' ? (form.limitMax || undefined) : undefined,
      supportedApps: form.supportedApps.length > 0 ? JSON.stringify(form.supportedApps) : undefined,
      showOfficialButton: form.showOfficialButton,
      isActive: form.isActive,
    }]);
  };

  const isSakibarai = form.category === 'sakibarai';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card border border-border rounded-xl p-6 w-full max-w-lg mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-lg font-bold">新規業者を追加</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-1">基本情報</div>

          <Field label="業者名" required>
            <Input value={form.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="例：和光クレジット" />
          </Field>

          <Field label="スラグ（URL用）" required>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">/providers/</span>
              <Input value={form.slug} onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))} placeholder="wako-credit" />
            </div>
            <div className="text-xs text-muted-foreground mt-1">英数字・ハイフンのみ。業者名入力で自動生成</div>
          </Field>

          <Field label="カテゴリ">
            <select
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as any }))}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="credit_card">クレジットカード現金化</option>
              <option value="sakibarai">先払い買取</option>
            </select>
          </Field>

          <Field label="説明文">
            <textarea
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="業者の説明..."
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none"
              rows={3}
            />
          </Field>

          <Field label="トップ画像">
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const formData = new FormData();
                  formData.append("image", file);
                  try {
                    const res = await fetch("/api/upload/provider-image", {
                      method: "POST",
                      body: formData,
                    });
                    const data = await res.json();
                    if (data.url) {
                      setForm((prev) => ({ ...prev, eyeCatchImage: data.url }));
                      toast.success("画像をアップロードしました");
                    }
                  } catch {
                    toast.error("画像のアップロードに失敗しました");
                  }
                }}
                className="w-full text-sm text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
              />
              {form.eyeCatchImage && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden bg-muted">
                  <img src={form.eyeCatchImage} alt="プレビュー" className="w-full h-full object-contain" />
                  <button
                    onClick={() => setForm((prev) => ({ ...prev, eyeCatchImage: '' }))}
                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </Field>

          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-1 pt-2">
            サービス情報（{isSakibarai ? '先払い買取' : '現金化'}）
          </div>

          {isSakibarai ? (
            <>
              <Field label="入金スピード">
                <Input value={form.nyukinSpeed} onChange={(e) => setForm((prev) => ({ ...prev, nyukinSpeed: e.target.value }))} placeholder="最短3分" />
              </Field>
              <Field label="受付時間">
                <Input value={form.uketsuke} onChange={(e) => setForm((prev) => ({ ...prev, uketsuke: e.target.value }))} placeholder="24時間365日" />
              </Field>
              <Field label="申込み方法">
                <Input value={form.moushikomi} onChange={(e) => setForm((prev) => ({ ...prev, moushikomi: e.target.value }))} placeholder="LINE完結" />
              </Field>
              <Field label="買取方式">
                <Input value={form.kaitoriHoshiki} onChange={(e) => setForm((prev) => ({ ...prev, kaitoriHoshiki: e.target.value }))} placeholder="先払い買取（後日発送）" />
              </Field>
              <Field label="審査">
                <Input value={form.shinsa} onChange={(e) => setForm((prev) => ({ ...prev, shinsa: e.target.value }))} placeholder="審査あり" />
              </Field>
              <Field label="業者系列">
                <Input value={form.keiretsu} onChange={(e) => setForm((prev) => ({ ...prev, keiretsu: e.target.value }))} placeholder="御三家系列" />
              </Field>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="最低換金率（%）">
                  <Input value={form.minExchangeRate} onChange={(e) => setForm((prev) => ({ ...prev, minExchangeRate: e.target.value }))} placeholder="80" type="number" />
                </Field>
                <Field label="最高換金率（%）">
                  <Input value={form.maxExchangeRate} onChange={(e) => setForm((prev) => ({ ...prev, maxExchangeRate: e.target.value }))} placeholder="95" type="number" />
                </Field>
                <Field label="最低利用額">
                  <Input value={form.limitMin} onChange={(e) => setForm((prev) => ({ ...prev, limitMin: e.target.value }))} placeholder="1万円〜" />
                </Field>
                <Field label="最大利用額">
                  <Input value={form.limitMax} onChange={(e) => setForm((prev) => ({ ...prev, limitMax: e.target.value }))} placeholder="50万円" />
                </Field>
              </div>
              <Field label="振込スピード">
                <Input value={form.transferSpeed} onChange={(e) => setForm((prev) => ({ ...prev, transferSpeed: e.target.value }))} placeholder="最短即日" />
              </Field>
              <Field label="営業時間">
                <Input value={form.businessHours} onChange={(e) => setForm((prev) => ({ ...prev, businessHours: e.target.value }))} placeholder="24時間365日" />
              </Field>

              <Field label="対応後払いアプリ">
                <div className="grid grid-cols-2 gap-2">
                  {['バンドルカード', 'BANKIT', 'Kyash', 'B/43', 'メルペイスマートマネー', 'PayPay', 'au PAY', 'd払い', 'ファミペイ', 'atone', 'Paidy', 'NP後払い', 'GMO後払い', 'ニッセン後払い', 'AFTEE', 'ミライバライ', 'ZOZOつけ払い'].map(app => (
                    <label key={app} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-secondary/50 p-2 rounded-lg">
                      <input
                        type="checkbox"
                        checked={form.supportedApps.includes(app)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setForm(prev => ({ ...prev, supportedApps: [...prev.supportedApps, app] }));
                          } else {
                            setForm(prev => ({ ...prev, supportedApps: prev.supportedApps.filter(a => a !== app) }));
                          }
                        }}
                        className="w-4 h-4 rounded border-border"
                      />
                      <span className="text-foreground">{app}</span>
                    </label>
                  ))}
                </div>
              </Field>
            </>
          )}

          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-1 pt-2">連絡先</div>

          <Field label="電話番号">
            <Input value={form.tel} onChange={(e) => setForm((prev) => ({ ...prev, tel: e.target.value }))} placeholder="03-xxxx-xxxx" />
          </Field>
          <Field label="メールアドレス">
            <Input value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} placeholder="info@example.com" />
          </Field>
          <Field label="住所">
            <Input value={form.address} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} placeholder="東京都..." />
          </Field>
          <Field label="設立年">
            <Input value={form.foundedYear} onChange={(e) => setForm((prev) => ({ ...prev, foundedYear: e.target.value }))} placeholder="2020" />
          </Field>

          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-1 pt-2">URL・設定</div>

          <Field label="サイトスラグ（/site/xxx）">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">/site/</span>
              <Input value={form.siteSlug} onChange={(e) => setForm((prev) => ({ ...prev, siteSlug: e.target.value }))} placeholder="wako" />
            </div>
          </Field>
          <Field label="アフィリエイトURL">
            <Input value={form.affiliateUrl} onChange={(e) => setForm((prev) => ({ ...prev, affiliateUrl: e.target.value }))} placeholder="https://..." />
          </Field>
          <Field label="公式URL">
            <Input value={form.officialUrl} onChange={(e) => setForm((prev) => ({ ...prev, officialUrl: e.target.value }))} placeholder="https://..." />
          </Field>

          <div className="flex items-center justify-between py-2 border-t border-border">
            <div>
              <div className="text-sm font-medium text-foreground">CVボタン表示</div>
              <div className="text-xs text-muted-foreground">公式URLが未設定の場合はOFFを推奨</div>
            </div>
            <Switch checked={form.showOfficialButton} onCheckedChange={(v) => setForm((prev) => ({ ...prev, showOfficialButton: v }))} />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border">
            <div>
              <div className="text-sm font-medium text-foreground">掲載状態</div>
            </div>
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm((prev) => ({ ...prev, isActive: v }))} />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>キャンセル</Button>
          <Button className="flex-1 bg-primary" onClick={handleSave} disabled={bulkImport.isPending}>
            <Check className="w-4 h-4 mr-1" />追加
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── EditModal ───────────────────────────────────────────────────────────────
function EditModal({ provider, allProviders, onClose, onSaved }: any) {
  const [form, setForm] = useState({
    name: provider.name ?? '',
    slug: provider.slug ?? '', // ← この行を追加
    category: provider.category ?? 'credit_card',
    officialUrl: provider.officialUrl ?? '',
    affiliateUrl: provider.affiliateUrl ?? '',
    siteSlug: provider.siteSlug ?? '',
    showOfficialButton: provider.showOfficialButton ?? true,
    isActive: provider.isActive ?? true,
    recommendedProviderId: provider.recommendedProviderId ?? '',
    rankingOrder: provider.rankingOrder ?? '',
    supportedApps: (() => {
      try {
        return provider.supportedApps ? JSON.parse(provider.supportedApps) : [];
      } catch {
        return [];
      }
    })(),
    // 連絡先・会社情報
    tel: provider.tel ?? '',
    email: provider.email ?? '',
    address: provider.address ?? '',
    businessHours: provider.businessHours ?? '',
    foundedYear: provider.foundedYear ?? '',
    description: provider.description ?? '',
    // 現金化用
    minExchangeRate: provider.minExchangeRate?.toString() ?? '',
    maxExchangeRate: provider.maxExchangeRate?.toString() ?? '',
    transferSpeed: provider.transferSpeed ?? '',
    limitMin: provider.limitMin ?? '',
    limitMax: provider.limitMax ?? '',
    // 先払い買取用
    tableData: (() => {
      try {
        return provider.tableData ? JSON.parse(provider.tableData) : {};
      } catch {
        return {};
      }
    })(),
  });

  const update = trpc.providers.update.useMutation({
    onSuccess: () => { toast.success("更新しました"); onSaved(); onClose(); },
    onError: () => toast.error("更新に失敗しました"),
  });

  const sameCategory = allProviders.filter(
    (p: any) => p.category === provider.category && p.id !== provider.id
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-lg font-bold">{provider.name} を編集</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">業者名</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">スラグ（URL用）</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">/providers/</span>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="early-ticket" />
            </div>
            <div className="text-xs text-muted-foreground mt-1">英数字・ハイフンのみ</div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">カテゴリ</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="credit_card">クレジットカード現金化</option>
              <option value="sakibarai">先払い買取</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">サイトスラグ（/site/xxx）</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">/site/</span>
              <Input value={form.siteSlug} onChange={(e) => setForm({ ...form, siteSlug: e.target.value })} placeholder="wako" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">アフィリエイトURL（リダイレクト先）</label>
            <Input value={form.affiliateUrl} onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })} placeholder="https://..." />
            {form.affiliateUrl && (
              <a href={form.affiliateUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 inline-flex items-center gap-1">
                <ExternalLink className="w-3 h-3" />確認する
              </a>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">公式URL（表示用）</label>
            <Input value={form.officialUrl} onChange={(e) => setForm({ ...form, officialUrl: e.target.value })} placeholder="https://..." />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border">
            <div>
              <div className="text-sm font-medium text-foreground">CVボタン表示</div>
              <div className="text-xs text-muted-foreground">OFFにすると申し込みボタンが非表示</div>
            </div>
            <Switch checked={form.showOfficialButton} onCheckedChange={(v) => setForm({ ...form, showOfficialButton: v })} />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border">
            <div>
              <div className="text-sm font-medium text-foreground">掲載状態</div>
              <div className="text-xs text-muted-foreground">OFFにすると一覧から非表示</div>
            </div>
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
          </div>

          <div className="border-t border-border pt-4">
            <label className="text-sm font-medium text-foreground mb-3 block">連絡先・会社情報</label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">電話番号</label>
                <Input value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} placeholder="03-xxxx-xxxx" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">メールアドレス</label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@example.com" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">住所</label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="東京都..." />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">営業時間</label>
                <Input value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} placeholder="24時間365日" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">設立年</label>
                <Input value={form.foundedYear} onChange={(e) => setForm({ ...form, foundedYear: e.target.value })} placeholder="2020" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">説明文</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="業者の説明..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {provider.category === 'credit_card' ? (
            <div className="border-t border-border pt-4">
              <label className="text-sm font-medium text-foreground mb-3 block">サービス情報（現金化）</label>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">最低換金率（%）</label>
                    <Input value={form.minExchangeRate} onChange={(e) => setForm({ ...form, minExchangeRate: e.target.value })} placeholder="80" type="number" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">最高換金率（%）</label>
                    <Input value={form.maxExchangeRate} onChange={(e) => setForm({ ...form, maxExchangeRate: e.target.value })} placeholder="95" type="number" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">最低利用額</label>
                    <Input value={form.limitMin} onChange={(e) => setForm({ ...form, limitMin: e.target.value })} placeholder="1万円〜" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">最大利用額</label>
                    <Input value={form.limitMax} onChange={(e) => setForm({ ...form, limitMax: e.target.value })} placeholder="50万円" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">振込スピード</label>
                  <Input value={form.transferSpeed} onChange={(e) => setForm({ ...form, transferSpeed: e.target.value })} placeholder="最短即日" />
                </div>
              </div>
            </div>
          ) : (
            <div className="border-t border-border pt-4">
              <label className="text-sm font-medium text-foreground mb-3 block">サービス情報（先払い買取）</label>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">入金スピード</label>
                  <Input value={form.tableData['入金スピード'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '入金スピード': e.target.value } })} placeholder="最短3分" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">受付時間</label>
                  <Input value={form.tableData['受付時間'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '受付時間': e.target.value } })} placeholder="24時間365日" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">申込み方法</label>
                  <Input value={form.tableData['申込み方法'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '申込み方法': e.target.value } })} placeholder="LINE完結" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">買取方式</label>
                  <Input value={form.tableData['買取方式'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '買取方式': e.target.value } })} placeholder="先払い買取（後日発送）" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">審査</label>
                  <Input value={form.tableData['審査'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '審査': e.target.value } })} placeholder="審査あり" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">業者系列</label>
                  <Input value={form.tableData['業者系列'] ?? ''} onChange={(e) => setForm({ ...form, tableData: { ...form.tableData, '業者系列': e.target.value } })} placeholder="御三家系列" />
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-border pt-4">
            <label className="text-sm font-medium text-foreground mb-1 block">
              ランキング順位（{provider.category === 'sakibarai' ? '先払い買取' : '現金化'}）
            </label>
            <div className="text-xs text-muted-foreground mb-2">1〜5位を設定。圏外は空白</div>
            <select
              value={form.rankingOrder}
              onChange={(e) => setForm({ ...form, rankingOrder: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="">圏外</option>
              <option value="1">1位</option>
              <option value="2">2位</option>
              <option value="3">3位</option>
              <option value="4">4位</option>
              <option value="5">5位</option>
            </select>
          </div>

          {provider.category === 'credit_card' && (
            <div className="border-t border-border pt-4">
              <label className="text-sm font-medium text-foreground mb-1 block">対応後払いアプリ</label>
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto border border-border rounded-lg p-3">
                {['バンドルカード', 'BANKIT', 'Kyash', 'B/43', 'メルペイスマートマネー', 'PayPay', 'au PAY', 'd払い', 'ファミペイ', 'atone', 'Paidy', 'NP後払い', 'GMO後払い', 'ニッセン後払い', 'AFTEE', 'ミライバライ', 'ZOZOつけ払い'].map(app => (
                  <label key={app} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-secondary/50 p-2 rounded-lg">
                    <input
                      type="checkbox"
                      checked={form.supportedApps.includes(app)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setForm(prev => ({ ...prev, supportedApps: [...prev.supportedApps, app] }));
                        } else {
                          setForm(prev => ({ ...prev, supportedApps: prev.supportedApps.filter((appItem) => appItem !== app) }));
                        }
                      }}
                      className="w-4 h-4 rounded border-border"
                    />
                    <span className="text-foreground">{app}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-border pt-4">
            <label className="text-sm font-medium text-foreground mb-1 block">代替おすすめ業者（CVボタンOFF時）</label>
            <div className="text-xs text-muted-foreground mb-2">CVボタンがOFFの場合、この業者へ誘導するボタンを表示</div>
            <select
              value={form.recommendedProviderId}
              onChange={(e) => setForm({ ...form, recommendedProviderId: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="">設定しない</option>
              {sameCategory.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>キャンセル</Button>
          <Button
            className="flex-1 bg-primary"
            onClick={() => {
              // 現金化業者の場合、tableDataを自動生成
              const generatedTableData = form.category === 'credit_card' ? JSON.stringify({
                ...(form.minExchangeRate && form.maxExchangeRate && { "換金率": `${form.minExchangeRate}％〜${form.maxExchangeRate}％` }),
                ...(form.transferSpeed && { "スピード": form.transferSpeed }),
                ...(form.limitMin && form.limitMax && { "限度額": `${form.limitMin}〜${form.limitMax}` }),
                ...(form.businessHours && { "営業時間": form.businessHours }),
                ...(form.foundedYear && { "創業年数": form.foundedYear }),
              }) : form.category === 'sakibarai' && Object.keys(form.tableData).length > 0 ? JSON.stringify(form.tableData) : undefined;

              update.mutate({
                id: provider.id,
                name: form.name,
                slug: form.slug, // ← この行を追加
                category: form.category as 'sakibarai' | 'credit_card',
                officialUrl: form.officialUrl,
                affiliateUrl: form.affiliateUrl,
                siteSlug: form.siteSlug,
                showOfficialButton: form.showOfficialButton,
                isActive: form.isActive,
                recommendedProviderId: form.recommendedProviderId ? Number(form.recommendedProviderId) : undefined,
                rankingOrder: form.rankingOrder ? Number(form.rankingOrder) : null,
                supportedApps: JSON.stringify(form.supportedApps),
                tel: form.tel || undefined,
                email: form.email || undefined,
                address: form.address || undefined,
                businessHours: form.businessHours || undefined,
                foundedYear: form.foundedYear || undefined,
                minExchangeRate: form.minExchangeRate || undefined,
                maxExchangeRate: form.maxExchangeRate || undefined,
                transferSpeed: form.transferSpeed || undefined,
                limitMin: form.limitMin || undefined,
                limitMax: form.limitMax || undefined,
                tableData: generatedTableData,
              });
            }}
            disabled={update.isPending}
          >
            <Check className="w-4 h-4 mr-1" />保存
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── AdminProviders ──────────────────────────────────────────────────────────
export default function AdminProviders() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [editingProvider, setEditingProvider] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'all' | 'sakibarai' | 'credit_card'>('all');
  const [filterCV, setFilterCV] = useState<'all' | 'on' | 'off'>('all');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'totalClicks' | 'todayClicks' | 'weekClicks'>('name');

  const { data: providers = [], isLoading } = trpc.providers.listAll.useQuery();
  const { data: clickStats = [] } = trpc.clickStats.all.useQuery();

  const toggleButton = trpc.providers.toggleButton.useMutation({
    onSuccess: () => { utils.providers.listAll.invalidate(); toast.success("更新しました"); },
    onError: () => toast.error("更新に失敗しました"),
  });

  const statsMap = new Map(clickStats.map((s) => [s.providerId, s]));
  const providersWithStats = providers.map((p) => ({
    ...p,
    stats: statsMap.get(p.id) ?? { totalClicks: 0, todayClicks: 0, weekClicks: 0 },
  }));

  const filtered = useMemo(() => {
    return providersWithStats.filter((p) => {
      if (filterCategory !== 'all' && p.category !== filterCategory) return false;
      if (filterCV === 'on' && !p.showOfficialButton) return false;
      if (filterCV === 'off' && p.showOfficialButton) return false;
      if (filterActive === 'active' && !p.isActive) return false;
      if (filterActive === 'inactive' && p.isActive) return false;
      if (searchQuery && !p.name?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [providersWithStats, filterCategory, filterCV, filterActive, searchQuery]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'totalClicks') return (b.stats.totalClicks ?? 0) - (a.stats.totalClicks ?? 0);
      if (sortBy === 'todayClicks') return (b.stats.todayClicks ?? 0) - (a.stats.todayClicks ?? 0);
      if (sortBy === 'weekClicks') return (b.stats.weekClicks ?? 0) - (a.stats.weekClicks ?? 0);
      return (a.name ?? '').localeCompare(b.name ?? '', 'ja');
    });
  }, [filtered, sortBy]);

  const totalClicks = clickStats.reduce((sum, s) => sum + (s.totalClicks ?? 0), 0);
  const activeProviders = providers.filter((p) => p.isActive).length;

  return (
    <div className="min-h-screen bg-background">
      {showAddModal && (
        <AddModal
          onClose={() => setShowAddModal(false)}
          onSaved={() => utils.providers.listAll.invalidate()}
        />
      )}
      {editingProvider && (
        <EditModal
          provider={editingProvider}
          allProviders={providers}
          onClose={() => setEditingProvider(null)}
          onSaved={() => utils.providers.listAll.invalidate()}
        />
      )}

      <div className="bg-sidebar text-sidebar-foreground border-b border-sidebar-border py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-sidebar-foreground hover:bg-sidebar-accent">
                <ArrowLeft className="w-4 h-4" />サイトへ
              </Button>
            </Link>
            <div className="w-px h-6 bg-sidebar-border" />
            <h1 className="font-serif text-xl font-bold">業者管理</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">管理者</Badge>
            <span className="text-sm text-sidebar-foreground/70">{user?.name ?? '管理者'}</span>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: "掲載業者数", value: providers.length, color: "text-blue-600", bg: "bg-blue-50", icon: <Users className="w-5 h-5" /> },
            { label: "有効業者数", value: activeProviders, color: "text-green-600", bg: "bg-green-50", icon: <Eye className="w-5 h-5" /> },
            { label: "総クリック数", value: totalClicks, color: "text-amber-600", bg: "bg-amber-50", icon: <MousePointerClick className="w-5 h-5" /> },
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

        <div className="bg-card border border-border rounded-xl p-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="業者名で検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-8 pr-3 rounded-lg border border-border bg-background text-sm w-48"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as any)}
              className="h-9 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="all">全カテゴリ</option>
              <option value="credit_card">現金化</option>
              <option value="sakibarai">先払い買取</option>
            </select>
            <select
              value={filterCV}
              onChange={(e) => setFilterCV(e.target.value as any)}
              className="h-9 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="all">CVボタン全て</option>
              <option value="on">CVボタンON</option>
              <option value="off">CVボタンOFF</option>
            </select>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value as any)}
              className="h-9 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="all">状態全て</option>
              <option value="active">有効のみ</option>
              <option value="inactive">無効のみ</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-9 px-3 rounded-lg border border-border bg-background text-sm"
            >
              <option value="name">名前順</option>
              <option value="totalClicks">総クリック多い順</option>
              <option value="todayClicks">今日多い順</option>
              <option value="weekClicks">今週多い順</option>
            </select>
            <span className="text-sm text-muted-foreground ml-auto">{sorted.length}件</span>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => utils.providers.listAll.invalidate()}>
              <RefreshCw className="w-3.5 h-3.5" />更新
            </Button>
            <Button size="sm" className="gap-2 bg-primary" onClick={() => setShowAddModal(true)}>
              <Plus className="w-3.5 h-3.5" />新規追加
            </Button>
          </div>
        </div>

        {isLoading ? (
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
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">順位</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">アフィリエイトURL</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">CVボタン</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => setSortBy('totalClicks')}>
                      総クリック {sortBy === 'totalClicks' && '▼'}
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => setSortBy('todayClicks')}>
                      今日 {sortBy === 'todayClicks' && '▼'}
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => setSortBy('weekClicks')}>
                      今週 {sortBy === 'weekClicks' && '▼'}
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">状態</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">編集</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p) => (
                    <tr key={p.id} className={`border-b border-border last:border-0 hover:bg-secondary/30 transition-colors ${!p.isActive ? "opacity-50" : ""}`}>
                      <td className="px-4 py-3">
                        <Link href={`/providers/${p.slug}`} className="font-medium text-foreground hover:text-primary text-sm">
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {p.category === "sakibarai" ? (
                          <span className="badge-sakibarai">先払い買取</span>
                        ) : (
                          <span className="badge-credit">現金化</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {(p as any).rankingOrder ? (
                          <Badge variant="default" className="text-xs">
                            {(p as any).rankingOrder}位
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground truncate max-w-48">
                            {(p as any).affiliateUrl || p.officialUrl || "未設定"}
                          </span>
                          {((p as any).affiliateUrl || p.officialUrl) && (
                            <a href={(p as any).affiliateUrl || p.officialUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary shrink-0">
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {p.showOfficialButton ? <Eye className="w-3.5 h-3.5 text-green-600" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                          <Switch
                            checked={p.showOfficialButton}
                            onCheckedChange={(checked) => toggleButton.mutate({ id: p.id, show: checked })}
                            disabled={toggleButton.isPending}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground text-sm">
                        {(p.stats.totalClicks ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-muted-foreground">{p.stats.todayClicks ?? 0}</td>
                      <td className="px-4 py-3 text-right text-sm text-muted-foreground">{p.stats.weekClicks ?? 0}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={p.isActive ? "default" : "secondary"} className="text-xs">
                          {p.isActive ? "有効" : "無効"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingProvider(p)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}