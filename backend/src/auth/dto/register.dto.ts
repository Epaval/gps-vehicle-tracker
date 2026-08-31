import { IsString, IsEmail, IsOptional, IsDateString, MinLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsString()
  firstName: string;

  @IsOptional()
  @IsString()
  secondName?: string;

  @IsString()
  firstLastName: string;

  @IsOptional()
  @IsString()
  secondLastName?: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  username: string;

  @IsString()
  @Matches(/^\+?[0-9]{10,15}$/, { message: 'Teléfono inválido' })
  phone: string;

  @IsString()
  idNumber: string;

  @IsDateString()
  birthDate: string;

  @IsString()
  @MinLength(6)
  password: string;
}