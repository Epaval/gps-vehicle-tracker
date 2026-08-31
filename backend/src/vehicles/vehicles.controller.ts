import { Controller, Post, Body, UseInterceptors, UploadedFiles, Req, Get } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {} // ⚠️ Esta línea es crucial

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
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd';

    const allFiles: Express.Multer.File[] = [];
    Object.values(files).forEach((fileArray) => {
      if (fileArray) {
        allFiles.push(...fileArray);
      }
    });

    return this.vehiclesService.create(userId, createVehicleDto, allFiles);
  }

  // ✅ Endpoint para listar vehículos del usuario
  @Get('my-vehicles')
  async findAllByUser(@Req() req: any) {
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd';
    return this.vehiclesService.findAllByUser(userId);
  }
}