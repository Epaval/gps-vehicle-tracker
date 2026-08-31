import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambialo_en_produccion',
    });
  }

  async validate(payload: any) {
    return { 
      id: payload.sub, 
      username: payload.username,
      role: payload.role, // ⚠️ AGREGA ESTA LÍNEA
    };
  }
}