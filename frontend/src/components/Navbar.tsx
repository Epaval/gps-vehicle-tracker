'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-slate-900/95 backdrop-blur-lg shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🚗</span>
            <span className="text-xl font-bold text-white">GPS Tracker</span>
          </Link>

          {/* Menú Desktop */}
          <div className="hidden md:flex items-center gap-6">
            <a href="#servicios" className="text-blue-200 hover:text-white transition">Servicios</a>
            <a href="#beneficios" className="text-blue-200 hover:text-white transition">Beneficios</a>
            <a href="#precios" className="text-blue-200 hover:text-white transition">Precios</a>
            <a href="#contacto" className="text-blue-200 hover:text-white transition">Contacto</a>
          </div>

          {/* Botones */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-blue-200 hover:text-white transition">
              Iniciar Sesión
            </Link>
            <Link href="/admin/login" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition">
              Panel Admin
            </Link>
          </div>

          {/* Botón móvil */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Menú móvil */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-3">
              <a href="#servicios" className="text-blue-200 hover:text-white">Servicios</a>
              <a href="#beneficios" className="text-blue-200 hover:text-white">Beneficios</a>
              <a href="#precios" className="text-blue-200 hover:text-white">Precios</a>
              <a href="#contacto" className="text-blue-200 hover:text-white">Contacto</a>
              <Link href="/login" className="text-blue-200 hover:text-white">Iniciar Sesión</Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}