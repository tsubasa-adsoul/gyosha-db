/**
 * 業者データをDBにインポートするスクリプト
 * Usage: node scripts/import-providers.mjs
 */

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// .env を読み込む
const envPath = join(__dirname, "../.env");
try {
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
} catch {}

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not found");
  process.exit(1);
}

// スラッグ生成
function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80);
}

// スクレイピングデータ
const rawData = JSON.parse(
  readFileSync(join(__dirname, "../../scraper/businesses.json"), "utf-8")
);

// データ変換
function transformProvider(raw, index) {
  const category = raw.source === "5tayon.com" ? "sakibarai" : "credit_card";
  const name = raw.name || "不明";
  const slug = toSlug(name) + "-" + (index + 1);

  return {
    name,
    slug,
    category,
    source: raw.source || null,
    sourceUrl: raw.detail_url || null,
    officialUrl: raw.official_url || null,
    tel: raw.tel && raw.tel !== "非公開" && raw.tel !== "不明（記載なし）" ? raw.tel : null,
    email: raw.email || null,
    address: raw.address || null,
    businessHours: raw.business_hours || null,
    foundedYear: raw.founded_year || null,
    minExchangeRate: raw.min_exchange_rate && raw.min_exchange_rate !== "" ? raw.min_exchange_rate : null,
    maxExchangeRate: raw.max_exchange_rate && raw.max_exchange_rate !== "" ? raw.max_exchange_rate : null,
    transferSpeed: raw.transfer_speed || null,
    limitMin: raw.limit_min || null,
    limitMax: raw.limit_max || null,
    score: raw.score && raw.score !== "" ? raw.score : null,
    reviewCount: raw.review_count ? parseInt(raw.review_count) || 0 : 0,
    features: raw.features && raw.features.length > 0 ? JSON.stringify(raw.features) : null,
    description: raw.description || null,
    showOfficialButton: raw.has_official_site === true ? 1 : 0,
    isActive: 1,
    isFeatured: 0,
    displayOrder: index,
  };
}

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);

  try {
    console.log("Connected to database");

    // 既存データを確認
    const [existing] = await connection.execute("SELECT COUNT(*) as cnt FROM providers");
    console.log(`Existing providers: ${existing[0].cnt}`);

    let imported = 0;
    let skipped = 0;

    for (let i = 0; i < rawData.length; i++) {
      const raw = rawData[i];
      const provider = transformProvider(raw, i);

      // 同名業者の確認
      const [rows] = await connection.execute(
        "SELECT id FROM providers WHERE name = ? LIMIT 1",
        [provider.name]
      );

      if (rows.length > 0) {
        // 更新
        await connection.execute(
          `UPDATE providers SET
            slug=?, category=?, source=?, sourceUrl=?, officialUrl=?, tel=?, email=?,
            address=?, businessHours=?, foundedYear=?, minExchangeRate=?, maxExchangeRate=?,
            transferSpeed=?, limitMin=?, limitMax=?, score=?, reviewCount=?, features=?,
            description=?, showOfficialButton=?, isActive=?, displayOrder=?
          WHERE name=?`,
          [
            provider.slug, provider.category, provider.source, provider.sourceUrl,
            provider.officialUrl, provider.tel, provider.email, provider.address,
            provider.businessHours, provider.foundedYear, provider.minExchangeRate,
            provider.maxExchangeRate, provider.transferSpeed, provider.limitMin,
            provider.limitMax, provider.score, provider.reviewCount, provider.features,
            provider.description, provider.showOfficialButton, provider.isActive,
            provider.displayOrder, provider.name,
          ]
        );
        console.log(`  Updated: ${provider.name}`);
        skipped++;
      } else {
        // 挿入
        await connection.execute(
          `INSERT INTO providers (name, slug, category, source, sourceUrl, officialUrl, tel, email,
            address, businessHours, foundedYear, minExchangeRate, maxExchangeRate,
            transferSpeed, limitMin, limitMax, score, reviewCount, features,
            description, showOfficialButton, isActive, isFeatured, displayOrder)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            provider.name, provider.slug, provider.category, provider.source,
            provider.sourceUrl, provider.officialUrl, provider.tel, provider.email,
            provider.address, provider.businessHours, provider.foundedYear,
            provider.minExchangeRate, provider.maxExchangeRate, provider.transferSpeed,
            provider.limitMin, provider.limitMax, provider.score, provider.reviewCount,
            provider.features, provider.description, provider.showOfficialButton,
            provider.isActive, provider.isFeatured, provider.displayOrder,
          ]
        );
        console.log(`  Imported: ${provider.name} (${provider.category})`);
        imported++;
      }
    }

    console.log(`\n✅ Done: ${imported} imported, ${skipped} updated`);

    // 確認
    const [final] = await connection.execute("SELECT COUNT(*) as cnt FROM providers");
    console.log(`Total providers in DB: ${final[0].cnt}`);

  } finally {
    await connection.end();
  }
}

main().catch(console.error);
