import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Plus, Pencil, Trash2, RefreshCw, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

const FILTER_TYPES = [
    { value: 'line_complete', label: 'LINE完結', category: 'sakibarai' },
    { value: 'no_examination', label: '審査なし', category: 'sakibarai' },
    { value: 'instant_deposit', label: '即日入金', category: 'sakibarai' },
    { value: 'gosanke', label: '御三家系列', category: 'sakibarai' },
    { value: 'tool', label: 'ツール系列', category: 'sakibarai' },
    { value: 'high_rate', label: '高換金率', category: 'credit_card' },
    { value: 'instant_transfer', label: '即日振込', category: 'credit_card' },
];

const Field = ({ label, children, required = false }: { label: string; children: React.ReactNode; required?: boolean }) => (
    <div>
        <label className="text-sm font-medium text-foreground mb-1 block">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

function AddModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
    const [form, setForm] = useState({
        title: '',
        slug: '',
        category: 'sakibarai' as 'sakibarai' | 'credit_card',
        description: '',
        filterType: '',
        eyeCatchImage: '',
        displayOrder: 0,
        isActive: true,
        manualRanking1: null as number | null,
        manualRanking2: null as number | null,
        manualRanking3: null as number | null,
        manualRanking4: null as number | null,
        manualRanking5: null as number | null,
    });

    const create = trpc.rankingPages.create.useMutation({
        onSuccess: () => { toast.success("追加しました"); onSaved(); onClose(); },
        onError: () => toast.error("追加に失敗しました"),
    });

    const { data: allProviders = [] } = trpc.providers.list.useQuery({ category: form.category });
    const cvButtonOnProviders = allProviders.filter(p => p.showOfficialButton);

    const handleTitleChange = (title: string) => {
        const slug = title
            .toLowerCase()
            .replace(/[\s　]+/g, '-')
            .replace(/[^\w\-]/g, '')
            .replace(/\-+/g, '-')
            .replace(/^\-|\-$/g, '');
        setForm((prev) => ({ ...prev, title, slug: slug || prev.slug }));
    };

    const handleSave = () => {
        if (!form.title || !form.slug || !form.filterType) {
            toast.error("タイトル、スラグ、フィルタータイプは必須です");
            return;
        }
        create.mutate({
            ...form,
            manualRanking1: form.manualRanking1 || undefined,
            manualRanking2: form.manualRanking2 || undefined,
            manualRanking3: form.manualRanking3 || undefined,
            manualRanking4: form.manualRanking4 || undefined,
            manualRanking5: form.manualRanking5 || undefined,
        });
    };

    const availableFilters = FILTER_TYPES.filter(f => f.category === form.category);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card border border-border rounded-xl p-6 w-full max-w-lg mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-lg font-bold">新規ランキングページを追加</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-4">
                    <Field label="タイトル" required>
                        <Input value={form.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="例：LINE完結ランキング" />
                    </Field>

                    <Field label="スラグ（URL用）" required>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground shrink-0">/ranking/</span>
                            <Input value={form.slug} onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))} placeholder="sakibarai-line-kanketsu" />
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">英数字・ハイフンのみ。タイトル入力で自動生成</div>
                    </Field>

                    <Field label="カテゴリ" required>
                        <select
                            value={form.category}
                            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as any, filterType: '' }))}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                        >
                            <option value="sakibarai">先払い買取</option>
                            <option value="credit_card">クレジットカード現金化</option>
                        </select>
                    </Field>

                    <Field label="フィルタータイプ" required>
                        <select
                            value={form.filterType}
                            onChange={(e) => setForm((prev) => ({ ...prev, filterType: e.target.value }))}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                        >
                            <option value="">選択してください</option>
                            {availableFilters.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="説明文（メタディスクリプション）">
                        <textarea
                            value={form.description}
                            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="SEO用の説明文..."
                            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none"
                            rows={3}
                        />
                    </Field>

                    <Field label="アイキャッチ画像">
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

                    <Field label="表示順">
                        <Input type="number" value={form.displayOrder} onChange={(e) => setForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) }))} />
                    </Field>

                    <div className="border-t border-border pt-4">
                        <label className="text-sm font-medium text-foreground mb-3 block">手動ランキング設定（1〜5位）</label>
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((rank) => (
                                <div key={rank}>
                                    <label className="text-xs text-muted-foreground mb-1 block">{rank}位</label>
                                    <select
                                        value={form[`manualRanking${rank}` as keyof typeof form] as number || ''}
                                        onChange={(e) => setForm({ ...form, [`manualRanking${rank}`]: e.target.value ? Number(e.target.value) : null })}
                                        className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                                    >
                                        <option value="">設定しない</option>
                                        {cvButtonOnProviders.map((p) => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                            ※CVボタンがONの業者のみ選択できます
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-2 border-t border-border">
                        <div>
                            <div className="text-sm font-medium text-foreground">公開状態</div>
                        </div>
                        <Switch checked={form.isActive} onCheckedChange={(v) => setForm((prev) => ({ ...prev, isActive: v }))} />
                    </div>
                </div>

                <div className="flex gap-2 mt-6">
                    <Button variant="outline" className="flex-1" onClick={onClose}>キャンセル</Button>
                    <Button className="flex-1 bg-primary" onClick={handleSave} disabled={create.isPending}>
                        <Check className="w-4 h-4 mr-1" />追加
                    </Button>
                </div>
            </div>
        </div>
    );
}

function EditModal({ page, onClose, onSaved }: any) {
    console.log('EditModal received page:', page); // ← 追加

    const [form, setForm] = useState({
        title: page.title ?? '',
        slug: page.slug ?? '',
        category: page.category ?? 'sakibarai',
        description: page.description ?? '',
        filterType: page.filterType ?? '',
        eyeCatchImage: page.eyeCatchImage ?? '',
        displayOrder: page.displayOrder ?? 0,
        isActive: page.isActive ?? true,
        manualRanking1: page.manualRanking1 ?? null,
        manualRanking2: page.manualRanking2 ?? null,
        manualRanking3: page.manualRanking3 ?? null,
        manualRanking4: page.manualRanking4 ?? null,
        manualRanking5: page.manualRanking5 ?? null,
    });

    console.log('EditModal form state:', form); // ← 追加


    const update = trpc.rankingPages.update.useMutation({
        onSuccess: () => { toast.success("更新しました"); onSaved(); onClose(); },
        onError: () => toast.error("更新に失敗しました"),
    });

    const { data: allProviders = [] } = trpc.providers.list.useQuery({ category: form.category });
    const cvButtonOnProviders = allProviders.filter(p => p.showOfficialButton);

    const availableFilters = FILTER_TYPES.filter(f => f.category === form.category);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card border border-border rounded-xl p-6 w-full max-w-lg mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-lg font-bold">{page.title} を編集</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-4">
                    <Field label="タイトル" required>
                        <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    </Field>

                    <Field label="スラグ（URL用）" required>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground shrink-0">/ranking/</span>
                            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                        </div>
                    </Field>

                    <Field label="カテゴリ" required>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                        >
                            <option value="sakibarai">先払い買取</option>
                            <option value="credit_card">クレジットカード現金化</option>
                        </select>
                    </Field>

                    <Field label="フィルタータイプ" required>
                        <select
                            value={form.filterType}
                            onChange={(e) => setForm({ ...form, filterType: e.target.value })}
                            className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                        >
                            {availableFilters.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="説明文（メタディスクリプション）">
                        <textarea
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none"
                            rows={3}
                        />
                    </Field>

                    <Field label="アイキャッチ画像">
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
                                            setForm({ ...form, eyeCatchImage: data.url });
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
                                        onClick={() => setForm({ ...form, eyeCatchImage: '' })}
                                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </Field>

                    <Field label="表示順">
                        <Input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
                    </Field>

                    <div className="border-t border-border pt-4">
                        <label className="text-sm font-medium text-foreground mb-3 block">手動ランキング設定（1〜5位）</label>
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((rank) => (
                                <div key={rank}>
                                    <label className="text-xs text-muted-foreground mb-1 block">{rank}位</label>
                                    <select
                                        value={form[`manualRanking${rank}` as keyof typeof form] as number || ''}
                                        onChange={(e) => setForm({ ...form, [`manualRanking${rank}`]: e.target.value ? Number(e.target.value) : null })}
                                        className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm"
                                    >
                                        <option value="">設定しない</option>
                                        {cvButtonOnProviders.map((p) => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                            ※CVボタンがONの業者のみ選択できます
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-2 border-t border-border">
                        <div>
                            <div className="text-sm font-medium text-foreground">公開状態</div>
                        </div>
                        <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                    </div>
                </div>

                <div className="flex gap-2 mt-6">
                    <Button variant="outline" className="flex-1" onClick={onClose}>キャンセル</Button>
                    <Button
                        className="flex-1 bg-primary"
                        onClick={() => {
                            const payload: any = {
                                id: page.id,
                                title: form.title,
                                slug: form.slug,
                                category: form.category,
                                description: form.description,
                                filterType: form.filterType,
                                eyeCatchImage: form.eyeCatchImage,
                                displayOrder: form.displayOrder,
                                isActive: form.isActive,
                            };

                            // null の場合のみ明示的に送信
                            if (form.manualRanking1) payload.manualRanking1 = form.manualRanking1;
                            else payload.manualRanking1 = null;

                            if (form.manualRanking2) payload.manualRanking2 = form.manualRanking2;
                            else payload.manualRanking2 = null;

                            if (form.manualRanking3) payload.manualRanking3 = form.manualRanking3;
                            else payload.manualRanking3 = null;

                            if (form.manualRanking4) payload.manualRanking4 = form.manualRanking4;
                            else payload.manualRanking4 = null;

                            if (form.manualRanking5) payload.manualRanking5 = form.manualRanking5;
                            else payload.manualRanking5 = null;

                            update.mutate(payload);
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

export default function AdminRankingPages() {
    const { user } = useAuth();
    const utils = trpc.useUtils();
    const [editingPage, setEditingPage] = useState<any>(null);
    const [showAddModal, setShowAddModal] = useState(false);

    const { data: pages = [], isLoading } = trpc.rankingPages.listAll.useQuery();

    const deletePage = trpc.rankingPages.delete.useMutation({
        onSuccess: () => { utils.rankingPages.listAll.invalidate(); toast.success("削除しました"); },
        onError: () => toast.error("削除に失敗しました"),
    });

    const handleDelete = (id: number, title: string) => {
        if (confirm(`「${title}」を削除してもよろしいですか？`)) {
            deletePage.mutate({ id });
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {showAddModal && (
                <AddModal
                    onClose={() => setShowAddModal(false)}
                    onSaved={() => utils.rankingPages.listAll.invalidate()}
                />
            )}
            {editingPage && (
                <EditModal
                    page={editingPage}
                    onClose={() => setEditingPage(null)}
                    onSaved={() => utils.rankingPages.listAll.invalidate()}
                />
            )}

            <div className="bg-sidebar text-sidebar-foreground border-b border-sidebar-border py-4">
                <div className="container flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/admin/providers">
                            <Button variant="ghost" size="sm" className="gap-2 text-sidebar-foreground hover:bg-sidebar-accent">
                                <ArrowLeft className="w-4 h-4" />業者管理へ
                            </Button>
                        </Link>
                        <div className="w-px h-6 bg-sidebar-border" />
                        <h1 className="font-serif text-xl font-bold">ランキングページ管理</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">管理者</Badge>
                        <span className="text-sm text-sidebar-foreground/70">{user?.name ?? '管理者'}</span>
                    </div>
                </div>
            </div>

            <div className="container py-8">
                <div className="flex items-center justify-between mb-6">
                    <p className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">{pages.length}</span>件のランキングページ
                    </p>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2" onClick={() => utils.rankingPages.listAll.invalidate()}>
                            <RefreshCw className="w-3.5 h-3.5" />更新
                        </Button>
                        <Button size="sm" className="gap-2 bg-primary" onClick={() => setShowAddModal(true)}>
                            <Plus className="w-3.5 h-3.5" />新規追加
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="bg-card border border-border rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/50">
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">タイトル</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">スラグ</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">カテゴリ</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">フィルター</th>
                                        <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">表示順</th>
                                        <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">状態</th>
                                        <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pages.map((p) => (
                                        <tr key={p.id} className={`border-b border-border last:border-0 hover:bg-secondary/30 transition-colors ${!p.isActive ? "opacity-50" : ""}`}>
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-foreground text-sm">{p.title}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <code className="text-xs bg-muted px-2 py-1 rounded">/ranking/{p.slug}</code>
                                            </td>
                                            <td className="px-4 py-3">
                                                {p.category === "sakibarai" ? (
                                                    <span className="badge-sakibarai">先払い買取</span>
                                                ) : (
                                                    <span className="badge-credit">現金化</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-xs text-muted-foreground">
                                                    {FILTER_TYPES.find(f => f.value === p.filterType)?.label ?? p.filterType}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center text-sm">{p.displayOrder}</td>
                                            <td className="px-4 py-3 text-center">
                                                <Badge variant={p.isActive ? "default" : "secondary"} className="text-xs">
                                                    {p.isActive ? "公開" : "非公開"}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingPage(p)}>
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600 hover:text-red-700" onClick={() => handleDelete(p.id, p.title)}>
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>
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