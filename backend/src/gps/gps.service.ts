import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OtpService } from '../otp/otp.service';

@Injectable()
export class GpsService {
  constructor(
    private prisma: PrismaService,
    private otpService: OtpService,
  ) {}

  // 1. Solicitar código OTP para descargar historial
  async requestDownloadOtp(userId: string, vehicleId: string, clientIp: string) {
    // Verificar que el vehículo existe y tiene seguro activo (lógica simplificada)
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId, userId },
      include: { insurance: true },
    });

    if (!vehicle) {
      throw new ForbiddenException('No tienes permiso para consultar este vehículo');
    }

    if (vehicle.insurance && new Date() > vehicle.insurance.expirationDate) {
      throw new ForbiddenException('El seguro del vehículo está vencido. No se permite la consulta.');
    }

    // Generar y "enviar" OTP
    return this.otpService.generateAndSave(userId, 'DOWNLOAD_GPS');
  }

  // 2. Validar OTP y descargar historial (con registro de auditoría)
  async downloadHistory(userId: string, vehicleId: string, code: string, clientIp: string) {
    // Validar OTP
    await this.otpService.validate(userId, code, 'DOWNLOAD_GPS');

    // Registrar la acción en la auditoría
    await this.prisma.gpsQuery.create({
      data: {
        userId,
        vehicleId,
        action: 'DOWNLOAD_LOG',
        ip: clientIp,
      },
    });

    // Aquí iría la lógica real de extracción de datos GPS. 
    // Por ahora, devolvemos un mock de datos para probar el flujo.
    return {
      message: 'Código validado. Descarga autorizada.',
      data: [
        { lat: 10.4806, lng: -66.9036, speed: 60, timestamp: new Date() },
        { lat: 10.4810, lng: -66.9040, speed: 65, timestamp: new Date() },
      ],
    };
  }

  // 3. Endpoint exclusivo para administradores: ver todas las consultas
  async getAllQueries() {
    return this.prisma.gpsQuery.findMany({
      include: {
        user: { select: { id: true, email: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50, // Últimas 50 consultas
    });
  }
}