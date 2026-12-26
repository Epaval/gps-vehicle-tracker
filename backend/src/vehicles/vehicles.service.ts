import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createVehicleDto: CreateVehicleDto, files: Express.Multer.File[]) {
    const existing = await this.prisma.vehicle.findFirst({
      where: {
        OR: [
          { plate: createVehicleDto.plate },
          { engineSerial: createVehicleDto.engineSerial },
          { chassisSerial: createVehicleDto.chassisSerial },
          ...(createVehicleDto.simNumber ? [{ simNumber: createVehicleDto.simNumber }] : []),
        ],
      },
    });

    if (existing) {
      throw new ConflictException('La placa, los seriales o el número SIM ya están registrados en el sistema');
    }

    const photosData = files
      .filter((f) => f.fieldname.startsWith('photo_'))
      .map((f) => ({
        type: f.fieldname.toUpperCase(),
        fileUrl: `/uploads/${f.filename}`,
      }));

    const titleFile = files.find((f) => f.fieldname === 'title_pdf');
    const titlePdfUrl = titleFile ? `/uploads/${titleFile.filename}` : null;

    return this.prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.create({
        data: {
          userId,
          brand: createVehicleDto.brand,
          model: createVehicleDto.model,
          year: parseInt(createVehicleDto.year),
          color: createVehicleDto.color,
          plate: createVehicleDto.plate,
          engineSerial: createVehicleDto.engineSerial,
          chassisSerial: createVehicleDto.chassisSerial,
          simNumber: createVehicleDto.simNumber || null,
          photos: {
            create: photosData,
          },
        },
        include: {
          photos: true,
        },
      });

      if (titlePdfUrl) {
        await tx.document.create({
          data: {
            userId,
            type: 'TITULO_PDF',
            fileUrl: titlePdfUrl,
          },
        });
      }

      return vehicle;
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.vehicle.findMany({
      where: { userId },
      include: { photos: true, insurance: true },
    });
  }

  // ✅ Método para actualizar vehículo
  async update(vehicleId: string, userId: string, updateVehicleDto: UpdateVehicleDto) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: vehicleId, userId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado o no te pertenece');
    }

    if (updateVehicleDto.simNumber && updateVehicleDto.simNumber !== vehicle.simNumber) {
      const existing = await this.prisma.vehicle.findUnique({
        where: { simNumber: updateVehicleDto.simNumber },
      });
      if (existing) {
        throw new ConflictException('Ese número SIM ya está asociado a otro vehículo');
      }
    }

    return this.prisma.vehicle.update({
      where: { id: vehicleId },
      data: updateVehicleDto,
      include: { photos: true, insurance: true },
    });
  }
}