import { Module } from '@nestjs/common';
import { GpsService } from './gps.service';
import { GpsController } from './gps.controller';
import { OtpModule } from '../otp/otp.module'; // ⚠️ Importamos el módulo de OTP

@Module({
  imports: [OtpModule], // ⚠️ Lo agregamos a los imports
  controllers: [GpsController],
  providers: [GpsService],
})
export class GpsModule {}