#!/usr/bin/env node
/**
 * 222件の業者データをDBにインポート
 * スクレイピング結果のJSONから業者情報を抽出してDB に投入
 */

import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 環境変数から接続情報を取得
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL が設定されていません');
  process.exit(1);
}

// URLをパース
function parseDbUrl(url) {
  // ?ssl= 部分を削除
  const cleanUrl = url.split('?')[0];
  const match = cleanUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
  if (!match) {
    throw new Error('Invalid DATABASE_URL format');
  }
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: parseInt(match[4]),
    database: match[5],
  };
}

// スラッグを生成（URLフレンドリーな形式）
function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[\s\-]+/g, '-')
    .replace(/[^\w\-]/g, '')
    .substring(0, 100);
}

// JSONデータを読み込む
function loadProviderData() {
  const dataPath = '/home/ubuntu/scraper/all_providers_data_fixed.json';
  
  if (!fs.existsSync(dataPath)) {
    console.error(`❌ データファイルが見つかりません: ${dataPath}`);
    process.exit(1);
  }
  
  const rawData = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(rawData);
}

// 業者名をクリーンアップ（HTMLタグなどを削除）
function cleanProviderName(name) {
  return name
    .replace(/現金化情報/g, '')
    .replace(/【.*?】/g, '')
    .replace(/\?.*?を徹底解説/g, '')
    .replace(/\d{4}\.\d{2}\.\d{2}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 255);
}

// カテゴリを判定
function determineCategory(source, name) {
  // 5tayon は先払い買取、fore-front はクレジットカード現金化
  if (source === '5tayon') {
    return 'sakibarai';
  } else if (source === 'fore-front') {
    return 'credit_card';
  }
  return 'sakibarai'; // デフォルト
}

// 業者データをDB形式に変換
function transformProviderData(rawProvider) {
  const cleanName = cleanProviderName(rawProvider.name);
  const slug = generateSlug(cleanName);
  const category = determineCategory(rawProvider.source, rawProvider.name);
  
  return {
    name: cleanName,
    slug: slug,
    category: category,
    source: rawProvider.source,
    sourceUrl: rawProvider.url,
    officialUrl: rawProvider.url,
    businessHours: rawProvider.business_hours || '営業時間不明',
    minExchangeRate: rawProvider.exchange_rate ? Math.max(0, rawProvider.exchange_rate - 10) : null,
    maxExchangeRate: rawProvider.exchange_rate || null,
    transferSpeed: rawProvider.transfer_speed || '不明',
    description: rawProvider.description || '',
    features: JSON.stringify([]),
    
    // フィルター情報
    noVerification: rawProvider.no_verification || false,
    sameDayTransfer: rawProvider.same_day_transfer || false,
    lineComplete: rawProvider.line_complete || false,
    noExamination: rawProvider.no_examination || false,
    affiliation: rawProvider.affiliation || null,
    supportedApps: JSON.stringify([]),
    creditCardSupport: category === 'credit_card',
    carrierPaymentSupport: false,
    
    // 管理フラグ
    showOfficialButton: true,
    isActive: true,
    isFeatured: false,
    displayOrder: 0,
    score: null,
    reviewCount: 0,
  };
}

// DBにインポート
async function importProviders() {
  console.log('🚀 業者データのインポート開始...\n');
  
  const dbConfig = parseDbUrl(DATABASE_URL);
  // TiDB Cloud用のSSL設定
  dbConfig.ssl = { rejectUnauthorized: false };
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    // 既存データをクリア（オプション）
    // await connection.execute('DELETE FROM providers');
    // console.log('✓ 既存データをクリア');
    
    // JSONデータを読み込む
    const rawProviders = loadProviderData();
    console.log(`📊 ${rawProviders.length} 件の業者データを読み込みました\n`);
    
    // 重複チェック用のセット
    const existingSlugs = new Set();
    const [existingProviders] = await connection.execute('SELECT slug FROM providers');
    existingProviders.forEach(p => existingSlugs.add(p.slug));
    
    let importedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    // バッチインサート用のデータ
    const batchSize = 50;
    let batch = [];
    
    for (const rawProvider of rawProviders) {
      try {
        const provider = transformProviderData(rawProvider);
        
        // 重複チェック
        if (existingSlugs.has(provider.slug)) {
          skippedCount++;
          continue;
        }
        
        batch.push(provider);
        
        // バッチサイズに達したらインサート
        if (batch.length >= batchSize) {
          await insertBatch(connection, batch);
          importedCount += batch.length;
          console.log(`✓ ${importedCount} 件インポート完了...`);
          batch = [];
        }
        
      } catch (error) {
        console.error(`❌ エラー: ${error.message}`);
        errorCount++;
      }
    }
    
    // 残りのバッチをインサート
    if (batch.length > 0) {
      await insertBatch(connection, batch);
      importedCount += batch.length;
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('✅ インポート完了');
    console.log(`   インポート数: ${importedCount} 件`);
    console.log(`   スキップ数: ${skippedCount} 件（重複）`);
    console.log(`   エラー数: ${errorCount} 件`);
    console.log('='.repeat(70));
    
  } finally {
    await connection.end();
  }
}

// バッチインサート
async function insertBatch(connection, batch) {
  if (batch.length === 0) return;
  
  const columns = [
    'name', 'slug', 'category', 'source', 'sourceUrl', 'officialUrl',
    'businessHours', 'minExchangeRate', 'maxExchangeRate', 'transferSpeed',
    'description', 'features', 'noVerification', 'sameDayTransfer',
    'lineComplete', 'noExamination', 'affiliation', 'supportedApps',
    'creditCardSupport', 'carrierPaymentSupport', 'showOfficialButton',
    'isActive', 'isFeatured', 'displayOrder', 'score', 'reviewCount'
  ];
  
  const placeholders = batch.map(() => 
    '(' + columns.map(() => '?').join(',') + ')'
  ).join(',');
  
  const values = [];
  batch.forEach(provider => {
    columns.forEach(col => {
      values.push(provider[col] ?? null);
    });
  });
  
  const sql = `INSERT INTO providers (${columns.join(',')}) VALUES ${placeholders}`;
  
  await connection.execute(sql, values);
}

// メイン実行
importProviders().catch(error => {
  console.error('❌ インポート失敗:', error);
  process.exit(1);
});
