import { Controller, Post, Get, Param, Body, Req, UseGuards } from '@nestjs/common';
import { GpsService } from './gps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('gps')
@UseGuards(JwtAuthGuard)
export class GpsController {
  constructor(private readonly gpsService: GpsService) {}

  @Post(':vehicleId/request-otp')
  async requestOtp(@Param('vehicleId') vehicleId: string, @Req() req: any) {
    return this.gpsService.requestOtp(vehicleId, req.user.id);
  }

  @Post(':vehicleId/download')
  async download(@Param('vehicleId') vehicleId: string, @Req() req: any, @Body() body: { code: string }) {
    return this.gpsService.validateOtpAndDownload(vehicleId, req.user.id, body.code);
  }

  @Get('admin/queries')
  async getAdminQueries() {
    return this.gpsService.getAdminQueries();
  }

  // ✅ Endpoint para obtener última posición GPS
  @Get(':vehicleId/latest')
  async getLatestPosition(@Param('vehicleId') vehicleId: string, @Req() req: any) {
    return this.gpsService.getLatestPosition(vehicleId, req.user.id);
  }
}