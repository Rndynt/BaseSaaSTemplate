import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { DatabaseService } from '../db/database.service';

export interface TenantRequest extends Request {
  tenant?: {
    slug: string;
    schema: string;
  };
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  constructor(private readonly databaseService: DatabaseService) {}

  async use(req: TenantRequest, res: Response, next: NextFunction) {
    const path = req.path;
    
    // Check if this is a tenant-scoped request (starts with /api/t/:slug)
    const tenantMatch = path.match(/^\/api\/t\/([^\/]+)/);
    
    if (tenantMatch) {
      const tenantSlug = tenantMatch[1];
      req.tenant = {
        slug: tenantSlug,
        schema: `tenant_${tenantSlug}`,
      };
      
      // Set tenant context in database service
      await this.databaseService.setTenantContext(tenantSlug);
    }
    
    next();
  }
}
