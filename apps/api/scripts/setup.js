const { spawn } = require('child_process');
const { Pool } = require('pg');

async function runCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    const process = spawn(command, args, { stdio: 'inherit' });
    
    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
  });
}

async function createAutoTenants() {
  const autoTenants = process.env.AUTO_TENANTS;
  if (!autoTenants) {
    console.log('ℹ️  No AUTO_TENANTS specified, skipping auto-creation');
    return;
  }

  const tenantPairs = autoTenants.split(',').map(pair => {
    const [slug, businessType] = pair.split(':');
    return { slug: slug.trim(), businessType: businessType.trim() };
  });

  console.log(`🏢 Creating ${tenantPairs.length} auto tenants...`);

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    for (const tenant of tenantPairs) {
      const { slug, businessType } = tenant;
      const ownerEmailVar = `OWNER_EMAIL_${slug.replace('-', '_')}`;
      const ownerEmail = process.env[ownerEmailVar] || `owner-${slug}@demo.local`;
      const ownerPassword = 'password123'; // Default for demo

      console.log(`Creating tenant: ${slug} (${businessType})`);
      
      // Create schema
      await pool.query(`CREATE SCHEMA IF NOT EXISTS tenant_${slug}`);
      
      // Create tenant-specific settings table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tenant_${slug}.settings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          key TEXT NOT NULL UNIQUE,
          value TEXT,
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `);

      console.log(`✅ Created tenant ${slug}`);
    }
  } catch (error) {
    console.error('❌ Failed to create auto tenants:', error);
  } finally {
    await pool.end();
  }
}

async function main() {
  console.log('🚀 Starting MonoPoS setup...');

  try {
    // 1. Seed public schema
    console.log('1️⃣ Seeding public schema...');
    await runCommand('npm', ['run', 'seed:public']);

    // 2. Create auto tenants
    console.log('2️⃣ Creating auto tenants...');
    await createAutoTenants();

    console.log('🎉 Setup completed successfully!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Run: npm run dev');
    console.log('2. Visit your API at http://localhost:8000');
    console.log('3. Run frontend: npm run web:dev');

  } catch (error) {
    console.error('💥 Setup failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
