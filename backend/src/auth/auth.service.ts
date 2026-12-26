import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);
    
    const payload = { 
      sub: user.id, 
      username: user.username, 
      role: user.role 
    };
    
    // ✅ Enviar email de bienvenida
    await this.emailService.sendWelcomeEmail(user.email, user.firstName);
    
    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      accessToken: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refreshToken: this.jwtService.sign({ sub: user.id }, { expiresIn: '7d' }),
    };
  }

  async validateUser(identifier: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmailOrUsername(identifier);
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      return result;
    }
    throw new UnauthorizedException('Credenciales inválidas');
  }

  async login(user: any) {
    const payload = { 
      sub: user.id,
      username: user.username,
      role: user.role 
    };
    
    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      accessToken: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refreshToken: this.jwtService.sign({ sub: user.id }, { expiresIn: '7d' }),
    };
  }

  // ✅ NUEVO: Solicitar recuperación de contraseña
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // ⚠️ Por seguridad, no revelamos si el email existe o no
      return { message: 'Si el email está registrado, recibirás un código de recuperación.' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

    await this.prisma.otp.create({
      data: {
        userId: user.id,
        code,
        purpose: 'PASSWORD_RESET',
        expiresAt,
      },
    });

    await this.emailService.sendPasswordResetEmail(user.email, code);

    console.log(`\n🔑 CÓDIGO RECUPERACIÓN GENERADO: ${code}`);
    console.log(`📧 Email enviado a ${user.email}`);
    console.log(`⏰ Expira en 10 minutos\n`);

    return { message: 'Si el email está registrado, recibirás un código de recuperación.' };
  }

  // ✅ NUEVO: Verificar código OTP
  async verifyResetCode(email: string, code: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const otp = await this.prisma.otp.findFirst({
      where: {
        userId: user.id,
        code,
        purpose: 'PASSWORD_RESET',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otp) {
      throw new UnauthorizedException('Código inválido o expirado');
    }

    return { message: 'Código válido', userId: user.id };
  }

  // ✅ NUEVO: Resetear contraseña
  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const otp = await this.prisma.otp.findFirst({
      where: {
        userId: user.id,
        code,
        purpose: 'PASSWORD_RESET',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otp) {
      throw new UnauthorizedException('Código inválido o expirado');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedPassword },
    });

    await this.prisma.otp.update({
      where: { id: otp.id },
      data: { used: true },
    });

    console.log(`✅ Contraseña actualizada para ${user.email}`);

    return { message: 'Contraseña actualizada exitosamente' };
  }
}