export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Fondo animado */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-6">
          <span className="inline-block px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-300 text-sm font-medium">
            🚀 Sistema de rastreo GPS profesional
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Controla tus vehículos
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            en tiempo real
          </span>
        </h1>

        <p className="text-xl md:text-2xl text-blue-200 mb-8 max-w-3xl mx-auto">
          Monitorea la ubicación, velocidad y estado de tu flota desde cualquier dispositivo.
          Seguridad y control total para tu negocio.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <a
            href="#contacto"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold text-lg transition shadow-lg hover:shadow-xl"
          >
            Solicitar Demo
          </a>
          <a
            href="#servicios"
            className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-semibold text-lg transition"
          >
            Conocer Más
          </a>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-2">24/7</div>
            <div className="text-blue-200">Monitoreo continuo</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-2">100%</div>
            <div className="text-blue-200">Datos en tiempo real</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-2">🔒</div>
            <div className="text-blue-200">Seguridad garantizada</div>
          </div>
        </div>
      </div>
    </section>
  );
}