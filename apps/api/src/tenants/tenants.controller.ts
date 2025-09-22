import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  UseGuards, 
  Req,
  Param,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GlobalRoleGuard } from '../rbac/guards/global-role.guard';
import { Roles } from '../rbac/decorators/roles.decorator';
import { TenantsService } from './tenants.service';
import { Request } from 'express';

@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  @UseGuards(GlobalRoleGuard)
  @Roles('superadmin', 'admin')
  async getAllTenants() {
    return this.tenantsService.findAll();
  }

  @Post()
  @UseGuards(GlobalRoleGuard)
  @Roles('superadmin')
  async createTenant(@Body() createTenantDto: any) {
    return this.tenantsService.create(createTenantDto);
  }

  @Post(':id/users')
  @UseGuards(GlobalRoleGuard)
  @Roles('superadmin', 'admin')
  async addUserToTenant(
    @Param('id') tenantId: string,
    @Body() addUserDto: any
  ) {
    return this.tenantsService.addUser(tenantId, addUserDto);
  }
}
