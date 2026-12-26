const features = [
  {
    icon: '📍',
    title: 'Rastreo en Tiempo Real',
    description: 'Monitorea la ubicación exacta de tus vehículos las 24 horas del día, los 7 días de la semana.',
  },
  {
    icon: '⚡',
    title: 'Alertas Instantáneas',
    description: 'Recibe notificaciones por exceso de velocidad, salidas de zona y movimientos no autorizados.',
  },
  {
    icon: '📊',
    title: 'Reportes Detallados',
    description: 'Historial de rutas, kilometraje, paradas y comportamiento de conducción.',
  },
  {
    icon: '🔒',
    title: 'Seguridad OTP',
    description: 'Consulta de ubicación protegida con códigos de un solo uso enviados por email.',
  },
  {
    icon: '📱',
    title: 'Acceso Multi-dispositivo',
    description: 'Controla tu flota desde computadora, tablet o smartphone en cualquier lugar.',
  },
  {
    icon: '🛡️',
    title: 'Gestión de Seguros',
    description: 'Administra las pólizas de seguro de tus vehículos y recibe alertas de vencimiento.',
  },
];

export default function Features() {
  return (
    <section id="servicios" className="py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-300 text-sm font-medium mb-4">
            Nuestros Servicios
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Todo lo que necesitas para
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              controlar tu flota
            </span>
          </h2>
          <p className="text-xl text-blue-200 max-w-3xl mx-auto">
            Tecnología de punta para la gestión integral de vehículos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-blue-500/30 transition-all duration-300 hover:-translate-y-2"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-blue-200 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}