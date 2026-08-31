import { Controller, Post, Body, Param, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import * as fs from 'fs/promises';
import * as path from 'path';
import { InsuranceService } from './insurance.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';

@Controller('insurance')
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Post(':vehicleId')
  @UseInterceptors(
    FileInterceptor('contract_pdf', { 
      storage: memoryStorage(), // ⚠️ Mantenemos el archivo en memoria para poder hacer el hash
      limits: { fileSize: 5 * 1024 * 1024 } // Límite de 5MB
    })
  )
  async upsertInsurance(
    @Param('vehicleId') vehicleId: string,
    @Body() createInsuranceDto: CreateInsuranceDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Se requiere subir el archivo PDF del contrato.');
    }
    
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Solo se permiten archivos PDF.');
    }

    // 1. Generar nombre único y ruta
    const filename = `insurance-${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`;
    const uploadDir = path.join(process.cwd(), 'uploads');
    const uploadPath = path.join(uploadDir, filename);

    // 2. Asegurar que la carpeta uploads exista
    await fs.mkdir(uploadDir, { recursive: true });

    // 3. Llamar al servicio para validar el hash y guardar en BD
    const fileUrl = `/uploads/${filename}`;
    const result = await this.insuranceService.upsert(vehicleId, createInsuranceDto, fileUrl, file.buffer);

    // 4. Si el servicio no lanzó error (el hash es válido), guardamos el archivo en disco
    await fs.writeFile(uploadPath, file.buffer);

    return result;
  }
}