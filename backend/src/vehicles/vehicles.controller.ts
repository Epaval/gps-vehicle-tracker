import { Controller, Post, Body, UseInterceptors, UploadedFiles, Req, Get, UseGuards, Patch, Param, Delete } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const storage = memoryStorage();

@Controller('vehicles')
@UseGuards(JwtAuthGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'title_pdf', maxCount: 1 },
        { name: 'photo_1', maxCount: 1 },
        { name: 'photo_2', maxCount: 1 },
        { name: 'photo_3', maxCount: 1 },
        { name: 'photo_4', maxCount: 1 },
        { name: 'photo_5', maxCount: 1 },
      ],
      { storage, limits: { fileSize: 5 * 1024 * 1024 } }
    ),
  )
  async create(
    @Req() req: any,
    @Body() createVehicleDto: CreateVehicleDto,
    @UploadedFiles() files: {
      title_pdf?: Express.Multer.File[];
      photo_1?: Express.Multer.File[];
      photo_2?: Express.Multer.File[];
      photo_3?: Express.Multer.File[];
      photo_4?: Express.Multer.File[];
      photo_5?: Express.Multer.File[];
    },
  ) {
    const userId = req.user.id;

    const allFiles: Express.Multer.File[] = [];
    Object.values(files).forEach((fileArray) => {
      if (fileArray) {
        allFiles.push(...fileArray);
      }
    });

    console.log(`📥 Creando vehículo con ${allFiles.length} archivos`);

    return this.vehiclesService.create(userId, createVehicleDto, allFiles);
  }

  @Get('my-vehicles')
  async findAllByUser(@Req() req: any) {
    return this.vehiclesService.findAllByUser(req.user.id);
  }

  @Patch(':vehicleId')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'title_pdf', maxCount: 1 },
        { name: 'photo_1', maxCount: 1 },
        { name: 'photo_2', maxCount: 1 },
        { name: 'photo_3', maxCount: 1 },
        { name: 'photo_4', maxCount: 1 },
        { name: 'photo_5', maxCount: 1 },
      ],
      { storage, limits: { fileSize: 5 * 1024 * 1024 } }
    ),
  )
  async update(
    @Param('vehicleId') vehicleId: string,
    @Req() req: any,
    @Body() updateVehicleDto: UpdateVehicleDto,
    @UploadedFiles() files: {
      title_pdf?: Express.Multer.File[];
      photo_1?: Express.Multer.File[];
      photo_2?: Express.Multer.File[];
      photo_3?: Express.Multer.File[];
      photo_4?: Express.Multer.File[];
      photo_5?: Express.Multer.File[];
    },
  ) {
    const userId = req.user.id;

    const allFiles: Express.Multer.File[] = [];
    Object.values(files).forEach((fileArray) => {
      if (fileArray) {
        allFiles.push(...fileArray);
      }
    });

    console.log(`📥 Actualizando vehículo ${vehicleId} con ${allFiles.length} archivos`);

    return this.vehiclesService.update(vehicleId, userId, updateVehicleDto, allFiles);
  }

  @Delete(':vehicleId/files/:filename')
  async deleteFile(
    @Param('vehicleId') vehicleId: string,
    @Param('filename') filename: string,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    await this.vehiclesService.removeFileReference(vehicleId, userId, filename);
    return { message: 'Archivo eliminado exitosamente' };
  }
}
