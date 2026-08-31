import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilitar validación y transformación global de datos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,      // Elimina propiedades que no estén en el DTO
      transform: true,      // Convierte automáticamente los tipos (ej: string "2020" a number 2020)
      forbidNonWhitelisted: true, // Lanza error si se envían propiedades extra no definidas
    }),
  );

  // Habilitar CORS para que el frontend pueda conectarse después
  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server running on http://localhost:${port}`);
}
bootstrap();