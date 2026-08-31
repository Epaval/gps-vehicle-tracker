import { WebSocketGateway, WebSocketServer, SubscribeMessage, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3001', // Permite conexiones desde tu frontend
    credentials: true,
  },
})
export class GpsGateway {
  @WebSocketServer()
  server: Server;

  // 1. Cuando un usuario abre el mapa, se une a una "sala" específica del vehículo
  @SubscribeMessage('join-vehicle')
  handleJoin(@ConnectedSocket() client: Socket, @MessageBody() vehicleId: string) {
    client.join(`vehicle_${vehicleId}`);
    console.log(`📡 Cliente conectado y escuchando al vehículo: ${vehicleId}`);
  }

  // 2. Cuando el dispositivo GPS (o el simulador) envía una nueva ubicación
  @SubscribeMessage('update-location')
  handleLocation(@MessageBody() data: { vehicleId: string; lat: number; lng: number; speed: number }) {
    console.log(`📍 Nueva ubicación recibida para ${data.vehicleId}:`, data);

    // 3. Reenviar esa ubicación a TODOS los que estén viendo ese vehículo en el mapa
    this.server.to(`vehicle_${data.vehicleId}`).emit('location-update', data);
    
    // Opcional: Aquí también podrías guardar en Prisma si quieres historial en tiempo real
  }
}