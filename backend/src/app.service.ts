import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World! El backend del GPS Tracker está corriendo.';
  }
}