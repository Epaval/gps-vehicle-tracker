import { Module } from '@nestjs/common';
import { GpsController } from './gps.controller';
import { GpsService } from './gps.service';
import { OtpModule } from '../otp/otp.module';
import { GpsGateway } from './gps.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailModule } from '../email/email.module'; // ⚠️ AGREGAR

@Module({
  imports: [OtpModule, PrismaModule, EmailModule], // ⚠️ AGREGAR EmailModule
  controllers: [GpsController],
  providers: [GpsService, GpsGateway],
})
export class GpsModule {}