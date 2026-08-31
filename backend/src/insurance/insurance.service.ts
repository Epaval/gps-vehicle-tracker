import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import * as crypto from 'crypto';

@Injectable()
export class InsuranceService {
  constructor(private prisma: PrismaService) {}

  // Función auxiliar para calcular hash SHA-256 de un buffer
  private calculateHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  async upsert(vehicleId: string, createInsuranceDto: CreateInsuranceDto, fileUrl: string, fileBuffer: Buffer) {
    // 1. Verificar que el vehículo existe
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: { insurance: true },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    // 2. Calcular hash del nuevo PDF
    const newFileHash = this.calculateHash(fileBuffer);

    // 3. Validar que no sea el mismo PDF que el anterior
    if (vehicle.insurance && vehicle.insurance.contractPdfHash === newFileHash) {
      throw new BadRequestException('El PDF subido es idéntico al anterior. Debe subir un documento nuevo y diferente.');
    }

    // 4. Crear o Actualizar (Upsert) el seguro
    return this.prisma.insurance.upsert({
      where: { vehicleId },
      update: {
        insurerName: createInsuranceDto.insurerName,
        contractNumber: createInsuranceDto.contractNumber,
        expirationDate: new Date(createInsuranceDto.expirationDate),
        contractPdfUrl: fileUrl,
        contractPdfHash: newFileHash,
        isActive: true,
      },
      create: {
        vehicleId,
        insurerName: createInsuranceDto.insurerName,
        contractNumber: createInsuranceDto.contractNumber,
        expirationDate: new Date(createInsuranceDto.expirationDate),
        contractPdfUrl: fileUrl,
        contractPdfHash: newFileHash,
        isActive: true,
      },
    });
  }

  async checkActiveInsurance(vehicleId: string) {
    const insurance = await this.prisma.insurance.findUnique({
      where: { vehicleId },
    });

    if (!insurance) {
      throw new BadRequestException('El vehículo no tiene un seguro registrado.');
    }

    if (new Date() > insurance.expirationDate) {
      throw new BadRequestException('El seguro de este vehículo está vencido. Renueve el contrato y suba el nuevo PDF para continuar.');
    }

    return true;
  }
}