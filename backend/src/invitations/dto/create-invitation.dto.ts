import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';

export enum ClientType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
}

export class CreateInvitationDto {
  @IsEnum(ClientType, { message: 'Tipo de cliente debe ser INDIVIDUAL o COMPANY' })
  clientType: ClientType;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsOptional()
  secondName?: string;

  @IsString()
  @IsNotEmpty()
  firstLastName: string;

  @IsString()
  @IsOptional()
  secondLastName?: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  idNumber: string;

  @IsString()
  @IsNotEmpty()
  birthDate: string;

  // ✅ Campos de empresa (obligatorios solo si clientType = COMPANY)
  @IsString()
  @ValidateIf((o) => o.clientType === ClientType.COMPANY)
  @IsNotEmpty({ message: 'El nombre de la empresa es obligatorio' })
  companyName?: string;

  @IsString()
  @ValidateIf((o) => o.clientType === ClientType.COMPANY)
  @IsNotEmpty({ message: 'El RIF es obligatorio para empresas' })
  companyRif?: string;
}