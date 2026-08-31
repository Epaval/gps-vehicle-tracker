import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OtpService {
  constructor(private prisma: PrismaService) {}

  // Genera un código de 6 dígitos y lo guarda
  async generateAndSave(userId: string, purpose: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // Expira en 10 minutos

    // Invalidar códigos anteriores no usados del mismo propósito
    await this.prisma.otp.updateMany({
      where: { userId, purpose, used: false },
      data: { used: true }, // Los marcamos como usados para que no sirvan
    });

    return this.prisma.otp.create({
      data: { userId, code, purpose, expiresAt },
    });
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