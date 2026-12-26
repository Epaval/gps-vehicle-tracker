import { IsString, IsOptional, IsInt, IsBoolean } from 'class-validator';

export class UpdateVehicleDto {
  @IsString()
  @IsOptional()
  brand?: string;

  @IsString()
  @IsOptional()
  model?: string;

  @IsInt()
  @IsOptional()
  year?: number;

  @IsString()
  @IsOptional()
  color?: string;

  @IsString()
  @IsOptional()
  simNumber?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}