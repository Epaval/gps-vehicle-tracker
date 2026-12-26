'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  plate: string;
}

export default function SimulatorPage() {
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  
  const [currentLat, setCurrentLat] = useState<number | null>(null);
  const [currentLng, setCurrentLng] = useState<number | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const baseLatRef = useRef<number | null>(null);
  const baseLngRef = useRef<number | null>(null);
  const directionRef = useRef<number>(0); // Dirección de movimiento (radianes)

  // 1. Conectar Socket y Cargar Vehículos
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000', {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => console.log('✅ Socket conectado al servidor'));
    socketRef.current = newSocket;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/my-vehicles`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.clear();
          router.push('/login');
          return;
        }
        return res.json();
      })
      .then(data => {
        if (data) {
          setVehicles(data);
          if (data.length > 0) {
            setSelectedVehicleId(data[0].id);
          }
        }
      })
      .catch(err => console.error('Error cargando vehículos:', err));

    return () => {
      newSocket.disconnect();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [router]);

  // 2. Iniciar transmisión con movimiento simulado
  const startTransmission = () => {
    if (!selectedVehicleId) {
      alert('Por favor, selecciona un vehículo primero.');
      return;
    }

    setIsRunning(true);

    // Obtener posición inicial del GPS del navegador
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          baseLatRef.current = position.coords.latitude;
          baseLngRef.current = position.coords.longitude;
          setCurrentLat(baseLatRef.current);
          setCurrentLng(baseLngRef.current);
          
          // Iniciar simulación de movimiento
          startMovementSimulation();
        },
        (error) => {
          console.warn('GPS no disponible, usando posición por defecto (Caracas)');
          baseLatRef.current = 10.4806;
          baseLngRef.current = -66.9036;
          setCurrentLat(baseLatRef.current);
          setCurrentLng(baseLngRef.current);
          
          startMovementSimulation();
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      baseLatRef.current = 10.4806;
      baseLngRef.current = -66.9036;
      setCurrentLat(baseLatRef.current);
      setCurrentLng(baseLngRef.current);
      
      startMovementSimulation();
    }
  };

  // 3. Simular movimiento realista de un vehículo
  const startMovementSimulation = () => {
    let lat = baseLatRef.current!;
    let lng = baseLngRef.current!;
    let direction = Math.random() * Math.PI * 2; // Dirección aleatoria inicial

    intervalRef.current = setInterval(() => {
      // Cambiar dirección gradualmente (como un carro en calles)
      direction += (Math.random() - 0.5) * 0.3;
      
      // Calcular nueva posición (movimiento de ~50-100 metros cada 2 segundos)
      const distance = 0.0005 + Math.random() * 0.0005; // ~50-100 metros
      lat += Math.cos(direction) * distance;
      lng += Math.sin(direction) * distance;

      // Velocidad realista (20-60 km/h con variación)
      const speed = Math.floor(20 + Math.random() * 40);

      setCurrentLat(lat);
      setCurrentLng(lng);
      setCurrentSpeed(speed);

      // Enviar al backend
      if (socketRef.current) {
        socketRef.current.emit('update-location', {
          vehicleId: selectedVehicleId,
          lat,
          lng,
          speed,
        });
      }
    }, 2000);
  };

  // 4. Detener transmisión
  const stopTransmission = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold mb-2">📡 Simulador GPS Real</h1>
        <p className="text-blue-200 text-sm mb-6">Selecciona tu vehículo y activa el rastreo</p>
        
        <div className="mb-6 text-left space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">Vehículo a rastrear:</label>
            <select 
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              disabled={isRunning}
              className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {vehicles.length === 0 && <option className="bg-slate-800">Cargando...</option>}
              {vehicles.map(v => (
                <option key={v.id} value={v.id} className="bg-slate-800 text-white">
                  {v.brand} {v.model} - {v.plate}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-800 rounded-lg p-4 space-y-2 font-mono text-sm">
            <p>📍 Lat: <span className="text-green-400">{currentLat?.toFixed(6) || 'Esperando...'}</span></p>
            <p>📍 Lng: <span className="text-green-400">{currentLng?.toFixed(6) || 'Esperando...'}</span></p>
            <p>⚡ Vel: <span className="text-purple-400">{currentSpeed} km/h</span></p>
          </div>
        </div>

        {!isRunning ? (
          <button 
            onClick={startTransmission} 
            className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            <span>▶</span> Iniciar Rastreo en Vivo
          </button>
        ) : (
          <button 
            onClick={stopTransmission} 
            className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            <span>⏹</span> Detener Rastreo
          </button>
        )}
        
        <p className="mt-4 text-xs text-gray-400">
          Simula movimiento realista de un vehículo conduciendo
        </p>
      </div>
    </div>
  );
}