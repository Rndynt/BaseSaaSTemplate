import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { DatabaseService } from '../../db/database.service';
import { eq, and } from 'drizzle-orm';
import { tenantUsers, tenants } from '../../../../shared/schema';
import { TenantRequest } from '../../middleware/tenant-context.middleware';

@Injectable()
export class TenantRoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private databaseService: DatabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }

    const request: TenantRequest = context.switchToHttp().getRequest();
    const user = request.user;
    const tenant = request.tenant;
    
    if (!user || !tenant) {
      return false;
    }

    const db = this.databaseService.getDb();
    
    // Get tenant by slug
    const [tenantRecord] = await db
      .select()
      .from(tenants)
      .where(eq(tenants.slug, tenant.slug))
      .limit(1);
    
    if (!tenantRecord) {
      return false;
    }

    // Get user's role in this tenant
    const [tenantUserRole] = await db
      .select({ role: tenantUsers.role })
      .from(tenantUsers)
      .where(and(
        eq(tenantUsers.userId, user.userId),
        eq(tenantUsers.tenantId, tenantRecord.id)
      ))
      .limit(1);

    if (!tenantUserRole) {
      return false;
    }

    return requiredRoles.includes(tenantUserRole.role);
  }
}
