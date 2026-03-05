import json
import sqlite3
from datetime import datetime

def import_providers_to_db():
    """JSONデータをSQLiteデータベースにインポート"""
    
    # JSONファイルを読み込み
    print("JSONファイルを読み込み中...")
    with open('scripts/providers_complete.json', 'r', encoding='utf-8') as f:
        providers = json.load(f)
    
    print(f"読み込み完了: {len(providers)}件")
    
    # データベースに接続
    print("\nデータベースに接続中...")
    conn = sqlite3.connect('local.db')
    cursor = conn.cursor()
    
    # 既存データを確認
    cursor.execute("SELECT COUNT(*) FROM providers")
    existing_count = cursor.fetchone()[0]
    print(f"既存データ: {existing_count}件")
    
    # データをインポート
    imported_count = 0
    skipped_count = 0
    
    for provider in providers:
        # 既に存在するか確認（slugで判定）
        cursor.execute("SELECT id FROM providers WHERE slug = ?", (provider['slug'],))
        existing = cursor.fetchone()
        
        if existing:
            print(f"スキップ: {provider['name']} (既に存在)")
            skipped_count += 1
            continue
        
        # officialUrlが未設定の場合はCVボタンOFF
        show_button = 1 if provider.get('officialUrl') else 0

        cursor.execute("""
            INSERT INTO providers (
                name, slug, category, source, sourceUrl,
                minExchangeRate, maxExchangeRate, transferSpeed,
                businessHours, address, tel, email,
                officialUrl, tableData, companyInfo, supportedApps, affiliationTag, eyeCatchImage,
                showOfficialButton, isActive, isFeatured, displayOrder,
                createdAt, updatedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            provider.get('name'),
            provider.get('slug'),
            provider.get('category', 'sakibarai'),
            provider.get('source'),
            provider.get('sourceUrl'),
            provider.get('minExchangeRate'),
            provider.get('maxExchangeRate'),
            provider.get('transferSpeed'),
            provider.get('businessHours'),
            provider.get('address'),
            provider.get('tel'),
            provider.get('email'),
            provider.get('officialUrl'),
            provider.get('tableData'),
            provider.get('companyInfo'),
            provider.get('supportedApps'),
            provider.get('affiliationTag'),
            provider.get('eyeCatchImage'),
            show_button,  # showOfficialButton
            1,  # isActive
            0,  # isFeatured
            0,  # displayOrder
            int(datetime.now().timestamp() * 1000),
            int(datetime.now().timestamp() * 1000),
        ))
        
        provider_id = cursor.lastrowid
        
        # 5ch口コミをインポート
        comments = provider.get('comments_5ch', [])
        for comment in comments:
            cursor.execute("""
                INSERT INTO comments_5ch (
                    providerId, title, content, rating,
                    sentiment, threadUrl, postNumber,
                    posterName, extractedAt, isVerified,
                    createdAt, updatedAt
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                provider_id,
                comment.get('title'),
                comment.get('content'),
                comment.get('rating'),
                None,  # sentiment
                comment.get('threadUrl'),
                comment.get('postNumber'),
                comment.get('posterName'),
                int(datetime.now().timestamp() * 1000),  # extractedAt
                0,  # isVerified
                int(datetime.now().timestamp() * 1000),  # createdAt
                int(datetime.now().timestamp() * 1000),  # updatedAt
            ))
        
        print(f"✓ インポート成功: {provider['name']} (口コミ: {len(comments)}件)")
        imported_count += 1
    
    # コミット
    conn.commit()
    conn.close()
    
    print("\n" + "=" * 50)
    print(f"インポート完了")
    print(f"  追加: {imported_count}件")
    print(f"  スキップ: {skipped_count}件")
    print("=" * 50)


if __name__ == "__main__":
    import_providers_to_db()
