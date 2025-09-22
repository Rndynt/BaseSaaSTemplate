import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Req, 
  Res, 
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { LoginDto } from './dto/login.dto';
import { Request, Response } from 'express';
import { TenantRequest } from '../middleware/tenant-context.middleware';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register-tenant')
  async registerTenant(@Body() registerDto: RegisterTenantDto) {
    try {
      const result = await this.authService.registerTenant(registerDto);
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      
      return {
        success: true,
        redirectUrl: `${baseUrl}/t/${result.tenant.slug}/auth/callback?token=${result.accessToken}`,
        tenant: result.tenant,
      };
    } catch (error) {
      throw new HttpException({
        code: 'REGISTRATION_FAILED',
        message: error.message,
        details: error.details || null,
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    try {
      const result = await this.authService.login(loginDto);
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      
      if (result.memberships.length === 1) {
        const membership = result.memberships[0];
        return {
          success: true,
          redirectUrl: `${baseUrl}/t/${membership.slug}/auth/callback?token=${result.accessToken}`,
          membership,
        };
      } else {
        return {
          success: true,
          memberships: result.memberships,
          accessToken: result.accessToken,
          requiresSelection: true,
        };
      }
    } catch (error) {
      throw new HttpException({
        code: 'LOGIN_FAILED',
        message: error.message,
        details: null,
      }, HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  async refresh(@Req() req: Request) {
    try {
      const result = await this.authService.refreshTokens(req.user);
      return result;
    } catch (error) {
      throw new HttpException({
        code: 'REFRESH_FAILED',
        message: error.message,
        details: null,
      }, HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Res() res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return res.json({ success: true, message: 'Logged out successfully' });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() req: Request) {
    return req.user;
  }

  @Post('t/:slug/auth/callback')
  async tenantCallback(@Req() req: TenantRequest, @Body() body: { token: string }) {
    try {
      if (!req.tenant) {
        throw new Error('Invalid tenant context');
      }

      const result = await this.authService.validateTenantAccess(body.token, req.tenant.slug);
      return {
        success: true,
        user: result.user,
        tenant: result.tenant,
        tenantRole: result.tenantRole,
      };
    } catch (error) {
      throw new HttpException({
        code: 'TENANT_ACCESS_DENIED',
        message: error.message,
        details: null,
      }, HttpStatus.FORBIDDEN);
    }
  }
}
