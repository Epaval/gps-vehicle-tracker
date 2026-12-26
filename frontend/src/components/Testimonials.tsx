const testimonials = [
  {
    name: 'Carlos Mendoza',
    role: 'Gerente de Flota',
    company: 'Transportes CM',
    text: 'Desde que implementamos GPS Tracker, reducimos los robos de combustible en un 80%. El sistema es muy fácil de usar.',
    rating: 5,
  },
  {
    name: 'María Rodríguez',
    role: 'Dueña de empresa',
    company: 'Logística MR',
    text: 'Excelente servicio. El soporte técnico responde rápido y la aplicación funciona perfectamente en cualquier dispositivo.',
    rating: 5,
  },
  {
    name: 'José Pérez',
    role: 'Administrador',
    company: 'Distribuidora JP',
    text: 'La mejor inversión que hemos hecho. Ahora tenemos control total de nuestros 15 vehículos y los conductores son más responsables.',
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section id="beneficios" className="py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full text-green-300 text-sm font-medium mb-4">
            Testimonios
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Lo que dicen
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              nuestros clientes
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div
              key={idx}
              className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-xl">★</span>
                ))}
              </div>
              <p className="text-blue-100 italic mb-6 leading-relaxed">"{testimonial.text}"</p>
              <div className="border-t border-white/10 pt-4">
                <div className="font-semibold text-white">{testimonial.name}</div>
                <div className="text-sm text-blue-300">{testimonial.role}</div>
                <div className="text-xs text-blue-400">{testimonial.company}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}