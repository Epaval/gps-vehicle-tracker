import { IsString, IsDateString } from 'class-validator';

export class CreateInsuranceDto {
  @IsString()
  insurerName: string;

  @IsString()
  contractNumber: string;

  @IsDateString()
  expirationDate: string;
}