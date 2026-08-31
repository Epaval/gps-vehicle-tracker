import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';

@Module({
  providers: [OtpService],
  exports: [OtpService], // ⚠️ Importante para que otros módulos lo usen
})
export class OtpModule {}