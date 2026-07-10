import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  Headers,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { IsString, IsNotEmpty } from 'class-validator';
import type { Request } from 'express';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export class VerifyEmployeeDto {
  @IsString()
  @IsNotEmpty()
  employeeCode: string;
}

@ApiTags('Authentification')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(ThrottlerGuard)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Headers('user-agent') device_info?: string,
  ) {
    const ip = req.ip;
    return this.authService.login(dto.name, dto.password, ip, device_info);
  }

  @Post('verify-employee')
  async verifyEmployee(
    @Body() dto: VerifyEmployeeDto,
    @Req() req: Request,
    @Headers('user-agent') device_info?: string,
    @Headers('authorization') auth?: string,
  ) {
    const sessionToken = auth?.replace('Bearer ', '') ?? '';
    const ip = req.ip;
    return this.authService.verifyEmployeeByCode(
      dto.employeeCode,
      sessionToken,
      ip,
      device_info,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(
    @Req() req: Request,
    @Headers('authorization') auth?: string,
  ) {
    const token = auth?.replace('Bearer ', '') ?? '';
    const ip = req.ip;
    return this.authService.logout(token, ip);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Headers('authorization') auth?: string) {
    const token = auth?.replace('Bearer ', '') ?? '';
    return this.authService.me(token);
  }
}