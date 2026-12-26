import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Habilitar validación y transformación global de datos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // ✅ SERVE ARCHIVOS ESTÁTICOS DE LA CARPETA UPLOADS
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // ✅ CORS para desarrollo y producción
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'https://gps-frontend-dtt4.onrender.com',  // Frontend en Render
      'https://gps-backend-4f1e.onrender.com',   // Backend mismo (WebSockets)
      'https://gps.facdin.com',                   // Dominio futuro
      'https://api.gps.facdin.com',               // API futura
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📁 Uploads disponibles en http://localhost:${port}/uploads/`);
}
bootstrap();
