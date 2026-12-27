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

      console.log(`✅ Archivo subido: ${response.url} (fileId: ${response.fileId})`);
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

      console.log(`🗑️ Buscando fileId para: ${fileUrl}`);

      // Buscar el archivo por URL para obtener el fileId
      const searchResponse = await fetch(
        `https://api.imagekit.io/v1/files?searchQuery=url="${fileUrl}"`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${Buffer.from(this.privateKey + ':').toString('base64')}`,
          },
        }
      );

      if (!searchResponse.ok) {
        console.warn(`⚠️ No se pudo buscar: ${fileUrl}`);
        return;
      }

      const searchData = await searchResponse.json();
      
      if (!searchData.data || searchData.data.length === 0) {
        console.warn(`⚠️ Archivo no encontrado en ImageKit: ${fileUrl}`);
        return;
      }

      const fileId = searchData.data[0].fileId;
      console.log(`🗑️ Eliminando fileId: ${fileId}`);

      // Borrar usando el fileId correcto
      const deleteResponse = await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Basic ${Buffer.from(this.privateKey + ':').toString('base64')}`,
        },
      });

      if (deleteResponse.ok) {
        console.log(`✅ Archivo eliminado: ${fileId}`);
      } else {
        const body = await deleteResponse.text();
        console.warn(`⚠️ No se pudo borrar: ${fileId} - ${deleteResponse.status} ${body}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`⚠️ Error eliminando de ImageKit: ${fileUrl} - ${message}`);
    }
  }
}
