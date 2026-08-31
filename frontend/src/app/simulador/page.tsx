'use client';

import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

export default function SimulatorPage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [vehicleId, setVehicleId] = useState('df5ad4b2-23ef-4619-9571-49525a1a1b31'); // Tu ID de prueba
  const [isRunning, setIsRunning] = useState(false);
  const [currentLat, setCurrentLat] = useState(10.4806);
  const [currentLng, setCurrentLng] = useState(-66.9036);

  useEffect(() => {
    // Conectar al servidor de WebSockets
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000');
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const startSimulation = () => {
    setIsRunning(true);
    let lat = currentLat;
    let lng = currentLng;

    const interval = setInterval(() => {
      // Simular movimiento pequeño (como si el carro avanzara)
      lat += (Math.random() - 0.5) * 0.0008;
      lng += (Math.random() - 0.5) * 0.0008;
      const speed = Math.floor(Math.random() * 40) + 20; // Velocidad entre 20 y 60 km/h

      setCurrentLat(lat);
      setCurrentLng(lng);

      // Enviar la ubicación al backend vía WebSocket
      if (socket) {
        socket.emit('update-location', {
          vehicleId,
          lat,
          lng,
          speed,
        });
      }
    }, 2000); // Cada 2 segundos

    // Guardar el ID del intervalo para poder detenerlo
    (window as any).simulatorInterval = interval;
  };

  const stopSimulation = () => {
    setIsRunning(false);
    clearInterval((window as any).simulatorInterval);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold mb-4">📡 Simulador de Dispositivo GPS</h1>
        <p className="text-blue-200 mb-6 text-sm">
          Esta página simula ser el teléfono o tracker del vehículo enviando coordenadas en tiempo real.
        </p>

        <div className="bg-slate-800 rounded-lg p-4 mb-6 font-mono text-sm">
          <p>🚗 Vehículo ID: <span className="text-blue-400">{vehicleId.slice(0, 8)}...</span></p>
          <p>📍 Lat: <span className="text-green-400">{currentLat.toFixed(5)}</span></p>
          <p>📍 Lng: <span className="text-green-400">{currentLng.toFixed(5)}</span></p>
          <p>⚡ Velocidad: <span className="text-purple-400">{isRunning ? Math.floor(Math.random() * 40 + 20) : 0} km/h</span></p>
        </div>

        {!isRunning ? (
          <button
            onClick={startSimulation}
            className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition"
          >
            ▶ Iniciar Transmisión GPS
          </button>
        ) : (
          <button
            onClick={stopSimulation}
            className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
          >
            ⏹ Detener Transmisión
          </button>
        )}

        <div className="mt-6 text-xs text-gray-400">
          Abre esta página en una pestaña, inicia la transmisión, y luego ve al Dashboard para ver el mapa moverse.
        </div>
      </div>
    </div>
  );
}