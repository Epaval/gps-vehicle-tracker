const plans = [
  {
    name: 'Básico',
    price: '25',
    description: 'Ideal para vehículos personales',
    features: [
      '1 vehículo',
      'Rastreo en tiempo real',
      'Historial de 30 días',
      'Alertas básicas',
      'Soporte por email',
    ],
    popular: false,
  },
  {
    name: 'Profesional',
    price: '50',
    description: 'Para pequeñas flotas',
    features: [
      'Hasta 5 vehículos',
      'Rastreo en tiempo real',
      'Historial ilimitado',
      'Alertas avanzadas',
      'Reportes detallados',
      'Gestión de seguros',
      'Soporte prioritario',
    ],
    popular: true,
  },
  {
    name: 'Empresarial',
    price: '120',
    description: 'Para flotas grandes',
    features: [
      'Vehículos ilimitados',
      'Todo lo del plan Profesional',
      'API de integración',
      'Panel administrativo',
      'Multi-usuario',
      'Soporte 24/7',
      'Instalación incluida',
    ],
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section id="precios" className="py-20 bg-gradient-to-b from-slate-900 to-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm font-medium mb-4">
            Planes y Precios
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Elige el plan perfecto
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              para tu negocio
            </span>
          </h2>
          <p className="text-xl text-blue-200 max-w-3xl mx-auto">
            Precios en USD. Todos los planes incluyen instalación y soporte técnico.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`relative bg-white/5 backdrop-blur border rounded-2xl p-8 transition-all duration-300 hover:-translate-y-2 ${
                plan.popular
                  ? 'border-purple-500/50 shadow-2xl shadow-purple-500/20'
                  : 'border-white/10 hover:border-blue-500/30'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white text-sm font-semibold">
                  Más Popular
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-blue-200 text-sm mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-bold text-white">${plan.price}</span>
                  <span className="text-blue-200">/mes</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, fidx) => (
                  <li key={fidx} className="flex items-start gap-3 text-blue-100">
                    <svg className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#contacto"
                className={`block w-full py-3 rounded-lg font-semibold text-center transition ${
                  plan.popular
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 border border-white/20 text-white'
                }`}
              >
                Solicitar Demo
              </a>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center text-blue-200">
          <p className="text-sm">
            💡 ¿Necesitas un plan personalizado? <a href="#contacto" className="text-blue-400 hover:text-white underline">Contáctanos</a>
          </p>
        </div>
      </div>
    </section>
  );
}