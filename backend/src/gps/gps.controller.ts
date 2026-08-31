import { Controller, Post, Body, Param, Req, Get, UseGuards } from '@nestjs/common';
import { GpsService } from './gps.service';

// Nota: En un proyecto real, aquí usarías @UseGuards(JwtAuthGuard, RolesGuard)
// Por ahora, extraemos el userId del body o usamos un hardcodeado para pruebas.

@Controller('gps')
export class GpsController {
  constructor(private readonly gpsService: GpsService) {}

  @Post(':vehicleId/request-otp')
  async requestOtp(@Param('vehicleId') vehicleId: string, @Req() req: any) {
    // ⚠️ TEMPORAL: Usamos el ID del usuario de prueba si no hay auth implementada en el guard aún
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd';
    const clientIp = req.ip || '127.0.0.1';
    
    return this.gpsService.requestDownloadOtp(userId, vehicleId, clientIp);
  }

  @Post(':vehicleId/download')
  async downloadHistory(
    @Param('vehicleId') vehicleId: string,
    @Body() body: { code: string },
    @Req() req: any,
  ) {
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd';
    const clientIp = req.ip || '127.0.0.1';

    return this.gpsService.downloadHistory(userId, vehicleId, body.code, clientIp);
  }

  @Get('admin/queries')
  async getAllQueries() {
    // ⚠️ Aquí deberías poner un Guard de Admin: @UseGuards(RolesGuard) @Roles('ADMIN')
    return this.gpsService.getAllQueries();
  }
}