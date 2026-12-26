export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-white/10 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Grid de 4 columnas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Logo */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🚗</span>
              <span className="text-xl font-bold text-white">GPS Tracker</span>
            </div>
            <p className="text-blue-200 text-sm">
              Sistema profesional de rastreo GPS para flotas vehiculares.
            </p>
          </div>

          {/* Servicios */}
          <div>
            <h4 className="text-white font-semibold mb-4">Servicios</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><a href="#servicios" className="hover:text-white">Rastreo GPS</a></li>
              <li><a href="#servicios" className="hover:text-white">Monitoreo 24/7</a></li>
              <li><a href="#servicios" className="hover:text-white">Alertas en tiempo real</a></li>
              <li><a href="#servicios" className="hover:text-white">Reportes detallados</a></li>
            </ul>
          </div>

          {/* Empresa */}
          <div>
            <h4 className="text-white font-semibold mb-4">Empresa</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><a href="#contacto" className="hover:text-white">Contacto</a></li>
              <li><a href="#precios" className="hover:text-white">Precios</a></li>
              <li><a href="/login" className="hover:text-white">Iniciar Sesión</a></li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li>📧 admin_gps@juliotech.com</li>
              <li>📱 +58 424-438-8859</li>
              <li>📍 Venezuela</li>
              <li>🌐 juliotech.com</li>
            </ul>
          </div>
        </div> {/* ✅ Cierre del grid */}

        {/* Copyright (FUERA del grid) */}
        <div className="border-t border-white/10 pt-8 text-center text-sm text-blue-200">
          <p>© 2026 GPS Vehicle Tracker - Juliotech. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}