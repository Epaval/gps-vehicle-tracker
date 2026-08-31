import { Controller, Post, Body, Param, Req, Get, UseGuards } from '@nestjs/common';
import { GpsService } from './gps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator'; // ⚠️ Importado desde el decorador
import { Role } from '@prisma/client';

@Controller('gps')
@UseGuards(JwtAuthGuard)
export class GpsController {
  constructor(private readonly gpsService: GpsService) {}

  @Post(':vehicleId/request-otp')
  async requestOtp(@Param('vehicleId') vehicleId: string, @Req() req: any) {
    const userId = req.user.id;
    const clientIp = req.ip || '127.0.0.1';
    
    return this.gpsService.requestDownloadOtp(userId, vehicleId, clientIp);
  }

  @Post(':vehicleId/download')
  async downloadHistory(
    @Param('vehicleId') vehicleId: string,
    @Body() body: { code: string },
    @Req() req: any,
  ) {
    const userId = req.user.id;
    const clientIp = req.ip || '127.0.0.1';

    return this.gpsService.downloadHistory(userId, vehicleId, body.code, clientIp);
  }

  @Get('admin/queries')
  @UseGuards(JwtAuthGuard, RolesGuard) // ⚠️ Ambos guards
  @Roles(Role.ADMIN) // ⚠️ Decorador importado correctamente
  async getAllQueries() {
    return this.gpsService.getAllQueries();
  }
}