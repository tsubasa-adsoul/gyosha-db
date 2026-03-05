import sqlite3
from datetime import datetime

def main():
    conn = sqlite3.connect('local.db')
    cursor = conn.cursor()
    
    now = int(datetime.now().timestamp())
    
    ranking_pages = [
        # 先払い買取
        {
            'slug': 'sakibarai-line-kanketsu',
            'category': 'sakibarai',
            'title': 'LINE完結ランキング',
            'description': 'LINEだけで申込み完結できる先払い買取業者のランキング。面倒な手続き不要で即日入金可能。',
            'filterType': 'line_complete',
            'displayOrder': 1,
        },
        {
            'slug': 'sakibarai-shinsa-nashi',
            'category': 'sakibarai',
            'title': '審査なしランキング',
            'description': '審査なしで利用できる先払い買取業者のランキング。信用情報に不安がある方でも安心。',
            'filterType': 'no_examination',
            'displayOrder': 2,
        },
        {
            'slug': 'sakibarai-sokuji-nyukin',
            'category': 'sakibarai',
            'title': '即日入金ランキング',
            'description': '最短即日入金可能な先払い買取業者のランキング。今すぐ現金が必要な方におすすめ。',
            'filterType': 'instant_deposit',
            'displayOrder': 3,
        },
        {
            'slug': 'sakibarai-gosanke',
            'category': 'sakibarai',
            'title': '御三家系列ランキング',
            'description': '信頼性の高い御三家系列の先払い買取業者ランキング。安心・安全な取引が可能。',
            'filterType': 'gosanke',
            'displayOrder': 4,
        },
        {
            'slug': 'sakibarai-tool',
            'category': 'sakibarai',
            'title': 'ツール系列ランキング',
            'description': 'ツール系列の先払い買取業者ランキング。スピード対応が魅力。',
            'filterType': 'tool',
            'displayOrder': 5,
        },
        # 現金化
        {
            'slug': 'credit-card-kokankinritsu',
            'category': 'credit_card',
            'title': '高換金率ランキング',
            'description': '換金率90%以上のクレジットカード現金化業者ランキング。少しでも多く現金化したい方向け。',
            'filterType': 'high_rate',
            'displayOrder': 10,
        },
        {
            'slug': 'credit-card-sokuji-furikomi',
            'category': 'credit_card',
            'title': '即日振込ランキング',
            'description': '最短即日振込対応のクレジットカード現金化業者ランキング。緊急時に最適。',
            'filterType': 'instant_transfer',
            'displayOrder': 11,
        },
    ]
    
    for page in ranking_pages:
        cursor.execute("""
            INSERT INTO ranking_pages (slug, category, title, description, filterType, eyeCatchImage, isActive, displayOrder, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, NULL, 1, ?, ?, ?)
        """, (
            page['slug'],
            page['category'],
            page['title'],
            page['description'],
            page['filterType'],
            page['displayOrder'],
            now,
            now,
        ))
    
    conn.commit()
    conn.close()
    
    print(f"✓ {len(ranking_pages)}件のランキングページを作成しました")

if __name__ == "__main__":
    main()