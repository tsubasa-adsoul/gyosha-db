import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const DB_URL = process.env.DATABASE_URL;

if (!DB_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

// URLをパース
const url = new URL(DB_URL);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: 'amazon',
};

// 業者ごとのフィルター情報マッピング
const providerFilters = {
  // 先払い買取業者
  'ROCKY': {
    category: 'sakibarai',
    completionMethod: JSON.stringify(['WEB完結', 'LINE完結']),
    buyingMethod: JSON.stringify(['先払い買取']),
    noVerification: true,
    sameDayTransfer: true,
    businessDays: JSON.stringify(['24時間営業']),
    affiliationTag: 'ツール系列',
  },
  'バイチケ': {
    category: 'sakibarai',
    completionMethod: JSON.stringify(['WEB完結']),
    buyingMethod: JSON.stringify(['先払い買取']),
    noVerification: true,
    sameDayTransfer: true,
    businessDays: JSON.stringify(['24時間営業']),
    affiliationTag: 'ツール系列',
  },
  'たまご': {
    category: 'sakibarai',
    completionMethod: JSON.stringify(['WEB完結', 'LINE完結']),
    buyingMethod: JSON.stringify(['先払い買取']),
    noVerification: true,
    sameDayTransfer: true,
    businessDays: JSON.stringify(['24時間営業']),
    affiliationTag: '御三家',
  },
  // 後払いアプリ現金化業者
  'PayPay後払い': {
    category: 'credit_card',
    supportedApps: JSON.stringify(['PayPay後払い']),
    paymentMethods: JSON.stringify(['後払いアプリ']),
    creditCardSupport: false,
    carrierPaymentSupport: false,
  },
  'au PAY スマートローン': {
    category: 'credit_card',
    supportedApps: JSON.stringify(['au PAY スマートローン']),
    paymentMethods: JSON.stringify(['キャリア決済']),
    creditCardSupport: false,
    carrierPaymentSupport: true,
  },
};

async function enrichProviders() {
  const connection = await mysql.createConnection(config);

  try {
    // 全業者を取得
    const [providers] = await connection.query('SELECT id, name FROM providers');

    console.log(`Found ${providers.length} providers to enrich`);

    for (const provider of providers) {
      const filters = providerFilters[provider.name];

      if (!filters) {
        console.log(`No filters found for ${provider.name}, skipping...`);
        continue;
      }

      // フィルター情報を更新
      const updateQuery = `
        UPDATE providers SET
          completionMethod = ?,
          buyingMethod = ?,
          noVerification = ?,
          sameDayTransfer = ?,
          businessDays = ?,
          affiliationTag = ?,
          supportedApps = ?,
          paymentMethods = ?,
          creditCardSupport = ?,
          carrierPaymentSupport = ?,
          updatedAt = NOW()
        WHERE id = ?
      `;

      const values = [
        filters.completionMethod || null,
        filters.buyingMethod || null,
        filters.noVerification ? 1 : 0,
        filters.sameDayTransfer ? 1 : 0,
        filters.businessDays || null,
        filters.affiliationTag || null,
        filters.supportedApps || null,
        filters.paymentMethods || null,
        filters.creditCardSupport ? 1 : 0,
        filters.carrierPaymentSupport ? 1 : 0,
        provider.id,
      ];

      await connection.query(updateQuery, values);
      console.log(`✓ Updated ${provider.name}`);
    }

    console.log('\n✓ All providers enriched successfully!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

enrichProviders();
