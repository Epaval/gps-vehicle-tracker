import { Module } from '@nestjs/common';
import { GpsController } from './gps.controller';
import { GpsService } from './gps.service';
import { OtpModule } from '../otp/otp.module';
import { GpsGateway } from './gps.gateway'; 

@Module({
  imports: [OtpModule],
  controllers: [GpsController],
  providers: [GpsService, GpsGateway], })
export class GpsModule {}