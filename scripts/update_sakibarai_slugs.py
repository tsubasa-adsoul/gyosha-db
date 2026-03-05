import sqlite3
import re
from pykakasi import kakasi

def to_slug(name):
    """業者名をスラッグに変換（重複削除）"""
    kks = kakasi()
    result = kks.convert(name)
    romaji = ''.join([item['hepburn'] for item in result])
    
    # 小文字化、英数字とハイフンのみ残す
    slug = re.sub(r'[^a-z0-9]+', '-', romaji.lower())
    slug = re.sub(r'-+', '-', slug).strip('-')
    
    # 重複する単語を削除（例: kaitori-good-kaitori-good → kaitori-good）
    words = slug.split('-')
    seen = set()
    unique_words = []
    for word in words:
        if word not in seen:
            unique_words.append(word)
            seen.add(word)
    
    return '-'.join(unique_words)

def main():
    conn = sqlite3.connect('local.db')
    cursor = conn.cursor()
    
    # 先払い買取業者でスラッグが "service-" で始まるものを取得
    cursor.execute("""
        SELECT id, name, slug 
        FROM providers 
        WHERE category = 'sakibarai' 
        AND slug LIKE 'service-%'
    """)
    
    providers = cursor.fetchall()
    print(f"対象業者: {len(providers)}件\n")
    
    # まずプレビュー表示
    print("=== 変更プレビュー ===")
    for provider_id, name, old_slug in providers[:10]:  # 最初の10件だけ表示
        new_slug = to_slug(name)
        print(f"{name}: {old_slug} → {new_slug}")
    
    if len(providers) > 10:
        print(f"... 他 {len(providers) - 10}件")
    
    print("\n実行しますか？ (y/n): ", end='')
    confirm = input().strip().lower()
    
    if confirm != 'y':
        print("キャンセルしました")
        conn.close()
        return
    
    updated = 0
    
    for provider_id, name, old_slug in providers:
        new_slug = to_slug(name)
        
        # 重複チェック
        cursor.execute("SELECT COUNT(*) FROM providers WHERE slug = ? AND id != ?", (new_slug, provider_id))
        if cursor.fetchone()[0] > 0:
            # 重複する場合は末尾に数字を追加
            suffix = 1
            while True:
                test_slug = f"{new_slug}-{suffix}"
                cursor.execute("SELECT COUNT(*) FROM providers WHERE slug = ?", (test_slug,))
                if cursor.fetchone()[0] == 0:
                    new_slug = test_slug
                    break
                suffix += 1
        
        # 更新
        cursor.execute("UPDATE providers SET slug = ? WHERE id = ?", (new_slug, provider_id))
        updated += 1
    
    conn.commit()
    conn.close()
    
    print(f"\n✓ 完了: {updated}件更新しました")
    print("問題があれば以下で復元できます:")
    print("  copy local.db.backup local.db")

if __name__ == "__main__":
    main()