import { 
  Injectable, 
  NotFoundException, 
  BadRequestException, 
  ConflictException 
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { AcceptInvitationDto } from './dto/accept-invitation.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InvitationsService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  // ✅ ADMIN: Crear invitación
  async createInvitation(dto: CreateInvitationDto, adminId: string) {
    // Verificar que no exista ya un usuario con ese email
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe un usuario con este email');
    }

    // Verificar que no haya invitación pendiente
    const existingInvitation = await this.prisma.invitation.findFirst({
      where: { 
        email: dto.email,
        status: 'PENDING',
      },
    });

    if (existingInvitation) {
      throw new ConflictException('Ya existe una invitación pendiente para este email');
    }

    // Expira en 72 horas
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

   const invitation = await this.prisma.invitation.create({
      data: {
        email: dto.email,
        firstName: dto.firstName,
        secondName: dto.secondName,
        firstLastName: dto.firstLastName,
        secondLastName: dto.secondLastName,
        phone: dto.phone,
        idNumber: dto.idNumber,
        birthDate: dto.birthDate,
        clientType: dto.clientType,
        companyName: dto.companyName,
        companyRif: dto.companyRif,
        invitedById: adminId,
        expiresAt,
        status: 'PENDING',
      },
    });

    // Enviar email con link de activación
    await this.emailService.sendInvitationEmail(
      invitation.email,
      invitation.token,
      invitation.firstName,
      expiresAt,
      invitation.companyName ?? undefined,
    );

    return {
      id: invitation.id,
      email: invitation.email,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
      message: 'Invitación creada y email enviado',
    };
  }

  // ✅ PÚBLICO: Validar token (para mostrar página de activación)
  async validateToken(token: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token },
    });

    if (!invitation) {
      throw new NotFoundException('Invitación no encontrada');
    }

    if (invitation.status !== 'PENDING') {
      throw new BadRequestException(`Invitación ${invitation.status.toLowerCase()}`);
    }

    if (new Date() > invitation.expiresAt) {
      await this.prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException('La invitación ha expirado');
    }

    // Retornar datos públicos (sin token)
    return {
      valid: true,
      firstName: invitation.firstName,
      secondName: invitation.secondName,
      firstLastName: invitation.firstLastName,
      secondLastName: invitation.secondLastName,
      email: invitation.email,
      phone: invitation.phone,
      idNumber: invitation.idNumber,
      birthDate: invitation.birthDate,
      expiresAt: invitation.expiresAt,
    };
  }

  // ✅ PÚBLICO: Aceptar invitación (crear cuenta)
  async acceptInvitation(dto: AcceptInvitationDto) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token: dto.token },
    });

    if (!invitation) {
      throw new NotFoundException('Invitación no encontrada');
    }

    if (invitation.status !== 'PENDING') {
      throw new BadRequestException('Esta invitación ya fue utilizada o expiró');
    }

    if (new Date() > invitation.expiresAt) {
      await this.prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException('La invitación ha expirado');
    }

    // Generar username automático si no existe
    let username = invitation.email.split('@')[0].replace(/[^a-z0-9]/gi, '');
    const existingUsername = await this.prisma.user.findUnique({
      where: { username },
    });
    if (existingUsername) {
      username = `${username}_${Date.now().toString().slice(-4)}`;
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Crear usuario + marcar invitación como aceptada (transacción)
    const [user] = await this.prisma.$transaction([
      this.prisma.user.create({
        data: {
          firstName: invitation.firstName,
          secondName: invitation.secondName,
          firstLastName: invitation.firstLastName,
          secondLastName: invitation.secondLastName,
          email: invitation.email,
          username,
          phone: invitation.phone,
          idNumber: invitation.idNumber,
          birthDate: new Date(invitation.birthDate),
          passwordHash: hashedPassword,
          role: 'USER',
          emailVerified: true, // Ya se validó al hacer clic en el link
        },
        select: {
          id: true,
          firstName: true,
          email: true,
          username: true,
          role: true,
        },
      }),
      this.prisma.invitation.update({
        where: { id: invitation.id },
        data: { 
          status: 'ACCEPTED',
          acceptedAt: new Date(),
        },
      }),
    ]);

    return {
      user,
      message: '¡Cuenta activada exitosamente! Ya puedes iniciar sesión.',
    };
  }

  // ✅ ADMIN: Listar invitaciones
  async getAllInvitations() {
    return this.prisma.invitation.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        firstLastName: true,
        phone: true,
        status: true,
        createdAt: true,
        expiresAt: true,
        acceptedAt: true,
      },
    });
  }

  // ✅ ADMIN: Revocar invitación
  async revokeInvitation(id: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { id },
    });

    if (!invitation) {
      throw new NotFoundException('Invitación no encontrada');
    }

    if (invitation.status !== 'PENDING') {
      throw new BadRequestException('Solo se pueden revocar invitaciones pendientes');
    }

    await this.prisma.invitation.update({
      where: { id },
      data: { status: 'REVOKED' },
    });

    return { message: 'Invitación revocada exitosamente' };
  }

  // ✅ ADMIN: Reenviar invitación (genera nuevo token y reenvía email)
async resendInvitation(id: string) {
  const invitation = await this.prisma.invitation.findUnique({
    where: { id },
  });

  if (!invitation) {
    throw new NotFoundException('Invitación no encontrada');
  }

  // Solo se pueden reenviar invitaciones pendientes o expiradas
  if (invitation.status === 'ACCEPTED') {
    throw new BadRequestException('Esta invitación ya fue aceptada. El cliente ya tiene cuenta.');
  }

  // Generar nuevo token y nueva fecha de expiración (72 horas más)
  const newToken = require('crypto').randomUUID();
  const newExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  // Actualizar invitación con nuevo token
  await this.prisma.invitation.update({
    where: { id },
    data: {
      token: newToken,
      expiresAt: newExpiresAt,
      status: 'PENDING', // Por si estaba EXPIRED, vuelve a PENDING
    },
  });

  // Reenviar email
  await this.emailService.sendInvitationEmail(
    invitation.email,
    newToken,
    invitation.firstName,
    newExpiresAt,
    invitation.companyName ?? undefined,
  );

  return {
    message: 'Invitación reenviada exitosamente',
    email: invitation.email,
    newExpiresAt,
  };
}




}