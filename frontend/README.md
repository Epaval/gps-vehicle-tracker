Verificar que Docker esté corriendo
docker ps

Levantar contenedor PostgreSQL
docker start gps-postgres 2>/dev/null || docker run -d \
  --name gps-postgres \
  -e POSTGRES_USER=gps_user \
  -e POSTGRES_PASSWORD=gps_password_2026 \
  -e POSTGRES_DB=gps_tracker \
  -p 5435:5432 \
  -v gps_data:/var/lib/postgresql/data \
  postgres:16-alpine

Verificar que esté corriendo
docker ps | grep gps-postgres

Verificar conexión a la base de datos
docker exec -it gps-postgres psql -U gps_user -d gps_tracker -c "\dt"

Iniciar el backend
npm run start


Verificar con curl
curl -I http://localhost:3000
curl -s http://localhost:3000/vehicles/my-vehicles

Arrancar el Frontend
cd /home/julio-perez/Datos/Proyectos/gps-vehicle-tracker/frontend

Iniciar el frontend
npm run dev -- -H 0.0.0.0

Verificar base de datos
# Ver tablas
docker exec -it gps-postgres psql -U gps_user -d gps_tracker -c "\dt"

# Ver vehículos registrados
docker exec -it gps-postgres psql -U gps_user -d gps_tracker -c 'SELECT id, brand, model, plate, "simNumber" FROM "Vehicle";'

# Ver posiciones GPS
docker exec -it gps-postgres psql -U gps_user -d gps_tracker -c 'SELECT COUNT(*) FROM "GpsPosition";'


El puerto 3000 está en uso
# Matar procesos que usen el puerto 3000
fuser -k 3000/tcp

# O matar todos los procesos Nest
pkill -f "nest start"

# Matar procesos Next.js
pkill -f "next dev"


PostgreSQL no responde
# Reiniciar contenedor
docker restart gps-postgres

# Ver logs del contenedor
docker logs gps-postgres

# Verificar que esté corriendo
docker ps | grep gps-postgres




Limpiar todo y empezar de cero
# Detener contenedores
docker stop gps-postgres
docker rm gps-postgres
docker volume rm gps_data

# Recrear desde cero
docker run -d \
  --name gps-postgres \
  -e POSTGRES_USER=gps_user \
  -e POSTGRES_PASSWORD=gps_password_2026 \
  -e POSTGRES_DB=gps_tracker \
  -p 5435:5432 \
  -v gps_data:/var/lib/postgresql/data \
  postgres:16-alpine

# Aplicar migraciones
cd /home/julio-perez/Datos/Proyectos/gps-vehicle-tracker/backend
npx prisma migrate dev --name init
npx prisma generate

# Para correos 
https://resend.com

re_e9Qx6131_E7fKHpSERYMvm4qbX6MQhsun