import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // ⚠️ ESTA LÍNEA ES LA CLAVE: permite que AuthModule lo use
})
export class UsersModule {}