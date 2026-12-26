import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    if (err || !user) {
      // Lanzar UnauthorizedException en lugar de Error genérico
      throw err || new UnauthorizedException('Token inválido o expirado. Inicia sesión nuevamente.');
    }
    return user;
  }
}