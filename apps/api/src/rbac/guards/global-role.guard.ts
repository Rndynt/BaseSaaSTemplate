import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { DatabaseService } from '../../db/database.service';
import { eq, and } from 'drizzle-orm';
import { userRoles, roles } from '../../../../shared/schema';

@Injectable()
export class GlobalRoleGuard implements CanActivate {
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

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      return false;
    }

    const db = this.databaseService.getDb();
    
    // Get user's global roles
    const userGlobalRoles = await db
      .select({ roleName: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(and(
        eq(userRoles.userId, user.userId),
        eq(roles.scope, 'global')
      ));

    const userRoleNames = userGlobalRoles.map(r => r.roleName);
    
    return requiredRoles.some(role => userRoleNames.includes(role));
  }
}
