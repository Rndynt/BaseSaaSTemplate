import { 
  Controller, 
  Get, 
  Put, 
  Body, 
  UseGuards, 
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GlobalRoleGuard } from '../rbac/guards/global-role.guard';
import { TenantRoleGuard } from '../rbac/guards/tenant-role.guard';
import { Roles } from '../rbac/decorators/roles.decorator';
import { SettingsService } from './settings.service';
import { TenantRequest } from '../middleware/tenant-context.middleware';

@Controller()
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // Global settings
  @Get('settings')
  @UseGuards(GlobalRoleGuard)
  @Roles('superadmin', 'admin')
  async getGlobalSettings() {
    return this.settingsService.getGlobalSettings();
  }

  @Put('settings')
  @UseGuards(GlobalRoleGuard)
  @Roles('superadmin', 'admin')
  async updateGlobalSettings(@Body() settings: Record<string, any>) {
    return this.settingsService.updateGlobalSettings(settings);
  }

  // Tenant-specific settings
  @Get('t/:slug/tenant/settings')
  @UseGuards(TenantRoleGuard)
  @Roles('tenant-owner', 'tenant-admin')
  async getTenantSettings(@Req() req: TenantRequest) {
    if (!req.tenant) {
      throw new Error('Tenant context not found');
    }
    return this.settingsService.getTenantSettings(req.tenant.slug);
  }

  @Put('t/:slug/tenant/settings')
  @UseGuards(TenantRoleGuard)
  @Roles('tenant-owner', 'tenant-admin')
  async updateTenantSettings(
    @Req() req: TenantRequest, 
    @Body() settings: Record<string, any>
  ) {
    if (!req.tenant) {
      throw new Error('Tenant context not found');
    }
    return this.settingsService.updateTenantSettings(req.tenant.slug, settings);
  }
}
