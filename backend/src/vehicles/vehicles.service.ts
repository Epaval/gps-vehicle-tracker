import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';

@Injectable()
export class VehiclesService {
  private readonly uploadsDir = join(__dirname, '..', '..', 'uploads');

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

  // ✅ Método para actualizar vehículo (ahora acepta archivos)
  async update(vehicleId: string, userId: string, updateVehicleDto: UpdateVehicleDto, files?: Express.Multer.File[]) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: vehicleId, userId },
      include: { photos: true },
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

    // Procesar archivos nuevos (si hay)
    const updateData: any = { ...updateVehicleDto };

    if (files && files.length > 0) {
      // Eliminar fotos viejas y crear nuevas
      const newPhotos = files.filter((f) => f.fieldname.startsWith('photo_'));
      const newTitlePdf = files.find((f) => f.fieldname === 'title_pdf');

      if (newPhotos.length > 0) {
        // Eliminar archivos físicos viejos
        for (const photo of vehicle.photos) {
          const oldPath = join(this.uploadsDir, photo.fileUrl.replace('/uploads/', ''));
          if (existsSync(oldPath)) {
            unlinkSync(oldPath);
          }
        }
        // Eliminar registros viejos de fotos
        await this.prisma.vehiclePhoto.deleteMany({
          where: { vehicleId },
        });
        // Crear nuevas fotos
        updateData.photos = {
          create: newPhotos.map((f) => ({
            type: f.fieldname.toUpperCase(),
            fileUrl: `/uploads/${f.filename}`,
          })),
        };
      }

      if (newTitlePdf) {
        // Eliminar PDF viejo
        const oldDocs = await this.prisma.document.findMany({
          where: { userId, type: 'TITULO_PDF' },
        });
        for (const doc of oldDocs) {
          const oldPath = join(this.uploadsDir, doc.fileUrl.replace('/uploads/', ''));
          if (existsSync(oldPath)) {
            unlinkSync(oldPath);
          }
        }
        await this.prisma.document.deleteMany({
          where: { userId, type: 'TITULO_PDF' },
        });
        // Crear nuevo PDF
        await this.prisma.document.create({
          data: {
            userId,
            type: 'TITULO_PDF',
            fileUrl: `/uploads/${newTitlePdf.filename}`,
          },
        });
      }
    }

    return this.prisma.vehicle.update({
      where: { id: vehicleId },
      data: updateData,
      include: { photos: true, insurance: true },
    });
  }

  // ✅ Método para eliminar referencia de archivo
  async removeFileReference(vehicleId: string, userId: string, filename: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: vehicleId, userId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    // Eliminar fotos que coincidan con el filename
    await this.prisma.vehiclePhoto.deleteMany({
      where: {
        vehicleId,
        fileUrl: `/uploads/${filename}`,
      },
    });

    // Eliminar documento que coincida con el filename
    await this.prisma.document.deleteMany({
      where: {
        userId,
        fileUrl: `/uploads/${filename}`,
      },
    });
  }
}
