import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit from 'imagekit';

@Injectable()
export class ImageKitService {
  private imagekit: ImageKit;

  constructor(private configService: ConfigService) {
    const publicKey = this.configService.get<string>('IMAGEKIT_PUBLIC_KEY') || '';
    const privateKey = this.configService.get<string>('IMAGEKIT_PRIVATE_KEY') || '';
    const urlEndpoint = this.configService.get<string>('IMAGEKIT_URL_ENDPOINT') || '';

    this.imagekit = new ImageKit({
      publicKey,
      privateKey,
      urlEndpoint,
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      const response = await this.imagekit.upload({
        file: file.buffer,
        fileName: `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`,
        folder: '/gps-vehicles',
      });

      return response.url;
    } catch (error) {
      console.error('Error subiendo a ImageKit:', error);
      throw new BadRequestException('Error al subir el archivo a ImageKit');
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
      if (!fileUrl) return;
      const parts = fileUrl.split('/');
      const fileId = parts[parts.length - 1];
      await this.imagekit.deleteFile(fileId);
    } catch (error) {
      console.warn('No se pudo borrar de ImageKit:', fileUrl);
    }
  }
}
