import { Module } from '@nestjs/common';
import { DatabaseModule } from '../db/database.module';
import { GlobalRoleGuard } from './guards/global-role.guard';
import { TenantRoleGuard } from './guards/tenant-role.guard';

@Module({
  imports: [DatabaseModule],
  providers: [GlobalRoleGuard, TenantRoleGuard],
  exports: [GlobalRoleGuard, TenantRoleGuard],
})
export class RbacModule {}
