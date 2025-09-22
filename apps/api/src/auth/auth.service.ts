import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../db/database.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { eq, and } from 'drizzle-orm';
import { users, tenants, tenantUsers, tenantCatalog } from '../../../shared/schema';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async registerTenant(registerDto: RegisterTenantDto) {
    const db = this.databaseService.getDb();
    
    // Check if email already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, registerDto.owner.email))
      .limit(1);
      
    if (existingUser.length > 0) {
      throw new Error('Email already registered');
    }

    // Check if slug already exists
    const existingTenant = await db
      .select()
      .from(tenants)
      .where(eq(tenants.slug, registerDto.business.slug))
      .limit(1);
      
    if (existingTenant.length > 0) {
      throw new Error('Tenant slug already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(registerDto.owner.password, saltRounds);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email: registerDto.owner.email,
        passwordHash: hashedPassword,
        name: registerDto.owner.name,
        isActive: true,
      })
      .returning();

    // Create tenant
    const [newTenant] = await db
      .insert(tenants)
      .values({
        name: registerDto.business.name,
        slug: registerDto.business.slug,
        businessType: registerDto.business.businessType,
        status: 'active',
      })
      .returning();

    // Create tenant schema
    await this.databaseService.createTenantSchema(newTenant.slug);

    // Add to tenant catalog
    await db
      .insert(tenantCatalog)
      .values({
        tenantId: newTenant.id,
        schemaName: `tenant_${newTenant.slug}`,
      });

    // Link user to tenant as owner
    await db
      .insert(tenantUsers)
      .values({
        tenantId: newTenant.id,
        userId: newUser.id,
        role: 'tenant-owner',
        isOwner: true,
      });

    // Generate JWT
    const payload = { 
      userId: newUser.id, 
      email: newUser.email,
      tenantId: newTenant.id,
      slug: newTenant.slug,
    };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: newUser,
      tenant: newTenant,
    };
  }

  async login(loginDto: LoginDto) {
    const db = this.databaseService.getDb();

    // Find user by email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, loginDto.email))
      .limit(1);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Get user's tenant memberships
    const memberships = await db
      .select({
        tenantId: tenantUsers.tenantId,
        slug: tenants.slug,
        businessName: tenants.name,
        businessType: tenants.businessType,
        role: tenantUsers.role,
        isOwner: tenantUsers.isOwner,
      })
      .from(tenantUsers)
      .innerJoin(tenants, eq(tenantUsers.tenantId, tenants.id))
      .where(and(
        eq(tenantUsers.userId, user.id),
        eq(tenants.status, 'active')
      ));

    if (memberships.length === 0) {
      throw new UnauthorizedException('No active tenant memberships found');
    }

    // Generate JWT with basic user info (tenant context added later)
    const payload = { 
      userId: user.id, 
      email: user.email,
    };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    return {
      accessToken,
      refreshToken,
      user,
      memberships,
    };
  }

  async refreshTokens(user: any) {
    const payload = { 
      userId: user.userId, 
      email: user.email,
    };
    
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async validateTenantAccess(token: string, tenantSlug: string) {
    const db = this.databaseService.getDb();

    try {
      const decoded = this.jwtService.verify(token);
      
      // Get user
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, decoded.userId))
        .limit(1);

      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Get tenant
      const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, tenantSlug))
        .limit(1);

      if (!tenant || tenant.status !== 'active') {
        throw new Error('Tenant not found or inactive');
      }

      // Check user's access to this tenant
      const [tenantAccess] = await db
        .select()
        .from(tenantUsers)
        .where(and(
          eq(tenantUsers.userId, user.id),
          eq(tenantUsers.tenantId, tenant.id)
        ))
        .limit(1);

      if (!tenantAccess) {
        throw new Error('Access denied to this tenant');
      }

      return {
        user,
        tenant,
        tenantRole: tenantAccess.role,
      };
    } catch (error) {
      throw new Error(`Token validation failed: ${error.message}`);
    }
  }
}
