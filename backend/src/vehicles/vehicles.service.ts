import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { ImageKitService } from '../imagekit/imagekit.service';

@Injectable()
export class VehiclesService {
  constructor(
    private prisma: PrismaService,
    private imageKit: ImageKitService,
  ) {}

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

    // Subir fotos a ImageKit
    const photoFiles = files.filter((f) => f.fieldname.startsWith('photo_'));
    const photoUrls = await this.imageKit.uploadFiles(photoFiles);
    
    const photosData = photoFiles.map((f, index) => ({
      type: f.fieldname.toUpperCase(),
      fileUrl: photoUrls[index],
    }));

    // Subir PDF del título a ImageKit
    const titleFile = files.find((f) => f.fieldname === 'title_pdf');
    let titlePdfUrl: string | null = null;
    if (titleFile) {
      titlePdfUrl = await this.imageKit.uploadFile(titleFile);
    }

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

    const updateData: any = { ...updateVehicleDto };

    if (files && files.length > 0) {
      const newPhotos = files.filter((f) => f.fieldname.startsWith('photo_'));
      const newTitlePdf = files.find((f) => f.fieldname === 'title_pdf');

      if (newPhotos.length > 0) {
        // Borrar fotos viejas de ImageKit
        for (const photo of vehicle.photos) {
          await this.imageKit.deleteFile(photo.fileUrl);
        }
        // Borrar registros viejos
        await this.prisma.vehiclePhoto.deleteMany({ where: { vehicleId } });
        
        // Subir nuevas fotos
        const photoUrls = await this.imageKit.uploadFiles(newPhotos);
        updateData.photos = {
          create: newPhotos.map((f, index) => ({
            type: f.fieldname.toUpperCase(),
            fileUrl: photoUrls[index],
          })),
        };
      }

      if (newTitlePdf) {
        // Borrar PDF viejo de ImageKit
        const oldDocs = await this.prisma.document.findMany({
          where: { userId, type: 'TITULO_PDF' },
        });
        for (const doc of oldDocs) {
          await this.imageKit.deleteFile(doc.fileUrl);
        }
        await this.prisma.document.deleteMany({ where: { userId, type: 'TITULO_PDF' } });
        
        // Subir nuevo PDF
        const titlePdfUrl = await this.imageKit.uploadFile(newTitlePdf);
        await this.prisma.document.create({
          data: {
            userId,
            type: 'TITULO_PDF',
            fileUrl: titlePdfUrl,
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

  async removeFileReference(vehicleId: string, userId: string, filename: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id: vehicleId, userId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    await this.prisma.vehiclePhoto.deleteMany({
      where: { vehicleId, fileUrl: { contains: filename } },
    });

    await this.prisma.document.deleteMany({
      where: { userId, fileUrl: { contains: filename } },
    });
  }
}
