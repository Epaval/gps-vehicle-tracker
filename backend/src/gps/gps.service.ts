import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';


@Injectable()
export class GpsService {
  constructor(private prisma: PrismaService,
     private emailService: EmailService,
    ) {}

 async requestOtp(vehicleId: string, userId: string) {
  const vehicle = await this.prisma.vehicle.findFirst({
    where: { id: vehicleId, userId },
    include: { user: true }, // ⚠️ Incluir usuario para obtener email
  });

  if (!vehicle) {
    throw new NotFoundException('Vehículo no encontrado');
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await this.prisma.otp.create({
    data: {
      userId,
      code,
      purpose: 'DOWNLOAD_GPS',
      expiresAt,
    },
  });

  // ✅ Enviar OTP por email
  const vehicleInfo = `${vehicle.brand} ${vehicle.model} - Placa: ${vehicle.plate}`;
  const emailSent = await this.emailService.sendOtpEmail(
    vehicle.user.email,
    code,
    vehicleInfo,
  );

  console.log(`\n🔐 CÓDIGO OTP GENERADO: ${code}`);
  console.log(`📱 Usuario: ${userId}`);
  console.log(`📧 Email enviado a ${vehicle.user.email}: ${emailSent ? '✅' : '❌'}`);
  console.log(`⏰ Expira en 10 minutos\n`);

  return { 
    message: 'Código OTP enviado a tu correo electrónico.',
    emailSent,
  };
}

  async validateOtpAndDownload(vehicleId: string, userId: string, code: string) {
    const otp = await this.prisma.otp.findFirst({
      where: {
        userId,
        code,
        purpose: 'DOWNLOAD_GPS',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otp) {
      throw new NotFoundException('Código OTP inválido o expirado');
    }

    await this.prisma.otp.update({
      where: { id: otp.id },
      data: { used: true },
    });

    await this.prisma.gpsQuery.create({
      data: {
        userId,
        vehicleId,
        action: 'DOWNLOAD_LOG',
      },
    });

    // ✅ CONSULTA LA TABLA REAL GpsPosition (NO datos estáticos)
    const positions = await this.prisma.gpsPosition.findMany({
      where: { vehicleId },
      orderBy: { timestamp: 'desc' },
      take: 50,
    });

    console.log(`📊 Puntos GPS reales encontrados: ${positions.length}`);

    if (positions.length === 0) {
      return {
        data: [],
        message: 'Sin datos GPS. Esperando transmisión del dispositivo...',
      };
    }

    return {
      data: positions.map((p) => ({
        lat: p.lat,
        lng: p.lng,
        speed: p.speed,
        timestamp: p.timestamp.toISOString(),
        source: p.source,
      })),
    };
  }

  async getAdminQueries() {
    return this.prisma.gpsQuery.findMany({
      include: { user: true, vehicle: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLatestPosition(vehicleId: string, userId: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: vehicleId, userId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    const latest = await this.prisma.gpsPosition.findFirst({
      where: { vehicleId },
      orderBy: { timestamp: 'desc' },
    });

    if (!latest) {
      return null;
    }

    return {
      lat: latest.lat,
      lng: latest.lng,
      speed: latest.speed,
      timestamp: latest.timestamp,
      source: latest.source,
    };
  }
}