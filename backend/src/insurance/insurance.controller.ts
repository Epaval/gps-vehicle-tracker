import { Controller, Post, Body, Param, UseInterceptors, UploadedFile, BadRequestException, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import * as fs from 'fs/promises';
import * as path from 'path';
import { InsuranceService } from './insurance.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // ⚠️ AGREGA ESTO

const storage = memoryStorage();

@Controller('insurance')
@UseGuards(JwtAuthGuard) // ⚠️ AGREGA ESTO
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Post(':vehicleId')
  @UseInterceptors(
    FileInterceptor('contract_pdf', { 
      storage,
      limits: { fileSize: 5 * 1024 * 1024 }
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

    const filename = `insurance-${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`;
    const uploadDir = path.join(process.cwd(), 'uploads');
    const uploadPath = path.join(uploadDir, filename);

    await fs.mkdir(uploadDir, { recursive: true });

    const fileUrl = `/uploads/${filename}`;
    const result = await this.insuranceService.upsert(vehicleId, createInsuranceDto, fileUrl, file.buffer);

    await fs.writeFile(uploadPath, file.buffer);

    return result;
  }
}