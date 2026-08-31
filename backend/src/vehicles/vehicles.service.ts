import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createVehicleDto: CreateVehicleDto, files: Express.Multer.File[]) {
    // 1. Verificar unicidad de placa y seriales
    const existing = await this.prisma.vehicle.findFirst({
      where: {
        OR: [
          { plate: createVehicleDto.plate },
          { engineSerial: createVehicleDto.engineSerial },
          { chassisSerial: createVehicleDto.chassisSerial },
        ],
      },
    });

    if (existing) {
      throw new ConflictException('La placa o los seriales ya están registrados en el sistema');
    }

    // 2. Procesar archivos
    const photosData = files
      .filter((f) => f.fieldname.startsWith('photo_'))
      .map((f) => ({
        type: f.fieldname.toUpperCase(), // ej: PHOTO_1, PHOTO_2
        fileUrl: `/uploads/${f.filename}`,
      }));

    const titleFile = files.find((f) => f.fieldname === 'title_pdf');
    const titlePdfUrl = titleFile ? `/uploads/${titleFile.filename}` : null;

    // 3. Crear vehículo y documentos en transacción
    return this.prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.create({
        data: {
          userId,
          brand: createVehicleDto.brand,
          model: createVehicleDto.model,
          year: createVehicleDto.year,
          color: createVehicleDto.color,
          plate: createVehicleDto.plate,
          engineSerial: createVehicleDto.engineSerial,
          chassisSerial: createVehicleDto.chassisSerial,
          photos: {
            create: photosData,
          },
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
}