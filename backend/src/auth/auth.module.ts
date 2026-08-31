import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    // 1. Importamos UsersModule para poder usar UsersService
    UsersModule,
    
    // 2. Configuramos JwtModule para que lea las variables de entorno (.env)
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { 
          // 'as any' soluciona el conflicto de tipos estrictos de jsonwebtoken con ConfigService
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m' 
        } as any,
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}