import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class AdminAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new ForbiddenException('No autenticado');
    }
    
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Acceso denegado. Se requieren permisos de administrador.');
    }
    
    return user;
  }
}