import { IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class AcceptInvitationDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsString()
  @MinLength(8)
  @MaxLength(15)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;'])[A-Za-z\d!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']{8,15}$/, {
    message: 'La contraseña debe tener entre 8 y 15 caracteres, incluir mayúscula, minúscula, número y carácter especial',
  })
  password: string;
}