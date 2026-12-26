import { WebSocketGateway, WebSocketServer, SubscribeMessage, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3001', 'http://192.168.1.106:3001'],
    credentials: true,
  },
})
export class GpsGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly prisma: PrismaService) {} // ⚠️ CRÍTICO

  @SubscribeMessage('join-vehicle')
  handleJoin(@ConnectedSocket() client: Socket, @MessageBody() vehicleId: string) {
    client.join(`vehicle_${vehicleId}`);
    console.log(`📡 Cliente conectado al vehículo: ${vehicleId}`);
  }

@SubscribeMessage('update-location')
async handleLocation(
  @MessageBody() data: { vehicleId: string; lat: number; lng: number; speed: number }
) {
  console.log(`📍 GPS recibido:`, data);

  try {
    await this.prisma.gpsPosition.create({
      data: {
        vehicleId: data.vehicleId,
        lat: data.lat,
        lng: data.lng,
        speed: data.speed,
        source: 'simulator',
      },
    });
    console.log(`✅ Posición guardada en BD para ${data.vehicleId}`);
  } catch (error: unknown) { // ⚠️ Tipar como unknown
    const message = error instanceof Error ? error.message : String(error);
    console.error('❌ Error guardando posición GPS:', message);
  }

  this.server.to(`vehicle_${data.vehicleId}`).emit('location-update', data);
}
}