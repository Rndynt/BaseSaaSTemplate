import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../db/database.service';
import { eq } from 'drizzle-orm';
import { settings } from '../../../shared/schema';

@Injectable()
export class SettingsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getGlobalSettings() {
    const db = this.databaseService.getDb();
    const allSettings = await db.select().from(settings);
    
    // Convert to key-value object
    const settingsObj = {};
    allSettings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });
    
    return settingsObj;
  }

  async updateGlobalSettings(settingsData: Record<string, any>) {
    const db = this.databaseService.getDb();
    
    for (const [key, value] of Object.entries(settingsData)) {
      await db
        .insert(settings)
        .values({ key, value: String(value) })
        .onConflictDoUpdate({
          target: settings.key,
          set: { value: String(value), updatedAt: new Date() },
        });
    }
    
    return { success: true };
  }

  async getTenantSettings(tenantSlug: string) {
    return this.databaseService.executeInTenant(tenantSlug, async (db) => {
      const result = await db.execute(`SELECT key, value FROM settings ORDER BY key`);
      
      const settingsObj = {};
      result.rows.forEach(row => {
        settingsObj[row.key] = row.value;
      });
      
      return settingsObj;
    });
  }

  async updateTenantSettings(tenantSlug: string, settingsData: Record<string, any>) {
    return this.databaseService.executeInTenant(tenantSlug, async (db) => {
      for (const [key, value] of Object.entries(settingsData)) {
        await db.execute(`
          INSERT INTO settings (key, value, updated_at) 
          VALUES ($1, $2, NOW())
          ON CONFLICT (key) 
          DO UPDATE SET value = $2, updated_at = NOW()
        `, [key, String(value)]);
      }
      
      return { success: true };
    });
  }
}
