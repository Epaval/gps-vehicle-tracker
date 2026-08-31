import { Controller, Post, Body, UseInterceptors, UploadedFiles, Req, UseGuards } from '@nestjs/common';
import { FilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

// Configuración de Multer para guardar archivos en la carpeta 'uploads'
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
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  @UseInterceptors(
    // Interceptamos 6 archivos: 1 PDF (title_pdf) y 5 fotos (photo_1 a photo_5)
    FilesInterceptor('files', 6, { storage }),
  )
  async create(
    @Req() req: any,
    @Body() createVehicleDto: CreateVehicleDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    // req.user.id viene del Guard de autenticación (lo implementaremos en el siguiente paso)
    // Por ahora, usaremos un ID hardcodeado del usuario que creamos para probar, 
    // o extraeremos el userId del body si aún no tenemos el Guard listo.
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd'; // ⚠️ TEMPORAL: Usa tu ID de usuario creado

    return this.vehiclesService.create(userId, createVehicleDto, files);
  }
}