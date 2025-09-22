import { Injectable, Scope } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../../shared/schema';

@Injectable({ scope: Scope.REQUEST })
export class DatabaseService {
  private pool: Pool;
  private db: any;
  private tenantSchema: string | null = null;

  constructor(private configService: ConfigService) {
    this.pool = new Pool({
      connectionString: this.configService.get('database.url'),
    });
    this.db = drizzle(this.pool, { schema });
  }

  async setTenantContext(tenantSlug: string) {
    this.tenantSchema = `tenant_${tenantSlug}`;
    const client = await this.pool.connect();
    
    try {
      await client.query(`SET LOCAL search_path TO ${this.tenantSchema}, public`);
    } finally {
      client.release();
    }
  }

  getDb() {
    return this.db;
  }

  getPool() {
    return this.pool;
  }

  getTenantSchema() {
    return this.tenantSchema;
  }

  async executeInTenant<T>(tenantSlug: string, operation: (db: any) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL search_path TO tenant_${tenantSlug}, public`);
      
      const tenantDb = drizzle(client, { schema });
      const result = await operation(tenantDb);
      
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async createTenantSchema(tenantSlug: string): Promise<void> {
    const schemaName = `tenant_${tenantSlug}`;
    const client = await this.pool.connect();
    
    try {
      // Create schema
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);
      
      // Create tenant-specific settings table
      await client.query(`
        CREATE TABLE IF NOT EXISTS ${schemaName}.settings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          key TEXT NOT NULL UNIQUE,
          value TEXT,
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `);

      console.log(`✅ Created tenant schema: ${schemaName}`);
    } finally {
      client.release();
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
