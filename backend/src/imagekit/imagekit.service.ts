import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit from 'imagekit';

@Injectable()
export class ImageKitService {
  private imagekit: ImageKit;
  private urlEndpoint: string;
  private privateKey: string;

  constructor(private configService: ConfigService) {
    const publicKey = this.configService.get<string>('IMAGEKIT_PUBLIC_KEY') || '';
    this.privateKey = this.configService.get<string>('IMAGEKIT_PRIVATE_KEY') || '';
    this.urlEndpoint = this.configService.get<string>('IMAGEKIT_URL_ENDPOINT') || '';

    if (!publicKey || !this.privateKey || !this.urlEndpoint) {
      console.warn('⚠️ ImageKit: Variables de entorno no configuradas completamente');
    }

    this.imagekit = new ImageKit({
      publicKey,
      privateKey: this.privateKey,
      urlEndpoint: this.urlEndpoint,
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      console.log(`📤 Subiendo archivo: ${file.originalname}, tamaño: ${file.size} bytes`);

      if (!file.buffer || file.buffer.length === 0) {
        throw new BadRequestException('El archivo está vacío o no se pudo leer el buffer');
      }

      const response = await this.imagekit.upload({
        file: file.buffer,
        fileName: `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`,
        folder: '/gps-vehicles',
      });

      console.log(`✅ Archivo subido: ${response.url}`);
      return response.url;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('❌ Error subiendo a ImageKit:', message);
      throw new BadRequestException(`Error al subir el archivo: ${message}`);
    }
  }

  async uploadFiles(files: Express.Multer.File[]): Promise<string[]> {
    const urls: string[] = [];
    for (const file of files) {
      const url = await this.uploadFile(file);
      urls.push(url);
    }
    return urls;
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      if (!fileUrl || !fileUrl.includes('ik.imagekit.io')) {
        console.warn(`⚠️ No es URL de ImageKit: ${fileUrl}`);
        return;
      }

      // Extraer el path completo después del endpoint
      // URL: https://ik.imagekit.io/JPfacdin/gps-vehicles/archivo.jpeg
      // Path: gps-vehicles/archivo.jpeg
      const path = fileUrl.replace(`${this.urlEndpoint}/`, '');
      
      console.log(`🗑️ Eliminando archivo de ImageKit: ${path}`);

      // Usar REST API directamente (el SDK tiene bug con CSRF en Node.js)
      const response = await fetch(`https://api.imagekit.io/v1/files/${path}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Basic ${Buffer.from(this.privateKey + ':').toString('base64')}`,
        },
      });

      if (response.ok) {
        console.log(`✅ Archivo eliminado: ${path}`);
      } else {
        const body = await response.text();
        console.warn(`⚠️ No se pudo borrar: ${path} - ${response.status} ${body}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`⚠️ Error eliminando de ImageKit: ${fileUrl} - ${message}`);
    }
  }
}
