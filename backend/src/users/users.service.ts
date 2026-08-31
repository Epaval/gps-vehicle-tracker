import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from '../auth/dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(registerDto: RegisterDto) {
    // 1. Verificar unicidad
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: registerDto.email },
          { username: registerDto.username },
          { phone: registerDto.phone },
          { idNumber: registerDto.idNumber },
        ],
      },
    });

    if (existingUser) {
      throw new ConflictException('El email, usuario, teléfono o cédula ya están registrados');
    }

    // 2. Hashear la contraseña
    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    // 3. Crear usuario en la base de datos (asignando campos explícitamente)
    return this.prisma.user.create({
      data: {
        firstName: registerDto.firstName,
        secondName: registerDto.secondName || null,
        firstLastName: registerDto.firstLastName,
        secondLastName: registerDto.secondLastName || null,
        email: registerDto.email,
        username: registerDto.username,
        phone: registerDto.phone,
        idNumber: registerDto.idNumber,
        birthDate: new Date(registerDto.birthDate),
        passwordHash: passwordHash, // ✅ Usamos el hash, no el password plano
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        role: true,
      },
    });
  }

  async findByEmailOrUsername(identifier: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier },
          { phone: identifier },
        ],
      },
    });
  }
}