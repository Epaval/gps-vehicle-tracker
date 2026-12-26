import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import * as bcrypt from 'bcrypt';

export class CreateAdminUserDto {
  firstName: string;
  secondName?: string;
  firstLastName: string;
  secondLastName?: string;
  email: string;
  username: string;
  phone: string;
  idNumber: string;
  birthDate: string;
  password: string;
}

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async createUser(dto: CreateAdminUserDto) {
    // Verificar unicidad
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: dto.email },
          { username: dto.username },
        ],
      },
    });

    if (existing) {
      throw new ConflictException('El email o username ya está registrado');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        secondName: dto.secondName,
        firstLastName: dto.firstLastName,
        secondLastName: dto.secondLastName,
        email: dto.email,
        username: dto.username,
        phone: dto.phone,
        idNumber: dto.idNumber,
        birthDate: new Date(dto.birthDate),
        passwordHash: hashedPassword,
        role: 'USER',
        emailVerified: true,
      },
      select: {
        id: true,
        firstName: true,
        email: true,
        username: true,
        role: true,
      },
    });

    // Enviar email de bienvenida
    await this.emailService.sendWelcomeEmail(user.email, user.firstName);

    return user;
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        email: true,
        username: true,
        phone: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        _count: {
          select: { vehicles: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        vehicles: {
          include: {
            photos: true,
            insurance: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (user.role === 'ADMIN') {
      throw new ForbiddenException('No se puede eliminar un administrador');
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'Usuario eliminado exitosamente' };
  }

  async getStats() {
    const totalUsers = await this.prisma.user.count({
      where: { role: 'USER' },
    });

    const totalVehicles = await this.prisma.vehicle.count();

    const activeVehicles = await this.prisma.vehicle.count({
      where: { isActive: true },
    });

    const totalGpsQueries = await this.prisma.gpsQuery.count();

    return {
      totalUsers,
      totalVehicles,
      activeVehicles,
      totalGpsQueries,
    };
  }
}