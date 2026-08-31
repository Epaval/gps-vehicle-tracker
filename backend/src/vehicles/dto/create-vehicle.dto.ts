import { IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateVehicleDto {
  @IsString()
  brand: string;

  @IsString()
  model: string;

  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  @Type(() => Number)
  year: number;

  @IsString()
  color: string;

  @IsString()
  plate: string;

  @IsString()
  engineSerial: string;

  @IsString()
  chassisSerial: string;
}