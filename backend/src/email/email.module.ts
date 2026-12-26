import { Module, Global } from '@nestjs/common';
import { EmailService } from './email.service';

@Global() // ⚠️ CRÍTICO: Hace que EmailService esté disponible en toda la app
@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}