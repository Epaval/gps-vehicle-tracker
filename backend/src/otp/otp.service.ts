import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OtpService {
  constructor(private prisma: PrismaService) {}

// En el método generateAndSave:
async generateAndSave(userId: string, purpose: string) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await this.prisma.otp.updateMany({
    where: { userId, purpose, used: false },
    data: { used: true },
  });

  const newOtp = await this.prisma.otp.create({
    data: { userId, code, purpose, expiresAt },
  });

  // 🔥 ESTO DEBERÍA APARECER EN LA TERMINAL DEL BACKEND:
  console.log(`\n🔐 CÓDIGO OTP GENERADO para ${purpose}: ${code}`);
  console.log(`📱 Usuario: ${userId}`);
  console.log(`⏰ Expira en 10 minutos\n`);
  
  return { message: 'Código de verificación generado y enviado.' };
}

  // Valida el código
  async validate(userId: string, code: string, purpose: string) {
    const otp = await this.prisma.otp.findFirst({
      where: { userId, code, purpose, used: false },
    });

    if (!otp) {
      throw new BadRequestException('Código inválido o ya utilizado');
    }

    if (new Date() > otp.expiresAt) {
      throw new BadRequestException('El código ha expirado');
    }

    // Marcar como usado
    await this.prisma.otp.update({
      where: { id: otp.id },
      data: { used: true },
    });

    return true;
  }
}