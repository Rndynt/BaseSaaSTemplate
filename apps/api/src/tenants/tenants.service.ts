import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../db/database.service';
import { eq } from 'drizzle-orm';
import { tenants, tenantUsers, users } from '../../../shared/schema';

@Injectable()
export class TenantsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll() {
    const db = this.databaseService.getDb();
    return db.select().from(tenants);
  }

  async create(createTenantDto: any) {
    const db = this.databaseService.getDb();
    
    const [newTenant] = await db
      .insert(tenants)
      .values(createTenantDto)
      .returning();

    // Create tenant schema
    await this.databaseService.createTenantSchema(newTenant.slug);

    return newTenant;
  }

  async addUser(tenantId: string, addUserDto: any) {
    const db = this.databaseService.getDb();
    
    return db
      .insert(tenantUsers)
      .values({
        tenantId,
        userId: addUserDto.userId,
        role: addUserDto.role,
        isOwner: addUserDto.isOwner || false,
      })
      .returning();
  }
}
