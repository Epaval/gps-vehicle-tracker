import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  brand: string;

  @IsString()
  @IsNotEmpty()
  model: string;

  @IsString()
  @IsNotEmpty()
  year: string;

  @IsString()
  @IsNotEmpty()
  color: string;

  @IsString()
  @IsNotEmpty()
  plate: string;

  @IsString()
  @IsNotEmpty()
  engineSerial: string;

  @IsString()
  @IsNotEmpty()
  chassisSerial: string;

  @IsString()
  @IsOptional() // ⚠️ NUEVO: Opcional por si no tienen equipo GPS aún
  simNumber?: string;
}