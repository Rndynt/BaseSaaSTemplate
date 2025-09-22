import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../../shared/schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function seedTenant(tenantSlug: string) {
  console.log(`🌱 Seeding tenant: ${tenantSlug}`);

  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL search_path TO tenant_${tenantSlug}, public`);

    // Seed tenant-specific settings
    const tenantSettings = [
      { key: 'business_hours', value: 'Mon-Fri: 9AM-6PM' },
      { key: 'currency', value: 'USD' },
      { key: 'tax_rate', value: '0.08' },
      { key: 'welcome_message', value: `Welcome to ${tenantSlug}!` },
    ];

    for (const setting of tenantSettings) {
      await client.query(`
        INSERT INTO settings (key, value, updated_at) 
        VALUES ($1, $2, NOW())
        ON CONFLICT (key) DO NOTHING
      `, [setting.key, setting.value]);
    }

    await client.query('COMMIT');
    console.log(`✅ Seeded tenant ${tenantSlug}`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`❌ Failed to seed tenant ${tenantSlug}:`, error);
    throw error;
  } finally {
    client.release();
  }
}

// Command line usage: ts-node seed-tenant.ts --tenant=example-tenant
if (require.main === module) {
  const args = process.argv.slice(2);
  const tenantArg = args.find(arg => arg.startsWith('--tenant='));
  
  if (!tenantArg) {
    console.error('❌ Please specify tenant: --tenant=TENANT_SLUG');
    process.exit(1);
  }

  const tenantSlug = tenantArg.split('=')[1];
  
  seedTenant(tenantSlug)
    .then(() => {
      console.log('🎉 Tenant seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Tenant seeding failed:', error);
      process.exit(1);
    })
    .finally(() => {
      pool.end();
    });
}
