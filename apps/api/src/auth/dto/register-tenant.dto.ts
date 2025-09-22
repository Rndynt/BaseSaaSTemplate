import { IsEmail, IsString, MinLength, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class OwnerDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

class BusinessDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEnum(['cafe', 'restaurant', 'retail', 'bar', 'bakery', 'other'])
  businessType: 'cafe' | 'restaurant' | 'retail' | 'bar' | 'bakery' | 'other';

  @IsString()
  @MinLength(1)
  slug: string;
}

export class RegisterTenantDto {
  @Type(() => OwnerDto)
  owner: OwnerDto;

  @Type(() => BusinessDto)
  business: BusinessDto;
}
