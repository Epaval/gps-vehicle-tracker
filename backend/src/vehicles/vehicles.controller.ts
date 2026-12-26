import { Controller, Post, Body, UseInterceptors, UploadedFiles, Req, Get, UseGuards, Patch, Param } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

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
      { storage }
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

    return this.vehiclesService.create(userId, createVehicleDto, allFiles);
  }

  @Get('my-vehicles')
  async findAllByUser(@Req() req: any) {
    return this.vehiclesService.findAllByUser(req.user.id);
  }

  // ✅ Endpoint para editar vehículo
  @Patch(':vehicleId')
  async update(
    @Param('vehicleId') vehicleId: string,
    @Req() req: any,
    @Body() updateVehicleDto: UpdateVehicleDto,
  ) {
    return this.vehiclesService.update(vehicleId, req.user.id, updateVehicleDto);
  }
}